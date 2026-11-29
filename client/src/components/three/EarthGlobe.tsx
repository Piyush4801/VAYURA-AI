import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';
import { SceneFallback } from './SceneFallback';

export interface GlobeCityMarker {
  name: string;
  latitude: number;
  longitude: number;
  usAqi?: number;
  colorHex?: string;
}

function latLonToVec3(lat: number, lon: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

function GlobeMesh({
  markers,
  paused,
}: {
  markers: GlobeCityMarker[];
  paused: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!paused && groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.35, -1.2, 0]}>
      <mesh>
        <sphereGeometry args={[2, 36, 36]} />
        <meshStandardMaterial color="#166534" roughness={0.75} metalness={0.1} />
      </mesh>
      <mesh>
        <sphereGeometry args={[2.08, 32, 32]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.14} side={THREE.BackSide} />
      </mesh>

      {markers.map((m) => {
        const pos = latLonToVec3(m.latitude, m.longitude, 2.04);
        return (
          <group key={m.name} position={pos}>
            <mesh>
              <sphereGeometry args={[0.06, 10, 10]} />
              <meshBasicMaterial color={m.colorHex || '#FDE047'} />
            </mesh>
            <Html distanceFactor={8}>
              <div className="whitespace-nowrap rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {m.name}
                {m.usAqi !== undefined ? ` (${m.usAqi})` : ''}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export function EarthGlobe({ markers }: { markers: GlobeCityMarker[] }) {
  const { perf, webglSupported, lowGraphicsMode, prefersReducedMotion } = useAirQualityScene();

  if (!webglSupported || lowGraphicsMode) {
    return (
      <SceneFallback
        title="3D Globe (2D Map Active)"
        subtitle="Use the interactive OpenStreetMap view above to compare supported cities."
      />
    );
  }

  return (
    <div className="h-[300px] w-full overflow-hidden rounded-2xl bg-[#0B120E]">
      <Canvas dpr={perf.dpr} camera={{ position: [0, 0, 5.4], fov: 42 }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[6, 5, 5]} intensity={1.2} />
        <GlobeMesh markers={markers} paused={prefersReducedMotion} />
        <OrbitControls enableZoom={false} enablePan={false} />
      </Canvas>
    </div>
  );
}
