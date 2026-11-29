import { useMemo } from 'react';

const TREE_POSITIONS: Array<[number, number, number]> = [
  [-6.8, 0, -6.5],
  [-7.5, 0, -5.0],
  [-6.2, 0, 2.2],
  [-7.4, 0, 4.5],
  [2.2, 0, 2.3],
  [2.6, 0, 5.2],
  [6.8, 0, -6.4],
  [7.4, 0, -2.6],
  [7.2, 0, 2.2],
  [0.2, 0, 7.6],
  [-6.4, 0, 7.2],
  [6.6, 0, 7.0],
];

export function CityVegetation() {
  const trees = useMemo(() => TREE_POSITIONS, []);

  return (
    <group>
      {/* Central Park Patch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.6, 0.005, 2.5]} receiveShadow>
        <planeGeometry args={[2.8, 2.6]} />
        <meshStandardMaterial color="#86EFAC" roughness={0.95} />
      </mesh>

      {trees.map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.1, 0.7, 7]} />
            <meshStandardMaterial color="#78350F" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.95, 0]} castShadow>
            <coneGeometry args={[0.42, 1.0, 8]} />
            <meshStandardMaterial color={idx % 2 === 0 ? '#166534' : '#15803D'} roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
