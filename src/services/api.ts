import { DataSourceType, DamageLevel, ObjectClass, PixelBoundingBox } from '../types/disaster';

export interface BackendHealthResult {
  reachable: boolean;
  modelLoaded: boolean;
  modelName?: string;
  edgeRuntime?: string;
  message: string;
}

export interface LiveAnalysisDetection {
  id: string;
  objectClass: ObjectClass;
  label: string;
  confidence: number;
  damageStatus: DamageLevel;
  bbox: PixelBoundingBox;
  gpsEstimate: [number, number];
}

export interface LiveAnalysisResult {
  isSimulated: boolean;
  modelName: string;
  processingMs: number;
  detections: LiveAnalysisDetection[];
  message: string;
}

export async function checkBackendHealth(apiBaseUrl: string): Promise<BackendHealthResult> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/v1/health`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) {
      return {
        reachable: false,
        modelLoaded: false,
        message: `Backend responded with HTTP ${res.status}`,
      };
    }
    const data = await res.json();
    return {
      reachable: true,
      modelLoaded: Boolean(data.model_loaded),
      modelName: data.model_name,
      edgeRuntime: data.edge_runtime,
      message: data.model_loaded
        ? `Connected (${data.model_name})`
        : 'Backend online (model weights not loaded — sample mode active)',
    };
  } catch {
    return {
      reachable: false,
      modelLoaded: false,
      message: 'Backend server unreachable — running in local sample demonstration mode.',
    };
  }
}

export async function runLiveMediaAnalysis(
  apiBaseUrl: string,
  file: File,
  dataSource: DataSourceType,
  confidenceThreshold: number
): Promise<LiveAnalysisResult | null> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('data_source', dataSource);
    formData.append('confidence_threshold', String(confidenceThreshold));

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/v1/analyze`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    window.clearTimeout(timer);

    if (!res.ok) {
      return null;
    }

    const payload = await res.json();
    return {
      isSimulated: Boolean(payload.is_simulated),
      modelName: payload.model_name ?? 'DisasterAI CV Adapter',
      processingMs: Number(payload.processing_ms ?? 0),
      detections: Array.isArray(payload.detections) ? payload.detections : [],
      message: payload.message ?? 'Analysis complete',
    };
  } catch {
    return null;
  }
}
