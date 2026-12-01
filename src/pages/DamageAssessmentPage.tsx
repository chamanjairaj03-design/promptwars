import React from 'react';
import {
  AlertTriangle,
  Building2,
  Droplets,
  Route,
  Users,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DamageLevel, Mission } from '../types/disaster';
import { StatCard } from '../components/ui/StatCard';
import { DamageBadge } from '../components/ui/StatusFeedback';
import { DisasterLeafletMap } from '../components/map/DisasterLeafletMap';

interface DamageAssessmentPageProps {
  mission: Mission;
  defaultMapLayer: 'street' | 'satellite' | 'topo';
}

export const DamageAssessmentPage: React.FC<DamageAssessmentPageProps> = ({
  mission,
  defaultMapLayer,
}) => {
  const totalsByLevel = mission.sectorDamage.reduce(
    (acc, row) => {
      acc.Low += row.low;
      acc.Moderate += row.moderate;
      acc.Severe += row.severe;
      acc.Critical += row.critical;
      return acc;
    },
    { Low: 0, Moderate: 0, Severe: 0, Critical: 0 } as Record<DamageLevel, number>
  );

  const totalClassified =
    totalsByLevel.Low + totalsByLevel.Moderate + totalsByLevel.Severe + totalsByLevel.Critical;

  const damageLevels: Array<{
    level: DamageLevel;
    count: number;
    barColor: string;
    description: string;
  }> = [
    {
      level: 'Low',
      count: totalsByLevel.Low,
      barColor: 'bg-emerald-500',
      description: 'Minor surface waterlogging; structures remain habitable.',
    },
    {
      level: 'Moderate',
      count: totalsByLevel.Moderate,
      barColor: 'bg-amber-500',
      description: 'Ground-floor intrusion or localized lane obstruction.',
    },
    {
      level: 'Severe',
      count: totalsByLevel.Severe,
      barColor: 'bg-orange-600',
      description: 'Significant structural/utility damage; evacuation advised.',
    },
    {
      level: 'Critical',
      count: totalsByLevel.Critical,
      barColor: 'bg-red-600',
      description: 'Collapse risk, deep inundation, or stranded civilians.',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-slate-900">AI Damage Assessment</h1>
          <p className="text-sm text-slate-500">
            Structural impact classification, multi-temporal flood progression, and infrastructure status for {mission.name}
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
          <span className="text-xs text-slate-500">Overall Severity:</span>
          <DamageBadge level={mission.severity} />
        </div>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <StatCard
          label="Affected Buildings"
          value={mission.metrics.damagedBuildings}
          sublabel="Structural inspection"
          icon={Building2}
          accent="amber"
        />
        <StatCard
          label="Damaged Infra"
          value={mission.metrics.damagedInfrastructureCount}
          sublabel="Bridges, culverts, grid"
          icon={Wrench}
          accent="red"
        />
        <StatCard
          label="Flood-Affected Area"
          value={`${mission.metrics.affectedAreaKm2} km²`}
          sublabel={`${mission.metrics.affectedZonesCount} active polygons`}
          icon={Droplets}
        />
        <StatCard
          label="Potentially Stranded"
          value={mission.metrics.affectedPeople}
          sublabel="Detected & estimated"
          icon={Users}
          accent="red"
        />
        <StatCard
          label="Road Accessibility"
          value={`${mission.metrics.roadAccessibilityPct}%`}
          sublabel={`${mission.metrics.blockedRoads} routes blocked`}
          icon={Route}
        />
        <StatCard
          label="Disaster Severity"
          value={`${mission.severityScore}/100`}
          sublabel={mission.severity}
          icon={AlertTriangle}
          accent="amber"
        />
      </div>

      {/* 4 Damage Classification Tiers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        {damageLevels.map((tier) => {
          const pct = totalClassified > 0 ? Math.round((tier.count / totalClassified) * 100) : 0;
          return (
            <div
              key={tier.level}
              className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <DamageBadge level={tier.level} />
                <span className="text-xs font-semibold text-slate-600 tabular-nums">
                  {pct}% of assessed
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{tier.count}</p>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full rounded-full ${tier.barColor}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500">{tier.description}</p>
            </div>
          );
        })}
      </div>

      {/* Distribution Map + Multi-Temporal Progression */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="mb-3">
            <h2 className="text-base font-semibold text-slate-900">
              Geospatial Damage Distribution Map
            </h2>
            <p className="text-xs text-slate-500">
              Flood depth polygons, blocked/submerged corridors, and damaged structure clusters
            </p>
          </div>
          <DisasterLeafletMap
            center={mission.center}
            zoom={mission.zoom}
            detections={mission.detections}
            floodZones={mission.floodZones}
            roads={mission.roads}
            facilities={mission.facilities}
            defaultBaseLayer={defaultMapLayer}
            showBoundingBoxes={true}
            heightClassName="h-[380px]"
          />
        </div>

        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Multi-Temporal Flood & Damage Progression
            </h2>
            <p className="text-xs text-slate-500 mb-3">
              Before-and-after satellite change detection across mission timeline
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={mission.temporalTrend}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '0.5rem',
                      borderColor: '#E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="damagedStructures"
                    name="Damaged Structures"
                    stroke="#EA580C"
                    fill="#FDBA74"
                    fillOpacity={0.45}
                  />
                  <Area
                    type="monotone"
                    dataKey="floodExtentKm2"
                    name="Flood Extent (km²)"
                    stroke="#0891B2"
                    fill="#67E8F9"
                    fillOpacity={0.35}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
            {mission.floodZones.map((fz) => (
              <div
                key={fz.id}
                className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2"
              >
                <span className="font-medium text-slate-800 truncate">{fz.name}</span>
                <span className="text-slate-500 shrink-0 tabular-nums">
                  {fz.areaKm2} km² • ~{fz.estimatedDepthM}m depth
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
