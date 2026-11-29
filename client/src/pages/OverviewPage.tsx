import { lazy, Suspense } from 'react';
import {
  Droplets,
  Thermometer,
  Wind,
  Clock,
  Users,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { AqiGauge } from '../components/shared/AqiGauge';
import { ErrorState } from '../components/shared/ErrorState';
import { Badge, Button, Card, Skeleton } from '../components/ui/primitives';
import { formatTimeShort } from '../lib/aqi';

const AirQualityScene = lazy(() =>
  import('../components/three/AirQualityScene').then((m) => ({
    default: m.AirQualityScene,
  }))
);

export function OverviewPage() {
  const {
    report,
    loadingReport,
    reportError,
    refreshReport,
    setDemoMode,
    familyProfiles,
    setPage,
  } = useApp();

  if (loadingReport && !report) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64 lg:col-span-2" />
        </div>
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (reportError && !report) {
    return (
      <ErrorState
        message={reportError}
        onRetry={() => void refreshReport()}
        onEnableDemo={() => setDemoMode(true)}
      />
    );
  }

  if (!report) return null;

  const pollutants = [
    { name: 'PM2.5', value: report.current.pm25, unit: 'µg/m³' },
    { name: 'PM10', value: report.current.pm10, unit: 'µg/m³' },
    { name: 'NO₂', value: report.current.no2, unit: 'µg/m³' },
    { name: 'SO₂', value: report.current.so2, unit: 'µg/m³' },
    { name: 'O₃', value: report.current.o3, unit: 'µg/m³' },
    { name: 'CO (÷100)', value: Number((report.current.co / 100).toFixed(1)), unit: '×100 µg/m³' },
  ];

  const hourlyData = report.hourly.slice(0, 18).map((h) => ({
    time: formatTimeShort(h.time),
    usAqi: h.usAqi,
    pm25: h.pm25,
  }));

  const highAqi = report.current.usAqi > 150;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {report.location.name} Air Quality Overview
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs opacity-70">
            <span>Source: {report.source}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Updated: {new Date(report.lastUpdated).toLocaleString()}
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setPage('assistant')}>
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI About Today
          </Button>
          <Button size="sm" onClick={() => setPage('planner')}>
            Generate Day Plan
          </Button>
        </div>
      </div>

      {/* Top Row: AQI Gauge + Weather & Guidance */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="flex flex-col items-center justify-between lg:col-span-4">
          <div className="w-full text-left">
            <span className="text-xs font-semibold uppercase tracking-wider opacity-60">
              Current Index ({report.aqiStandardLabel})
            </span>
          </div>
          <div className="my-4">
            <AqiGauge classification={report.classification} size={210} />
          </div>
          <p className="text-center text-xs leading-relaxed opacity-80">
            {report.classification.guidanceSummary}
          </p>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-8">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Weather & Pollutant Snapshot</h2>
              <Badge className="border-emerald-200 bg-emerald-50 text-[#166534] dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                {report.aqiStandardLabel}
              </Badge>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#F8FAF9] p-3 dark:bg-emerald-950/30">
                <div className="flex items-center gap-1.5 text-xs opacity-70">
                  <Thermometer className="h-3.5 w-3.5 text-[#166534] dark:text-[#10B981]" />
                  Temperature
                </div>
                <div className="mt-1 text-xl font-bold">{report.current.temperatureC}°C</div>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 dark:bg-emerald-950/30">
                <div className="flex items-center gap-1.5 text-xs opacity-70">
                  <Droplets className="h-3.5 w-3.5 text-[#166534] dark:text-[#10B981]" />
                  Humidity
                </div>
                <div className="mt-1 text-xl font-bold">{report.current.humidityPct}%</div>
              </div>
              <div className="rounded-xl bg-[#F8FAF9] p-3 dark:bg-emerald-950/30">
                <div className="flex items-center gap-1.5 text-xs opacity-70">
                  <Wind className="h-3.5 w-3.5 text-[#166534] dark:text-[#10B981]" />
                  Wind Speed
                </div>
                <div className="mt-1 text-xl font-bold">{report.current.windSpeedKmh} km/h</div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {[
                { label: 'PM2.5', val: `${report.current.pm25}`, unit: 'µg/m³' },
                { label: 'PM10', val: `${report.current.pm10}`, unit: 'µg/m³' },
                { label: 'NO₂', val: `${report.current.no2}`, unit: 'µg/m³' },
                { label: 'SO₂', val: `${report.current.so2}`, unit: 'µg/m³' },
                { label: 'O₃', val: `${report.current.o3}`, unit: 'µg/m³' },
                { label: 'CO', val: `${report.current.co}`, unit: 'µg/m³' },
              ].map((p) => (
                <div
                  key={p.label}
                  className="rounded-xl border border-[#E2E8E5] p-2.5 dark:border-emerald-950/60"
                >
                  <div className="text-[11px] font-medium opacity-60">{p.label}</div>
                  <div className="mt-0.5 text-sm font-bold">{p.val}</div>
                  <div className="text-[10px] opacity-55">{p.unit}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] p-3 text-xs dark:border-emerald-950/60 dark:bg-emerald-950/20">
            <strong>Outdoor Activity Guidance:</strong>{' '}
            {report.classification.outdoorExerciseAllowed
              ? 'Moderate outdoor activity is generally feasible; monitor sensitive family members.'
              : 'Shift vigorous outdoor exercise indoors, avoid high-traffic roads, and consider an N95/KN95 mask for unavoidable travel.'}
          </div>
        </Card>
      </div>

      {/* Live AQI-Powered 3D City & Pollution Source Explorer */}
      <Suspense fallback={<Skeleton className="h-[420px] w-full" />}>
        <AirQualityScene />
      </Suspense>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="text-base font-bold">Upcoming Hourly US AQI Forecast</h2>
          <p className="mb-4 text-xs opacity-65">
            Next 18 hours trend to help identify relatively lower-pollution windows
          </p>
          <div className="h-64 w-full" aria-label="Hourly US AQI forecast chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={hourlyData}>
                <defs>
                  <linearGradient id="aqiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="usAqi"
                  name="US AQI"
                  stroke="#166534"
                  strokeWidth={2}
                  fill="url(#aqiGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-bold">Pollutant Concentration Breakdown</h2>
          <p className="mb-4 text-xs opacity-65">
            Current concentrations in µg/m³ (CO scaled ÷100 for readability)
          </p>
          <div className="h-64 w-full" aria-label="Pollutant concentration bar chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pollutants}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" name="Concentration" fill="#10B981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Multi-day forecast & Family Overview */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h2 className="text-base font-bold">Multi-Day Outlook</h2>
          <p className="mb-4 text-xs opacity-65">
            Daily US AQI range and temperature forecast
          </p>
          <div className="space-y-2.5">
            {report.daily.map((d) => (
              <div
                key={d.date}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2E8E5] px-3.5 py-2.5 text-sm dark:border-emerald-950/60"
              >
                <span className="font-semibold">
                  {new Date(d.date).toLocaleDateString([], {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </span>
                <span className="text-xs opacity-75">
                  Temp: {d.tempMinC}°C – {d.tempMaxC}°C
                </span>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#166534] dark:bg-emerald-950/50 dark:text-emerald-300">
                  US AQI {d.minUsAqi} – {d.maxUsAqi} (Avg {d.avgUsAqi})
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Users className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
              Family Precaution Overview
            </h2>
            <button
              onClick={() => setPage('settings')}
              className="text-xs font-semibold text-[#166534] hover:underline dark:text-[#10B981]"
            >
              Manage Profiles
            </button>
          </div>

          {familyProfiles.length === 0 ? (
            <p className="mt-4 text-xs opacity-70">
              No family profiles added yet. Add optional profiles in Settings for tailored
              guidance.
            </p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {familyProfiles.map((member) => (
                <div
                  key={member.id}
                  className="rounded-xl border border-[#E2E8E5] p-3 text-xs dark:border-emerald-950/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold">{member.name}</span>
                    <span className="rounded-full bg-emerald-950/5 px-2 py-0.5 capitalize dark:bg-white/10">
                      {member.group}
                      {member.respiratorySensitivity ? ' • Sensitive' : ''}
                    </span>
                  </div>
                  <p className="mt-1.5 opacity-80">
                    {highAqi || member.respiratorySensitivity
                      ? 'Limit outdoor exertion today, keep indoor air free of smoke/incense, and use an N95 mask if commuting.'
                      : 'Routine outdoor activity is generally okay; monitor comfort near busy roads.'}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50/70 p-2.5 text-[11px] text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              Environmental guidance only — not a medical diagnosis. Seek urgent medical care
              for severe breathing difficulties.
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
