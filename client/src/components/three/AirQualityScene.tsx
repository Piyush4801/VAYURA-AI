import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Eye, EyeOff, Maximize2, Pause, Play, RotateCcw, X } from 'lucide-react';
import { useAirQualityScene } from '../../hooks/useAirQualityScene';
import { CityScene } from './CityScene';
import { CameraController } from './CameraController';
import { SceneFallback } from './SceneFallback';
import { Button, Card } from '../ui/primitives';

export interface PollutionSourceHotspot {
  id: string;
  label: string;
  position: [number, number, number];
  pollutants: string;
  description: string;
  implications: string;
  mitigation: string;
  communityAction: string;
}

const POLLUTION_SOURCES: PollutionSourceHotspot[] = [
  {
    id: 'road_transport',
    label: 'Road Transport',
    position: [0.2, 0.8, 2.8],
    pollutants: 'NO₂, PM2.5, CO, Ultrafine Particles',
    description:
      'Exhaust emissions and brake/tire wear from private cars, two-wheelers, and heavy-duty vehicles.',
    implications:
      'Concentrates near busy intersections and morning/evening commute corridors.',
    mitigation:
      'Switch off engines at red lights, use metro/bus/carpool, and recirculate cabin AC in traffic.',
    communityAction: 'Organize workplace/school carpool groups and anti-idling drives.',
  },
  {
    id: 'construction',
    label: 'Construction Activity',
    position: [4.5, 5.8, -4.0],
    pollutants: 'PM10 (Coarse Dust), PM2.5',
    description:
      'Uncovered building materials, demolition, and unpaved road dust kicked up by vehicles.',
    implications:
      'Increases coarse particulate matter (PM10) that settles on surfaces and irritates airways.',
    mitigation:
      'Use damp mopping indoors instead of dry sweeping, and keep roadside windows closed during peak work.',
    communityAction: 'Encourage covered debris transport and water sprinkling at local sites.',
  },
  {
    id: 'household_combustion',
    label: 'Household Combustion',
    position: [-3.5, 2.3, 4.8],
    pollutants: 'PM2.5, CO, NO₂, VOCs',
    description:
      'Indoor gas cooking without exhaust, incense/dhoop/candles, or solid-fuel heating.',
    implications:
      'Can elevate indoor PM2.5 significantly inside closed winter rooms.',
    mitigation:
      'Run kitchen exhaust fans, avoid indoor incense/candles on smoggy days, and prefer electric induction.',
    communityAction: 'Share clean cooking and smoke-free home awareness in neighborhood groups.',
  },
  {
    id: 'waste_burning',
    label: 'Waste & Leaf Burning',
    position: [-6.8, 1.4, -2.8],
    pollutants: 'PM2.5, CO, Toxic Smoke',
    description:
      'Open burning of dry garden leaves, municipal trash, or plastics in neighborhoods.',
    implications:
      'Creates localized, dense winter smoke plumes that linger near ground level.',
    mitigation:
      'Close nearby windows immediately if smoke is smelled outside.',
    communityAction:
      'Set up society leaf-composting pits and report open burning via local civic channels.',
  },
  {
    id: 'industrial',
    label: 'Industrial Activity',
    position: [-4.2, 6.2, -4.2],
    pollutants: 'SO₂, NOx, PM2.5',
    description:
      'Regional manufacturing, diesel backup generators, and power generation plumes.',
    implications:
      'Contributes to regional background haze that can travel across urban basins.',
    mitigation:
      'Track multi-day AQI forecasts and plan outdoor errands during clearer windows.',
    communityAction: 'Support clean backup power (solar/battery) in residential complexes.',
  },
];

export function AirQualityScene() {
  const { report, visuals, perf, webglSupported, prefersReducedMotion, lowGraphicsMode } =
    useAirQualityScene();
  const containerRef = useRef<HTMLDivElement>(null);

  const [paused, setPaused] = useState(prefersReducedMotion);
  const [showPollution, setShowPollution] = useState(true);
  const [resetSignal, setResetSignal] = useState(0);
  const [selectedSource, setSelectedSource] = useState<PollutionSourceHotspot | null>(null);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen().catch(() => {});
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  };

  if (!webglSupported || lowGraphicsMode) {
    return (
      <SceneFallback
        title="Conceptual 3D City View (2D Fallback Active)"
        subtitle={
          lowGraphicsMode
            ? 'Low Graphics Mode is enabled in Settings.'
            : 'WebGL is unavailable on this browser/device.'
        }
      />
    );
  }

  return (
    <Card className="overflow-hidden p-0">
      <div ref={containerRef} className="relative h-[420px] w-full bg-[#0F1813]">
        <Canvas
          dpr={perf.dpr}
          shadows={perf.shadows}
          camera={{ position: [13, 10, 13], fov: 42 }}
          gl={{ antialias: !perf.isMobile, powerPreference: 'high-performance' }}
        >
          <CityScene
            visuals={visuals}
            paused={paused}
            showPollution={showPollution}
            shadows={perf.shadows}
          >
            {POLLUTION_SOURCES.map((src) => (
              <Html key={src.id} position={src.position} center distanceFactor={14}>
                <button
                  type="button"
                  onClick={() => setSelectedSource(src)}
                  className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold shadow-md transition ${
                    selectedSource?.id === src.id
                      ? 'border-white bg-[#166534] text-white'
                      : 'border-emerald-200 bg-white/95 text-[#17251D] hover:bg-emerald-50'
                  }`}
                >
                  {src.label}
                </button>
              </Html>
            ))}
          </CityScene>
          <CameraController resetSignal={resetSignal} />
        </Canvas>

        {/* Top-left Telemetry Overlay */}
        <div className="pointer-events-none absolute left-3 top-3 rounded-xl border border-white/20 bg-black/55 px-3 py-2 text-xs text-white backdrop-blur-sm">
          <div className="font-bold">
            {report?.location.name || 'City'} • {report?.aqiStandardLabel || 'US EPA AQI'}:{' '}
            {report?.current.usAqi ?? '--'} ({report?.classification.categoryLabel ?? 'Loading'})
          </div>
          <div className="mt-0.5 text-[11px] opacity-85">
            PM2.5: {report?.current.pm25 ?? '--'} µg/m³ • PM10: {report?.current.pm10 ?? '--'} µg/m³
          </div>
          <div className="mt-0.5 text-[10px] opacity-70">
            Conceptual 3D model • Click hotspots to explore common urban sources
          </div>
        </div>

        {/* Top-right Controls */}
        <div className="absolute right-3 top-3 flex flex-wrap gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => setShowPollution(!showPollution)}
            title="Toggle pollution visualization"
          >
            {showPollution ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{showPollution ? 'Haze On' : 'Haze Off'}</span>
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setPaused(!paused)}
            title={paused ? 'Resume animation' : 'Pause animation'}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setResetSignal((s) => s + 1)}
            title="Reset camera"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => void toggleFullscreen()}
            title="Fullscreen"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Bottom-left Hotspot Detail Panel */}
        {selectedSource && (
          <div className="absolute bottom-3 left-3 right-3 max-w-md rounded-2xl border border-[#E2E8E5] bg-white/95 p-4 text-xs shadow-xl backdrop-blur dark:border-emerald-900/60 dark:bg-[#111C16]/95">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-[#166534] dark:text-[#10B981]">
                  {selectedSource.label}
                </h3>
                <div className="text-[11px] font-medium opacity-70">
                  Typical Pollutants: {selectedSource.pollutants}
                </div>
              </div>
              <button
                onClick={() => setSelectedSource(null)}
                aria-label="Close source details"
                className="rounded-lg p-1 hover:bg-black/5"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 opacity-85">{selectedSource.description}</p>
            <p className="mt-1.5 opacity-80">
              <strong>Mitigation:</strong> {selectedSource.mitigation}
            </p>
            <p className="mt-1 opacity-80">
              <strong>Community Action:</strong> {selectedSource.communityAction}
            </p>
            <p className="mt-1.5 text-[10px] italic opacity-65">
              General educational overview — does not attribute {report?.location.name || 'the city'}’s
              current AQI to a single source without source-apportionment data.
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
