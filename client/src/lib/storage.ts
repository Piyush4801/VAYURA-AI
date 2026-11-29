import { FamilyMember, GeocodedLocation, HabitImpactState, LanguageCode } from '../types';

const KEYS = {
  LOCATION: 'vayura_location_v1',
  DEMO_MODE: 'vayura_demo_mode_v1',
  LANGUAGE: 'vayura_language_v1',
  DARK_MODE: 'vayura_dark_mode_v1',
  LOW_GRAPHICS: 'vayura_low_graphics_v1',
  FAMILY: 'vayura_family_v1',
  IMPACT: 'vayura_impact_v1',
  LAST_REPORT: 'vayura_last_report_v1',
};

export function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const storage = {
  getLocation: (): GeocodedLocation =>
    loadJson<GeocodedLocation>(KEYS.LOCATION, {
      id: 1273294,
      name: 'New Delhi',
      latitude: 28.6139,
      longitude: 77.209,
      country: 'India',
      admin1: 'Delhi',
    }),
  setLocation: (loc: GeocodedLocation) => saveJson(KEYS.LOCATION, loc),

  getDemoMode: (): boolean => loadJson<boolean>(KEYS.DEMO_MODE, false),
  setDemoMode: (val: boolean) => saveJson(KEYS.DEMO_MODE, val),

  getLanguage: (): LanguageCode => loadJson<LanguageCode>(KEYS.LANGUAGE, 'en'),
  setLanguage: (lang: LanguageCode) => saveJson(KEYS.LANGUAGE, lang),

  getDarkMode: (): boolean => loadJson<boolean>(KEYS.DARK_MODE, false),
  setDarkMode: (dark: boolean) => saveJson(KEYS.DARK_MODE, dark),

  getLowGraphicsMode: (): boolean => loadJson<boolean>(KEYS.LOW_GRAPHICS, false),
  setLowGraphicsMode: (val: boolean) => saveJson(KEYS.LOW_GRAPHICS, val),

  getFamily: (): FamilyMember[] =>
    loadJson<FamilyMember[]>(KEYS.FAMILY, [
      {
        id: 'fam-1',
        name: 'Aarav',
        group: 'child',
        respiratorySensitivity: false,
        notes: 'School commute at 7:45 AM',
      },
      {
        id: 'fam-2',
        name: 'Dadi (Grandmother)',
        group: 'elderly',
        respiratorySensitivity: true,
        notes: 'Prefers morning walk; sensitive to winter smog',
      },
    ]),
  setFamily: (fam: FamilyMember[]) => saveJson(KEYS.FAMILY, fam),

  getImpact: (): HabitImpactState =>
    loadJson<HabitImpactState>(KEYS.IMPACT, {
      completedPlanIds: [],
      adoptedEcoIds: [],
      completedActionsCount: 0,
      estimatedCo2SavedKg: 0,
      weeklyStreakDays: 1,
      history: [],
    }),
  setImpact: (impact: HabitImpactState) => saveJson(KEYS.IMPACT, impact),

  clearAll: () => {
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  },
};
