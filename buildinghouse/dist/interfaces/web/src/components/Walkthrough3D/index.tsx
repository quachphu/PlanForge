import { useRef, useEffect, useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { PointerLockControls, Html, Sky } from '@react-three/drei';
import * as THREE from 'three';
import { motion } from 'framer-motion';
import useHouseStore from '../../store/houseStore';
import type { Room } from '../../store/houseStore';
import { getFloorColor, getWallColor, WALL_HEIGHT } from '../../utils/threeBuilder';
import { RoomMesh } from './RoomMesh';
import { FPControls } from './FPControls';

export function Walkthrough3D() {
  const { houseData, selectedRoomId, roomStyles } = useHouseStore();
  const [locked, setLocked] = useState(false);
  const rooms = houseData?.house.rooms ?? [];

  if (rooms.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="text-4xl opacity-20">🏠</div>
          <p className="text-sm text-[#4B5563] font-mono">Generate a floor plan first</p>
        </div>
      </div>
    );
  }

  // Start camera at center of first room
  const startRoom = rooms[0];
  const startX = (startRoom.x + startRoom.width / 2);
  const startZ = (startRoom.y + startRoom.height / 2);

  return (
    <div className="relative w-full h-full">
      <Canvas
        camera={{ position: [startX, 1.6, startZ], fov: 75, near: 0.1, far: 500 }}
        shadows
        gl={{ antialias: true }}
      >
        <Suspense fallback={null}>
          <Scene rooms={rooms} roomStyles={roomStyles} selectedRoomId={selectedRoomId} />
          <FPControls onLockChange={setLocked} />
        </Suspense>
      </Canvas>

      {/* Click to start overlay */}
      {!locked && (
        <div
          className="absolute inset-0 flex items-center justify-center bg-black/60 cursor-pointer"
          onClick={() => {
            const canvas = document.querySelector('canvas');
            canvas?.requestPointerLock();
          }}
        >
          <div className="text-center space-y-3">
            <div className="text-2xl">👁️</div>
            <p className="text-sm text-[#E8D5B0] font-mono">Click to enter walkthrough</p>
            <p className="text-xs text-[#6B7280] font-mono">WASD to move · Mouse to look · ESC to exit</p>
          </div>
        </div>
      )}

      {/* Crosshair */}
      {locked && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative">
            <div className="absolute -top-3 left-1/2 -translate-x-px w-px h-6 bg-white/50" />
            <div className="absolute -left-3 top-1/2 -translate-y-px h-px w-6 bg-white/50" />
          </div>
        </div>
      )}

      {/* Controls hint */}
      {locked && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 pointer-events-none">
          {['W', 'A', 'S', 'D'].map((k) => (
            <div key={k} className="w-8 h-8 flex items-center justify-center bg-black/60 border border-white/20 rounded text-xs font-mono text-white/70">
              {k}
            </div>
          ))}
          <div className="flex items-center ml-2 text-xs font-mono text-white/40">ESC to exit</div>
        </div>
      )}
    </div>
  );
}

function Scene({
  rooms,
  roomStyles,
  selectedRoomId,
}: {
  rooms: Room[];
  roomStyles: Record<string, string>;
  selectedRoomId: string | null;
}) {
  return (
    <>
      <ambientLight intensity={0.5} color="#FFF8F0" />
      <directionalLight
        position={[20, 30, 20]}
        intensity={0.8}
        color="#FFF4E0"
        castShadow
        shadow-mapSize={[2048, 2048]}
      />

      {/* Per-room warm point lights */}
      {rooms.map((room) => (
        <pointLight
          key={`light-${room.id}`}
          position={[
            room.x + room.width / 2,
            WALL_HEIGHT - 0.5,
            room.y + room.height / 2,
          ]}
          intensity={0.6}
          color="#FFE8C8"
          distance={Math.max(room.width, room.height) * 2.5}
          decay={2}
        />
      ))}

      {/* Room meshes */}
      {rooms.map((room) => (
        <RoomMesh
          key={room.id}
          room={room}
          rooms={rooms}
          styleOverride={roomStyles[room.id]}
          isSelected={selectedRoomId === room.id}
        />
      ))}
    </>
  );
}
