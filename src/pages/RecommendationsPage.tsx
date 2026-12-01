import React, { useMemo, useState } from 'react';
import {
  Building,
  CheckCircle2,
  MapPin,
  Navigation,
  Send,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { Mission, PriorityLevel, ResponseRecommendation } from '../types/disaster';
import { EmptyState, PriorityBadge } from '../components/ui/StatusFeedback';
import { formatCoords } from '../utils/exportUtils';

interface RecommendationsPageProps {
  mission: Mission;
  onUpdateRecommendationStatus: (
    recId: string,
    status: ResponseRecommendation['status']
  ) => void;
}

export const RecommendationsPage: React.FC<RecommendationsPageProps> = ({
  mission,
  onUpdateRecommendationStatus,
}) => {
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const categories = useMemo(() => {
    const set = new Set(mission.recommendations.map((r) => r.category));
    return ['All', ...Array.from(set)];
  }, [mission.recommendations]);

  const filtered = useMemo(() => {
    return mission.recommendations.filter((r) => {
      if (priorityFilter !== 'All' && r.priority !== priorityFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      return true;
    });
  }, [mission.recommendations, priorityFilter, categoryFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            AI Emergency Response Recommendations
          </h1>
          <p className="text-sm text-slate-500">
            Geospatial intelligence synthesis combining detections, road accessibility, hospitals, shelters, and response units
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | 'All')}
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
            aria-label="Filter by category"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All Action Types' : c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Nearby Facilities Context Strip */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
        {mission.facilities.map((fac) => (
          <div
            key={fac.id}
            className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Building className="h-3.5 w-3.5 text-amber-600" />
                {fac.type.replace('_', ' ')}
              </span>
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                  fac.status === 'Operational'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-800'
                }`}
              >
                {fac.status}
              </span>
            </div>
            <p className="mt-1.5 text-xs font-semibold text-slate-900 truncate">{fac.name}</p>
            <p className="mt-1 text-[11px] text-slate-500 tabular-nums">
              Capacity: {fac.occupied} / {fac.capacity} occupied
            </p>
          </div>
        ))}
      </div>

      {/* Recommendation Cards */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching recommendations"
          description="Try clearing the priority or action category filter to view all AI-generated response plans."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((rec) => (
            <article
              key={rec.id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <PriorityBadge priority={rec.priority} />
                    <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium">
                      {rec.category}
                    </span>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                      rec.status === 'Dispatched'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rec.status === 'Approved'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>

                <div>
                  <h2 className="text-base font-semibold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-amber-600 shrink-0" />
                    {rec.location}
                  </h2>
                  <p className="text-xs font-mono text-slate-500 mt-0.5 tabular-nums">
                    {formatCoords(rec.coordinates[0], rec.coordinates[1])} • Nearest:{' '}
                    {rec.nearestFacility}
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <p className="font-semibold text-slate-700">Reason for Recommendation</p>
                    <p className="mt-1 text-slate-600 leading-relaxed">{rec.reason}</p>
                  </div>
                  <div className="bg-amber-50/60 rounded-lg p-3 border border-amber-200/70">
                    <p className="font-semibold text-slate-900 flex items-center gap-1.5">
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                      Suggested Action
                    </p>
                    <p className="mt-1 text-slate-800 leading-relaxed">{rec.suggestedAction}</p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5" />
                    Required Resources
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {rec.requiredResources.map((res) => (
                      <span
                        key={res}
                        className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-800 text-xs font-medium"
                      >
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                {rec.status === 'Pending' && (
                  <button
                    type="button"
                    onClick={() => onUpdateRecommendationStatus(rec.id, 'Approved')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" />
                    Approve Plan
                  </button>
                )}
                {rec.status !== 'Dispatched' && (
                  <button
                    type="button"
                    onClick={() => onUpdateRecommendationStatus(rec.id, 'Dispatched')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-xs font-semibold text-slate-950"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Dispatch Response Team
                  </button>
                )}
                {rec.status === 'Dispatched' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <Navigation className="h-3.5 w-3.5" />
                    Units En Route
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
