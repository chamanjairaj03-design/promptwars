import React, { useState } from 'react';
import { CheckCircle2, Cpu, RefreshCw, Server, Sliders } from 'lucide-react';
import { AppSettings } from '../types/disaster';
import { BackendHealthResult, checkBackendHealth } from '../services/api';

interface SettingsPageProps {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const [testing, setTesting] = useState(false);
  const [health, setHealth] = useState<BackendHealthResult | null>(null);

  const handleTestConnection = async () => {
    setTesting(true);
    const res = await checkBackendHealth(settings.apiBaseUrl);
    setHealth(res);
    setTesting(false);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <h1 className="text-xl font-bold text-slate-900">System & AI Model Settings</h1>
        <p className="text-sm text-slate-500">
          Configure FastAPI backend integration, computer vision weights, edge runtime targets, and map preferences
        </p>
      </div>

      {/* Backend API Connection */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
            <Server className="h-4 w-4 text-amber-600" />
            FastAPI Backend Integration
          </h2>
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${testing ? 'animate-spin' : ''}`} />
            {testing ? 'Checking...' : 'Test Backend Connection'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              FastAPI Base URL
            </label>
            <input
              type="text"
              value={settings.apiBaseUrl}
              onChange={(e) =>
                onUpdateSettings({ ...settings, apiBaseUrl: e.target.value })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Default Map Base Layer
            </label>
            <select
              value={settings.defaultMapLayer}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  defaultMapLayer: e.target.value as AppSettings['defaultMapLayer'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="street">OpenStreetMap Street</option>
              <option value="satellite">Esri World Satellite Imagery</option>
              <option value="topo">OpenTopoMap Terrain</option>
            </select>
          </div>
        </div>

        {health && (
          <div
            className={`rounded-lg p-3 text-xs border flex items-center gap-2 ${
              health.reachable
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{health.message}</span>
          </div>
        )}
      </div>

      {/* Vision Model & Edge Deployment */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Cpu className="h-4 w-4 text-amber-600" />
          Computer Vision & Edge Deployment
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Detection Model Adapter
            </label>
            <select
              value={settings.cvModel}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  cvModel: e.target.value as AppSettings['cvModel'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="yolov8-disaster-v2">YOLOv8-Disaster v2 (Balanced)</option>
              <option value="yolo11-uav-flood">YOLO11-UAV Flood (High Recall)</option>
              <option value="rtdetr-aerial-seg">RT-DETR Aerial Segmentation</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 mb-1">
              Edge Inference Runtime
            </label>
            <select
              value={settings.edgeRuntime}
              onChange={(e) =>
                onUpdateSettings({
                  ...settings,
                  edgeRuntime: e.target.value as AppSettings['edgeRuntime'],
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="ONNX Runtime FP16">ONNX Runtime FP16</option>
              <option value="TensorRT Jetson Orin">TensorRT (NVIDIA Jetson Orin)</option>
              <option value="OpenVINO Edge">OpenVINO Edge</option>
            </select>
          </div>
        </div>

        <div className="pt-1">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-medium text-slate-700 flex items-center gap-1.5">
              <Sliders className="h-3.5 w-3.5 text-amber-600" />
              Detection Confidence Threshold
            </span>
            <span className="font-mono font-semibold text-slate-900">
              {(settings.confidenceThreshold * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min={0.3}
            max={0.95}
            step={0.05}
            value={settings.confidenceThreshold}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                confidenceThreshold: Number(e.target.value),
              })
            }
            className="w-full accent-amber-500"
          />
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={settings.edgeDeploymentMode}
            onChange={(e) =>
              onUpdateSettings({ ...settings, edgeDeploymentMode: e.target.checked })
            }
            className="rounded border-slate-300 text-amber-600 focus:ring-amber-500"
          />
          <span>
            Enable Edge / Embedded UAV Payload Mode (quantized FP16 telemetry packets)
          </span>
        </label>
      </div>
    </div>
  );
};
