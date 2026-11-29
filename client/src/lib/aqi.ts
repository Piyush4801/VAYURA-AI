import { AqiCategoryKey } from '../types';

export const AQI_CATEGORY_STYLES: Record<
  AqiCategoryKey,
  { bg: string; text: string; border: string; ring: string; label: string }
> = {
  good: {
    bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    ring: '#10B981',
    label: 'Good (0–50)',
  },
  moderate: {
    bg: 'bg-amber-50 dark:bg-amber-950/50',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    ring: '#EAB308',
    label: 'Moderate (51–100)',
  },
  unhealthy_sensitive: {
    bg: 'bg-orange-50 dark:bg-orange-950/50',
    text: 'text-orange-700 dark:text-orange-300',
    border: 'border-orange-200 dark:border-orange-800',
    ring: '#F97316',
    label: 'Unhealthy for Sensitive Groups (101–150)',
  },
  unhealthy: {
    bg: 'bg-red-50 dark:bg-red-950/50',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800',
    ring: '#EF4444',
    label: 'Unhealthy (151–200)',
  },
  very_unhealthy: {
    bg: 'bg-purple-50 dark:bg-purple-950/50',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-800',
    ring: '#8B5CF6',
    label: 'Very Unhealthy (201–300)',
  },
  hazardous: {
    bg: 'bg-rose-100 dark:bg-rose-950/70',
    text: 'text-rose-900 dark:text-rose-200',
    border: 'border-rose-300 dark:border-rose-800',
    ring: '#7F1D1D',
    label: 'Hazardous (301+)',
  },
};

export function formatTimeShort(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(11, 16) || iso;
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
