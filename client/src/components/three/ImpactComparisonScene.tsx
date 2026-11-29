import { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';
import { CityScene } from './CityScene';
import { CameraController } from './CameraController';
import { SceneFallback } from './SceneFallback';
import { mapAqiToVisuals } from '../../utils/aqiVisualMapping';
import { Card } from '../ui/primitives';
import { TransportMode } from '../../types';

export function ImpactComparisonScene({
  baselineMode,
  alternativeMode,
  percentCo2Reduction,
}: {
  baselineMode: TransportMode;
  alternativeMode: TransportMode;
  percentCo2Reduction: number;
}) {
  const { perf, webglSupported, prefersReducedMotion, lowGraphicsMode } = useAirQualityScene();
  const [slider, setSlider] = useState(100); // 0 = baseline, 100 = alternative

  const ratio = slider / 100;
  const isCleanShift =
    alternativeMode === 'metro_rail' ||
    alternativeMode === 'public_bus' ||
    alternativeMode === 'cycling' ||
    alternativeMode === 'walking' ||
    alternativeMode === 'work_from_home' ||
    alternativeMode === 'carpool';

  const carCount = isCleanShift ? Math.max(1, Math.round(8 - ratio * 6)) : 6;
  const busCount = isCleanShift ? Math.round(1 + ratio * 3) : 2;
  const conceptualAqi = Math.round(170 - ratio * (percentCo2Reduction > 0 ? 55 : 0));
  const visuals = mapAqiToVisuals(conceptualAqi, undefined, lowGraphicsMode);

  if (!webglSupported || lowGraphicsMode) {
    return (
      <SceneFallback
        title="3D Lifestyle Comparison (2D Fallback Active)"
        subtitle="Deterministic CO₂e, PM2.5, and NOx calculations remain active below."
      />
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="relative h-[320px] w-full bg-[#0F1813]">
        <Canvas
          dpr={perf.dpr}
          shadows={perf.shadows}
          camera={{ position: [12, 9, 12], fov: 42 }}
        >
          <CityScene
            visuals={visuals}
            paused={prefersReducedMotion}
            shadows={perf.shadows}
            carCount={carCount}
            busCount={busCount}
          />
          <CameraController enableOrbit />
        </Canvas>

        <div className="pointer-events-none absolute left-3 top-3 rounded-xl bg-black/55 px-3 py-2 text-xs text-white backdrop-blur-sm">
          <div className="font-bold">
            Illustrative Lifestyle Transition ({slider}% Adopted)
          </div>
          <div className="text-[11px] opacity-85">
            {baselineMode.replace('_', ' ')} → {alternativeMode.replace('_', ' ')} •{' '}
            {carCount} cars / {busCount} transit buses shown
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-[#E2E8E5] p-4 dark:border-emerald-950/60 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span>Baseline Habit (0%)</span>
            <span>Before / After Comparison Slider: {slider}%</span>
            <span>Sustainable Swap (100%)</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={slider}
            onChange={(e) => setSlider(Number(e.target.value))}
            aria-label="Before and after lifestyle comparison slider"
            className="mt-2 w-full accent-[#166534]"
          />
        </div>
        <p className="max-w-xs text-[11px] opacity-70">
          Conceptual visualization of reduced road vehicles; does not imply individual swaps
          directly change city-wide AQI.
        </p>
      </div>
    </Card>
  );
}
