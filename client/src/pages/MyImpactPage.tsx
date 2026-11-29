import { useState } from 'react';
import { Award, Check, Copy, Flame, Leaf, Megaphone } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { Button, Card } from '../components/ui/primitives';

const COMMUNITY_INITIATIVES = [
  {
    title: 'Workplace / Neighborhood Carpool Group',
    desc: 'Coordinate 3–4 commuters on similar office timings to cut solo car trips and traffic idling.',
  },
  {
    title: 'School & Market Anti-Idling Drive',
    desc: 'Encourage parents and drivers to switch off engines during waits longer than 30 seconds.',
  },
  {
    title: 'Zero Leaf & Waste Burning Pledge',
    desc: 'Partner with your RWA or housing society to compost dry leaves instead of burning them.',
  },
  {
    title: 'Public Transit & Last-Mile Sharing',
    desc: 'Share metro/bus feeder routes with neighbors to make low-emission commuting easier.',
  },
];

export function MyImpactPage() {
  const { impact, report } = useApp();
  const [copiedMsg, setCopiedMsg] = useState(false);

  // Habit-engagement Green Score (0 - 100)
  const greenScore = Math.min(
    100,
    impact.completedPlanIds.length * 8 +
      impact.adoptedEcoIds.length * 14 +
      impact.weeklyStreakDays * 4
  );

  const chartData =
    impact.history.length > 0
      ? impact.history
      : [{ label: 'Today', points: greenScore }];

  const communityMessage = `Hi neighbors! In ${
    report?.location.name || 'our city'
  }, air quality is currently ${
    report ? `US AQI ${report.current.usAqi} (${report.classification.categoryLabel})` : 'elevated'
  }. Let's protect our families together: 1) Avoid burning dry leaves or waste, 2) Turn off car/bike engines at red lights and school pickups, and 3) Share rides or use metro/bus where possible. Small collective habits make our neighborhood air cleaner to breathe!`;

  const copyMessage = async () => {
    await navigator.clipboard.writeText(communityMessage);
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Environmental Impact & Community Action</h1>
        <p className="mt-1 text-xs opacity-70">
          Track your completed clean-air routines, adopted eco swaps, and community outreach.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-emerald-200 bg-emerald-50/40 dark:border-emerald-900/60 dark:bg-emerald-950/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold opacity-75">Green Score</span>
            <Award className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold text-[#166534] dark:text-[#10B981]">
            {greenScore} / 100
          </div>
          <p className="mt-1 text-[11px] opacity-75">
            Habit-engagement score only — not a clinical health score or air quality measurement.
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold opacity-75">Actions Completed</span>
            <Leaf className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold">{impact.completedActionsCount}</div>
          <p className="mt-1 text-[11px] opacity-70">
            {impact.completedPlanIds.length} day plan items • {impact.adoptedEcoIds.length} eco swaps
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold opacity-75">Est. CO₂e Avoided</span>
            <Leaf className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 text-3xl font-extrabold">{impact.estimatedCo2SavedKg} kg</div>
          <p className="mt-1 text-[11px] opacity-70">
            Illustrative estimate from adopted swaps
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold opacity-75">Active Streak</span>
            <Flame className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-3xl font-extrabold">{impact.weeklyStreakDays} day(s)</div>
          <p className="mt-1 text-[11px] opacity-70">
            Every small step helps build lasting habits
          </p>
        </Card>
      </div>

      {/* Chart + Community Action */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <h2 className="text-base font-bold">Habit Engagement Progress</h2>
          <p className="mb-4 text-xs opacity-65">
            Points earned from completing daily clean-air routines and adopting eco swaps
          </p>
          <div className="h-56 w-full" aria-label="Habit engagement chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="points" name="Habit Points" fill="#166534" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-6">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Megaphone className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
              Shareable Community Awareness Message
            </h2>
            <p className="mt-1 text-xs opacity-70">
              Copy and share with your RWA, school parent group, or workplace team.
            </p>
            <div className="mt-3 rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] p-3 text-xs leading-relaxed dark:border-emerald-950/60 dark:bg-emerald-950/30">
              {communityMessage}
            </div>
          </div>
          <div className="mt-4">
            <Button size="sm" onClick={() => void copyMessage()}>
              {copiedMsg ? (
                <>
                  <Check className="h-4 w-4" /> Copied Message
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" /> Copy Community Message
                </>
              )}
            </Button>
          </div>
        </Card>
      </div>

      {/* Community Initiatives */}
      <Card>
        <h2 className="text-base font-bold">Practical Community Initiatives</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {COMMUNITY_INITIATIVES.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-[#E2E8E5] p-3.5 text-xs dark:border-emerald-950/60"
            >
              <div className="font-bold">{item.title}</div>
              <p className="mt-1 opacity-75">{item.desc}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
