import { DamageLevel, DetectionRecord, PriorityLevel } from '../types/disaster';

export function formatCoords(lat: number, lng: number): string {
  return `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
}

export function getDamageBadgeClasses(level: DamageLevel): string {
  switch (level) {
    case 'Critical':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'Severe':
      return 'bg-orange-50 text-orange-700 border-orange-200';
    case 'Moderate':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Low':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
}

export function getPriorityBadgeClasses(priority: PriorityLevel): string {
  switch (priority) {
    case 'Critical':
      return 'bg-red-600 text-white border-red-600';
    case 'High':
      return 'bg-amber-500 text-slate-950 border-amber-500';
    case 'Medium':
      return 'bg-slate-200 text-slate-800 border-slate-300';
    case 'Low':
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportDetectionsToCsv(detections: DetectionRecord[], missionName: string): void {
  const headers = [
    'ID',
    'Mission',
    'Object Class',
    'Label',
    'Latitude',
    'Longitude',
    'Confidence',
    'Damage Status',
    'Priority',
    'Data Source',
    'Sector',
    'BBox (x,y,w,h %)',
    'Timestamp',
    'Notes',
  ];

  const rows = detections.map((d) => [
    d.id,
    missionName,
    d.objectClass,
    d.label,
    d.latitude.toFixed(6),
    d.longitude.toFixed(6),
    (d.confidence * 100).toFixed(1) + '%',
    d.damageStatus,
    d.priority,
    d.dataSource,
    d.sector,
    `[${d.bbox.x}, ${d.bbox.y}, ${d.bbox.width}, ${d.bbox.height}]`,
    d.timestamp,
    d.notes,
  ]);

  const csvContent = [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(','))
    .join('\r\n');

  triggerDownload(
    csvContent,
    `disasterai-detections-${slugify(missionName)}.csv`,
    'text/csv;charset=utf-8;'
  );
}

export function exportDetectionsToGeoJson(detections: DetectionRecord[], missionName: string): void {
  const featureCollection = {
    type: 'FeatureCollection',
    name: `DisasterAI_${slugify(missionName)}`,
    crs: {
      type: 'name',
      properties: { name: 'urn:ogc:def:crs:OGC:1.3:CRS84' },
    },
    features: detections.map((d) => ({
      type: 'Feature',
      id: d.id,
      geometry: {
        type: 'Point',
        coordinates: [d.longitude, d.latitude],
      },
      properties: {
        label: d.label,
        objectClass: d.objectClass,
        confidence: d.confidence,
        damageStatus: d.damageStatus,
        priority: d.priority,
        dataSource: d.dataSource,
        sector: d.sector,
        timestamp: d.timestamp,
        pixelBBox: d.bbox,
        geoBounds: d.geoBounds,
        notes: d.notes,
      },
    })),
  };

  triggerDownload(
    JSON.stringify(featureCollection, null, 2),
    `disasterai-detections-${slugify(missionName)}.geojson`,
    'application/geo+json;charset=utf-8;'
  );
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
}

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
