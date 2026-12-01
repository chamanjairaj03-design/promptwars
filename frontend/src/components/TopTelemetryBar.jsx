import React from 'react';
import {
  Satellite,
  Target,
  Download,
  Radio,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

export default function TopTelemetryBar({
  mission,
  accuracyReport,
  detectionCount,
  onExportGeoJSON,
  onExportCSV,
}) {
  const meanError = Number(
    accuracyReport?.mean_error_m ?? mission?.mean_positional_error_m ?? 4.35
  );
  const targetMet = meanError <= 10.0;

  return (
    <header className="h-16 bg-[#0d1424] border-b border-slate-800 px-4 flex items-center justify-between gap-4 shrink-0">
      {/* Left: Brand & Active Mission */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-lg bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center shrink-0">
          <Radio className="w-5 h-5 text-cyan-400 animate-pulse" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-bold tracking-wider uppercase text-white">
              GeoPulse
            </h1>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 border border-slate-700">
              CHENNAI COMMAND
            </span>
          </div>
          <p className="text-xs text-slate-400 truncate max-w-md">
            {mission?.name || 'Chennai North-East Monsoon Flood Survey — Velachery & Adyar'}
          </p>
        </div>
      </div>

      {/* Center: NavIC Satellite Lock & Mean Positional Error Gauge */}
      <div className="hidden lg:flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700/80">
          <Satellite className="w-4 h-4 text-cyan-400" />
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              NavIC (IRNSS) • Chennai Datum
            </div>
            <div className="text-xs font-mono font-semibold text-cyan-300">
              {mission?.navic_constellation_status || 'IRNSS-1I/1G Locked - 7 Satellites'}
            </div>
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 px-3 py-1.5 rounded-lg border ${
            targetMet
              ? 'bg-emerald-950/50 border-emerald-500/40'
              : 'bg-red-950/50 border-red-500/40'
          }`}
        >
          <Target
            className={`w-4 h-4 ${targetMet ? 'text-emerald-400' : 'text-red-400'}`}
          />
          <div className="leading-tight">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">
              Mean Positional Error ({detectionCount} pts)
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`text-xs font-mono font-bold ${
                  targetMet ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {meanError.toFixed(2)}m / Target ≤ 10m
              </span>
              {targetMet ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Export Buttons */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onExportGeoJSON}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          title="Download valid GeoJSON FeatureCollection"
        >
          <Download className="w-3.5 h-3.5 text-cyan-400" />
          <span>Export GeoJSON</span>
        </button>
        <button
          onClick={onExportCSV}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
          title="Download CSV telemetry report"
        >
          <Download className="w-3.5 h-3.5 text-emerald-400" />
          <span>Export CSV</span>
        </button>
      </div>
    </header>
  );
}
