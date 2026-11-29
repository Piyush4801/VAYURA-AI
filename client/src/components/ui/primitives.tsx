import React from 'react';
import { cn } from '../../lib/utils';

export function Card({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm transition-colors dark:border-emerald-950/60 dark:bg-[#111C16]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}) {
  const variants = {
    primary:
      'bg-[#166534] text-white hover:bg-[#14532D] focus-visible:ring-2 focus-visible:ring-[#10B981] disabled:opacity-50',
    secondary:
      'bg-[#10B981]/15 text-[#166534] hover:bg-[#10B981]/25 dark:bg-emerald-900/40 dark:text-emerald-300',
    outline:
      'border border-[#E2E8E5] bg-white text-[#17251D] hover:bg-[#F8FAF9] dark:border-emerald-900/60 dark:bg-[#111C16] dark:text-emerald-100 dark:hover:bg-emerald-950/40',
    ghost:
      'text-[#17251D] hover:bg-black/5 dark:text-emerald-100 dark:hover:bg-white/5',
    danger:
      'bg-red-600 text-white hover:bg-red-700 disabled:opacity-50',
  };

  const sizes = {
    sm: 'h-8 px-3 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-xl',
    lg: 'h-11 px-6 text-base rounded-xl',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all active:scale-[0.99] disabled:pointer-events-none',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        className
      )}
    >
      {children}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-xl bg-emerald-950/10 dark:bg-emerald-100/10',
        className
      )}
    />
  );
}
