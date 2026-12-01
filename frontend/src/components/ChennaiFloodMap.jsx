import React, { useEffect } from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet';
import { MapPin } from 'lucide-react';

const DETECTION_COLORS = {
  person: '#ef4444',
  building: '#f59e0b',
  vehicle: '#06b6d4',
};

const FACILITY_COLORS = {
  operational: '#10b981',
  flooded: '#f43f5e',
  congested: '#fbbf24',
};

function MapFocusController({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center && center[0] && center[1]) {
      map.flyTo(center, 14, { duration: 0.7 });
    }
  }, [center, map]);
  return null;
}

export default function ChennaiFloodMap({
  detections = [],
  facilities = [],
  responsePlans = [],
  selectedDetection,
  onSelectDetection,
}) {
  const chennaiCenter = [12.985, 80.232];

  const activeCenter = selectedDetection?.navic_coords
    ? [
      Number(selectedDetection.navic_coords.lat),
      Number(selectedDetection.navic_coords.lon),
    ]
    : null;

  // Find assigned facility for the selected detection to draw a rescue corridor polyline
  const activePlan = selectedDetection
    ? responsePlans.find((p) => p.detection_id === selectedDetection.id)
    : null;

  const assignedFacilityObj = activePlan
    ? facilities.find((f) => f.name === activePlan.assigned_facility)
    : null;

  const corridorPositions =
    selectedDetection?.navic_coords && assignedFacilityObj
      ? [
        [
          Number(selectedDetection.navic_coords.lat),
          Number(selectedDetection.navic_coords.lon),
        ],
        [Number(assignedFacilityObj.lat), Number(assignedFacilityObj.lon)],
      ]
      : null;

  return (
    <section className="flex-1 relative min-h-[380px] bg-[#070b14]">
      <MapContainer
        center={chennaiCenter}
        zoom={12}
        className="w-full h-full z-0"
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {activeCenter && <MapFocusController center={activeCenter} />}

        {/* Rescue Corridor Polyline */}
        {corridorPositions && (
          <Polyline
            positions={corridorPositions}
            pathOptions={{
              color: '#38bdf8',
              weight: 3,
              dashArray: '8 6',
              opacity: 0.9,
            }}
          />
        )}

        {/* Chennai Facilities & Road Nodes */}
        {facilities.map((fac) => {
          const color = FACILITY_COLORS[fac.status] || '#10b981';
          const isHazard = fac.status === 'flooded' || fac.status === 'congested';
          return (
            <CircleMarker
              key={fac.id}
              center={[Number(fac.lat), Number(fac.lon)]}
              radius={isHazard ? 9 : 8}
              pathOptions={{
                color,
                fillColor: color,
                fillOpacity: 0.35,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold text-slate-100">{fac.name}</div>
                  <div className="text-slate-300 capitalize">
                    Type: {fac.type.replace('_', ' ')}
                  </div>
                  <div className="font-mono">
                    Status:{' '}
                    <span
                      className={
                        fac.status === 'operational'
                          ? 'text-emerald-400'
                          : fac.status === 'flooded'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }
                    >
                      {fac.status.toUpperCase()}
                    </span>
                  </div>
                  {fac.capacity > 0 && (
                    <div className="text-slate-400">Capacity: {fac.capacity}</div>
                  )}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* NavIC Georeferenced Detections */}
        {detections.map((det) => {
          const color = DETECTION_COLORS[det.object_class] || '#06b6d4';
          const isSelected = selectedDetection?.id === det.id;
          return (
            <CircleMarker
              key={det.id}
              center={[
                Number(det.navic_coords?.lat ?? 12.9756),
                Number(det.navic_coords?.lon ?? 80.2207),
              ]}
              radius={isSelected ? 11 : 7}
              eventHandlers={{
                click: () => onSelectDetection(det),
              }}
              pathOptions={{
                color: isSelected ? '#ffffff' : color,
                fillColor: color,
                fillOpacity: 0.85,
                weight: isSelected ? 3 : 2,
              }}
            >
              <Popup>
                <div className="text-xs space-y-1">
                  <div className="font-bold uppercase" style={{ color }}>
                    {det.object_class} ({Math.round(Number(det.confidence) * 100)}%)
                  </div>
                  <div className="font-mono text-slate-300">
                    NavIC: {Number(det.navic_coords?.lat).toFixed(5)},{' '}
                    {Number(det.navic_coords?.lon).toFixed(5)}
                  </div>
                  <div className="font-mono text-emerald-400">
                    Positional Error: ±{Number(det.positional_error_m).toFixed(2)}m
                  </div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      {/* Floating Map Legend */}
      <div className="absolute bottom-4 left-4 z-[400] bg-slate-950/90 backdrop-blur border border-slate-800 rounded-lg p-3 text-[11px] space-y-1.5 shadow-xl">
        <div className="font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1">
          <MapPin className="w-3.5 h-3.5 text-cyan-400" />
          <span>Chennai Tactical Layer</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
          <span className="text-slate-300">Stranded Person</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
          <span className="text-slate-300">Damaged Building</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 inline-block" />
          <span className="text-slate-300">Submerged Vehicle</span>
        </div>
        <div className="border-t border-slate-800 my-1 pt-1 space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-400 bg-emerald-500/30 inline-block" />
            <span className="text-slate-300">Operational Hospital / Shelter</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full border-2 border-rose-500 bg-rose-500/30 inline-block" />
            <span className="text-slate-300">Flooded Road Node (Avoid)</span>
          </div>
        </div>
      </div>
    </section>
  );
}
