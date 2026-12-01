import React, { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  FileJson,
  FileSpreadsheet,
  Search,
  X,
} from 'lucide-react';
import {
  DamageLevel,
  DetectionRecord,
  Mission,
  ObjectClass,
} from '../types/disaster';
import { OBJECT_CLASS_META } from '../data/sampleMissions';
import { DamageBadge, EmptyState, PriorityBadge } from '../components/ui/StatusFeedback';
import {
  exportDetectionsToCsv,
  exportDetectionsToGeoJson,
  formatCoords,
} from '../utils/exportUtils';

interface ReportsPageProps {
  mission: Mission;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ mission }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [classFilter, setClassFilter] = useState<ObjectClass | 'all'>('all');
  const [damageFilter, setDamageFilter] = useState<DamageLevel | 'all'>('all');
  const [inspectedRecord, setInspectedRecord] = useState<DetectionRecord | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mission.detections.filter((d) => {
      if (classFilter !== 'all' && d.objectClass !== classFilter) return false;
      if (damageFilter !== 'all' && d.damageStatus !== damageFilter) return false;
      if (q) {
        const hay = `${d.id} ${d.objectClass} ${d.label} ${d.sector} ${d.dataSource}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mission.detections, searchQuery, classFilter, damageFilter]);

  return (
    <div className="space-y-5">
      {/* Header + Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Geospatial Detection Reports</h1>
          <p className="text-sm text-slate-500">
            Georeferenced records with bounding boxes, timestamps, and damage assessments for {mission.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportDetectionsToCsv(filteredRecords, mission.name)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 disabled:opacity-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-amber-600" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => exportDetectionsToGeoJson(filteredRecords, mission.name)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-white disabled:opacity-50"
          >
            <FileJson className="h-4 w-4 text-amber-400" />
            Export GeoJSON
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by object class, ID, label, or sector..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value as ObjectClass | 'all')}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800"
            aria-label="Filter class"
          >
            <option value="all">All Classes</option>
            {(Object.keys(OBJECT_CLASS_META) as ObjectClass[]).map((cls) => (
              <option key={cls} value={cls}>
                {OBJECT_CLASS_META[cls].shortLabel}
              </option>
            ))}
          </select>

          <select
            value={damageFilter}
            onChange={(e) => setDamageFilter(e.target.value as DamageLevel | 'all')}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-800"
            aria-label="Filter damage"
          >
            <option value="all">All Damage Levels</option>
            <option value="Critical">Critical</option>
            <option value="Severe">Severe</option>
            <option value="Moderate">Moderate</option>
            <option value="Low">Low</option>
          </select>
        </div>
      </div>

      {/* Records Table */}
      {filteredRecords.length === 0 ? (
        <EmptyState
          title="No detection records found"
          description="No records matched your search query or filters. Reset filters to view all mission detections."
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">ID & Label</th>
                  <th className="px-4 py-3 text-left font-semibold">Class</th>
                  <th className="px-4 py-3 text-left font-semibold">GPS Coordinates</th>
                  <th className="px-4 py-3 text-left font-semibold">Bounding Box (%)</th>
                  <th className="px-4 py-3 text-left font-semibold">Timestamp</th>
                  <th className="px-4 py-3 text-left font-semibold">Damage</th>
                  <th className="px-4 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">{rec.label}</p>
                      <p className="text-[11px] text-slate-500">
                        {rec.id} • {rec.sector}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded border font-medium ${
                          OBJECT_CLASS_META[rec.objectClass].bgBadge
                        } ${OBJECT_CLASS_META[rec.objectClass].textBadge}`}
                      >
                        {OBJECT_CLASS_META[rec.objectClass].shortLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap tabular-nums">
                      {formatCoords(rec.latitude, rec.longitude)}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap tabular-nums">
                      [{rec.bbox.x}, {rec.bbox.y}, {rec.bbox.width}, {rec.bbox.height}]
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 whitespace-nowrap">
                      {new Date(rec.timestamp).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <DamageBadge level={rec.damageStatus} />
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setInspectedRecord(rec)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-amber-50 hover:border-amber-300 text-slate-700 font-medium"
                      >
                        <Eye className="h-3.5 w-3.5 text-amber-600" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detection Detail Modal */}
      {inspectedRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-mono text-slate-500">
                  {inspectedRecord.id} • {inspectedRecord.dataSource}
                </span>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {inspectedRecord.label}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setInspectedRecord(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-500">Object Classification</span>
                <p className="mt-1 font-semibold text-slate-900">
                  {OBJECT_CLASS_META[inspectedRecord.objectClass].label}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-500">Confidence</span>
                <p className="mt-1 font-semibold text-slate-900 tabular-nums">
                  {(inspectedRecord.confidence * 100).toFixed(1)}%
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-500">GPS Coordinates</span>
                <p className="mt-1 font-mono text-slate-900 tabular-nums">
                  {formatCoords(inspectedRecord.latitude, inspectedRecord.longitude)}
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-3">
                <span className="text-slate-500">Damage & Priority</span>
                <div className="mt-1 flex items-center gap-1.5">
                  <DamageBadge level={inspectedRecord.damageStatus} />
                  <PriorityBadge priority={inspectedRecord.priority} />
                </div>
              </div>
            </div>

            <div className="bg-slate-50 rounded-lg p-3 text-xs space-y-1">
              <p className="font-semibold text-slate-700">Geo Bounding Box (WGS84)</p>
              <p className="font-mono text-[11px] text-slate-600">
                S: {inspectedRecord.geoBounds.south}, W: {inspectedRecord.geoBounds.west}, N:{' '}
                {inspectedRecord.geoBounds.north}, E: {inspectedRecord.geoBounds.east}
              </p>
              <p className="pt-1 text-slate-700">{inspectedRecord.notes}</p>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => exportDetectionsToGeoJson([inspectedRecord], inspectedRecord.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
              >
                <Download className="h-3.5 w-3.5" />
                Export Feature GeoJSON
              </button>
              <button
                type="button"
                onClick={() => setInspectedRecord(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
