import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  accent?: 'default' | 'amber' | 'red' | 'emerald';
  onClick?: () => void;
}

const ACCENT_STYLES: Record<NonNullable<StatCardProps['accent']>, string> = {
  default: 'bg-slate-100 text-slate-700',
  amber: 'bg-amber-50 text-amber-600 border border-amber-200/70',
  red: 'bg-red-50 text-red-600 border border-red-200/70',
  emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200/70',
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  accent = 'default',
  onClick,
}) => {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border border-slate-200 p-4 shadow-sm transition-colors ${
        onClick ? 'hover:border-amber-400 cursor-pointer' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide truncate">
            {label}
          </p>
          <p className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {value}
          </p>
          {sublabel && (
            <p className="mt-1 text-xs text-slate-500 truncate">{sublabel}</p>
          )}
        </div>
        <div
          className={`shrink-0 h-10 w-10 rounded-lg flex items-center justify-center ${ACCENT_STYLES[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Component>
  );
};
