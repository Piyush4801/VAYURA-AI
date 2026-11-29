import { lazy, Suspense, useState } from 'react';
import { Home, Info, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { IndoorGuideResponse } from '../types';
import { Badge, Button, Card, Skeleton } from '../components/ui/primitives';

const IndoorHouseScene = lazy(() =>
  import('../components/three/IndoorHouseScene').then((m) => ({
    default: m.IndoorHouseScene,
  }))
);

export function IndoorGuidePage() {
  const { report, language } = useApp();
  const [cookingFuel, setCookingFuel] = useState<'gas' | 'electricity' | 'mixed'>('gas');
  const [hasExhaustFan, setHasExhaustFan] = useState(true);
  const [hasAirPurifier, setHasAirPurifier] = useState(false);
  const [usesIncenseOrCandles, setUsesIncenseOrCandles] = useState(true);
  const [indoorSmoking, setIndoorSmoking] = useState(false);
  const [windowsFrequentlyOpened, setWindowsFrequentlyOpened] = useState(true);
  const [nearBusyRoad, setNearBusyRoad] = useState(true);

  const [result, setResult] = useState<IndoorGuideResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!report) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.indoorGuide({
        language,
        report,
        questionnaire: {
          cookingFuel,
          hasExhaustFan,
          hasAirPurifier,
          usesIncenseOrCandles,
          indoorSmoking,
          windowsFrequentlyOpened,
          nearBusyRoad,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate indoor guide.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Indoor Air Quality Guide</h1>
          <p className="mt-1 text-xs opacity-70">
            Practical, evidence-based source control, ventilation, and filtration steps for
            your home.
          </p>
        </div>
        <Button onClick={() => void handleGenerate()} disabled={loading || !report}>
          <Sparkles className="h-4 w-4" />
          {loading ? 'Generating...' : 'Get Personalized Indoor Plan'}
        </Button>
      </div>

      {/* Interactive 3D Indoor Air Quality Explorer */}
      <Suspense fallback={<Skeleton className="h-[380px] w-full" />}>
        <IndoorHouseScene outdoorUsAqi={report?.current.usAqi ?? 150} />
      </Suspense>

      {/* Interactive Questionnaire */}
      <Card>
        <h2 className="text-sm font-bold">Household Questionnaire</h2>
        <p className="mt-1 text-xs opacity-70">
          Answer these 7 quick questions to identify controllable indoor risk factors.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs">
            <span className="font-medium">Primary Cooking Fuel</span>
            <select
              value={cookingFuel}
              onChange={(e) =>
                setCookingFuel(e.target.value as 'gas' | 'electricity' | 'mixed')
              }
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="gas">Gas (LPG / Piped)</option>
              <option value="electricity">Electricity / Induction</option>
              <option value="mixed">Mixed (Gas + Induction)</option>
            </select>
          </label>

          {[
            {
              label: 'Kitchen exhaust fan / chimney available?',
              val: hasExhaustFan,
              set: setHasExhaustFan,
            },
            {
              label: 'HEPA air purifier available?',
              val: hasAirPurifier,
              set: setHasAirPurifier,
            },
            {
              label: 'Incense sticks, dhoop, or candles used?',
              val: usesIncenseOrCandles,
              set: setUsesIncenseOrCandles,
            },
            {
              label: 'Any indoor smoking?',
              val: indoorSmoking,
              set: setIndoorSmoking,
            },
            {
              label: 'Are windows frequently kept open?',
              val: windowsFrequentlyOpened,
              set: setWindowsFrequentlyOpened,
            },
            {
              label: 'Is the home near a busy road?',
              val: nearBusyRoad,
              set: setNearBusyRoad,
            },
          ].map((q) => (
            <div
              key={q.label}
              className="flex items-center justify-between rounded-xl border border-[#E2E8E5] px-3 py-2.5 text-xs dark:border-emerald-950/60"
            >
              <span className="pr-2 font-medium">{q.label}</span>
              <button
                type="button"
                onClick={() => q.set(!q.val)}
                className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                  q.val
                    ? 'bg-[#166534] text-white'
                    : 'bg-emerald-950/10 text-[#17251D] dark:bg-white/10 dark:text-emerald-100'
                }`}
              >
                {q.val ? 'Yes' : 'No'}
              </button>
            </div>
          ))}
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {!result && !loading && (
        <Card className="py-10 text-center">
          <Home className="mx-auto h-10 w-10 text-[#166534] opacity-70 dark:text-[#10B981]" />
          <h3 className="mt-3 text-base font-bold">Tailor your indoor air strategy</h3>
          <p className="mt-1 text-xs opacity-70">
            Click “Get Personalized Indoor Plan” to generate room-by-room actions.
          </p>
        </Card>
      )}

      {result && (
        <div className="space-y-4">
          <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-sm font-medium">{result.guide.summary}</p>
            <div className="mt-2 flex items-start gap-2 text-xs opacity-80">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{result.guide.riskFactorsNote}</span>
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            {result.guide.categories.map((cat) => (
              <Card key={cat.category} className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold">{cat.title}</h3>
                    <Badge
                      className={
                        cat.priority === 'high'
                          ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/50 dark:text-red-300'
                          : 'border-emerald-200 bg-emerald-50 text-[#166534] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                      }
                    >
                      {cat.priority.toUpperCase()} PRIORITY
                    </Badge>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {cat.actions.map((a, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-[#E2E8E5] p-3 text-xs dark:border-emerald-950/60"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold">{a.action}</span>
                          <span className="shrink-0 rounded bg-emerald-950/5 px-1.5 py-0.5 text-[10px] capitalize dark:bg-white/10">
                            {a.costLevel.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="mt-1 opacity-75">{a.whyItMatters}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
