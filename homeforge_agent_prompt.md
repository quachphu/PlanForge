# HomeForge — Claude Code Agent Prompt

---

## CONTEXT & MISSION

You are helping me pivot an existing React + Vite project called **PlanForge**
(an urban lot site plan generator) into **HomeForge** — a residential AI home designer.

The existing repo lives in the `buildinghouse/` folder and already has:

- React 18 + Vite scaffold
- `src/` and `dist/` directories
- Tailwind CSS config
- `.remy-brand.json` / `mindstudio.json` from the old Remy build
- Some existing component structure from the PlanForge iteration

**Do NOT delete the existing repo — extend and refactor it.**

---

## PRODUCT VISION

**HomeForge**: Describe your dream home in plain English → get an instant
interactive 2D floor plan + walkthrough-ready 3D model. No architect. No CAD. No limits.

### Core User Flow

1. User types a plain English description:
   _"I want a 3-bedroom house with an open-concept kitchen and living room,
   master suite with walk-in closet, 2-car garage, sunroom, and a backyard patio"_
2. Claude API parses it into a structured room JSON (rooms, dimensions, connections)
3. **2D Floor Plan** renders as an interactive canvas — rooms as labeled boxes,
   doors shown as arcs, drag to reposition
4. **3D Walkthrough** renders as a first-person explorable scene — walk between
   rooms, look around, see walls/floors/ceilings
5. User can click any room to assign a style (Modern / Farmhouse / Mid-Century /
   Industrial / Luxury)
6. Export as PDF or share via link

---

## TECH STACK — INSTALL ALL OF THESE

```bash
npm install three @react-three/fiber @react-three/drei
npm install konva react-konva
npm install framer-motion
npm install @anthropic-ai/sdk
npm install replicate
npm install zustand
npm install @headlessui/react lucide-react
npm install html2canvas jspdf
npm install react-hot-toast
```

---

## ROOM JSON SCHEMA

Every Claude API response must conform to this exact schema.
Use this as the source of truth everywhere in the app.

```json
{
  "house": {
    "style": "modern",
    "totalSqFt": 2200,
    "stories": 1,
    "description": "Open-concept 3BR family home",
    "rooms": [
      {
        "id": "living",
        "name": "Living Room",
        "type": "living",
        "width": 20,
        "height": 16,
        "x": 0,
        "y": 0,
        "rotation": 0,
        "connects": ["kitchen", "hallway", "front_entry"],
        "features": ["fireplace", "large windows", "vaulted ceiling"],
        "style": null
      },
      {
        "id": "kitchen",
        "name": "Kitchen",
        "type": "kitchen",
        "width": 18,
        "height": 14,
        "x": 20,
        "y": 0,
        "rotation": 0,
        "connects": ["living", "dining", "garage"],
        "features": ["island", "pantry"],
        "style": null
      }
    ],
    "exteriorFeatures": ["2-car garage", "front porch", "backyard patio"],
    "estimatedCost": {
      "low": 380000,
      "high": 520000,
      "currency": "USD"
    }
  }
}
```

Room `type` must be one of:
`living | kitchen | dining | bedroom | master_bedroom | bathroom | 
master_bathroom | garage | hallway | office | laundry | sunroom | 
basement | attic | entry | patio | mudroom | utility`

---

## FILE STRUCTURE TO CREATE

Build this exact structure inside `buildinghouse/src/`:

```
src/
├── store/
│   └── houseStore.js          ← Zustand global state
├── api/
│   ├── parseHouse.js          ← Claude API: text → room JSON
│   └── generateRoomImage.js   ← Replicate API: room → style image
├── utils/
│   ├── roomLayout.js          ← Auto-position rooms, no overlaps
│   ├── threeBuilder.js        ← Room JSON → Three.js geometry helpers
│   └── costEstimate.js        ← Rough sq ft cost calculator
├── components/
│   ├── InputPanel/
│   │   └── index.jsx          ← Text input, examples, generate button
│   ├── FloorPlan2D/
│   │   ├── index.jsx          ← Main Konva stage
│   │   ├── RoomBox.jsx        ← Individual draggable room
│   │   ├── DoorArc.jsx        ← Door swing arc between rooms
│   │   └── FloorPlanLegend.jsx
│   ├── Walkthrough3D/
│   │   ├── index.jsx          ← R3F Canvas wrapper
│   │   ├── RoomMesh.jsx       ← Single room geometry (walls/floor/ceiling)
│   │   ├── DoorOpening.jsx    ← Cutout between connected rooms
│   │   ├── FPControls.jsx     ← First-person WASD + mouse look
│   │   └── RoomLabels.jsx     ← Floating 3D text labels
│   ├── StylePicker/
│   │   └── index.jsx          ← Style modal per room
│   ├── CostPanel/
│   │   └── index.jsx          ← Estimated cost breakdown
│   ├── ExportPanel/
│   │   └── index.jsx          ← PDF + share link
│   └── UI/
│       ├── Button.jsx
│       ├── LoadingSpinner.jsx
│       └── ViewToggle.jsx     ← 2D / 3D toggle switch
└── App.jsx                    ← Root layout
```

---

## IMPLEMENTATION DETAILS

### 1. `src/store/houseStore.js`

```javascript
import { create } from "zustand";

const useHouseStore = create((set, get) => ({
  // Input
  userPrompt: "",
  setUserPrompt: (text) => set({ userPrompt: text }),

  // Generation state
  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),
  error: null,
  setError: (e) => set({ error: e }),

  // House data
  houseData: null,
  setHouseData: (data) => set({ houseData: data }),

  // View mode
  viewMode: "2d", // '2d' | '3d'
  setViewMode: (mode) => set({ viewMode: mode }),

  // Selected room
  selectedRoomId: null,
  setSelectedRoomId: (id) => set({ selectedRoomId: id }),

  // Room positions (can be dragged in 2D)
  roomPositions: {},
  updateRoomPosition: (id, x, y) =>
    set((state) => ({
      roomPositions: { ...state.roomPositions, [id]: { x, y } },
    })),

  // Room styles
  roomStyles: {},
  setRoomStyle: (id, style) =>
    set((state) => ({
      roomStyles: { ...state.roomStyles, [id]: style },
    })),

  // Room preview images from Replicate
  roomImages: {},
  setRoomImage: (id, url) =>
    set((state) => ({
      roomImages: { ...state.roomImages, [id]: url },
    })),

  // Reset
  reset: () =>
    set({
      houseData: null,
      roomPositions: {},
      roomStyles: {},
      roomImages: {},
      selectedRoomId: null,
      error: null,
    }),
}));

export default useHouseStore;
```

---

### 2. `src/api/parseHouse.js`

Call the Anthropic API. The API key comes from `import.meta.env.VITE_ANTHROPIC_API_KEY`.

````javascript
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true,
});

const SYSTEM_PROMPT = `You are an expert residential architect and spatial planner.
The user will describe their dream home in plain English.
You must respond ONLY with a valid JSON object matching this exact schema — no markdown, 
no explanation, no backticks, just raw JSON:

{
  "house": {
    "style": string,
    "totalSqFt": number,
    "stories": number,
    "description": string,
    "rooms": [
      {
        "id": string (snake_case, unique),
        "name": string,
        "type": string,
        "width": number (feet),
        "height": number (feet),
        "x": number (auto-calculated, start at 0),
        "y": number (auto-calculated, start at 0),
        "rotation": 0,
        "connects": [array of room ids],
        "features": [array of strings],
        "style": null
      }
    ],
    "exteriorFeatures": [array of strings],
    "estimatedCost": { "low": number, "high": number, "currency": "USD" }
  }
}

Rules:
- Every room must have a unique id in snake_case (e.g. "master_bedroom", "bedroom_2")
- Width and height are in feet. Typical: bedroom 12x12, living 20x16, kitchen 14x12
- x/y positions: lay rooms out in a logical grid — no overlaps, connected rooms adjacent
- connects array: list room ids that share a doorway or open connection
- Always include at least one bathroom per 2 bedrooms
- Total all room areas and make sure they roughly sum to totalSqFt
- estimatedCost: use $150-250/sqft range depending on style`;

export async function parseHouse(userPrompt) {
  const message = await client.messages.create({
    model: "claude-sonnet-4-5-20251022",
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  const raw = message.content[0].text.trim();
  // Strip any accidental markdown fences
  const clean = raw
    .replace(/^```json\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(clean);
}
````

---

### 3. `src/utils/roomLayout.js`

Auto-position rooms from connection graph so they don't overlap.
Use a simple BFS-based layout: start with the largest room at origin,
then place connected rooms adjacent (right, bottom, left, top),
checking for overlap before placing.

```javascript
export function autoLayoutRooms(rooms) {
  if (!rooms || rooms.length === 0) return rooms;

  const PADDING = 2; // feet between rooms
  const placed = new Map();
  const queue = [];

  // Find the largest room as anchor
  const anchor = [...rooms].sort(
    (a, b) => b.width * b.height - a.width * a.height,
  )[0];
  placed.set(anchor.id, { x: 0, y: 0 });
  queue.push(anchor);

  const DIRECTIONS = [
    (r, n) => ({ x: r.x + r.width + PADDING, y: r.y }), // right
    (r, n) => ({ x: r.x, y: r.y + r.height + PADDING }), // below
    (r, n) => ({ x: r.x - n.width - PADDING, y: r.y }), // left
    (r, n) => ({ x: r.x, y: r.y - n.height - PADDING }), // above
  ];

  function overlaps(pos, room) {
    for (const [, p] of placed) {
      const pr = rooms.find((r) => placed.get(r.id) === p);
      if (!pr) continue;
      if (
        pos.x < p.x + pr.width + PADDING &&
        pos.x + room.width + PADDING > p.x &&
        pos.y < p.y + pr.height + PADDING &&
        pos.y + room.height + PADDING > p.y
      )
        return true;
    }
    return false;
  }

  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r]));
  const visited = new Set([anchor.id]);

  while (queue.length > 0) {
    const current = queue.shift();
    const currentPos = placed.get(current.id);

    for (const connectedId of current.connects || []) {
      if (visited.has(connectedId) || !roomMap[connectedId]) continue;
      const neighbor = roomMap[connectedId];
      visited.add(connectedId);

      let placed_ok = false;
      for (const dir of DIRECTIONS) {
        const pos = dir(
          { ...currentPos, width: current.width, height: current.height },
          neighbor,
        );
        if (!overlaps(pos, neighbor)) {
          placed.set(connectedId, pos);
          placed_ok = true;
          break;
        }
      }

      // Fallback: place at end of row
      if (!placed_ok) {
        const maxX = Math.max(...[...placed.values()].map((p) => p.x)) + 20;
        placed.set(connectedId, { x: maxX, y: 0 });
      }

      queue.push(neighbor);
    }
  }

  // Place any unconnected rooms
  rooms.forEach((room) => {
    if (!placed.has(room.id)) {
      const maxY = Math.max(...[...placed.values()].map((p) => p.y)) + 20;
      placed.set(room.id, { x: 0, y: maxY });
    }
  });

  return rooms.map((r) => ({ ...r, ...placed.get(r.id) }));
}
```

---

### 4. `src/components/FloorPlan2D/index.jsx`

Use `react-konva`. Render each room as a draggable `Rect` + `Text` label.
Draw door arcs between connected rooms.
Scale: 1 foot = 10 pixels.

Key behaviors:

- Click a room → setSelectedRoomId in store, highlight with stroke color change
- Drag a room → updateRoomPosition in store
- Show room name, dimensions (e.g. "20' × 16'"), and square footage
- Rooms colored by type (bedroom = soft blue, kitchen = warm amber,
  living = sage green, bathroom = light teal, garage = gray, etc.)
- Selected room gets a thicker stroke + drop shadow
- Show a mini compass (N arrow) in corner
- Show scale bar at bottom

---

### 5. `src/components/Walkthrough3D/index.jsx`

Use `@react-three/fiber` and `@react-three/drei`.

Build this scene from the room JSON:

- Each room = a box with walls (4 planes), floor plane, ceiling plane
- Wall height = 9 feet (standard ceiling height)
- Scale: 1 foot = 1 Three.js unit
- Where two rooms `connect`, cut a doorway opening in the shared wall
  (doorway = 3ft wide × 7ft tall, centered on shared wall)
- Floor material: varies by room type (wood for living/bedroom, tile for
  kitchen/bath, concrete for garage)
- Ceiling material: white plaster for all
- Wall material: painted drywall, color varies by room style

Camera controls:

- Use `PointerLockControls` from drei for first-person mouse look
- WASD keys for movement (implement in a useEffect with keydown listeners)
- Show a crosshair in the center of screen
- Add a minimap overlay (top-right) showing current position as a dot on
  the 2D floor plan

Lighting:

- Ambient light (soft, 0.4 intensity)
- Per-room point lights (warm, ceiling position)
- Directional light for sunlight through windows

Add floating room name labels using `<Html>` from drei,
positioned at room center, 8ft high.

---

### 6. `src/components/StylePicker/index.jsx`

Modal that opens when a room is selected. Styles:

```javascript
const STYLES = [
  {
    id: "modern",
    label: "Modern",
    colors: { wall: "#F5F5F0", floor: "#8B7355", accent: "#2C2C2C" },
    prompt: "modern minimalist interior, clean lines, neutral tones",
  },
  {
    id: "farmhouse",
    label: "Farmhouse",
    colors: { wall: "#FEFEF8", floor: "#C4A882", accent: "#5C4033" },
    prompt: "modern farmhouse interior, shiplap walls, warm wood tones",
  },
  {
    id: "midcentury",
    label: "Mid-Century",
    colors: { wall: "#FFF8E7", floor: "#8B6914", accent: "#D4622A" },
    prompt: "mid-century modern interior, retro furniture, warm tones",
  },
  {
    id: "industrial",
    label: "Industrial",
    colors: { wall: "#E8E4DF", floor: "#696969", accent: "#B8860B" },
    prompt: "industrial loft interior, exposed brick, metal accents",
  },
  {
    id: "luxury",
    label: "Luxury",
    colors: { wall: "#F8F4EE", floor: "#2C1810", accent: "#D4AF37" },
    prompt: "luxury interior design, marble, gold accents, high-end finishes",
  },
];
```

When a style is selected:

1. Apply wall/floor colors to that room in the 3D view immediately
2. Optionally call Replicate API for an AI-generated room preview image

---

### 7. `src/api/generateRoomImage.js`

```javascript
export async function generateRoomImage(roomType, style, features) {
  const prompt = `${style.prompt}, ${roomType}, ${features.join(", ")}, 
    photorealistic interior design photo, wide angle, professional lighting, 
    8k resolution`;

  const response = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      Authorization: `Token ${import.meta.env.VITE_REPLICATE_API_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      version: "stability-ai/sdxl:39ed52f2319f9b548...",
      input: { prompt, negative_prompt: "blurry, low quality, distorted" },
    }),
  });

  const prediction = await response.json();
  // Poll for result
  return prediction;
}
```

---

### 8. `src/App.jsx` Layout

Split layout:

- **Left panel (35%)**:
  - HomeForge logo + tagline
  - Textarea for plain English input (auto-resize)
  - Example prompts (clickable chips):
    - "3BR farmhouse with open kitchen and wraparound porch"
    - "Modern 2BR condo with home office and rooftop deck"
    - "Luxury 4BR with pool, theater room, and chef's kitchen"
  - Generate button (with loading state)
  - Cost estimate panel (after generation)
  - Export / Share buttons

- **Right panel (65%)**:
  - 2D / 3D toggle (pill switcher, top right)
  - Animated transition between views (Framer Motion)
  - 2D: Konva floor plan canvas
  - 3D: R3F walkthrough canvas
  - Room info panel slides in from right when room is clicked

---

## UI / DESIGN DIRECTION

**Aesthetic: Refined Architectural Blueprint**

- **Color palette**:
  - Background: `#0F1117` (near-black)
  - Surface: `#1A1D26`
  - Primary accent: `#E8D5B0` (warm parchment — like blueprint paper)
  - Secondary accent: `#4A9EFF` (blueprint blue)
  - Text: `#F0EDE8`
  - Muted: `#6B7280`

- **Typography**:
  - Display: `'Playfair Display'` (Google Fonts) — for logo and headings
  - Mono: `'JetBrains Mono'` — for room dimensions and technical details
  - Body: `'DM Sans'` — for UI copy

- **Visual details**:
  - Subtle blueprint grid pattern as background texture (CSS `background-image`
    with repeating lines at 20px intervals, very low opacity)
  - Room boxes in 2D view styled like architectural drawing elements
  - Thin border strokes, not heavy shadows
  - Loading state: animated blueprint drawing effect (SVG stroke-dasharray animation)

- **Motion** (Framer Motion):
  - Input panel slides in on load
  - Generated floor plan fades in room by room with staggered delay
  - 2D ↔ 3D transition: flip card effect
  - Room selection: subtle scale-up + border highlight

---

## ENV VARIABLES NEEDED

Create a `.env.local` file:

```
VITE_ANTHROPIC_API_KEY=your_key_here
VITE_REPLICATE_API_TOKEN=your_token_here
```

---

## EXAMPLE PROMPTS TO TEST WITH

After building, verify these work end-to-end:

1. **Simple**: "3-bedroom 2-bathroom house with garage and backyard"
2. **Detailed**: "Open concept modern farmhouse: master suite with walk-in closet
   and ensuite, two kids bedrooms sharing a Jack-and-Jill bath, open kitchen with
   island flowing into dining and living, mudroom off garage, home office,
   sunroom off living"
3. **Luxury**: "5,000 sqft luxury home: grand entry foyer, chef's kitchen with
   butler's pantry, formal dining, great room with fireplace, master wing with
   spa bath and sitting room, 3 guest suites, home theater, wine cellar,
   3-car garage"

---

## BUILD ORDER — FOLLOW THIS SEQUENCE

1. `npm install` all dependencies
2. Create `.env.local` with API keys
3. Create `houseStore.js` — global state foundation
4. Create `parseHouse.js` — test it in isolation with console.log first
5. Create `roomLayout.js` — the auto-positioning algorithm
6. Build `App.jsx` skeleton — left/right layout, no logic yet
7. Build `InputPanel` — textarea + button + example chips
8. Wire generate button → parseHouse → store → console.log result
9. Build `FloorPlan2D` — render rooms from store data
10. Build `Walkthrough3D` — first just boxes, then add walls/doors
11. Build `StylePicker` — colors first, Replicate images optional
12. Build `CostPanel` and `ExportPanel`
13. Polish animations and UI details
14. Deploy to Vercel

---

## CRITICAL CONSTRAINTS

- **M1 Mac, 16GB RAM** — all GPU-heavy work (image generation) goes to cloud APIs
- No CUDA, no local ML models — everything AI runs via API calls
- Must work in browser — no Electron, no native modules
- Three.js scene must run smoothly on M1 integrated GPU — keep polygon count low
  (use `BoxGeometry` for walls, not custom meshes), max 50k triangles total
- Replicate image generation is optional/progressive — app must be fully functional
  without it
- The 2D floor plan must be the primary deliverable — 3D is enhancement

---

## SUCCESS CRITERIA

The build is complete when:

- [ ] User types a home description and clicks Generate
- [ ] A 2D floor plan appears with labeled rooms, correct relative sizing
- [ ] Switching to 3D shows a walkable first-person view of the house
- [ ] Clicking a room shows its name, size, and style picker
- [ ] Cost estimate appears in left panel
- [ ] Export to PDF works
- [ ] Everything runs on M1 MacBook without crashing

---

Start by reading the existing `buildinghouse/src/` structure, then
begin with Step 1 of the build order. Ask me before deleting any existing files.
