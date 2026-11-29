export function CityRoads() {
  const streetLights = [
    [-7, -1.2],
    [-2.5, -1.2],
    [2.5, -1.2],
    [7, -1.2],
    [-1.2, -7],
    [-1.2, 2.5],
    [-1.2, 7],
  ];

  return (
    <group>
      {/* East-West Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <planeGeometry args={[24, 2.2]} />
        <meshStandardMaterial color="#27302B" roughness={0.9} />
      </mesh>
      {/* North-South Avenue */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <planeGeometry args={[2.2, 24]} />
        <meshStandardMaterial color="#27302B" roughness={0.9} />
      </mesh>

      {/* Center Lane Markings */}
      {[-8, -5, -2, 2, 5, 8].map((pos) => (
        <group key={pos}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.02, 0]}>
            <planeGeometry args={[1.1, 0.1]} />
            <meshStandardMaterial color="#E2E8E5" />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, pos]}>
            <planeGeometry args={[0.1, 1.1]} />
            <meshStandardMaterial color="#E2E8E5" />
          </mesh>
        </group>
      ))}

      {/* Streetlights */}
      {streetLights.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.65, 0]}>
            <cylinderGeometry args={[0.03, 0.04, 1.3, 8]} />
            <meshStandardMaterial color="#475569" />
          </mesh>
          <mesh position={[0, 1.32, 0]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              color="#FEF08A"
              emissive="#FDE047"
              emissiveIntensity={0.7}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
