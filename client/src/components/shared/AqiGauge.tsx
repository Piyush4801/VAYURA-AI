import { motion } from 'framer-motion';
import { AqiClassification } from '../../types';
import { AQI_CATEGORY_STYLES } from '../../lib/aqi';

export function AqiGauge({
  classification,
  size = 180,
}: {
  classification: AqiClassification;
  size?: number;
}) {
  const { aqi, categoryLabel, standardLabel, categoryKey } = classification;
  const style = AQI_CATEGORY_STYLES[categoryKey];
  const clamped = Math.min(500, Math.max(0, aqi));
  const pct = clamped / 500;

  const radius = (size - 24) / 2;
  const circumference = Math.PI * radius; // semicircle
  const strokeDashoffset = circumference * (1 - pct);

  return (
    <div
      className="relative flex flex-col items-center justify-center"
      role="img"
      aria-label={`${standardLabel} ${aqi}, category ${categoryLabel}`}
    >
      <svg
        width={size}
        height={size * 0.65}
        viewBox={`0 0 ${size} ${size * 0.65}`}
        className="overflow-visible"
      >
        <path
          d={`M 12 ${size * 0.58} A ${radius} ${radius} 0 0 1 ${size - 12} ${size * 0.58}`}
          fill="none"
          stroke="currentColor"
          className="text-emerald-950/10 dark:text-emerald-100/10"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <motion.path
          d={`M 12 ${size * 0.58} A ${radius} ${radius} 0 0 1 ${size - 12} ${size * 0.58}`}
          fill="none"
          stroke={style.ring}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </svg>

      <div className="absolute bottom-2 flex flex-col items-center text-center">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-900/60 dark:text-emerald-200/60">
          {standardLabel}
        </span>
        <span className="text-4xl font-extrabold tracking-tight">{aqi}</span>
        <span
          className={`mt-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.bg} ${style.text} ${style.border}`}
        >
          {categoryLabel}
        </span>
      </div>
    </div>
  );
}
