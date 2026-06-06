import { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Group, Arc, Line, Arrow } from 'react-konva';
import { motion } from 'framer-motion';
import useHouseStore from '../../store/houseStore';
import type { Room } from '../../store/houseStore';

const SCALE = 10; // 1 foot = 10px

const ROOM_COLORS: Record<string, string> = {
  living:          '#4A7C59',
  kitchen:         '#B87333',
  dining:          '#7A6A50',
  bedroom:         '#4A6FA5',
  master_bedroom:  '#2E4F7A',
  bathroom:        '#4A8080',
  master_bathroom: '#2E6060',
  garage:          '#6B7280',
  hallway:         '#8B7355',
  office:          '#5A4F3E',
  laundry:         '#5A6870',
  sunroom:         '#7A7030',
  entry:           '#6A5A48',
  mudroom:         '#5A5248',
  patio:           '#5A5850',
  basement:        '#4A4A55',
  attic:           '#6A5A4A',
  utility:         '#5A5A60',
  default:         '#4A5568',
};

function getRoomColor(type: string): string {
  return ROOM_COLORS[type] ?? ROOM_COLORS.default;
}

interface FloorPlan2DProps {
  containerWidth: number;
  containerHeight: number;
}

export function FloorPlan2D({ containerWidth, containerHeight }: FloorPlan2DProps) {
  const { houseData, roomPositions, updateRoomPosition, selectedRoomId, setSelectedRoomId } = useHouseStore();
  const stageRef = useRef<any>(null);
  const [stageScale, setStageScale] = useState(1);
  const [stagePos, setStagePos] = useState({ x: 40, y: 40 });

  const rooms = houseData?.house.rooms ?? [];

  // Fit all rooms into the viewport on first render
  useEffect(() => {
    if (rooms.length === 0 || containerWidth === 0) return;
    const positions = rooms.map((r) => {
      const pos = roomPositions[r.id] ?? { x: r.x, y: r.y };
      return pos;
    });
    const xs = rooms.map((r, i) => positions[i].x * SCALE);
    const ys = rooms.map((r, i) => positions[i].y * SCALE);
    const widths = rooms.map((r) => r.width * SCALE);
    const heights = rooms.map((r) => r.height * SCALE);

    const minX = Math.min(...xs);
    const minY = Math.min(...ys);
    const maxX = Math.max(...xs.map((x, i) => x + widths[i]));
    const maxY = Math.max(...ys.map((y, i) => y + heights[i]));

    const contentW = maxX - minX + 80;
    const contentH = maxY - minY + 80;
    const scale = Math.min(
      (containerWidth - 80) / contentW,
      (containerHeight - 80) / contentH,
      1.2,
    );
    setStageScale(scale);
    setStagePos({
      x: (containerWidth - contentW * scale) / 2 + 40 * scale - minX * scale,
      y: (containerHeight - contentH * scale) / 2 + 40 * scale - minY * scale,
    });
  }, [houseData, containerWidth, containerHeight]);

  function handleWheel(e: any) {
    e.evt.preventDefault();
    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePoint = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const direction = e.evt.deltaY > 0 ? -1 : 1;
    const newScale = Math.max(0.2, Math.min(3, oldScale + direction * 0.08));
    setStageScale(newScale);
    setStagePos({
      x: pointer.x - mousePoint.x * newScale,
      y: pointer.y - mousePoint.y * newScale,
    });
  }

  if (rooms.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="text-4xl opacity-20">📐</div>
          <p className="text-sm text-[#4B5563] font-mono">
            Describe your home to generate a floor plan
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full h-full"
    >
      <Stage
        ref={stageRef}
        width={containerWidth}
        height={containerHeight}
        scaleX={stageScale}
        scaleY={stageScale}
        x={stagePos.x}
        y={stagePos.y}
        onWheel={handleWheel}
        draggable
        onDragMove={(e) => {
          const stage = e.target.getStage();
          if (stage) setStagePos({ x: stage.x(), y: stage.y() });
        }}
        onClick={(e) => {
          if (e.target === e.target.getStage()) setSelectedRoomId(null);
        }}
      >
        <Layer>
          {/* Connection lines (doors) */}
          {rooms.map((room) =>
            (room.connects || []).map((connId) => {
              const other = rooms.find((r) => r.id === connId);
              if (!other || connId < room.id) return null;
              const posA = roomPositions[room.id] ?? { x: room.x, y: room.y };
              const posB = roomPositions[other.id] ?? { x: other.x, y: other.y };
              const ax = (posA.x + room.width / 2) * SCALE;
              const ay = (posA.y + room.height / 2) * SCALE;
              const bx = (posB.x + other.width / 2) * SCALE;
              const by = (posB.y + other.height / 2) * SCALE;
              return (
                <Line
                  key={`${room.id}-${connId}`}
                  points={[ax, ay, bx, by]}
                  stroke="#4A9EFF"
                  strokeWidth={1 / stageScale}
                  opacity={0.25}
                  dash={[6 / stageScale, 4 / stageScale]}
                />
              );
            }),
          )}

          {/* Rooms */}
          {rooms.map((room, i) => (
            <RoomBox
              key={room.id}
              room={room}
              index={i}
              isSelected={selectedRoomId === room.id}
              stageScale={stageScale}
              onSelect={() => setSelectedRoomId(room.id)}
              onDragEnd={(x, y) => updateRoomPosition(room.id, x / SCALE, y / SCALE)}
              position={roomPositions[room.id] ?? { x: room.x, y: room.y }}
            />
          ))}

          {/* Compass */}
          <CompassRose x={30} y={containerHeight / stageScale - 60} />

          {/* Scale bar */}
          <ScaleBar
            x={30}
            y={containerHeight / stageScale - 30}
            stageScale={stageScale}
          />
        </Layer>
      </Stage>
    </motion.div>
  );
}

interface RoomBoxProps {
  room: Room;
  index: number;
  isSelected: boolean;
  stageScale: number;
  position: { x: number; y: number };
  onSelect: () => void;
  onDragEnd: (x: number, y: number) => void;
}

function RoomBox({ room, isSelected, stageScale, position, onSelect, onDragEnd }: RoomBoxProps) {
  const color = getRoomColor(room.type);
  const px = position.x * SCALE;
  const py = position.y * SCALE;
  const w = room.width * SCALE;
  const h = room.height * SCALE;

  const strokeW = (isSelected ? 2.5 : 1.5) / stageScale;
  const fontSize = Math.max(7, Math.min(11, (w / 8))) / stageScale;
  const dimFontSize = Math.max(6, Math.min(9, (w / 10))) / stageScale;

  return (
    <Group
      x={px}
      y={py}
      draggable
      onClick={onSelect}
      onDragEnd={(e) => onDragEnd(e.target.x(), e.target.y())}
    >
      {/* Room fill */}
      <Rect
        width={w}
        height={h}
        fill={color}
        opacity={isSelected ? 0.85 : 0.65}
        stroke={isSelected ? '#E8D5B0' : '#4A9EFF'}
        strokeWidth={strokeW}
        cornerRadius={2 / stageScale}
      />

      {/* Hatch pattern for selected */}
      {isSelected && (
        <Rect
          width={w}
          height={h}
          fillPatternImage={createHatchCanvas()}
          opacity={0.15}
          cornerRadius={2 / stageScale}
        />
      )}

      {/* Room name */}
      <Text
        text={room.name}
        width={w}
        align="center"
        y={h / 2 - fontSize - dimFontSize * 0.8}
        fontSize={fontSize}
        fontFamily="'JetBrains Mono', monospace"
        fontStyle="600"
        fill="#F0EDE8"
        opacity={0.95}
      />

      {/* Dimensions */}
      <Text
        text={`${room.width}′ × ${room.height}′`}
        width={w}
        align="center"
        y={h / 2 + 2 / stageScale}
        fontSize={dimFontSize}
        fontFamily="'JetBrains Mono', monospace"
        fill="#F0EDE8"
        opacity={0.6}
      />

      {/* Sq ft */}
      <Text
        text={`${room.width * room.height} sqft`}
        width={w}
        align="center"
        y={h / 2 + dimFontSize * 1.4 + 2 / stageScale}
        fontSize={dimFontSize * 0.85}
        fontFamily="'JetBrains Mono', monospace"
        fill="#E8D5B0"
        opacity={0.45}
      />

      {/* Door arc on first connection */}
      {room.connects?.[0] && (
        <Arc
          x={4 / stageScale}
          y={4 / stageScale}
          innerRadius={0}
          outerRadius={14 / stageScale}
          angle={90}
          fill="none"
          stroke="#4A9EFF"
          strokeWidth={1 / stageScale}
          opacity={0.5}
        />
      )}
    </Group>
  );
}

let hatchCanvas: HTMLCanvasElement | null = null;
function createHatchCanvas() {
  if (hatchCanvas) return hatchCanvas;
  const c = document.createElement('canvas');
  c.width = 8; c.height = 8;
  const ctx = c.getContext('2d')!;
  ctx.strokeStyle = '#E8D5B0';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(0, 8); ctx.lineTo(8, 0);
  ctx.stroke();
  hatchCanvas = c;
  return c;
}

function CompassRose({ x, y }: { x: number; y: number }) {
  return (
    <Group x={x} y={y}>
      <Arrow points={[0, 12, 0, 0]} fill="#E8D5B0" stroke="#E8D5B0" strokeWidth={1} pointerLength={6} pointerWidth={5} />
      <Text text="N" x={-4} y={14} fontSize={9} fill="#E8D5B0" opacity={0.7} fontFamily="monospace" />
    </Group>
  );
}

function ScaleBar({ x, y, stageScale }: { x: number; y: number; stageScale: number }) {
  const barPx = 50 * SCALE; // 50 feet
  return (
    <Group x={x} y={y}>
      <Line points={[0, 0, barPx, 0]} stroke="#E8D5B0" strokeWidth={1.5} opacity={0.4} />
      <Line points={[0, -4, 0, 4]} stroke="#E8D5B0" strokeWidth={1} opacity={0.4} />
      <Line points={[barPx, -4, barPx, 4]} stroke="#E8D5B0" strokeWidth={1} opacity={0.4} />
      <Text text="50 ft" x={barPx / 2 - 12} y={6} fontSize={8} fill="#E8D5B0" opacity={0.5} fontFamily="monospace" />
    </Group>
  );
}
