import React, { useState } from 'react';
import {
  BrainCircuit,
  AlertTriangle,
  Navigation,
  Building2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const PRIORITY_BADGE = {
  CRITICAL: 'bg-red-500/20 text-red-400 border-red-500/40',
  HIGH: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
  MEDIUM: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
};

export default function ResponseQueuePanel({
  responsePlans = [],
  detections = [],
  selectedDetectionId,
  onSelectDetection,
}) {
  const [filter, setFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const priorityOrder = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 };

  const sortedPlans = [...responsePlans]
    .filter((p) => filter === 'ALL' || p.priority === filter)
    .sort((a, b) => (priorityOrder[a.priority] ?? 9) - (priorityOrder[b.priority] ?? 9));

  return (
    <aside className="w-full lg:w-[370px] xl:w-[400px] bg-[#0d1424] border-l border-slate-800 flex flex-col shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BrainCircuit className="w-4 h-4 text-emerald-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Agentic AI Rescue Queue
          </h2>
        </div>
        <span className="text-[10px] font-mono text-slate-400">
          3-Agent Pipeline
        </span>
      </div>

      {/* Priority Filter Pills */}
      <div className="px-3 py-2 border-b border-slate-800 flex items-center gap-1.5">
        {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM'].map((lvl) => (
          <button
            key={lvl}
            onClick={() => setFilter(lvl)}
            className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors ${
              filter === lvl
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {lvl}
          </button>
        ))}
      </div>

      {/* Plans List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {sortedPlans.map((plan) => {
          const det = detections.find((d) => d.id === plan.detection_id);
          const isSelected = det && det.id === selectedDetectionId;
          const isExpanded = expandedId === plan.id || isSelected;
          const badgeCls = PRIORITY_BADGE[plan.priority] || PRIORITY_BADGE.MEDIUM;

          return (
            <div
              key={plan.id}
              onClick={() => {
                if (det) onSelectDetection(det);
              }}
              className={`rounded-lg border p-3 cursor-pointer transition-all ${
                isSelected
                  ? 'bg-slate-800/80 border-cyan-500/60 shadow-lg'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badgeCls}`}
                >
                  {plan.priority}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpandedId(isExpanded ? null : plan.id);
                  }}
                  className="text-slate-400 hover:text-slate-200"
                >
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div className="text-xs font-semibold text-slate-100 leading-snug mb-2">
                {plan.action_recommendation}
              </div>

              <div className="space-y-1 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{plan.assigned_facility}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="text-slate-400">{plan.route_status}</span>
                </div>
              </div>

              {isExpanded && (
                <div className="mt-2.5 pt-2 border-t border-slate-800 text-[11px] text-slate-300 leading-relaxed bg-slate-950/50 rounded p-2">
                  <div className="flex items-center gap-1 text-[10px] font-mono uppercase text-cyan-400 mb-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Explainable AI Reasoning</span>
                  </div>
                  {plan.ai_reasoning}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
