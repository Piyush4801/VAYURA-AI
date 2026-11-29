import { Wind } from 'lucide-react';
import { Button } from '../ui/primitives';

export function SceneFallback({
  title = '3D Visualization Paused',
  subtitle = 'Using lightweight 2D mode (WebGL unavailable or Low Graphics Mode enabled).',
  onEnable3D,
}: {
  title?: string;
  subtitle?: string;
  onEnable3D?: () => void;
}) {
  return (
    <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-2xl border border-[#E2E8E5] bg-gradient-to-br from-[#F0FDF4] via-[#F8FAF9] to-[#E2E8E5]/60 p-6 text-center dark:border-emerald-950/60 dark:from-[#0F1E16] dark:via-[#0B120E] dark:to-[#111C16]">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#166534]/10 text-[#166534] dark:bg-emerald-900/40 dark:text-[#10B981]">
        <Wind className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-sm font-bold">{title}</h3>
      <p className="mt-1 max-w-md text-xs opacity-70">{subtitle}</p>
      {onEnable3D && (
        <Button size="sm" variant="outline" className="mt-4" onClick={onEnable3D}>
          Enable 3D View
        </Button>
      )}
    </div>
  );
}
