import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  AirQualityReport,
  FamilyMember,
  GeocodedLocation,
  HabitImpactState,
  LanguageCode,
  PageId,
} from '../types';
import { api } from '../lib/api';
import { storage } from '../lib/storage';

interface AppContextValue {
  page: PageId;
  setPage: (p: PageId) => void;
  location: GeocodedLocation;
  setLocation: (loc: GeocodedLocation) => void;
  demoMode: boolean;
  setDemoMode: (val: boolean) => void;
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  lowGraphicsMode: boolean;
  setLowGraphicsMode: (val: boolean) => void;
  report: AirQualityReport | null;
  loadingReport: boolean;
  reportError: string | null;
  refreshReport: () => Promise<void>;
  detectLocation: () => void;
  detectingLocation: boolean;
  familyProfiles: FamilyMember[];
  setFamilyProfiles: (members: FamilyMember[]) => void;
  impact: HabitImpactState;
  togglePlanCompletion: (planId: string) => void;
  toggleEcoAdoption: (ecoId: string, estimatedCo2Kg?: number) => void;
  resetAllData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [page, setPage] = useState<PageId>('landing');
  const [location, setLocationState] = useState<GeocodedLocation>(() => storage.getLocation());
  const [demoMode, setDemoModeState] = useState<boolean>(() => storage.getDemoMode());
  const [language, setLanguageState] = useState<LanguageCode>(() => storage.getLanguage());
  const [darkMode, setDarkModeState] = useState<boolean>(() => storage.getDarkMode());
  const [lowGraphicsMode, setLowGraphicsModeState] = useState<boolean>(() =>
    storage.getLowGraphicsMode()
  );
  const [report, setReport] = useState<AirQualityReport | null>(null);
  const [loadingReport, setLoadingReport] = useState<boolean>(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [detectingLocation, setDetectingLocation] = useState<boolean>(false);
  const [familyProfiles, setFamilyState] = useState<FamilyMember[]>(() => storage.getFamily());
  const [impact, setImpactState] = useState<HabitImpactState>(() => storage.getImpact());

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    storage.setDarkMode(darkMode);
  }, [darkMode]);

  const setLocation = useCallback((loc: GeocodedLocation) => {
    setLocationState(loc);
    storage.setLocation(loc);
  }, []);

  const setDemoMode = useCallback((val: boolean) => {
    setDemoModeState(val);
    storage.setDemoMode(val);
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang);
    storage.setLanguage(lang);
  }, []);

  const setDarkMode = useCallback((dark: boolean) => {
    setDarkModeState(dark);
  }, []);

  const setLowGraphicsMode = useCallback((val: boolean) => {
    setLowGraphicsModeState(val);
    storage.setLowGraphicsMode(val);
  }, []);

  const setFamilyProfiles = useCallback((members: FamilyMember[]) => {
    setFamilyState(members);
    storage.setFamily(members);
  }, []);

  const refreshReport = useCallback(async () => {
    setLoadingReport(true);
    setReportError(null);
    try {
      const data = await api.airQuality(location, demoMode);
      setReport(data);
    } catch (err) {
      setReportError(
        err instanceof Error ? err.message : 'Failed to load air quality data.'
      );
    } finally {
      setLoadingReport(false);
    }
  }, [location, demoMode]);

  useEffect(() => {
    void refreshReport();
  }, [refreshReport]);

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setReportError('Browser geolocation is not supported on this device.');
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setDemoMode(false);
        setLocation({
          id: Date.now(),
          name: 'Current Location',
          latitude: Number(pos.coords.latitude.toFixed(4)),
          longitude: Number(pos.coords.longitude.toFixed(4)),
          country: 'Detected via GPS',
        });
        setDetectingLocation(false);
      },
      () => {
        setDetectingLocation(false);
        setReportError(
          'Location permission was denied or unavailable. Please search for a city manually.'
        );
      },
      { timeout: 8000 }
    );
  }, [setDemoMode, setLocation]);

  const recordHistoryPoint = (prev: HabitImpactState, deltaPoints: number): HabitImpactState['history'] => {
    const today = new Date().toISOString().slice(0, 10);
    const label = new Date().toLocaleDateString([], { weekday: 'short' });
    const existing = prev.history.find((h) => h.date === today);
    if (existing) {
      return prev.history.map((h) =>
        h.date === today ? { ...h, points: Math.max(0, h.points + deltaPoints) } : h
      );
    }
    return [...prev.history.slice(-6), { date: today, label, points: Math.max(0, deltaPoints) }];
  };

  const togglePlanCompletion = useCallback((planId: string) => {
    setImpactState((prev) => {
      const exists = prev.completedPlanIds.includes(planId);
      const completedPlanIds = exists
        ? prev.completedPlanIds.filter((id) => id !== planId)
        : [...prev.completedPlanIds, planId];
      const next: HabitImpactState = {
        ...prev,
        completedPlanIds,
        completedActionsCount: Math.max(
          0,
          prev.completedActionsCount + (exists ? -1 : 1)
        ),
        history: recordHistoryPoint(prev, exists ? -5 : 5),
      };
      storage.setImpact(next);
      return next;
    });
  }, []);

  const toggleEcoAdoption = useCallback((ecoId: string, estimatedCo2Kg = 3.5) => {
    setImpactState((prev) => {
      const exists = prev.adoptedEcoIds.includes(ecoId);
      const adoptedEcoIds = exists
        ? prev.adoptedEcoIds.filter((id) => id !== ecoId)
        : [...prev.adoptedEcoIds, ecoId];
      const next: HabitImpactState = {
        ...prev,
        adoptedEcoIds,
        completedActionsCount: Math.max(
          0,
          prev.completedActionsCount + (exists ? -1 : 1)
        ),
        estimatedCo2SavedKg: Number(
          Math.max(0, prev.estimatedCo2SavedKg + (exists ? -estimatedCo2Kg : estimatedCo2Kg)).toFixed(1)
        ),
        history: recordHistoryPoint(prev, exists ? -10 : 10),
      };
      storage.setImpact(next);
      return next;
    });
  }, []);

  const resetAllData = useCallback(() => {
    storage.clearAll();
    setLocationState(storage.getLocation());
    setDemoModeState(false);
    setLanguageState('en');
    setFamilyState(storage.getFamily());
    setImpactState(storage.getImpact());
  }, []);

  return (
    <AppContext.Provider
      value={{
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
        lowGraphicsMode,
        setLowGraphicsMode,
        report,
        loadingReport,
        reportError,
        refreshReport,
        detectLocation,
        detectingLocation,
        familyProfiles,
        setFamilyProfiles,
        impact,
        togglePlanCompletion,
        toggleEcoAdoption,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
