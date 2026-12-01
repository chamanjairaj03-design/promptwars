export type PageId =
  | 'dashboard'
  | 'map'
  | 'analysis'
  | 'damage'
  | 'recommendations'
  | 'workflow'
  | 'reports'
  | 'history'
  | 'settings';

export type ObjectClass =
  | 'person'
  | 'vehicle'
  | 'building'
  | 'flood_region'
  | 'damaged_infrastructure';

export type DamageLevel = 'Low' | 'Moderate' | 'Severe' | 'Critical';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type DataSourceType = 'Satellite' | 'UAV Image' | 'UAV Video';

export interface GeoBoundingBox {
  south: number;
  west: number;
  north: number;
  east: number;
}

export interface PixelBoundingBox {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number; // percentage 0-100
  height: number; // percentage 0-100
}

export interface DetectionRecord {
  id: string;
  missionId: string;
  objectClass: ObjectClass;
  label: string;
  latitude: number;
  longitude: number;
  confidence: number; // 0 to 1
  timestamp: string;
  damageStatus: DamageLevel;
  priority: PriorityLevel;
  dataSource: DataSourceType;
  sector: string;
  bbox: PixelBoundingBox;
  geoBounds: GeoBoundingBox;
  notes: string;
}

export interface FloodZone {
  id: string;
  name: string;
  severity: DamageLevel;
  areaKm2: number;
  estimatedDepthM: number;
  coordinates: [number, number][];
}

export interface RoadSegment {
  id: string;
  name: string;
  status: 'Blocked' | 'Submerged' | 'Accessible';
  coordinates: [number, number][];
  notes: string;
}

export interface FacilityNode {
  id: string;
  name: string;
  type: 'hospital' | 'shelter' | 'supply_depot';
  latitude: number;
  longitude: number;
  capacity: number;
  occupied: number;
  status: 'Operational' | 'Near Capacity' | 'Limited Access';
}

export interface EmergencyAlert {
  id: string;
  title: string;
  location: string;
  severity: DamageLevel;
  timestamp: string;
  acknowledged: boolean;
  linkedDetectionId?: string;
}

export interface AssessmentActivity {
  id: string;
  agent: string;
  action: string;
  detail: string;
  timestamp: string;
  status: 'completed' | 'warning' | 'active';
}

export interface SectorDamageMetric {
  sector: string;
  low: number;
  moderate: number;
  severe: number;
  critical: number;
  floodAreaKm2: number;
}

export interface TemporalComparisonPoint {
  date: string;
  label: string;
  floodExtentKm2: number;
  damagedStructures: number;
  accessibleRoadsPct: number;
}

export interface ResponseRecommendation {
  id: string;
  missionId: string;
  category:
    | 'Rescue Location'
    | 'Evacuation Zone'
    | 'Accessible Route'
    | 'Supply Distribution'
    | 'Immediate Assistance'
    | 'Rescue Team Dispatch';
  priority: PriorityLevel;
  location: string;
  coordinates: [number, number];
  reason: string;
  suggestedAction: string;
  requiredResources: string[];
  nearestFacility: string;
  status: 'Pending' | 'Approved' | 'Dispatched';
}

export type AgentStatusValue = 'idle' | 'running' | 'completed' | 'warning';

export interface AgentNodeState {
  id: string;
  step: number;
  name: string;
  status: AgentStatusValue;
  description: string;
  progress: number;
  outputSummary: string;
  latencyMs: number;
}

export interface Mission {
  id: string;
  name: string;
  location: string;
  regionCode: string;
  disasterType: 'Riverine Flood' | 'Flash Flood & Landslide' | 'Urban Coastal Flood';
  dataSource: 'Multi-Source (Satellite + UAV)' | 'UAV Drone Fleet' | 'Sentinel-2 + UAV Video';
  dateTime: string;
  status: 'Active' | 'Monitoring' | 'Completed' | 'Archived';
  center: [number, number];
  zoom: number;
  severity: DamageLevel;
  severityScore: number; // 0-100
  summary: string;
  metrics: {
    totalDetectedObjects: number;
    affectedAreaKm2: number;
    affectedZonesCount: number;
    damagedBuildings: number;
    damagedInfrastructureCount: number;
    affectedPeople: number;
    blockedRoads: number;
    roadAccessibilityPct: number;
  };
  detections: DetectionRecord[];
  floodZones: FloodZone[];
  roads: RoadSegment[];
  facilities: FacilityNode[];
  alerts: EmergencyAlert[];
  activities: AssessmentActivity[];
  sectorDamage: SectorDamageMetric[];
  temporalTrend: TemporalComparisonPoint[];
  recommendations: ResponseRecommendation[];
}

export interface SampleMediaScene {
  id: string;
  title: string;
  location: string;
  dataSource: DataSourceType;
  captureTime: string;
  resolution: string;
  sensorMeta: string;
  durationSec?: number;
  isSimulated: true;
  beforeSvgId: 'suburban-pre' | 'highway-pre' | 'coastal-pre';
  afterSvgId: 'suburban-flood' | 'highway-flood' | 'coastal-flood';
  detections: Array<{
    id: string;
    objectClass: ObjectClass;
    label: string;
    confidence: number;
    damageStatus: DamageLevel;
    bbox: PixelBoundingBox;
    gpsEstimate: [number, number];
  }>;
}

export interface AppSettings {
  apiBaseUrl: string;
  useLiveBackend: boolean;
  cvModel: 'yolov8-disaster-v2' | 'yolo11-uav-flood' | 'rtdetr-aerial-seg';
  confidenceThreshold: number;
  edgeDeploymentMode: boolean;
  edgeRuntime: 'ONNX Runtime FP16' | 'TensorRT Jetson Orin' | 'OpenVINO Edge';
  defaultMapLayer: 'street' | 'satellite' | 'topo';
  autoAlertCritical: boolean;
}
