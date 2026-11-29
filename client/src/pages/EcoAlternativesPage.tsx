import { useState } from 'react';
import { CheckCircle2, Leaf, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import { EcoAlternativesResponse } from '../types';
import { Badge, Button, Card } from '../components/ui/primitives';

export function EcoAlternativesPage() {
  const { report, language, impact, toggleEcoAdoption } = useApp();
  const [primaryCommute, setPrimaryCommute] = useState('car_solo');
  const [dailyDistanceKm, setDailyDistanceKm] = useState(18);
  const [budgetLevel, setBudgetLevel] = useState<'low' | 'medium' | 'flexible'>('medium');
  const [cityAccessibility, setCityAccessibility] = useState<
    'metro_available' | 'bus_available' | 'limited_transit'
  >('metro_available');

  const [result, setResult] = useState<EcoAlternativesResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!report) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.ecoAlternatives({
        language,
        report,
        lifestyle: {
          primaryCommute,
          dailyDistanceKm,
          budgetLevel,
          cityAccessibility,
        },
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load eco alternatives.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Eco Alternatives — Smart Eco Swap</h1>
          <p className="mt-1 text-xs opacity-70">
            Compare everyday habits with practical, AQI-aware sustainable alternatives.
          </p>
        </div>
        <Button onClick={() => void handleGenerate()} disabled={loading || !report}>
          <Sparkles className="h-4 w-4" />
          {loading ? 'Personalizing...' : 'Generate Eco Swaps'}
        </Button>
      </div>

      <Card>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block text-xs">
            <span className="font-medium opacity-75">Current Primary Commute</span>
            <select
              value={primaryCommute}
              onChange={(e) => setPrimaryCommute(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="car_solo">Private Car (Solo)</option>
              <option value="two_wheeler">Petrol Two-Wheeler</option>
              <option value="public_bus">Public Bus</option>
              <option value="metro_rail">Metro / Rail</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Daily Round-Trip (km)</span>
            <input
              type="number"
              min={1}
              max={150}
              value={dailyDistanceKm}
              onChange={(e) => setDailyDistanceKm(Number(e.target.value) || 0)}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            />
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Budget Preference</span>
            <select
              value={budgetLevel}
              onChange={(e) =>
                setBudgetLevel(e.target.value as 'low' | 'medium' | 'flexible')
              }
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="low">Low / Cost-Saving</option>
              <option value="medium">Balanced</option>
              <option value="flexible">Flexible</option>
            </select>
          </label>
          <label className="block text-xs">
            <span className="font-medium opacity-75">Local Transit Access</span>
            <select
              value={cityAccessibility}
              onChange={(e) =>
                setCityAccessibility(
                  e.target.value as 'metro_available' | 'bus_available' | 'limited_transit'
                )
              }
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="metro_available">Metro + Bus Available</option>
              <option value="bus_available">Bus / Auto Available</option>
              <option value="limited_transit">Limited Public Transit</option>
            </select>
          </label>
        </div>
      </Card>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
          {error}
        </div>
      )}

      {!result && !loading && (
        <Card className="py-10 text-center">
          <Leaf className="mx-auto h-10 w-10 text-[#166534] opacity-70 dark:text-[#10B981]" />
          <h3 className="mt-3 text-base font-bold">Discover practical low-emission swaps</h3>
          <p className="mt-1 text-xs opacity-70">
            Click “Generate Eco Swaps” to compare convenience, cost, and AQI suitability.
          </p>
        </Card>
      )}

      {result && (
        <div className="space-y-4">
          <Card className="border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/30">
            <p className="text-sm font-medium">{result.data.summary}</p>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            {result.data.alternatives.map((alt) => {
              const adopted = impact.adoptedEcoIds.includes(alt.id);
              return (
                <Card key={alt.id} className="flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-wider opacity-60">
                          Current: {alt.currentHabit}
                        </span>
                        <h3 className="mt-0.5 text-base font-bold text-[#166534] dark:text-[#10B981]">
                          {alt.suggestedAlternative}
                        </h3>
                      </div>
                      <Badge className="border-emerald-200 bg-emerald-50 text-[#166534] dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                        Convenience: {alt.convenience}
                      </Badge>
                    </div>

                    <p className="text-xs leading-relaxed opacity-85">{alt.explanation}</p>

                    <div className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-lg bg-[#F8FAF9] p-2.5 dark:bg-emerald-950/30">
                        <strong>Cost Impact:</strong> {alt.costImplication}
                      </div>
                      <div className="rounded-lg bg-[#F8FAF9] p-2.5 dark:bg-emerald-950/30">
                        <strong>Environmental Benefit:</strong> {alt.environmentalBenefit}
                      </div>
                    </div>

                    <div className="text-xs opacity-80">
                      <strong>Feasibility:</strong> {alt.practicalFeasibility}
                    </div>
                    <div className="rounded-lg bg-amber-50/70 p-2 text-xs text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
                      <strong>AQI Note:</strong> {alt.aqiSuitabilityNote}
                    </div>
                  </div>

                  <div className="mt-4 pt-2">
                    <Button
                      size="sm"
                      variant={adopted ? 'secondary' : 'primary'}
                      onClick={() => toggleEcoAdoption(alt.id, 4.2)}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {adopted ? 'Adopted in My Impact' : 'Adopt This Swap'}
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
