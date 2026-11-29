import { AlertTriangle, FlaskConical, RefreshCw } from 'lucide-react';
import { AirQualityReport } from '../../types';
import { Button } from '../ui/primitives';

export function DemoBanner({
  report,
  onDisableDemo,
  onRetryLive,
}: {
  report: AirQualityReport | null;
  onDisableDemo: () => void;
  onRetryLive: () => void;
}) {
  if (!report) return null;

  if (report.isSimulated) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-4 w-4 shrink-0" />
          <span>
            <strong>SIMULATED DEMO DATA:</strong> {report.simulationNotice}
          </span>
        </div>
        <Button size="sm" variant="outline" onClick={onDisableDemo}>
          Switch to Live Data
        </Button>
      </div>
    );
  }

  if (report.isStale) {
    return (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-300 bg-orange-50 px-4 py-2.5 text-xs text-orange-900 dark:border-orange-800 dark:bg-orange-950/50 dark:text-orange-200">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>
            <strong>Last-known cached data:</strong> Live upstream API was unreachable. Showing cached data from{' '}
            {report.staleSince ? new Date(report.staleSince).toLocaleTimeString() : 'earlier'}.
          </span>
        </div>
        <Button size="sm" variant="outline" onClick={onRetryLive}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    );
  }

  return null;
}
