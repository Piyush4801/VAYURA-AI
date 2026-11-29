import { lazy, Suspense, useEffect, useState } from 'react';
import { BarChart3, Info, Sliders } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { ImpactSimulationResponse, TransportMode } from '../types';
import { Button, Card, Skeleton } from '../components/ui/primitives';

const ImpactComparisonScene = lazy(() =>
  import('../components/three/ImpactComparisonScene').then((m) => ({
    default: m.ImpactComparisonScene,
  }))
);

const MODE_OPTIONS: Array<{ value: TransportMode; label: string }> = [
  { value: 'car_solo', label: 'Private Car (Solo)' },
  { value: 'carpool', label: 'Carpool (Shared Car)' },
  { value: 'two_wheeler', label: 'Petrol Two-Wheeler' },
  { value: 'public_bus', label: 'Public Bus' },
  { value: 'metro_rail', label: 'Metro / Urban Rail' },
  { value: 'electric_car', label: 'Electric Car' },
  { value: 'cycling', label: 'Cycling (when AQI permits)' },
  { value: 'walking', label: 'Walking (when AQI permits)' },
  { value: 'work_from_home', label: 'Work / Study From Home' },
];

export function ImpactSimulatorPage() {
  const { report, language } = useApp();
  const [dailyDistanceKm, setDailyDistanceKm] = useState(20);
  const [commuteDaysPerWeek, setCommuteDaysPerWeek] = useState(5);
  const [baselineMode, setBaselineMode] = useState<TransportMode>('car_solo');
  const [alternativeMode, setAlternativeMode] = useState<TransportMode>('metro_rail');
  const [carpoolOccupancy, setCarpoolOccupancy] = useState(3);
  const [avoidedTripsPerWeek, setAvoidedTripsPerWeek] = useState(0);

  const [result, setResult] = useState<ImpactSimulationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = async () => {
    setLoading(true);
    try {
      const res = await api.simulateImpact({
        dailyDistanceKm,
        commuteDaysPerWeek,
        baselineMode,
        alternativeMode,
        carpoolOccupancy,
        avoidedTripsPerWeek,
        language,
        report,
      });
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void runSimulation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const chartData = result
    ? [
        {
          metric: 'Weekly CO₂e (kg)',
          Baseline: result.simulation.baseline.weeklyCo2Kg,
          Alternative: result.simulation.alternative.weeklyCo2Kg,
        },
        {
          metric: 'Monthly CO₂e (kg)',
          Baseline: result.simulation.baseline.monthlyCo2Kg,
          Alternative: result.simulation.alternative.monthlyCo2Kg,
        },
        {
          metric: 'Weekly NOx (g)',
          Baseline: result.simulation.baseline.weeklyNoxGrams,
          Alternative: result.simulation.alternative.weeklyNoxGrams,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            What-If Environmental Impact Simulator
          </h1>
          <p className="mt-1 text-xs opacity-70">
            Deterministic before-and-after comparison using documented transport emission
            factors.
          </p>
        </div>
        <Button onClick={() => void runSimulation()} disabled={loading}>
          <Sliders className="h-4 w-4" />
          {loading ? 'Calculating...' : 'Recalculate Impact'}
        </Button>
      </div>

      {/* Controls */}
      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs">
            <span className="font-medium opacity-75">
              Daily Commute Distance: <strong>{dailyDistanceKm} km</strong>
            </span>
            <input
              type="range"
              min={2}
              max={80}
              value={dailyDistanceKm}
              onChange={(e) => setDailyDistanceKm(Number(e.target.value))}
              className="mt-2 w-full accent-[#166534]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium opacity-75">
              Commuting Days / Week: <strong>{commuteDaysPerWeek} days</strong>
            </span>
            <input
              type="range"
              min={1}
              max={7}
              value={commuteDaysPerWeek}
              onChange={(e) => {
                const days = Number(e.target.value);
                setCommuteDaysPerWeek(days);
                if (avoidedTripsPerWeek > days) setAvoidedTripsPerWeek(days);
              }}
              className="mt-2 w-full accent-[#166534]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium opacity-75">
              Avoided / Remote Trips / Week: <strong>{avoidedTripsPerWeek}</strong>
            </span>
            <input
              type="range"
              min={0}
              max={commuteDaysPerWeek}
              value={avoidedTripsPerWeek}
              onChange={(e) => setAvoidedTripsPerWeek(Number(e.target.value))}
              className="mt-2 w-full accent-[#166534]"
            />
          </label>

          <label className="block text-xs">
            <span className="font-medium opacity-75">Baseline Transport Mode</span>
            <select
              value={baselineMode}
              onChange={(e) => setBaselineMode(e.target.value as TransportMode)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              {MODE_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-medium opacity-75">Alternative Transport Mode</span>
            <select
              value={alternativeMode}
              onChange={(e) => setAlternativeMode(e.target.value as TransportMode)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              {MODE_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-xs">
            <span className="font-medium opacity-75">
              Carpool Occupancy (if Carpool): <strong>{carpoolOccupancy} riders</strong>
            </span>
            <input
              type="range"
              min={2}
              max={6}
              value={carpoolOccupancy}
              onChange={(e) => setCarpoolOccupancy(Number(e.target.value))}
              className="mt-2 w-full accent-[#166534]"
            />
          </label>
        </div>
      </Card>

      {result && (
        <>
          {/* Interactive 3D Lifestyle Comparison */}
          <Suspense fallback={<Skeleton className="h-[340px] w-full" />}>
            <ImpactComparisonScene
              baselineMode={baselineMode}
              alternativeMode={alternativeMode}
              percentCo2Reduction={result.simulation.savings.percentCo2Reduction}
            />
          </Suspense>

          {/* Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <div className="text-xs opacity-65">Weekly CO₂e Difference</div>
              <div className="mt-1 text-2xl font-extrabold text-[#166534] dark:text-[#10B981]">
                {result.simulation.savings.weeklyCo2Kg} kg
              </div>
              <div className="mt-1 text-[11px] opacity-70">
                {result.simulation.savings.percentCo2Reduction}% reduction vs baseline
              </div>
            </Card>
            <Card>
              <div className="text-xs opacity-65">Monthly CO₂e Projection</div>
              <div className="mt-1 text-2xl font-extrabold">
                {result.simulation.savings.monthlyCo2Kg} kg
              </div>
              <div className="mt-1 text-[11px] opacity-70">Global greenhouse gas metric</div>
            </Card>
            <Card>
              <div className="text-xs opacity-65">Weekly Local PM2.5 Avoided</div>
              <div className="mt-1 text-2xl font-extrabold">
                {result.simulation.savings.weeklyPm25Grams} g
              </div>
              <div className="mt-1 text-[11px] opacity-70">Tailpipe & brake/tire wear</div>
            </Card>
            <Card>
              <div className="text-xs opacity-65">Weekly Local NOx Avoided</div>
              <div className="mt-1 text-2xl font-extrabold">
                {result.simulation.savings.weeklyNoxGrams} g
              </div>
              <div className="mt-1 text-[11px] opacity-70">
                Est. cost delta: ₹{result.simulation.savings.weeklyCostInr}/wk
              </div>
            </Card>
          </div>

          {/* Chart & AI Explanation */}
          <div className="grid gap-5 lg:grid-cols-12">
            <Card className="lg:col-span-7">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <BarChart3 className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
                Before & After Comparison
              </h2>
              <div className="mt-4 h-64 w-full" aria-label="Before and after emissions chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="metric" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Baseline" fill="#94A3B8" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="Alternative" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="flex flex-col justify-between lg:col-span-5">
              <div>
                <h2 className="text-base font-bold">What This Means</h2>
                <p className="mt-3 text-xs leading-relaxed opacity-85">
                  {result.explanation}
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
                <div className="flex items-start gap-2">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <div>
                    <strong>Methodology & Disclaimer:</strong>{' '}
                    {result.simulation.methodology.disclaimer}
                    <div className="mt-1 opacity-75">
                      Sources: {result.simulation.methodology.sources.join(' • ')}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
