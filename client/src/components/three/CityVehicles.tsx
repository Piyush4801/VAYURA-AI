import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function CityVehicles({
  paused = false,
  carCount = 6,
  busCount = 2,
}: {
  paused?: boolean;
  carCount?: number;
  busCount?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);

  useFrame((_, delta) => {
    if (paused || !groupRef.current) return;
    timeRef.current += delta;
    const t = timeRef.current;

    groupRef.current.children.forEach((child, idx) => {
      const axis = idx % 2 === 0 ? 'x' : 'z';
      const dir = idx % 4 < 2 ? 1 : -1;
      const speed = idx < busCount ? 1.4 : 2.2;
      const offset = (idx * 3.1) % 18;
      const pos = (((t * speed + offset) % 20) - 10) * dir;

      if (axis === 'x') {
        child.position.set(pos, 0.18, dir > 0 ? 0.52 : -0.52);
        child.rotation.y = dir > 0 ? 0 : Math.PI;
      } else {
        child.position.set(dir > 0 ? -0.52 : 0.52, 0.18, pos);
        child.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
      }
    });
  });

  const totalVehicles = carCount + busCount;

  return (
    <group ref={groupRef}>
      {Array.from({ length: totalVehicles }).map((_, idx) => {
        const isBus = idx < busCount;
        return (
          <group key={idx}>
            <mesh castShadow>
              <boxGeometry args={isBus ? [1.25, 0.42, 0.48] : [0.7, 0.28, 0.38]} />
              <meshStandardMaterial
                color={isBus ? '#10B981' : idx % 3 === 0 ? '#F8FAF9' : '#64748B'}
                roughness={0.5}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
