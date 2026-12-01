import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Building2,
  Image as ImageIcon,
  Map as MapIcon,
  MapPin,
  RouteOff,
  ScanEye,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DetectionRecord, Mission, PageId } from '../types/disaster';
import { DisasterLeafletMap } from '../components/map/DisasterLeafletMap';
import { StatCard } from '../components/ui/StatCard';
import { DamageBadge, PriorityBadge } from '../components/ui/StatusFeedback';
import { OBJECT_CLASS_META } from '../data/sampleMissions';

interface DashboardPageProps {
  mission: Mission;
  defaultMapLayer: 'street' | 'satellite' | 'topo';
  onNavigate: (page: PageId) => void;
  onInspectDetectionOnMap: (detection: DetectionRecord) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  mission,
  defaultMapLayer,
  onNavigate,
  onInspectDetectionOnMap,
}) => {
  const topRecommendations = mission.recommendations.slice(0, 3);

  return (
    <div className="space-y-5">
      {/* Situation Brief Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
              <MapPin className="h-3.5 w-3.5 text-amber-600" />
              {mission.location}
            </span>
            <DamageBadge level={mission.severity} />
            <span className="text-xs text-slate-500">
              Severity Index: <strong className="text-slate-900">{mission.severityScore}/100</strong>
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">{mission.name}</h1>
          <p className="text-sm text-slate-600 max-w-3xl">{mission.summary}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors"
          >
            <MapIcon className="h-4 w-4 text-amber-400" />
            Open Full Map
          </button>
          <button
            type="button"
            onClick={() => onNavigate('analysis')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-semibold transition-colors"
          >
            <ImageIcon className="h-4 w-4" />
            Analyze Imagery
          </button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatCard
          label="Detected Objects"
          value={mission.metrics.totalDetectedObjects}
          sublabel={mission.dataSource}
          icon={ScanEye}
          accent="amber"
          onClick={() => onNavigate('reports')}
        />
        <StatCard
          label="Affected Area"
          value={`${mission.metrics.affectedAreaKm2} km²`}
          sublabel={`${mission.metrics.affectedZonesCount} flooded zones`}
          icon={MapPin}
          onClick={() => onNavigate('map')}
        />
        <StatCard
          label="Damaged Buildings"
          value={mission.metrics.damagedBuildings}
          sublabel={`${mission.metrics.damagedInfrastructureCount} infra assets`}
          icon={Building2}
          accent="amber"
          onClick={() => onNavigate('damage')}
        />
        <StatCard
          label="Affected People"
          value={mission.metrics.affectedPeople}
          sublabel="Stranded / priority check"
          icon={Users}
          accent="red"
          onClick={() => onNavigate('recommendations')}
        />
        <StatCard
          label="Blocked Roads"
          value={mission.metrics.blockedRoads}
          sublabel={`${mission.metrics.roadAccessibilityPct}% network passable`}
          icon={RouteOff}
          onClick={() => onNavigate('map')}
        />
        <StatCard
          label="Disaster Severity"
          value={mission.severity}
          sublabel={`Score ${mission.severityScore}/100`}
          icon={AlertTriangle}
          accent={mission.severity === 'Critical' ? 'red' : 'amber'}
          onClick={() => onNavigate('damage')}
        />
      </div>

      {/* Main Visual Focus: Interactive Disaster Map + Immediate Actions / Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
        <div className="xl:col-span-8 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Live Operational Disaster Map
              </h2>
              <p className="text-xs text-slate-500">
                Click any detected person, vehicle, building, or infrastructure marker to inspect telemetry
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('map')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              Expand Map
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <DisasterLeafletMap
            center={mission.center}
            zoom={mission.zoom}
            detections={mission.detections}
            floodZones={mission.floodZones}
            roads={mission.roads}
            facilities={mission.facilities}
            defaultBaseLayer={defaultMapLayer}
            onSelectDetection={(d) => onInspectDetectionOnMap(d)}
            heightClassName="h-[430px]"
          />
        </div>

        {/* Immediate Attention & Emergency Actions */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          {/* Emergency Alerts */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Emergency Alerts
              </h2>
              <span className="text-xs text-slate-500">{mission.alerts.length} active</span>
            </div>
            <div className="space-y-2.5">
              {mission.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <DamageBadge level={alert.severity} />
                    <span className="text-[11px] text-slate-400">{alert.timestamp}</span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-slate-900">{alert.title}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">{alert.location}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Priority Emergency Actions */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex-1">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                Immediate Team Actions
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('recommendations')}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                All Plans
              </button>
            </div>
            <div className="space-y-2.5">
              {topRecommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="p-3 rounded-lg border border-slate-200 hover:border-amber-300 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <PriorityBadge priority={rec.priority} />
                    <span className="text-[11px] font-medium text-slate-500">
                      {rec.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-slate-900">{rec.location}</p>
                  <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                    {rec.suggestedAction}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Severity Distribution Chart + Recent Activity & Detections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                Disaster Severity Distribution by Sector
              </h2>
              <p className="text-xs text-slate-500">
                Classified structures & infrastructure impact across affected sectors
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('damage')}
              className="text-xs font-semibold text-amber-700 hover:text-amber-800"
            >
              Damage Breakdown
            </button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mission.sectorDamage} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="sector" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '0.5rem',
                    borderColor: '#E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="low" name="Low" stackId="a" fill="#10B981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="moderate" name="Moderate" stackId="a" fill="#F59E0B" />
                <Bar dataKey="severe" name="Severe" stackId="a" fill="#EA580C" />
                <Bar dataKey="critical" name="Critical" stackId="a" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                <Activity className="h-4 w-4 text-amber-600" />
                Recent Detection & Assessment Activity
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('workflow')}
                className="text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                Agent Pipeline
              </button>
            </div>

            <div className="space-y-2.5">
              {mission.activities.map((act) => (
                <div key={act.id} className="flex items-start gap-2.5 text-xs">
                  <span
                    className={`mt-1 h-2 w-2 rounded-full shrink-0 ${
                      act.status === 'warning' ? 'bg-orange-500' : 'bg-emerald-500'
                    }`}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">{act.action}</span>
                      <span className="text-[11px] text-slate-400 shrink-0">{act.timestamp}</span>
                    </div>
                    <p className="text-slate-500 mt-0.5">{act.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick recent object list */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 mb-2">
              Latest Georeferenced Detections
            </p>
            <div className="space-y-1.5">
              {mission.detections.slice(0, 3).map((det) => (
                <button
                  key={det.id}
                  type="button"
                  onClick={() => onInspectDetectionOnMap(det)}
                  className="w-full text-left flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-amber-50/70 border border-slate-200/70 text-xs transition-colors"
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: OBJECT_CLASS_META[det.objectClass].color }}
                    />
                    <span className="font-medium text-slate-800 truncate">{det.label}</span>
                  </span>
                  <span className="text-[11px] text-slate-500 shrink-0 tabular-nums">
                    {(det.confidence * 100).toFixed(0)}%
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
