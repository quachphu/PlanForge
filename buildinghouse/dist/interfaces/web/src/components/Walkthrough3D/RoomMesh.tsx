import { useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { Room } from '../../store/houseStore';
import { getFloorColor, getWallColor, WALL_HEIGHT, DOOR_WIDTH, DOOR_HEIGHT } from '../../utils/threeBuilder';

interface Props {
  room: Room;
  rooms: Room[];
  styleOverride?: string;
  isSelected: boolean;
}

export function RoomMesh({ room, rooms, styleOverride, isSelected }: Props) {
  const wallColor = getWallColor(room, styleOverride);
  const floorColor = getFloorColor(room, styleOverride);

  const w = room.width;
  const d = room.height; // depth in Z
  const h = WALL_HEIGHT;
  const cx = room.x + w / 2;
  const cz = room.y + d / 2;

  const connectedRooms = useMemo(
    () => rooms.filter((r) => room.connects.includes(r.id)),
    [rooms, room.connects],
  );

  const wallMat = useMemo(
    () => new THREE.MeshLambertMaterial({ color: wallColor, side: THREE.BackSide }),
    [wallColor],
  );
  const floorMat = useMemo(
    () => new THREE.MeshLambertMaterial({ color: floorColor }),
    [floorColor],
  );
  const ceilMat = useMemo(
    () => new THREE.MeshLambertMaterial({ color: '#F5F5F0' }),
    [],
  );

  return (
    <group position={[cx, 0, cz]}>
      {/* Floor */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
        receiveShadow
        material={floorMat}
      >
        <planeGeometry args={[w, d]} />
      </mesh>

      {/* Ceiling */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, h, 0]} material={ceilMat}>
        <planeGeometry args={[w, d]} />
      </mesh>

      {/* Walls — single box with BackSide, gives all 4 walls + interior feel */}
      <mesh position={[0, h / 2, 0]} receiveShadow material={wallMat}>
        <boxGeometry args={[w, h, d]} />
      </mesh>

      {/* Door openings — cut visual gaps in floor for connected rooms */}
      {connectedRooms.map((other) => {
        const doorPos = getDoorPosition(room, other);
        if (!doorPos) return null;
        return (
          <DoorOpening key={`door-${other.id}`} {...doorPos} wallColor={wallColor} />
        );
      })}

      {/* Room label */}
      <Html
        position={[0, h - 0.3, 0]}
        center
        distanceFactor={12}
        occlude={false}
      >
        <div
          style={{
            background: 'rgba(15,17,23,0.75)',
            backdropFilter: 'blur(4px)',
            border: `1px solid ${isSelected ? '#E8D5B0' : 'rgba(255,255,255,0.12)'}`,
            borderRadius: 6,
            padding: '4px 10px',
            color: isSelected ? '#E8D5B0' : '#F0EDE8',
            fontFamily: "'JetBrains Mono', monospace",
            fontSize: 11,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            pointerEvents: 'none',
          }}
        >
          {room.name}
        </div>
      </Html>
    </group>
  );
}

interface DoorPos {
  position: [number, number, number];
  rotation: [number, number, number];
  isHorizontal: boolean;
}

function getDoorPosition(room: Room, other: Room): DoorPos | null {
  const rCx = room.x + room.width / 2;
  const rCz = room.y + room.height / 2;
  const oCx = other.x + other.width / 2;
  const oCz = other.y + other.height / 2;

  // Relative to room center
  const dx = oCx - rCx;
  const dz = oCz - rCz;

  if (Math.abs(dx) > Math.abs(dz)) {
    // Door on east or west wall
    const side = dx > 0 ? room.width / 2 : -room.width / 2;
    return {
      position: [side, DOOR_HEIGHT / 2, 0],
      rotation: [0, Math.PI / 2, 0],
      isHorizontal: false,
    };
  } else {
    // Door on north or south wall
    const side = dz > 0 ? room.height / 2 : -room.height / 2;
    return {
      position: [0, DOOR_HEIGHT / 2, side],
      rotation: [0, 0, 0],
      isHorizontal: true,
    };
  }
}

function DoorOpening({
  position,
  rotation,
  wallColor,
}: DoorPos & { wallColor: string }) {
  // Visual door frame — a slightly lighter box placed at the opening
  return (
    <mesh position={position} rotation={rotation as any}>
      <boxGeometry args={[DOOR_WIDTH, DOOR_HEIGHT, 0.2]} />
      <meshLambertMaterial color="#1A1D26" transparent opacity={0.8} />
    </mesh>
  );
}
