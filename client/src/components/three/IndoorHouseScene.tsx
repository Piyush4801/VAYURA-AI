import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Flame, Fan, Wind, Sparkles, RotateCcw } from 'lucide-react';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';
import { IndoorHotspots, IndoorHotspotItem, INDOOR_HOTSPOTS } from './IndoorHotspots';
import { SceneFallback } from './SceneFallback';
import { Button, Card } from '../ui/primitives';

type RoomKey = 'overview' | 'kitchen' | 'living_room' | 'bedroom';

const ROOM_CAMERAS: Record<RoomKey, { pos: [number, number, number]; target: [number, number, number] }> = {
  overview: { pos: [8.5, 7.2, 8.5], target: [0, 0.8, 0] },
  kitchen: { pos: [-5.2, 4.2, 3.8], target: [-2.0, 0.8, -1.2] },
  living_room: { pos: [5.5, 4.2, 5.2], target: [1.6, 0.8, 0.2] },
  bedroom: { pos: [4.8, 4.5, -4.8], target: [1.2, 0.8, 1.0] },
};

function RoomCameraRig({ room }: { room: RoomKey }) {
  const { camera } = useThree();
  const targetVec = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const cfg = ROOM_CAMERAS[room];
    camera.position.set(...cfg.pos);
    targetVec.set(...cfg.target);
    camera.lookAt(targetVec);
  }, [room, camera, targetVec]);

  return <OrbitControls enableDamping dampingFactor={0.08} minDistance={4} maxDistance={16} />;
}

function IndoorParticles({
  cookingOn,
  exhaustOn,
  windowsOpen,
  purifierOn,
  incenseOn,
  outdoorHigh,
  paused,
}: {
  cookingOn: boolean;
  exhaustOn: boolean;
  windowsOpen: boolean;
  purifierOn: boolean;
  incenseOn: boolean;
  outdoorHigh: boolean;
  paused: boolean;
}) {
  const count = useMemo(() => {
    let base = 24;
    if (cookingOn) base += exhaustOn ? 18 : 48;
    if (incenseOn) base += 35;
    if (windowsOpen && outdoorHigh) base += 45;
    if (purifierOn) base = Math.max(12, Math.round(base * 0.45));
    return base;
  }, [cookingOn, exhaustOn, windowsOpen, purifierOn, incenseOn, outdoorHigh]);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: 140 }, (_, i) => ({
        x: ((i * 29) % 56) / 10 - 2.8,
        y: ((i * 17) % 20) / 10 + 0.4,
        z: ((i * 43) % 44) / 10 - 2.2,
        phase: i * 0.6,
      })),
    []
  );

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = paused ? 0 : clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      dummy.position.set(
        s.x + Math.sin(t * 0.7 + s.phase) * 0.25,
        s.y + Math.cos(t * 0.6 + s.phase) * 0.15,
        s.z + Math.cos(t * 0.7 + s.phase) * 0.25
      );
      dummy.scale.setScalar(0.055);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  const color =
    purifierOn && !cookingOn && !incenseOn
      ? '#10B981'
      : cookingOn || incenseOn || (windowsOpen && outdoorHigh)
      ? '#F97316'
      : '#94A3B8';

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial color={color} transparent opacity={0.65} />
    </instancedMesh>
  );
}

function CutawayHouse({
  cookingOn,
  exhaustOn,
  windowsOpen,
  purifierOn,
  incenseOn,
}: {
  cookingOn: boolean;
  exhaustOn: boolean;
  windowsOpen: boolean;
  purifierOn: boolean;
  incenseOn: boolean;
}) {
  return (
    <group>
      {/* Floor Slab */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <boxGeometry args={[7.2, 0.18, 5.6]} />
        <meshStandardMaterial color="#E2E8E5" roughness={0.85} />
      </mesh>
      {/* Back Walls (Cutaway) */}
      <mesh position={[0, 1.4, -2.75]} receiveShadow>
        <boxGeometry args={[7.2, 2.8, 0.15]} />
        <meshStandardMaterial color="#F8FAF9" roughness={0.9} />
      </mesh>
      <mesh position={[-3.55, 1.4, 0]} receiveShadow>
        <boxGeometry args={[0.15, 2.8, 5.6]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.9} />
      </mesh>
      {/* Interior Partition */}
      <mesh position={[-0.6, 1.2, -0.8]} receiveShadow>
        <boxGeometry args={[0.12, 2.4, 3.8]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.9} />
      </mesh>

      {/* Kitchen Counter & Gas Stove */}
      <mesh position={[-2.2, 0.45, -2.0]} castShadow>
        <boxGeometry args={[2.2, 0.85, 0.9]} />
        <meshStandardMaterial color="#475569" />
      </mesh>
      <mesh position={[-2.4, 0.92, -1.9]}>
        <boxGeometry args={[0.7, 0.08, 0.5]} />
        <meshStandardMaterial
          color={cookingOn ? '#F97316' : '#1E293B'}
          emissive={cookingOn ? '#EA580C' : '#000000'}
          emissiveIntensity={cookingOn ? 0.8 : 0}
        />
      </mesh>

      {/* Kitchen Exhaust Fan */}
      <mesh position={[-2.4, 2.1, -2.55]}>
        <boxGeometry args={[0.8, 0.35, 0.25]} />
        <meshStandardMaterial
          color={exhaustOn ? '#10B981' : '#64748B'}
          emissive={exhaustOn ? '#10B981' : '#000000'}
          emissiveIntensity={exhaustOn ? 0.5 : 0}
        />
      </mesh>

      {/* Living Room Sofa & Incense Stand */}
      <mesh position={[1.4, 0.35, -1.6]} castShadow>
        <boxGeometry args={[2.0, 0.55, 0.85]} />
        <meshStandardMaterial color="#166534" />
      </mesh>
      <mesh position={[1.6, 0.55, -1.1]}>
        <cylinderGeometry args={[0.08, 0.12, 0.3, 8]} />
        <meshStandardMaterial
          color={incenseOn ? '#F59E0B' : '#94A3B8'}
          emissive={incenseOn ? '#F59E0B' : '#000000'}
          emissiveIntensity={incenseOn ? 0.7 : 0}
        />
      </mesh>

      {/* Air Purifier */}
      <mesh position={[2.7, 0.45, 1.3]} castShadow>
        <cylinderGeometry args={[0.25, 0.28, 0.85, 12]} />
        <meshStandardMaterial
          color={purifierOn ? '#10B981' : '#CBD5E1'}
          emissive={purifierOn ? '#10B981' : '#000000'}
          emissiveIntensity={purifierOn ? 0.45 : 0}
        />
      </mesh>

      {/* Bedroom Bed */}
      <mesh position={[0.6, 0.32, 1.7]} castShadow>
        <boxGeometry args={[1.8, 0.45, 1.3]} />
        <meshStandardMaterial color="#3B82F6" />
      </mesh>

      {/* Window Frame */}
      <mesh position={[2.5, 1.5, -2.63]}>
        <boxGeometry args={[1.3, 0.9, 0.08]} />
        <meshStandardMaterial
          color={windowsOpen ? '#BAE6FD' : '#64748B'}
          transparent
          opacity={windowsOpen ? 0.55 : 0.85}
        />
      </mesh>
    </group>
  );
}

export function IndoorHouseScene({
  outdoorUsAqi,
}: {
  outdoorUsAqi: number;
}) {
  const { perf, webglSupported, prefersReducedMotion, lowGraphicsMode } = useAirQualityScene();
  const [room, setRoom] = useState<RoomKey>('overview');
  const [selectedHotspot, setSelectedHotspot] = useState<IndoorHotspotItem | null>(
    INDOOR_HOTSPOTS[0]
  );

  const [cookingOn, setCookingOn] = useState(true);
  const [exhaustOn, setExhaustOn] = useState(true);
  const [windowsOpen, setWindowsOpen] = useState(false);
  const [purifierOn, setPurifierOn] = useState(false);
  const [incenseOn, setIncenseOn] = useState(true);

  const outdoorHigh = outdoorUsAqi > 150;

  if (!webglSupported || lowGraphicsMode) {
    return (
      <SceneFallback
        title="3D Indoor Air Explorer (2D Fallback Active)"
        subtitle="Use the household questionnaire below to generate personalized room-by-room recommendations."
      />
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="grid lg:grid-cols-12">
        <div className="relative h-[380px] bg-[#0F1813] lg:col-span-8">
          <Canvas dpr={perf.dpr} shadows={perf.shadows} camera={{ position: [8.5, 7.2, 8.5], fov: 42 }}>
            <color attach="background" args={['#E6F0EC']} />
            <ambientLight intensity={0.7} />
            <directionalLight position={[8, 12, 8]} intensity={1.1} castShadow={perf.shadows} />
            <CutawayHouse
              cookingOn={cookingOn}
              exhaustOn={exhaustOn}
              windowsOpen={windowsOpen}
              purifierOn={purifierOn}
              incenseOn={incenseOn}
            />
            <IndoorParticles
              cookingOn={cookingOn}
              exhaustOn={exhaustOn}
              windowsOpen={windowsOpen}
              purifierOn={purifierOn}
              incenseOn={incenseOn}
              outdoorHigh={outdoorHigh}
              paused={prefersReducedMotion}
            />
            <IndoorHotspots
              selectedHotspotId={selectedHotspot?.id ?? null}
              onSelect={(item) => {
                setSelectedHotspot(item);
                setRoom(item.room);
              }}
            />
            <RoomCameraRig room={room} />
          </Canvas>

          {/* Room Switcher */}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'kitchen', label: 'Kitchen' },
                { id: 'living_room', label: 'Living Room' },
                { id: 'bedroom', label: 'Bedroom' },
              ] as const
            ).map((r) => (
              <Button
                key={r.id}
                size="sm"
                variant={room === r.id ? 'primary' : 'outline'}
                onClick={() => setRoom(r.id)}
              >
                {r.label}
              </Button>
            ))}
          </div>

          <div className="absolute bottom-3 left-3 rounded-xl bg-black/55 px-3 py-1.5 text-[11px] text-white backdrop-blur-sm">
            Conceptual indoor airflow & source explorer — not actual indoor sensor readings.
          </div>
        </div>

        {/* Interactive Controls & Hotspot Info */}
        <div className="flex flex-col justify-between space-y-4 p-4 lg:col-span-4">
          <div>
            <h3 className="text-sm font-bold">Interactive Indoor Controls</h3>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <Button
                size="sm"
                variant={cookingOn ? 'primary' : 'outline'}
                onClick={() => setCookingOn(!cookingOn)}
              >
                <Flame className="h-3.5 w-3.5" />
                Cooking: {cookingOn ? 'On' : 'Off'}
              </Button>
              <Button
                size="sm"
                variant={exhaustOn ? 'secondary' : 'outline'}
                onClick={() => setExhaustOn(!exhaustOn)}
              >
                <Fan className="h-3.5 w-3.5" />
                Exhaust: {exhaustOn ? 'On' : 'Off'}
              </Button>
              <Button
                size="sm"
                variant={windowsOpen ? 'primary' : 'outline'}
                onClick={() => setWindowsOpen(!windowsOpen)}
              >
                <Wind className="h-3.5 w-3.5" />
                Windows: {windowsOpen ? 'Open' : 'Closed'}
              </Button>
              <Button
                size="sm"
                variant={purifierOn ? 'secondary' : 'outline'}
                onClick={() => setPurifierOn(!purifierOn)}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Purifier: {purifierOn ? 'On' : 'Off'}
              </Button>
              <Button
                size="sm"
                variant={incenseOn ? 'primary' : 'outline'}
                onClick={() => setIncenseOn(!incenseOn)}
              >
                Incense: {incenseOn ? 'On' : 'Off'}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setRoom('overview')}>
                <RotateCcw className="h-3.5 w-3.5" />
                Reset View
              </Button>
            </div>

            {windowsOpen && outdoorHigh && (
              <div className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                Outdoor US AQI is {outdoorUsAqi} (elevated). Keeping windows open right now can
                bring outdoor smog indoors.
              </div>
            )}
          </div>

          {selectedHotspot && (
            <div className="rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] p-3 text-xs dark:border-emerald-950/60 dark:bg-emerald-950/30">
              <div className="font-bold text-[#166534] dark:text-[#10B981]">
                {selectedHotspot.label}
              </div>
              <p className="mt-1 opacity-80">{selectedHotspot.risk}</p>
              <p className="mt-1.5">
                <strong>Recommended:</strong> {selectedHotspot.recommendation}
              </p>
              <p className="mt-1 opacity-80">
                <strong>Low-cost tip:</strong> {selectedHotspot.lowCostTip}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
