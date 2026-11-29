import { useState } from 'react';
import { Plus, Trash2, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FamilyMember } from '../types';
import { Button, Card } from '../components/ui/primitives';

export function SettingsPage() {
  const {
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    demoMode,
    setDemoMode,
    lowGraphicsMode,
    setLowGraphicsMode,
    familyProfiles,
    setFamilyProfiles,
    resetAllData,
  } = useApp();

  const [name, setName] = useState('');
  const [group, setGroup] = useState<'adult' | 'child' | 'elderly'>('adult');
  const [respiratorySensitivity, setRespiratorySensitivity] = useState(false);
  const [notes, setNotes] = useState('');

  const addMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const newMember: FamilyMember = {
      id: `fam-${Date.now()}`,
      name: name.trim(),
      group,
      respiratorySensitivity,
      notes: notes.trim() || undefined,
    };
    setFamilyProfiles([...familyProfiles, newMember]);
    setName('');
    setNotes('');
    setRespiratorySensitivity(false);
  };

  const removeMember = (id: string) => {
    setFamilyProfiles(familyProfiles.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings & Family Profiles</h1>
        <p className="mt-1 text-xs opacity-70">
          Preferences and optional family profiles are stored privately in your browser’s
          localStorage.
        </p>
      </div>

      {/* Family Profiles */}
      <Card>
        <h2 className="flex items-center gap-2 text-base font-bold">
          <Users className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
          Optional Family Profiles
        </h2>
        <p className="mt-1 text-xs opacity-70">
          Add household members so AI recommendations account for children, elderly parents,
          or voluntary respiratory sensitivity. No medical records required.
        </p>

        <form onSubmit={addMember} className="mt-4 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name / Nickname"
            className="rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-xs dark:border-emerald-900/60"
          />
          <select
            value={group}
            onChange={(e) => setGroup(e.target.value as 'adult' | 'child' | 'elderly')}
            className="rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-xs dark:border-emerald-900/60"
          >
            <option value="adult">Adult</option>
            <option value="child">Child</option>
            <option value="elderly">Elderly</option>
          </select>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional note (e.g. school commute)"
            className="rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-xs dark:border-emerald-900/60"
          />
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={respiratorySensitivity}
                onChange={(e) => setRespiratorySensitivity(e.target.checked)}
              />
              Sensitive
            </label>
            <Button size="sm" type="submit" disabled={!name.trim()}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
        </form>

        <div className="mt-4 space-y-2">
          {familyProfiles.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between rounded-xl border border-[#E2E8E5] px-3.5 py-2.5 text-xs dark:border-emerald-950/60"
            >
              <div>
                <span className="font-bold">{m.name}</span>{' '}
                <span className="capitalize opacity-70">({m.group})</span>
                {m.respiratorySensitivity && (
                  <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                    Respiratory Sensitivity
                  </span>
                )}
                {m.notes && <div className="mt-0.5 opacity-70">{m.notes}</div>}
              </div>
              <button
                onClick={() => removeMember(m.id)}
                aria-label={`Remove ${m.name}`}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* General Preferences */}
      <Card className="space-y-4">
        <h2 className="text-base font-bold">Application Preferences</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-xs">
            <span className="font-medium opacity-75">Assistant Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'hinglish')}
              className="mt-1 w-full rounded-xl border border-[#E2E8E5] bg-transparent px-3 py-2 text-sm dark:border-emerald-900/60"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="hinglish">Hinglish</option>
            </select>
          </label>

          <div className="flex items-center justify-between rounded-xl border border-[#E2E8E5] px-3 py-2 text-xs dark:border-emerald-950/60">
            <span>Dark Theme</span>
            <Button size="sm" variant="outline" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? 'Dark' : 'Light'}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E2E8E5] px-3 py-2 text-xs dark:border-emerald-950/60">
            <span>Winter Smog Demo Mode</span>
            <Button size="sm" variant="outline" onClick={() => setDemoMode(!demoMode)}>
              {demoMode ? 'Enabled' : 'Disabled'}
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E2E8E5] px-3 py-2 text-xs dark:border-emerald-950/60">
            <span>Low Graphics Mode (3D)</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLowGraphicsMode(!lowGraphicsMode)}
            >
              {lowGraphicsMode ? 'Enabled' : 'Standard'}
            </Button>
          </div>
        </div>

        <div className="border-t border-[#E2E8E5] pt-4 dark:border-emerald-950/60">
          <Button size="sm" variant="danger" onClick={resetAllData}>
            Reset Local Preferences & Impact History
          </Button>
        </div>
      </Card>
    </div>
  );
}
