import { create } from 'zustand';

export type RoomType =
  | 'living' | 'kitchen' | 'dining' | 'bedroom' | 'master_bedroom'
  | 'bathroom' | 'master_bathroom' | 'garage' | 'hallway' | 'office'
  | 'laundry' | 'sunroom' | 'basement' | 'attic' | 'entry' | 'patio'
  | 'mudroom' | 'utility';

export interface Room {
  id: string;
  name: string;
  type: RoomType;
  width: number;
  height: number;
  x: number;
  y: number;
  rotation: number;
  connects: string[];
  features: string[];
  style: string | null;
}

export interface HouseData {
  house: {
    style: string;
    totalSqFt: number;
    stories: number;
    description: string;
    rooms: Room[];
    exteriorFeatures: string[];
    estimatedCost: { low: number; high: number; currency: string };
  };
}

export type ViewMode = '2d' | '3d';

interface HouseStore {
  // Input
  userPrompt: string;
  setUserPrompt: (text: string) => void;

  // Generation state
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
  error: string | null;
  setError: (e: string | null) => void;

  // House data
  houseData: HouseData | null;
  setHouseData: (data: HouseData) => void;

  // View mode
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;

  // Selected room
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;

  // Room positions (draggable in 2D)
  roomPositions: Record<string, { x: number; y: number }>;
  updateRoomPosition: (id: string, x: number, y: number) => void;

  // Room styles
  roomStyles: Record<string, string>;
  setRoomStyle: (id: string, style: string) => void;

  // Room preview images from Replicate
  roomImages: Record<string, string>;
  setRoomImage: (id: string, url: string) => void;

  // Reset
  reset: () => void;
}

const useHouseStore = create<HouseStore>((set) => ({
  userPrompt: '',
  setUserPrompt: (text) => set({ userPrompt: text }),

  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),
  error: null,
  setError: (e) => set({ error: e }),

  houseData: null,
  setHouseData: (data) => set({ houseData: data }),

  viewMode: '2d',
  setViewMode: (mode) => set({ viewMode: mode }),

  selectedRoomId: null,
  setSelectedRoomId: (id) => set({ selectedRoomId: id }),

  roomPositions: {},
  updateRoomPosition: (id, x, y) =>
    set((state) => ({
      roomPositions: { ...state.roomPositions, [id]: { x, y } },
    })),

  roomStyles: {},
  setRoomStyle: (id, style) =>
    set((state) => ({
      roomStyles: { ...state.roomStyles, [id]: style },
    })),

  roomImages: {},
  setRoomImage: (id, url) =>
    set((state) => ({
      roomImages: { ...state.roomImages, [id]: url },
    })),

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
