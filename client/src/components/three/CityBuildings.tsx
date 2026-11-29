import { useMemo } from 'react';

interface BuildingSpec {
  x: number;
  z: number;
  w: number;
  h: number;
  d: number;
  color: string;
  isResidential?: boolean;
}

const BUILDINGS: BuildingSpec[] = [
  // Modern urban core
  { x: -4.2, z: -4.2, w: 2.1, h: 5.5, d: 2.1, color: '#334155' },
  { x: -1.4, z: -4.5, w: 1.8, h: 7.2, d: 1.8, color: '#1E293B' },
  { x: 1.6, z: -4.2, w: 2.2, h: 4.8, d: 2.0, color: '#475569' },
  { x: 4.5, z: -4.0, w: 1.9, h: 6.1, d: 1.9, color: '#334155' },
  { x: -4.6, z: -1.4, w: 2.0, h: 4.0, d: 1.8, color: '#475569' },
  { x: 4.6, z: -1.3, w: 2.0, h: 5.0, d: 2.0, color: '#1E293B' },
  // Residential neighborhood
  { x: -4.8, z: 3.6, w: 1.5, h: 1.6, d: 1.4, color: '#F1F5F9', isResidential: true },
  { x: -2.4, z: 3.8, w: 1.6, h: 1.8, d: 1.4, color: '#E2E8F0', isResidential: true },
  { x: -4.6, z: 6.0, w: 1.5, h: 1.5, d: 1.4, color: '#F8FAF9', isResidential: true },
  { x: -2.2, z: 6.1, w: 1.7, h: 1.7, d: 1.5, color: '#E2E8F0', isResidential: true },
  // Mid-rise apartments
  { x: 3.6, z: 3.8, w: 2.0, h: 3.2, d: 1.8, color: '#64748B' },
  { x: 6.0, z: 4.2, w: 1.8, h: 2.6, d: 1.8, color: '#475569' },
  { x: 4.2, z: 6.4, w: 2.1, h: 2.9, d: 1.7, color: '#64748B' },
];

export function CityBuildings() {
  const items = useMemo(() => BUILDINGS, []);

  return (
    <group>
      {/* Ground Base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[24, 24, 0.1]} />
        <meshStandardMaterial color="#D1DDD6" roughness={0.95} />
      </mesh>

      {items.map((b, idx) => (
        <group key={idx} position={[b.x, 0, b.z]}>
          <mesh position={[0, b.h / 2, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, b.h, b.d]} />
            <meshStandardMaterial color={b.color} roughness={0.65} metalness={0.1} />
          </mesh>

          {b.isResidential ? (
            <mesh position={[0, b.h + 0.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
              <coneGeometry args={[b.w * 0.78, 0.85, 4]} />
              <meshStandardMaterial color="#166534" roughness={0.8} />
            </mesh>
          ) : (
            <mesh position={[0, b.h + 0.12, 0]}>
              <boxGeometry args={[b.w * 0.72, 0.24, b.d * 0.72]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.25} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}
