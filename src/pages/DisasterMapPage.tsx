import React, { useMemo, useState } from 'react';
import {
  Clock,
  Crosshair,
  ExternalLink,
  Filter,
  MapPin,
  ShieldAlert,
} from 'lucide-react';
import {
  DamageLevel,
  DetectionRecord,
  Mission,
  ObjectClass,
  PageId,
} from '../types/disaster';
import { OBJECT_CLASS_META } from '../data/sampleMissions';
import { DisasterLeafletMap } from '../components/map/DisasterLeafletMap';
import { DamageBadge, EmptyState, PriorityBadge } from '../components/ui/StatusFeedback';
import { formatCoords } from '../utils/exportUtils';

interface DisasterMapPageProps {
  mission: Mission;
  defaultMapLayer: 'street' | 'satellite' | 'topo';
  selectedDetection: DetectionRecord | null;
  onSelectDetection: (detection: DetectionRecord | null) => void;
  onNavigate: (page: PageId) => void;
}

export const DisasterMapPage: React.FC<DisasterMapPageProps> = ({
  mission,
  defaultMapLayer,
  selectedDetection,
  onSelectDetection,
  onNavigate,
}) => {
  const [classFilter, setClassFilter] = useState<ObjectClass | 'all'>('all');
  const [damageFilter, setDamageFilter] = useState<DamageLevel | 'all'>('all');

  const filteredDetections = useMemo(() => {
    return mission.detections.filter((d) => {
      if (classFilter !== 'all' && d.objectClass !== classFilter) return false;
      if (damageFilter !== 'all' && d.damageStatus !== damageFilter) return false;
      return true;
    });
  }, [mission.detections, classFilter, damageFilter]);

  const activeSelection = useMemo(() => {
    if (selectedDetection && filteredDetections.some((d) => d.id === selectedDetection.id)) {
      return selectedDetection;
    }
    return filteredDetections[0] ?? null;
  }, [selectedDetection, filteredDetections]);

  return (
    <div className="space-y-4">
      {/* Header & Map Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Live Geospatial Disaster Map</h1>
          <p className="text-sm text-slate-500">
            {mission.name} • {mission.location} ({filteredDetections.length} detections shown)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value as ObjectClass | 'all')}
              className="bg-transparent text-slate-800 font-medium focus:outline-none"
              aria-label="Filter by object class"
            >
              <option value="all">All Classes</option>
              {(Object.keys(OBJECT_CLASS_META) as ObjectClass[]).map((cls) => (
                <option key={cls} value={cls}>
                  {OBJECT_CLASS_META[cls].shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs">
            <select
              value={damageFilter}
              onChange={(e) => setDamageFilter(e.target.value as DamageLevel | 'all')}
              className="bg-transparent text-slate-800 font-medium focus:outline-none"
              aria-label="Filter by damage status"
            >
              <option value="all">All Severity Levels</option>
              <option value="Critical">Critical</option>
              <option value="Severe">Severe</option>
              <option value="Moderate">Moderate</option>
              <option value="Low">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Map + Right-Side Inspection Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        <div className="xl:col-span-8">
          <DisasterLeafletMap
            center={mission.center}
            zoom={mission.zoom}
            detections={filteredDetections}
            floodZones={mission.floodZones}
            roads={mission.roads}
            facilities={mission.facilities}
            selectedDetectionId={activeSelection?.id}
            onSelectDetection={(d) => onSelectDetection(d)}
            defaultBaseLayer={defaultMapLayer}
            heightClassName="h-[540px]"
          />

          {/* Road & Infrastructure Strip */}
          <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {mission.roads.map((road) => (
              <div
                key={road.id}
                className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-900 truncate">
                    {road.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      road.status === 'Blocked'
                        ? 'bg-red-50 text-red-700'
                        : road.status === 'Submerged'
                        ? 'bg-orange-50 text-orange-700'
                        : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {road.status}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 line-clamp-1">{road.notes}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Right-Side Object Telemetry Panel */}
        <aside className="xl:col-span-4 bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Selected Object Telemetry
              </h2>
              <p className="text-xs text-slate-500">Georeferenced detection inspector</p>
            </div>
            {activeSelection && (
              <span className="text-[11px] font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                {activeSelection.id}
              </span>
            )}
          </div>

          {!activeSelection ? (
            <EmptyState
              title="No object selected"
              description="Click any marker on the map or adjust your active filters to inspect GPS coordinates, confidence, and damage status."
            />
          ) : (
            <div className="space-y-3.5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                      OBJECT_CLASS_META[activeSelection.objectClass].bgBadge
                    } ${OBJECT_CLASS_META[activeSelection.objectClass].textBadge}`}
                  >
                    {OBJECT_CLASS_META[activeSelection.objectClass].label}
                  </span>
                  <PriorityBadge priority={activeSelection.priority} />
                </div>
                <h3 className="mt-2 text-base font-semibold text-slate-900">
                  {activeSelection.label}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">{activeSelection.sector}</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Crosshair className="h-3 w-3 text-amber-600" />
                    GPS Coordinates
                  </span>
                  <p className="mt-1 font-mono font-medium text-slate-900 tabular-nums">
                    {formatCoords(activeSelection.latitude, activeSelection.longitude)}
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <span className="text-slate-500">Detection Confidence</span>
                  <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                    {(activeSelection.confidence * 100).toFixed(1)}%
                  </p>
                </div>

                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <span className="text-slate-500">Damage Status</span>
                  <div className="mt-1">
                    <DamageBadge level={activeSelection.damageStatus} />
                  </div>
                </div>

                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Timestamp
                  </span>
                  <p className="mt-1 font-mono text-[11px] text-slate-800">
                    {new Date(activeSelection.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}{' '}
                    UTC
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Field Notes & Source ({activeSelection.dataSource})
                </p>
                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                  {activeSelection.notes}
                </p>
              </div>

              {/* Quick detection selector list */}
              <div>
                <p className="text-xs font-semibold text-slate-700 mb-2">
                  Detections in View ({filteredDetections.length})
                </p>
                <div className="max-h-40 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {filteredDetections.map((det) => (
                    <button
                      key={det.id}
                      type="button"
                      onClick={() => onSelectDetection(det)}
                      className={`w-full text-left px-3 py-2 flex items-center justify-between gap-2 text-xs transition-colors ${
                        det.id === activeSelection.id
                          ? 'bg-amber-50/90 font-medium text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span className="truncate flex items-center gap-2">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{
                            backgroundColor: OBJECT_CLASS_META[det.objectClass].color,
                          }}
                        />
                        <span className="truncate">{det.label}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">
                        {(det.confidence * 100).toFixed(0)}%
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigate('recommendations')}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold transition-colors"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Response Actions
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Reports
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
