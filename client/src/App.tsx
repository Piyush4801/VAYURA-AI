import { lazy, Suspense } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/layout/AppShell';
import { LandingPage } from './pages/LandingPage';
import { OverviewPage } from './pages/OverviewPage';
import { AssistantPage } from './pages/AssistantPage';
import { DayPlannerPage } from './pages/DayPlannerPage';
import { IndoorGuidePage } from './pages/IndoorGuidePage';
import { EcoAlternativesPage } from './pages/EcoAlternativesPage';
import { SettingsPage } from './pages/SettingsPage';
import { Skeleton } from './components/ui/primitives';

const ImpactSimulatorPage = lazy(() =>
  import('./pages/ImpactSimulatorPage').then((m) => ({ default: m.ImpactSimulatorPage }))
);
const CommunityMapPage = lazy(() =>
  import('./pages/CommunityMapPage').then((m) => ({ default: m.CommunityMapPage }))
);
const MyImpactPage = lazy(() =>
  import('./pages/MyImpactPage').then((m) => ({ default: m.MyImpactPage }))
);

function PageRouter() {
  const { page } = useApp();

  if (page === 'landing') {
    return <LandingPage />;
  }

  return (
    <AppShell>
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        {page === 'overview' && <OverviewPage />}
        {page === 'assistant' && <AssistantPage />}
        {page === 'planner' && <DayPlannerPage />}
        {page === 'indoor' && <IndoorGuidePage />}
        {page === 'eco' && <EcoAlternativesPage />}
        {page === 'simulator' && <ImpactSimulatorPage />}
        {page === 'map' && <CommunityMapPage />}
        {page === 'impact' && <MyImpactPage />}
        {page === 'settings' && <SettingsPage />}
      </Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <PageRouter />
    </AppProvider>
  );
}
