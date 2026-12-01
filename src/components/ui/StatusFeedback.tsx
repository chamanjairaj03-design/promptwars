import React from 'react';
import { AlertCircle, Inbox, Loader2 } from 'lucide-react';
import { DamageLevel, PriorityLevel } from '../../types/disaster';
import { getDamageBadgeClasses, getPriorityBadgeClasses } from '../../utils/exportUtils';

export const DamageBadge: React.FC<{ level: DamageLevel }> = ({ level }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${getDamageBadgeClasses(
      level
    )}`}
  >
    {level}
  </span>
);

export const PriorityBadge: React.FC<{ priority: PriorityLevel }> = ({ priority }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold border ${getPriorityBadgeClasses(
      priority
    )}`}
  >
    {priority}
  </span>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center text-center py-10 px-4 bg-white rounded-xl border border-dashed border-slate-300">
    <div className="h-10 w-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mb-3">
      <Inbox className="h-5 w-5" />
    </div>
    <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
    <p className="mt-1 text-xs text-slate-500 max-w-sm">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorNotice: React.FC<{
  title?: string;
  message: string;
  onDismiss?: () => void;
}> = ({ title = 'Notice', message, onDismiss }) => (
  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-sm">
    <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
    <div className="flex-1 min-w-0">
      <p className="font-semibold text-xs uppercase tracking-wide text-amber-800">{title}</p>
      <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{message}</p>
    </div>
    {onDismiss && (
      <button
        type="button"
        onClick={onDismiss}
        className="text-xs font-medium text-slate-500 hover:text-slate-800"
      >
        Dismiss
      </button>
    )}
  </div>
);

export const LoadingNotice: React.FC<{ label: string }> = ({ label }) => (
  <div className="flex items-center gap-2.5 text-sm text-slate-700 bg-slate-100 border border-slate-200 rounded-lg px-3.5 py-2.5">
    <Loader2 className="h-4 w-4 text-amber-600 animate-spin shrink-0" />
    <span className="text-xs font-medium">{label}</span>
  </div>
);
