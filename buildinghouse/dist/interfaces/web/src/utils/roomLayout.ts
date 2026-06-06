import type { Room } from '../store/houseStore';

const PADDING = 2; // feet between rooms

export function autoLayoutRooms(rooms: Room[]): Room[] {
  if (!rooms || rooms.length === 0) return rooms;

  const placed = new Map<string, { x: number; y: number }>();
  const queue: Room[] = [];

  // Anchor = largest room
  const anchor = [...rooms].sort(
    (a, b) => b.width * b.height - a.width * a.height,
  )[0];
  placed.set(anchor.id, { x: 0, y: 0 });
  queue.push(anchor);

  type Pos = { x: number; y: number };
  type Ref = { x: number; y: number; width: number; height: number };

  const DIRECTIONS: Array<(r: Ref, n: Room) => Pos> = [
    (r) => ({ x: r.x + r.width + PADDING, y: r.y }),      // right
    (r) => ({ x: r.x, y: r.y + r.height + PADDING }),      // below
    (r, n) => ({ x: r.x - n.width - PADDING, y: r.y }),   // left
    (r, n) => ({ x: r.x, y: r.y - n.height - PADDING }),  // above
  ];

  function overlaps(pos: Pos, room: Room): boolean {
    for (const [id, p] of placed) {
      const pr = rooms.find((r) => r.id === id);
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
  const visited = new Set<string>([anchor.id]);

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentPos = placed.get(current.id)!;

    for (const connectedId of current.connects || []) {
      if (visited.has(connectedId) || !roomMap[connectedId]) continue;
      const neighbor = roomMap[connectedId];
      visited.add(connectedId);

      let placedOk = false;
      for (const dir of DIRECTIONS) {
        const pos = dir(
          { ...currentPos, width: current.width, height: current.height },
          neighbor,
        );
        if (!overlaps(pos, neighbor)) {
          placed.set(connectedId, pos);
          placedOk = true;
          break;
        }
      }

      if (!placedOk) {
        const maxX = Math.max(...[...placed.values()].map((p) => p.x)) + 30;
        placed.set(connectedId, { x: maxX, y: 0 });
      }

      queue.push(neighbor);
    }
  }

  // Place any unconnected rooms
  rooms.forEach((room) => {
    if (!placed.has(room.id)) {
      const maxY = Math.max(...[...placed.values()].map((p) => p.y)) + 30;
      placed.set(room.id, { x: 0, y: maxY });
    }
  });

  return rooms.map((r) => ({ ...r, ...placed.get(r.id) }));
}
