import { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export function CameraController({
  enableOrbit = true,
  resetSignal = 0,
  defaultPosition = [13, 10, 13],
  target = [0, 1, 0],
}: {
  enableOrbit?: boolean;
  resetSignal?: number;
  defaultPosition?: [number, number, number];
  target?: [number, number, number];
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  useEffect(() => {
    if (resetSignal > 0) {
      camera.position.set(...defaultPosition);
      if (controlsRef.current) {
        controlsRef.current.target.set(...target);
        controlsRef.current.update();
      }
    }
  }, [resetSignal, camera, defaultPosition, target]);

  if (!enableOrbit) return null;

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.08}
      minDistance={6}
      maxDistance={28}
      maxPolarAngle={Math.PI / 2.15}
      target={target}
    />
  );
}
