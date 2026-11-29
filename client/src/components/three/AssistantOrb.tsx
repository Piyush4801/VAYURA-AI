import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';

export type OrbState = 'idle' | 'typing' | 'processing' | 'done' | 'error';

function AnimatedOrbMesh({ state }: { state: OrbState }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const speed = state === 'processing' ? 3.2 : state === 'typing' ? 1.8 : 0.8;
    const amp = state === 'processing' ? 0.08 : 0.03;
    const scale = 1 + Math.sin(t * speed) * amp;
    meshRef.current.scale.setScalar(scale);
    meshRef.current.rotation.y = t * 0.4;
  });

  const color =
    state === 'error'
      ? '#EF4444'
      : state === 'processing'
      ? '#10B981'
      : state === 'done'
      ? '#166534'
      : '#34D399';

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.1, 2]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={state === 'processing' ? 0.55 : 0.25}
        wireframe={state === 'processing'}
        roughness={0.35}
        metalness={0.2}
      />
    </mesh>
  );
}

export function AssistantOrb({ state }: { state: OrbState }) {
  const { webglSupported, lowGraphicsMode, prefersReducedMotion } = useAirQualityScene();

  if (!webglSupported || lowGraphicsMode || prefersReducedMotion) {
    return (
      <div
        className={`h-10 w-10 rounded-full border-2 transition-colors ${
          state === 'processing'
            ? 'animate-pulse border-[#10B981] bg-[#10B981]/20'
            : state === 'error'
            ? 'border-red-500 bg-red-500/20'
            : 'border-[#166534] bg-[#166534]/15'
        }`}
        aria-hidden="true"
      />
    );
  }

  return (
    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full" aria-hidden="true">
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 3.2], fov: 40 }}>
        <ambientLight intensity={0.8} />
        <directionalLight position={[3, 4, 5]} intensity={1.2} />
        <AnimatedOrbMesh state={state} />
      </Canvas>
    </div>
  );
}
