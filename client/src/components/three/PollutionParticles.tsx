import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function PollutionParticles({
  count,
  color,
  opacity,
  paused = false,
  visible = true,
}: {
  count: number;
  color: string;
  opacity: number;
  paused?: boolean;
  visible?: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      x: ((i * 73) % 200) / 10 - 10,
      y: ((i * 37) % 60) / 10 + 0.5,
      z: ((i * 53) % 200) / 10 - 10,
      speed: 0.15 + ((i * 19) % 10) * 0.025,
      phase: i * 0.7,
      scale: 0.045 + ((i * 13) % 5) * 0.015,
    }));
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    return () => {
      if (mesh) {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material.dispose();
        }
      }
    };
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current || !visible) return;
    const t = paused ? 0 : clock.getElapsedTime();

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      dummy.position.set(
        p.x + Math.sin(t * p.speed + p.phase) * 0.45,
        p.y + Math.cos(t * p.speed * 0.8 + p.phase) * 0.25,
        p.z + Math.cos(t * p.speed + p.phase) * 0.45
      );
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!visible || count <= 0) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} />
    </instancedMesh>
  );
}
