import React, { useState } from 'react';
import {
  Video,
  Crosshair,
  PlusCircle,
  Loader2,
  Compass,
  Layers,
} from 'lucide-react';

const CLASS_STYLE = {
  person: {
    stroke: '#ef4444',
    bg: 'bg-red-500/20',
    text: 'text-red-400',
    border: 'border-red-500/50',
    label: 'PERSON (STRANDED)',
  },
  building: {
    stroke: '#f59e0b',
    bg: 'bg-amber-500/20',
    text: 'text-amber-400',
    border: 'border-amber-500/50',
    label: 'BUILDING (DAMAGED)',
  },
  vehicle: {
    stroke: '#06b6d4',
    bg: 'bg-cyan-500/20',
    text: 'text-cyan-400',
    border: 'border-cyan-500/50',
    label: 'VEHICLE (SUBMERGED)',
  },
};

export default function DroneFeedPanel({
  detections = [],
  selectedDetectionId,
  onSelectDetection,
  onAnalyzeFrame,
  isAnalyzing,
}) {
  const [simClass, setSimClass] = useState('person');
  const [simZone, setSimZone] = useState('velachery');

  const zones = {
    velachery: { label: 'Velachery', lat: 12.9762, lon: 80.2214, alt: 86 },
    adyar: { label: 'Adyar', lat: 13.0021, lon: 80.2554, alt: 91 },
    saidapet: { label: 'Saidapet', lat: 13.0208, lon: 80.2229, alt: 94 },
    pallikaranai: { label: 'Pallikaranai', lat: 12.9355, lon: 80.2142, alt: 88 },
  };

  const activeDet =
    detections.find((d) => d.id === selectedDetectionId) || detections[0];

  const handleSimulate = () => {
    const z = zones[simZone];
    const u = 220 + Math.floor(Math.random() * 520);
    const v = 160 + Math.floor(Math.random() * 260);
    const w = simClass === 'person' ? 46 : simClass === 'vehicle' ? 115 : 150;
    const h = simClass === 'person' ? 84 : simClass === 'vehicle' ? 68 : 124;

    onAnalyzeFrame({
      object_class: simClass,
      confidence: Number((0.86 + Math.random() * 0.11).toFixed(2)),
      bbox: { x: Math.round(u - w / 2), y: Math.round(v - h / 2), width: w, height: h },
      pixel_coords: { u, v },
      navic_coords: { lat: z.lat, lon: z.lon, alt: z.alt },
      camera_metadata: {
        focal_length_mm: 24,
        pitch: -42,
        yaw: 118,
        roll: 0.9,
        sensor_width_mm: 36,
      },
    });
  };

  return (
    <aside className="w-full lg:w-[360px] xl:w-[390px] bg-[#0d1424] border-r border-slate-800 flex flex-col shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Video className="w-4 h-4 text-cyan-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
            Onboard UAV Feed &amp; CV Overlay
          </h2>
        </div>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/30 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
          LIVE IRNSS
        </span>
      </div>

      {/* Annotated Feed Viewport */}
      <div className="p-3 border-b border-slate-800">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-slate-700 bg-[#060d18]">
          {/* Synthetic Chennai Aerial Flood Backdrop + Grid */}
          <svg
            viewBox="0 0 960 540"
            className="w-full h-full block"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="floodWater" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#0b1f33" />
                <stop offset="50%" stopColor="#0f2d46" />
                <stop offset="100%" stopColor="#081826" />
              </linearGradient>
              <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
                <path
                  d="M 48 0 L 0 0 0 48"
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.08)"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="960" height="540" fill="url(#floodWater)" />
            {/* Submerged Chennai street blocks & rooftops */}
            <path
              d="M0 310 Q 240 270 490 320 T 960 285 L 960 540 L 0 540 Z"
              fill="#0a2438"
              opacity="0.7"
            />
            <rect x="70" y="95" width="180" height="145" rx="4" fill="#132238" stroke="#243b55" />
            <rect x="615" y="125" width="195" height="150" rx="4" fill="#132238" stroke="#243b55" />
            <rect x="300" y="345" width="150" height="80" rx="4" fill="#10253a" stroke="#1f3a56" />
            <path d="M0 245 L960 215" stroke="#1e3a5f" strokeWidth="18" opacity="0.55" />
            <rect width="960" height="540" fill="url(#grid)" />

            {/* Bounding Boxes from Detections (top 6 for clean view) */}
            {detections.slice(0, 6).map((det) => {
              const style = CLASS_STYLE[det.object_class] || CLASS_STYLE.vehicle;
              const x = Number(det.bbox?.x ?? 200);
              const y = Number(det.bbox?.y ?? 200);
              const w = Number(det.bbox?.width ?? 60);
              const h = Number(det.bbox?.height ?? 60);
              const isSelected = det.id === activeDet?.id;
              const confPct = Math.round(Number(det.confidence ?? 0.9) * 100);

              return (
                <g
                  key={det.id}
                  onClick={() => onSelectDetection(det)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={isSelected ? `${style.stroke}28` : 'transparent'}
                    stroke={style.stroke}
                    strokeWidth={isSelected ? 3.5 : 2}
                    strokeDasharray={isSelected ? undefined : '6 3'}
                  />
                  <rect
                    x={x}
                    y={Math.max(0, y - 22)}
                    width={Math.max(92, w)}
                    height={20}
                    fill={style.stroke}
                    rx="2"
                  />
                  <text
                    x={x + 5}
                    y={Math.max(14, y - 8)}
                    fill="#020617"
                    fontSize="11"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    {det.object_class.toUpperCase()} {confPct}%
                  </text>
                </g>
              );
            })}
          </svg>

          {/* HUD Reticle & Legend */}
          <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-slate-950/80 border border-slate-700/80 text-[10px] font-mono text-cyan-300">
            UAV-04 • ALT {activeDet?.navic_coords?.alt ?? 85}m • PITCH{' '}
            {activeDet?.camera_metadata?.pitch ?? -42}°
          </div>
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] font-mono bg-slate-950/80 border border-slate-800 rounded px-2 py-1">
            <span className="text-red-400">■ Person</span>
            <span className="text-amber-400">■ Building</span>
            <span className="text-cyan-400">■ Vehicle</span>
          </div>
        </div>

        {/* Selected Detection NavIC Telemetry Readout */}
        {activeDet && (
          <div className="mt-2.5 p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                <Crosshair className="w-3.5 h-3.5 text-cyan-400" />
                Active Target Telemetry
              </span>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  (CLASS_STYLE[activeDet.object_class] || CLASS_STYLE.vehicle).bg
                } ${(CLASS_STYLE[activeDet.object_class] || CLASS_STYLE.vehicle).text} ${
                  (CLASS_STYLE[activeDet.object_class] || CLASS_STYLE.vehicle).border
                }`}
              >
                {activeDet.object_class.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono text-[11px] text-slate-400">
              <div>
                NavIC Lat:{' '}
                <span className="text-slate-200">
                  {Number(activeDet.navic_coords?.lat).toFixed(5)}
                </span>
              </div>
              <div>
                NavIC Lon:{' '}
                <span className="text-slate-200">
                  {Number(activeDet.navic_coords?.lon).toFixed(5)}
                </span>
              </div>
              <div>
                Pixel (u,v):{' '}
                <span className="text-slate-200">
                  ({activeDet.pixel_coords?.u}, {activeDet.pixel_coords?.v})
                </span>
              </div>
              <div>
                Pos Error:{' '}
                <span className="text-emerald-400 font-semibold">
                  ±{Number(activeDet.positional_error_m).toFixed(2)}m
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Live NavIC Frame Simulator (POST /api/analyze-frame) */}
      <div className="p-3 border-b border-slate-800 bg-slate-900/40">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300 mb-2">
          <Compass className="w-3.5 h-3.5 text-cyan-400" />
          <span>Analyze New UAV Frame (NavIC + AI)</span>
        </div>
        <div className="grid grid-cols-2 gap-2 mb-2">
          <select
            value={simClass}
            onChange={(e) => setSimClass(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="person">Stranded Person</option>
            <option value="building">Damaged Building</option>
            <option value="vehicle">Submerged Vehicle</option>
          </select>
          <select
            value={simZone}
            onChange={(e) => setSimZone(e.target.value)}
            className="bg-slate-900 border border-slate-700 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
          >
            <option value="velachery">Velachery Sector</option>
            <option value="adyar">Adyar Sector</option>
            <option value="saidapet">Saidapet Sector</option>
            <option value="pallikaranai">Pallikaranai Sector</option>
          </select>
        </div>
        <button
          onClick={handleSimulate}
          disabled={isAnalyzing}
          className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-md bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Georeferencing &amp; Planning...</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Ingest &amp; Georeference Frame</span>
            </>
          )}
        </button>
      </div>

      {/* Detection List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
          <Layers className="w-3.5 h-3.5" />
          <span>Georeferenced Detections ({detections.length})</span>
        </div>
        {detections.map((det) => {
          const style = CLASS_STYLE[det.object_class] || CLASS_STYLE.vehicle;
          const isSelected = det.id === activeDet?.id;
          return (
            <button
              key={det.id}
              onClick={() => onSelectDetection(det)}
              className={`w-full text-left p-2 rounded-md border transition-all ${
                isSelected
                  ? 'bg-slate-800/90 border-cyan-500/60'
                  : 'bg-slate-900/50 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold ${style.text}`}>
                  {style.label}
                </span>
                <span className="text-[10px] font-mono text-emerald-400">
                  ±{Number(det.positional_error_m).toFixed(2)}m
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400 mt-0.5">
                {Number(det.navic_coords?.lat).toFixed(4)},{' '}
                {Number(det.navic_coords?.lon).toFixed(4)} •{' '}
                {Math.round(Number(det.confidence) * 100)}% conf
              </div>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
