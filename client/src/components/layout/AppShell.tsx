import React, { useState } from 'react';
import {
  Activity,
  Award,
  Bot,
  CalendarClock,
  Compass,
  FlaskConical,
  Home,
  LayoutDashboard,
  Leaf,
  MapPin,
  Menu,
  Moon,
  Navigation,
  RefreshCw,
  Search,
  Settings,
  Sliders,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { GeocodedLocation, PageId } from '../../types';
import { api } from '../../lib/api';
import { Button } from '../ui/primitives';
import { DemoBanner } from '../shared/DemoBanner';
import { cn } from '../../lib/utils';

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'assistant', label: 'AI Assistant', icon: Bot },
  { id: 'planner', label: 'Smart Day Planner', icon: CalendarClock },
  { id: 'indoor', label: 'Indoor Air Guide', icon: Home },
  { id: 'eco', label: 'Eco Alternatives', icon: Leaf },
  { id: 'simulator', label: 'Impact Simulator', icon: Sliders },
  { id: 'map', label: 'Community Map', icon: Compass },
  { id: 'impact', label: 'My Impact', icon: Award },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    page,
    setPage,
    location,
    setLocation,
    demoMode,
    setDemoMode,
    language,
    setLanguage,
    darkMode,
    setDarkMode,
    report,
    loadingReport,
    refreshReport,
    detectLocation,
    detectingLocation,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodedLocation[]>([]);
  const [searching, setSearching] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    setSearching(true);
    try {
      const res = await api.geocode(q);
      setResults(res.results);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const selectCity = (loc: GeocodedLocation) => {
    setDemoMode(false);
    setLocation(loc);
    setSearchOpen(false);
    setQuery('');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <button
          onClick={() => {
            setPage('landing');
            setMobileOpen(false);
          }}
          className="mb-6 flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition hover:bg-emerald-950/5 dark:hover:bg-white/5"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#166534] text-white shadow-sm">
            <Wind className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold tracking-tight">VAYURA AI</div>
            <div className="text-[11px] text-emerald-900/60 dark:text-emerald-200/60">
              Breathe Better. Live Smarter.
            </div>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = page === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setPage(item.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active
                    ? 'bg-[#166534] text-white shadow-sm'
                    : 'text-[#17251D]/80 hover:bg-emerald-950/5 dark:text-emerald-100/80 dark:hover:bg-white/5'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 space-y-2 border-t border-[#E2E8E5] pt-4 dark:border-emerald-950/60">
        <button
          onClick={() => setDemoMode(!demoMode)}
          className={cn(
            'flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-medium transition',
            demoMode
              ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
              : 'border-[#E2E8E5] bg-[#F8FAF9] text-[#17251D] dark:border-emerald-950/60 dark:bg-emerald-950/30 dark:text-emerald-100'
          )}
        >
          <span className="flex items-center gap-2">
            <FlaskConical className="h-3.5 w-3.5" />
            Winter Smog Demo
          </span>
          <span>{demoMode ? 'ON' : 'OFF'}</span>
        </button>
        <div className="px-1 text-[11px] text-emerald-900/55 dark:text-emerald-200/55">
          Standard: US EPA AQI
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAF9] text-[#17251D] dark:bg-[#0B120E] dark:text-[#E8F0EB]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E2E8E5] bg-white dark:border-emerald-950/60 dark:bg-[#0F1813] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 bg-white dark:bg-[#0F1813]">
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="absolute right-3 top-3 rounded-lg p-2 hover:bg-black/5"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-[#E2E8E5] bg-white/90 px-4 py-3 backdrop-blur dark:border-emerald-950/60 dark:bg-[#0F1813]/90 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation menu"
                className="rounded-xl p-2 hover:bg-black/5 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <div className="relative">
                <button
                  onClick={() => {
                    setSearchOpen(!searchOpen);
                    if (!searchOpen && results.length === 0) {
                      void handleSearch('');
                    }
                  }}
                  className="flex items-center gap-2 rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] px-3 py-1.5 text-sm font-medium hover:border-[#10B981] dark:border-emerald-900/60 dark:bg-[#111C16]"
                >
                  <MapPin className="h-4 w-4 text-[#166534] dark:text-[#10B981]" />
                  <span className="max-w-[160px] truncate sm:max-w-[240px]">
                    {demoMode ? 'New Delhi (Demo)' : location.name}
                  </span>
                  <Search className="h-3.5 w-3.5 opacity-60" />
                </button>

                {searchOpen && (
                  <div className="absolute left-0 top-11 z-40 w-72 rounded-2xl border border-[#E2E8E5] bg-white p-3 shadow-xl dark:border-emerald-900/60 dark:bg-[#111C16] sm:w-80">
                    <div className="flex items-center gap-2 rounded-xl border border-[#E2E8E5] px-2.5 py-1.5 dark:border-emerald-900/60">
                      <Search className="h-4 w-4 opacity-50" />
                      <input
                        type="text"
                        value={query}
                        onChange={(e) => void handleSearch(e.target.value)}
                        placeholder="Search city (e.g. Delhi, Mumbai, Pune)..."
                        className="w-full bg-transparent text-sm outline-none"
                        autoFocus
                      />
                    </div>
                    <div className="mt-2 max-h-56 overflow-y-auto">
                      {searching && (
                        <div className="px-2 py-3 text-xs opacity-60">Searching cities...</div>
                      )}
                      {!searching && results.length === 0 && (
                        <div className="px-2 py-3 text-xs opacity-60">No matching cities found.</div>
                      )}
                      {results.map((r) => (
                        <button
                          key={`${r.id}-${r.latitude}`}
                          onClick={() => selectCity(r)}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                        >
                          <span className="font-medium">{r.name}</span>
                          <span className="opacity-60">
                            {[r.admin1, r.country].filter(Boolean).join(', ')}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={detectLocation}
                disabled={detectingLocation}
                title="Detect current location"
              >
                <Navigation className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">
                  {detectingLocation ? 'Locating...' : 'Detect'}
                </span>
              </Button>

              <Button
                size="sm"
                variant="ghost"
                onClick={() => void refreshReport()}
                disabled={loadingReport}
                aria-label="Refresh air quality data"
                title="Refresh air quality data"
              >
                <RefreshCw className={cn('h-4 w-4', loadingReport && 'animate-spin')} />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              {report && (
                <div className="hidden items-center gap-1.5 rounded-xl border border-[#E2E8E5] px-2.5 py-1 text-xs font-semibold dark:border-emerald-900/60 md:flex">
                  <Activity className="h-3.5 w-3.5 text-[#10B981]" />
                  <span>US AQI: {report.current.usAqi}</span>
                </div>
              )}

              <select
                aria-label="Select language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'hinglish')}
                className="h-8 rounded-lg border border-[#E2E8E5] bg-transparent px-2 text-xs font-medium outline-none dark:border-emerald-900/60"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="hinglish">Hinglish</option>
              </select>

              <button
                onClick={() => setDarkMode(!darkMode)}
                aria-label="Toggle color theme"
                className="rounded-lg border border-[#E2E8E5] p-1.5 hover:bg-black/5 dark:border-emerald-900/60 dark:hover:bg-white/5"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          <DemoBanner
            report={report}
            onDisableDemo={() => setDemoMode(false)}
            onRetryLive={() => void refreshReport()}
          />
          {children}
        </main>
      </div>
    </div>
  );
}
