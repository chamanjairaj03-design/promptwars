import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Crosshair, Layers, LocateFixed, Maximize2, Minimize2 } from 'lucide-react';
import {
  DetectionRecord,
  FacilityNode,
  FloodZone,
  ObjectClass,
  RoadSegment,
} from '../../types/disaster';
import { OBJECT_CLASS_META } from '../../data/sampleMissions';
import { formatCoords } from '../../utils/exportUtils';

export type BaseMapType = 'street' | 'satellite' | 'topo';

interface DisasterLeafletMapProps {
  center: [number, number];
  zoom: number;
  detections: DetectionRecord[];
  floodZones: FloodZone[];
  roads: RoadSegment[];
  facilities: FacilityNode[];
  selectedDetectionId?: string | null;
  onSelectDetection?: (detection: DetectionRecord) => void;
  defaultBaseLayer?: BaseMapType;
  heightClassName?: string;
  showControls?: boolean;
  showBoundingBoxes?: boolean;
  showFloodZones?: boolean;
  showRoads?: boolean;
  showFacilities?: boolean;
  showDetections?: boolean;
}

const TILE_LAYERS: Record<BaseMapType, { label: string; url: string; attribution: string }> = {
  street: {
    label: 'Street Map',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
  },
  topo: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap',
  },
};

function getFloodColor(severity: FloodZone['severity']): string {
  switch (severity) {
    case 'Critical':
      return '#0891B2';
    case 'Severe':
      return '#0EA5E9';
    case 'Moderate':
      return '#38BDF8';
    case 'Low':
      return '#7DD3FC';
  }
}

function getRoadColor(status: RoadSegment['status']): string {
  switch (status) {
    case 'Blocked':
      return '#DC2626';
    case 'Submerged':
      return '#EA580C';
    case 'Accessible':
      return '#10B981';
  }
}

function createDetectionIcon(objectClass: ObjectClass, isSelected: boolean): L.DivIcon {
  const color = OBJECT_CLASS_META[objectClass].color;
  const size = isSelected ? 22 : 15;
  const ring = isSelected
    ? 'box-shadow: 0 0 0 4px rgba(245, 158, 11, 0.45), 0 2px 6px rgba(15,23,42,0.35);'
    : 'box-shadow: 0 2px 5px rgba(15,23,42,0.3);';

  return L.divIcon({
    className: 'disasterai-marker',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:2.5px solid #ffffff;${ring}"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createFacilityIcon(facility: FacilityNode): L.DivIcon {
  const code = facility.type === 'hospital' ? 'H' : facility.type === 'shelter' ? 'S' : 'D';
  const bg =
    facility.type === 'hospital'
      ? '#0F172A'
      : facility.type === 'shelter'
      ? '#059669'
      : '#D97706';

  return L.divIcon({
    className: 'disasterai-facility',
    html: `<div style="width:22px;height:22px;border-radius:6px;background:${bg};color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid #ffffff;box-shadow:0 2px 6px rgba(15,23,42,0.3);">${code}</div>`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

export const DisasterLeafletMap: React.FC<DisasterLeafletMapProps> = ({
  center,
  zoom,
  detections,
  floodZones,
  roads,
  facilities,
  selectedDetectionId,
  onSelectDetection,
  defaultBaseLayer = 'street',
  heightClassName = 'h-[440px]',
  showControls = true,
  showBoundingBoxes = true,
  showFloodZones = true,
  showRoads = true,
  showFacilities = true,
  showDetections = true,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const overlayGroupRef = useRef<L.LayerGroup | null>(null);

  const [baseLayer, setBaseLayer] = useState<BaseMapType>(defaultBaseLayer);
  const [cursorCoords, setCursorCoords] = useState<[number, number] | null>(null);
  const [layerMenuOpen, setLayerMenuOpen] = useState(false);

  const [localLayers, setLocalLayers] = useState({
    detections: showDetections,
    bboxes: showBoundingBoxes,
    floods: showFloodZones,
    roads: showRoads,
    facilities: showFacilities,
  });

  useEffect(() => {
    setLocalLayers({
      detections: showDetections,
      bboxes: showBoundingBoxes,
      floods: showFloodZones,
      roads: showRoads,
      facilities: showFacilities,
    });
  }, [showDetections, showBoundingBoxes, showFloodZones, showRoads, showFacilities]);

  // Initialize Leaflet map instance
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: false,
    });

    const tileConfig = TILE_LAYERS[baseLayer];
    const tile = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      setCursorCoords([e.latlng.lat, e.latlng.lng]);
    });

    map.on('mouseout', () => {
      setCursorCoords(null);
    });

    mapRef.current = map;
    tileLayerRef.current = tile;
    overlayGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      tileLayerRef.current = null;
      overlayGroupRef.current = null;
    };
  }, []);

  // Re-center when mission changes
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(center, zoom, { animate: false });
    }
  }, [center[0], center[1], zoom]);

  // Switch base tile layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
    }

    const tileConfig = TILE_LAYERS[baseLayer];
    tileLayerRef.current = L.tileLayer(tileConfig.url, {
      attribution: tileConfig.attribution,
      maxZoom: 19,
    }).addTo(map);
  }, [baseLayer]);

  // Render geospatial overlays
  useEffect(() => {
    const group = overlayGroupRef.current;
    if (!group) return;

    group.clearLayers();

    if (localLayers.floods) {
      floodZones.forEach((zone) => {
        const poly = L.polygon(zone.coordinates, {
          color: getFloodColor(zone.severity),
          weight: 2,
          fillColor: getFloodColor(zone.severity),
          fillOpacity: 0.24,
        });
        poly.bindPopup(
          `<div style="min-width:170px">
            <div style="font-weight:600;font-size:12px;color:#0f172a;">${zone.name}</div>
            <div style="font-size:11px;color:#475569;margin-top:4px;">Severity: <strong>${zone.severity}</strong></div>
            <div style="font-size:11px;color:#475569;">Area: ${zone.areaKm2} km² • Est. Depth: ${zone.estimatedDepthM}m</div>
          </div>`
        );
        poly.addTo(group);
      });
    }

    if (localLayers.roads) {
      roads.forEach((road) => {
        const line = L.polyline(road.coordinates, {
          color: getRoadColor(road.status),
          weight: road.status === 'Accessible' ? 4 : 4.5,
          dashArray: road.status === 'Accessible' ? undefined : '8 6',
          opacity: 0.9,
        });
        line.bindPopup(
          `<div style="min-width:175px">
            <div style="font-weight:600;font-size:12px;color:#0f172a;">${road.name}</div>
            <div style="font-size:11px;color:#475569;margin-top:3px;">Status: <strong>${road.status}</strong></div>
            <div style="font-size:11px;color:#64748b;margin-top:2px;">${road.notes}</div>
          </div>`
        );
        line.addTo(group);
      });
    }

    if (localLayers.facilities) {
      facilities.forEach((facility) => {
        const marker = L.marker([facility.latitude, facility.longitude], {
          icon: createFacilityIcon(facility),
        });
        marker.bindPopup(
          `<div style="min-width:185px">
            <div style="font-weight:600;font-size:12px;color:#0f172a;">${facility.name}</div>
            <div style="font-size:11px;color:#475569;margin-top:3px;text-transform:capitalize;">${facility.type.replace('_', ' ')} • ${facility.status}</div>
            <div style="font-size:11px;color:#64748b;margin-top:2px;">Occupancy: ${facility.occupied}/${facility.capacity}</div>
          </div>`
        );
        marker.addTo(group);
      });
    }

    if (localLayers.bboxes) {
      detections.forEach((det) => {
        const color = OBJECT_CLASS_META[det.objectClass].color;
        const bounds: L.LatLngBoundsExpression = [
          [det.geoBounds.south, det.geoBounds.west],
          [det.geoBounds.north, det.geoBounds.east],
        ];
        L.rectangle(bounds, {
          color,
          weight: det.id === selectedDetectionId ? 2.5 : 1.5,
          dashArray: '4 3',
          fillColor: color,
          fillOpacity: det.id === selectedDetectionId ? 0.18 : 0.08,
        }).addTo(group);
      });
    }

    if (localLayers.detections) {
      detections.forEach((det) => {
        const isSelected = det.id === selectedDetectionId;
        const marker = L.marker([det.latitude, det.longitude], {
          icon: createDetectionIcon(det.objectClass, isSelected),
          zIndexOffset: isSelected ? 500 : 100,
        });
        marker.bindPopup(
          `<div style="min-width:190px">
            <div style="font-weight:600;font-size:12px;color:#0f172a;">${det.label}</div>
            <div style="font-size:11px;color:#475569;margin-top:3px;">${OBJECT_CLASS_META[det.objectClass].shortLabel} • ${(
            det.confidence * 100
          ).toFixed(0)}% conf</div>
            <div style="font-size:11px;color:#64748b;margin-top:2px;">${det.latitude.toFixed(
              4
            )}, ${det.longitude.toFixed(4)}</div>
          </div>`
        );
        marker.on('click', () => {
          onSelectDetection?.(det);
        });
        marker.addTo(group);
      });
    }
  }, [detections, floodZones, roads, facilities, selectedDetectionId, localLayers, onSelectDetection]);

  return (
    <div className={`relative w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-100 ${heightClassName}`}>
      <div ref={containerRef} className="w-full h-full" />

      {/* Top-right Map Controls */}
      {showControls && (
        <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5 bg-white/95 backdrop-blur rounded-lg border border-slate-200 p-1 shadow-sm">
            {(Object.keys(TILE_LAYERS) as BaseMapType[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setBaseLayer(key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  baseLayer === key
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {TILE_LAYERS[key].label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-col bg-white/95 backdrop-blur rounded-lg border border-slate-200 shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => mapRef.current?.zoomIn()}
                className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-100"
                title="Zoom in"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.zoomOut()}
                className="p-2 text-slate-700 hover:bg-slate-100 border-b border-slate-100"
                title="Zoom out"
              >
                <Minimize2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => mapRef.current?.setView(center, zoom)}
                className="p-2 text-slate-700 hover:bg-slate-100"
                title="Reset mission view"
              >
                <LocateFixed className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => setLayerMenuOpen((v) => !v)}
                className="p-2 bg-white/95 backdrop-blur rounded-lg border border-slate-200 shadow-sm text-slate-700 hover:bg-slate-100"
                title="Toggle overlay layers"
              >
                <Layers className="h-3.5 w-3.5" />
              </button>

              {layerMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-48 bg-white rounded-xl border border-slate-200 shadow-lg p-2.5 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 px-1">
                    Map Overlays
                  </p>
                  {[
                    { key: 'detections', label: 'Detected Objects' },
                    { key: 'bboxes', label: 'Bounding Boxes' },
                    { key: 'floods', label: 'Flooded Regions' },
                    { key: 'roads', label: 'Road Status' },
                    { key: 'facilities', label: 'Hospitals & Shelters' },
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center gap-2 px-1.5 py-1 rounded hover:bg-slate-50 cursor-pointer text-xs text-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={localLayers[item.key as keyof typeof localLayers]}
                        onChange={(e) =>
                          setLocalLayers((prev) => ({
                            ...prev,
                            [item.key]: e.target.checked,
                          }))
                        }
                        className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Bottom-left Legend & Live GPS Readout */}
      <div className="absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-2">
        <div className="bg-white/95 backdrop-blur rounded-lg border border-slate-200 px-2.5 py-1.5 shadow-sm flex flex-wrap items-center gap-3 text-[11px] text-slate-700">
          {(Object.keys(OBJECT_CLASS_META) as ObjectClass[]).map((cls) => (
            <span key={cls} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border border-white shadow-sm"
                style={{ backgroundColor: OBJECT_CLASS_META[cls].color }}
              />
              <span>{OBJECT_CLASS_META[cls].shortLabel}</span>
            </span>
          ))}
        </div>

        {cursorCoords && (
          <div className="bg-slate-900/90 text-white rounded-lg px-2.5 py-1.5 text-[11px] font-mono tabular-nums flex items-center gap-1.5 shadow-sm">
            <Crosshair className="h-3 w-3 text-amber-400" />
            <span>{formatCoords(cursorCoords[0], cursorCoords[1])}</span>
          </div>
        )}
      </div>
    </div>
  );
};
