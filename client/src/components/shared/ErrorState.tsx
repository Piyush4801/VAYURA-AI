import { AlertCircle, FlaskConical, RefreshCw } from 'lucide-react';
import { Button, Card } from '../ui/primitives';

export function ErrorState({
  title = 'Unable to load environmental data',
  message,
  onRetry,
  onEnableDemo,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  onEnableDemo?: () => void;
}) {
  return (
    <Card className="border-red-200 bg-red-50/70 dark:border-red-900/60 dark:bg-red-950/30">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div>
            <h3 className="text-sm font-semibold text-red-900 dark:text-red-200">
              {title}
            </h3>
            <p className="mt-1 text-xs text-red-800/80 dark:text-red-300/80">
              {message}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {onRetry && (
            <Button size="sm" variant="outline" onClick={onRetry}>
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </Button>
          )}
          {onEnableDemo && (
            <Button size="sm" variant="secondary" onClick={onEnableDemo}>
              <FlaskConical className="h-3.5 w-3.5" />
              Use Demo Mode
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
