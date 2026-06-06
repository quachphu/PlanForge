import Anthropic from '@anthropic-ai/sdk';
import type { HouseData } from '../store/houseStore';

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
- estimatedCost: use $150-250/sqft range depending on style
- type must be one of: living, kitchen, dining, bedroom, master_bedroom, bathroom, master_bathroom, garage, hallway, office, laundry, sunroom, basement, attic, entry, patio, mudroom, utility`;

export async function parseHouse(userPrompt: string): Promise<HouseData> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-5',
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userPrompt }],
  });

  const raw = (message.content[0] as { text: string }).text.trim();
  const clean = raw
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();
  return JSON.parse(clean) as HouseData;
}
