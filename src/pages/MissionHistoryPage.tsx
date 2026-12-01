import React from 'react';
import { Calendar, CheckCircle2, Layers, MapPin } from 'lucide-react';
import { Mission, PageId } from '../types/disaster';
import { DamageBadge } from '../components/ui/StatusFeedback';

interface MissionHistoryPageProps {
  missions: Mission[];
  activeMissionId: string;
  onSelectMission: (missionId: string) => void;
  onNavigate: (page: PageId) => void;
}

export const MissionHistoryPage: React.FC<MissionHistoryPageProps> = ({
  missions,
  activeMissionId,
  onSelectMission,
  onNavigate,
}) => {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Mission History</h1>
        <p className="text-sm text-slate-500">
          Review previous and active disaster assessment missions or switch the active operational workspace
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {missions.map((mission) => {
          const isCurrent = mission.id === activeMissionId;
          return (
            <div
              key={mission.id}
              className={`bg-white rounded-xl border p-5 shadow-sm transition-colors ${
                isCurrent ? 'border-amber-400 ring-1 ring-amber-200' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      {mission.regionCode}
                    </span>
                    <DamageBadge level={mission.severity} />
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        mission.status === 'Active'
                          ? 'bg-amber-100 text-amber-900'
                          : mission.status === 'Monitoring'
                          ? 'bg-blue-50 text-blue-700'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {mission.status}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-slate-900">{mission.name}</h2>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-amber-600" />
                      {mission.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" />
                      {mission.dataSource}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {mission.dateTime}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 pt-1 max-w-3xl">{mission.summary}</p>
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-3 shrink-0">
                  <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 rounded-lg border border-slate-200/80 px-3 py-2 text-xs">
                    <div>
                      <p className="text-slate-500 text-[11px]">Objects</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {mission.metrics.totalDetectedObjects}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[11px]">Area</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {mission.metrics.affectedAreaKm2} km²
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-500 text-[11px]">Buildings</p>
                      <p className="font-bold text-slate-900 tabular-nums">
                        {mission.metrics.damagedBuildings}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSelectMission(mission.id);
                      onNavigate('dashboard');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                    }`}
                  >
                    {isCurrent && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {isCurrent ? 'Active Mission' : 'Load Mission'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
