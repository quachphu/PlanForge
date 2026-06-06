import type { Room } from '../store/houseStore';

export const SCALE = 1; // 1 foot = 1 Three.js unit
export const WALL_HEIGHT = 9; // feet
export const DOOR_WIDTH = 3;
export const DOOR_HEIGHT = 7;

export interface WallSegment {
  x: number; z: number; length: number; isHorizontal: boolean; hasDoor: boolean;
}

/** Room type → floor material color */
export const FLOOR_COLORS: Record<string, string> = {
  living:          '#C4A882',
  kitchen:         '#A89070',
  dining:          '#C4A882',
  bedroom:         '#B8A898',
  master_bedroom:  '#B8A898',
  bathroom:        '#E0DDD8',
  master_bathroom: '#E0DDD8',
  garage:          '#909090',
  hallway:         '#C8C0B0',
  office:          '#B4A890',
  laundry:         '#D0CCC8',
  sunroom:         '#C8B890',
  entry:           '#C0B8A8',
  mudroom:         '#B8B0A0',
  patio:           '#A8A098',
  default:         '#C4B89A',
};

/** Room type → wall paint color */
export const WALL_COLORS: Record<string, string> = {
  living:          '#F2EDE6',
  kitchen:         '#F5F0E8',
  dining:          '#EDE8E0',
  bedroom:         '#EAE6E0',
  master_bedroom:  '#EDE8E3',
  bathroom:        '#F0EFED',
  master_bathroom: '#F0EFED',
  garage:          '#D8D8D8',
  hallway:         '#EDEAE4',
  office:          '#E8E4DC',
  sunroom:         '#F2EEE6',
  default:         '#F0EDE6',
};

export function getFloorColor(room: Room, styleOverride?: string): string {
  if (styleOverride === 'modern')     return '#8C7B6B';
  if (styleOverride === 'luxury')     return '#2C1810';
  if (styleOverride === 'industrial') return '#696969';
  return FLOOR_COLORS[room.type] ?? FLOOR_COLORS.default;
}

export function getWallColor(room: Room, styleOverride?: string): string {
  if (styleOverride === 'modern')     return '#F5F5F0';
  if (styleOverride === 'farmhouse')  return '#FEFEF8';
  if (styleOverride === 'midcentury') return '#FFF8E7';
  if (styleOverride === 'industrial') return '#E8E4DF';
  if (styleOverride === 'luxury')     return '#F8F4EE';
  return WALL_COLORS[room.type] ?? WALL_COLORS.default;
}

/** Find rooms that share a wall so we can cut door openings */
export function findSharedWalls(rooms: Room[]): Map<string, Set<string>> {
  const roomMap = Object.fromEntries(rooms.map((r) => [r.id, r]));
  const connections = new Map<string, Set<string>>();

  rooms.forEach((room) => {
    (room.connects || []).forEach((otherId) => {
      if (!roomMap[otherId]) return;
      const key = [room.id, otherId].sort().join('|');
      if (!connections.has(key)) connections.set(key, new Set([room.id, otherId]));
    });
  });

  return connections;
}
