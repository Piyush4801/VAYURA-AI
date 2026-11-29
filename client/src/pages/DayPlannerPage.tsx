import { useState } from 'react';
import { CalendarClock, CheckCircle2, Circle, RefreshCw, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { DayPlanResponse } from '../types';
import { Badge, Button, Card } from '../components/ui/primitives';

export function DayPlannerPage() {
  const { report, language, familyProfiles, impact, togglePlanCompletion } = useApp();
  const [wakeUpTime, setWakeUpTime] = useState('06:30');
  const [workStartTime, setWorkStartTime] = useState('09:30');
  const [workEndTime, setWorkEndTime] = useState('18:00');
  const [commuteMode, setCommuteMode] = useState('car_solo');
  const [exercisePreference, setExercisePreference] = useState('morning_walk');
  const [lifestyleNotes, setLifestyleNotes] = useState('');

  const [result, setResult] = useState<DayPlanResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!report) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.dayPlan({
        language,
        report,
        familyProfiles,
        schedule: {
          wakeUpTime,
          workStartTime,
          workEndTime,
          commuteMode,
          exercisePreference,
          lifestyleNotes,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate day plan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Smart AI Day Planner</h1>
          <p className="mt-1 text-xs opacity-70">
            Generate a pollution-aware daily routine tailored to your schedule, commute, and
            family needs.
          </p>
        </div>
        <Button onClick={() => void handleGenerate()} disabled={loading || !report}>
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          {result ? 'Regenerate Plan' : 'Generate Smart Day Plan'}
        </Button>
      </div>

      {/* Preferences Form */}
      <Card>
        <h2 className="text-sm font-bold">Your Daily Schedule & Preferences</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <label className="block text-xs">
            <span className="font-medium opacity-75">Wake-up Time</span>
            <input
              type="time"
              value={wakeUpTime}
              onChange={(e) => setWakeUpTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Work / College Start</span>
            <input
              type="time"
              value={workStartTime}
              onChange={(e) => setWorkStartTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Work / College End</span>
            <input
              type="time"
              value={workEndTime}
              onChange={(e) => setWorkEndTime(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Commute Method</span>
            <select
              value={commuteMode}
              onChange={(e) => setCommuteMode(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="car_solo">Private Car (Solo)</option>
              <option value="two_wheeler">Two-Wheeler</option>
              <option value="metro_rail">Metro / Rail</option>
              <option value="public_bus">Public Bus</option>
              <option value="carpool">Carpool</option>
              <option value="work_from_home">Work From Home</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Exercise Preference</span>
            <select
              value={exercisePreference}
              onChange={(e) => setExercisePreference(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="morning_walk">Morning Walk / Jog</option>
              <option value="evening_run">Evening Run</option>
              <option value="indoor_gym">Indoor Gym / Yoga</option>
              <option value="cycling">Outdoor Cycling</option>
            </select>
          </label>
        </div>
        <div className="mt-3">
          <input
            type="text"
            value={lifestyleNotes}
            onChange={(e) => setLifestyleNotes(e.target.value)}
            placeholder="Optional notes (e.g., school drop-off at 7:45 AM, elderly parent walk)..."
            className="w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-xs outline-none dark:border-emerald-900/60"
          />
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </div>
      )}

      {!result && !loading && (
        <Card className="py-12 text-center">
          <CalendarClock className="mx-auto h-10 w-10 text-[#166534] opacity-70 dark:text-[#10B981]" />
          <h3 className="mt-3 text-base font-bold">Ready to build your clean-air day plan</h3>
          <p className="mt-1 text-xs opacity-70">
            Click “Generate Smart Day Plan” to create an interactive timeline based on{' '}
            {report?.location.name || 'your city'}’s forecast.
          </p>
        </Card>
      )}

      {result && (
        <div className="space-y-4">
          <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium">{result.plan.summary}</p>
              <Badge className="border-emerald-300 bg-white text-[#166534] dark:bg-emerald-950 dark:text-emerald-300">
                {result.provider === 'gemini' ? 'Gemini AI Plan' : 'Deterministic Plan'}
              </Badge>
            </div>
            <div className="mt-2 flex items-start gap-2 text-xs opacity-80">
              <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{result.plan.cautionNote}</span>
            </div>
          </Card>

          <div className="space-y-3">
            {result.plan.items.map((item) => {
              const done = impact.completedPlanIds.includes(item.id);
              return (
                <Card
                  key={item.id}
                  className={done ? 'border-emerald-300 bg-emerald-50/30 dark:border-emerald-800' : ''}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#166534] px-2.5 py-0.5 text-xs font-semibold text-white">
                          {item.suggestedTime}
                        </span>
                        <h3 className="text-base font-bold">{item.title}</h3>
                      </div>
                      <p className="text-sm font-medium text-[#166534] dark:text-[#10B981]">
                        {item.recommendedAction}
                      </p>
                      <p className="text-xs opacity-75">
                        <strong>Air Quality Context:</strong> {item.relevantAqiInfo}
                      </p>
                      <p className="text-xs opacity-80">
                        <strong>Why:</strong> {item.explanation}
                      </p>
                      <div className="grid gap-2 pt-1 text-xs sm:grid-cols-2">
                        <div className="rounded-lg bg-[#F8FAF9] p-2 dark:bg-emerald-950/30">
                          <strong>Expected Benefit:</strong> {item.expectedBenefit}
                        </div>
                        <div className="rounded-lg bg-amber-50/70 p-2 dark:bg-amber-950/30">
                          <strong>If Conditions Worsen:</strong> {item.fallbackIfWorsens}
                        </div>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant={done ? 'secondary' : 'outline'}
                      onClick={() => togglePlanCompletion(item.id)}
                      className="shrink-0"
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="h-4 w-4" /> Completed
                        </>
                      ) : (
                        <>
                          <Circle className="h-4 w-4" /> Mark Done
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
