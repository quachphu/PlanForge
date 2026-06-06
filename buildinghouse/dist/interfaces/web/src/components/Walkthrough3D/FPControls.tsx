import { useEffect, useRef } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { PointerLockControls } from '@react-three/drei';
import * as THREE from 'three';

interface Props {
  onLockChange?: (locked: boolean) => void;
}

const SPEED = 6;
const keys = new Set<string>();

export function FPControls({ onLockChange }: Props) {
  const { camera, gl } = useThree();
  const controlsRef = useRef<any>(null);
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keys.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const onLock = () => onLockChange?.(true);
    const onUnlock = () => {
      onLockChange?.(false);
      keys.clear();
    };

    controls.addEventListener('lock', onLock);
    controls.addEventListener('unlock', onUnlock);
    return () => {
      controls.removeEventListener('lock', onLock);
      controls.removeEventListener('unlock', onUnlock);
    };
  }, [onLockChange]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls?.isLocked) return;

    const forward = keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0;
    const backward = keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0;
    const left = keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0;
    const right = keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0;

    direction.current.set(right - left, 0, backward - forward).normalize();

    if (direction.current.lengthSq() > 0) {
      velocity.current.copy(direction.current).multiplyScalar(SPEED * delta);
      controls.moveRight(velocity.current.x);
      controls.moveForward(-velocity.current.z);
    }

    // Keep camera at eye level
    camera.position.y = 1.6;
  });

  return <PointerLockControls ref={controlsRef} args={[camera, gl.domElement]} />;
}
