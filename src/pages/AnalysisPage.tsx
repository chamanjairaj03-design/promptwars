import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  Film,
  Image as ImageIcon,
  Layers,
  Play,
  RotateCcw,
  Satellite,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  AppSettings,
  DataSourceType,
  DamageLevel,
  ObjectClass,
  PixelBoundingBox,
  SampleMediaScene,
} from '../types/disaster';
import { OBJECT_CLASS_META, SAMPLE_MEDIA_SCENES } from '../data/sampleMissions';
import { AerialScenePreview } from '../components/analysis/AerialScenePreview';
import { DamageBadge, ErrorNotice, LoadingNotice } from '../components/ui/StatusFeedback';
import { runLiveMediaAnalysis } from '../services/api';

interface AnalysisPageProps {
  settings: AppSettings;
}

interface DisplayedDetection {
  id: string;
  objectClass: ObjectClass;
  label: string;
  confidence: number;
  damageStatus: DamageLevel;
  bbox: PixelBoundingBox;
  gpsEstimate: [number, number];
}

export const AnalysisPage: React.FC<AnalysisPageProps> = ({ settings }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<'sample' | 'upload'>('sample');
  const [selectedScene, setSelectedScene] = useState<SampleMediaScene>(SAMPLE_MEDIA_SCENES[0]);
  const [dataSource, setDataSource] = useState<DataSourceType>('UAV Image');
  const [temporalView, setTemporalView] = useState<'after' | 'before'>('after');

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState('');
  const [analysisComplete, setAnalysisComplete] = useState(true);
  const [isSimulatedResult, setIsSimulatedResult] = useState(true);
  const [backendNotice, setBackendNotice] = useState<string | null>(null);
  const [results, setResults] = useState<DisplayedDetection[]>(SAMPLE_MEDIA_SCENES[0].detections);
  const [showBoxes, setShowBoxes] = useState(true);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);

  const handleFileSelected = (file: File) => {
    if (uploadedUrl) {
      URL.revokeObjectURL(uploadedUrl);
    }
    const url = URL.createObjectURL(file);
    setUploadedFile(file);
    setUploadedUrl(url);
    setMode('upload');
    setAnalysisComplete(false);
    setResults([]);
    setBackendNotice(null);

    if (file.type.startsWith('video/')) {
      setDataSource('UAV Video');
    } else if (file.name.toLowerCase().includes('sat')) {
      setDataSource('Satellite');
    } else {
      setDataSource('UAV Image');
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  const selectSampleScene = (scene: SampleMediaScene) => {
    setMode('sample');
    setSelectedScene(scene);
    setDataSource(scene.dataSource);
    setTemporalView('after');
    setAnalysisComplete(true);
    setIsSimulatedResult(true);
    setBackendNotice(null);
    setResults(scene.detections);
    setSelectedBoxId(null);
  };

  const handleStartAnalysis = async () => {
    setIsProcessing(true);
    setBackendNotice(null);
    setSelectedBoxId(null);

    if (mode === 'sample') {
      setProcessStep('Normalizing sample orthomosaic & telemetry metadata...');
      await new Promise((r) => setTimeout(r, 450));
      setProcessStep(`Running ${settings.cvModel} inference & georeferencing...`);
      await new Promise((r) => setTimeout(r, 550));
      setResults(
        selectedScene.detections.filter((d) => d.confidence >= settings.confidenceThreshold)
      );
      setIsSimulatedResult(true);
      setAnalysisComplete(true);
      setIsProcessing(false);
      return;
    }

    // Custom upload: attempt live FastAPI backend if configured; never fabricate fake CV results
    if (!uploadedFile) {
      setIsProcessing(false);
      return;
    }

    setProcessStep(`Uploading ${uploadedFile.name} to FastAPI CV inference endpoint...`);
    const liveResponse = await runLiveMediaAnalysis(
      settings.apiBaseUrl,
      uploadedFile,
      dataSource,
      settings.confidenceThreshold
    );

    if (liveResponse) {
      setResults(liveResponse.detections);
      setIsSimulatedResult(liveResponse.isSimulated);
      setAnalysisComplete(true);
      if (liveResponse.isSimulated) {
        setBackendNotice(liveResponse.message);
      }
    } else {
      setResults([]);
      setAnalysisComplete(false);
      setBackendNotice(
        `Live AI backend (${settings.apiBaseUrl}) is not reachable right now. To avoid displaying fabricated bounding boxes on your uploaded media, inference was paused. Start the FastAPI backend or switch to a Sample Benchmark Scene below to inspect annotated output.`
      );
    }

    setIsProcessing(false);
  };

  const isVideoUpload = mode === 'upload' && uploadedFile?.type.startsWith('video/');

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Satellite & UAV Image / Video Analysis
          </h1>
          <p className="text-sm text-slate-500">
            Upload aerial imagery or drone video to detect people, vehicles, buildings, flooded zones, and damaged infrastructure
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border ${
              isSimulatedResult
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {isSimulatedResult
              ? 'Demo Mode: Sample CV Detections'
              : `Live Model: ${settings.cvModel}`}
          </span>
        </div>
      </div>

      {/* Upload + Sample Selector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Upload & Controls */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">1. Select Media & Source</h2>

            {/* Data Source Selector */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Data Source Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { type: 'Satellite', icon: Satellite },
                    { type: 'UAV Image', icon: ImageIcon },
                    { type: 'UAV Video', icon: Film },
                  ] as const
                ).map(({ type, icon: Icon }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setDataSource(type)}
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-lg border text-xs font-medium transition-colors ${
                      dataSource === type
                        ? 'bg-amber-50 border-amber-400 text-slate-900'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4 text-amber-600" />
                    <span>{type}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Drag and Drop Area */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'border-amber-500 bg-amber-50/60'
                  : 'border-slate-300 hover:border-amber-400 bg-slate-50/50'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelected(file);
                }}
              />
              <Upload className="h-6 w-6 text-amber-600 mx-auto" />
              <p className="mt-2 text-xs font-semibold text-slate-800">
                Drop satellite image, UAV photo, or drone video
              </p>
              <p className="mt-1 text-[11px] text-slate-500">
                Supports PNG, JPG, GeoTIFF preview, MP4, MOV
              </p>
              {uploadedFile && mode === 'upload' && (
                <p className="mt-2 text-[11px] font-medium text-amber-700 truncate">
                  Selected: {uploadedFile.name} ({(uploadedFile.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              )}
            </div>

            {/* Start Analysis Button */}
            <button
              type="button"
              onClick={handleStartAnalysis}
              disabled={isProcessing}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-slate-950 text-sm font-semibold transition-colors"
            >
              <Play className="h-4 w-4" />
              {isProcessing ? 'Running AI Pipeline...' : 'Start AI Analysis'}
            </button>

            {isProcessing && <LoadingNotice label={processStep} />}
          </div>

          {/* Sample Benchmark Scenes */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-2.5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Sample Benchmark Scenes
              </h2>
              <span className="text-[11px] text-slate-400">Simulated CV</span>
            </div>
            <div className="space-y-2">
              {SAMPLE_MEDIA_SCENES.map((scene) => {
                const active = mode === 'sample' && selectedScene.id === scene.id;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => selectSampleScene(scene)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                      active
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 truncate">
                        {scene.title}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 shrink-0">
                        {scene.dataSource}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{scene.sensorMeta}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Visual Preview + Bounding Boxes + Detection List */}
        <div className="lg:col-span-8 space-y-4">
          {backendNotice && (
            <ErrorNotice
              title="Backend Model Connection"
              message={backendNotice}
              onDismiss={() => setBackendNotice(null)}
            />
          )}

          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  {mode === 'sample'
                    ? selectedScene.title
                    : uploadedFile?.name ?? 'Media Preview'}
                </h2>
                <p className="text-xs text-slate-500">
                  {mode === 'sample'
                    ? `${selectedScene.location} • ${selectedScene.resolution}`
                    : `${dataSource} • Custom upload`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {mode === 'sample' && (
                  <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setTemporalView('before')}
                      className={`px-2.5 py-1 rounded-md font-medium ${
                        temporalView === 'before'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      Pre-Disaster
                    </button>
                    <button
                      type="button"
                      onClick={() => setTemporalView('after')}
                      className={`px-2.5 py-1 rounded-md font-medium ${
                        temporalView === 'after'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      Post-Flood
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowBoxes((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium ${
                    showBoxes
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  {showBoxes ? 'Boxes On' : 'Boxes Off'}
                </button>
              </div>
            </div>

            {/* Annotated Frame Viewport */}
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-900">
              {mode === 'sample' ? (
                <AerialScenePreview
                  sceneId={
                    temporalView === 'before'
                      ? selectedScene.beforeSvgId
                      : selectedScene.afterSvgId
                  }
                />
              ) : uploadedUrl ? (
                isVideoUpload ? (
                  <video
                    src={uploadedUrl}
                    controls
                    className="w-full h-full object-contain bg-slate-950"
                  />
                ) : (
                  <img
                    src={uploadedUrl}
                    alt={uploadedFile?.name ?? 'Uploaded aerial scene'}
                    className="w-full h-full object-contain bg-slate-950"
                  />
                )
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  Select a sample scene or upload media
                </div>
              )}

              {/* Bounding Box Overlay */}
              {showBoxes &&
                analysisComplete &&
                (mode === 'upload' || temporalView === 'after') &&
                results.map((det) => {
                  const color = OBJECT_CLASS_META[det.objectClass].color;
                  const isFocused = selectedBoxId === det.id;
                  return (
                    <button
                      key={det.id}
                      type="button"
                      onClick={() => setSelectedBoxId(det.id)}
                      style={{
                        left: `${det.bbox.x}%`,
                        top: `${det.bbox.y}%`,
                        width: `${det.bbox.width}%`,
                        height: `${det.bbox.height}%`,
                        borderColor: color,
                        backgroundColor: isFocused ? `${color}33` : `${color}14`,
                      }}
                      className="absolute border-2 rounded transition-all text-left focus:outline-none"
                      title={`${det.label} (${(det.confidence * 100).toFixed(0)}%)`}
                    >
                      <span
                        style={{ backgroundColor: color }}
                        className="absolute -top-5 left-0 px-1.5 py-0.5 rounded text-[10px] font-semibold text-white whitespace-nowrap shadow"
                      >
                        {OBJECT_CLASS_META[det.objectClass].shortLabel}{' '}
                        {(det.confidence * 100).toFixed(0)}%
                      </span>
                    </button>
                  );
                })}
            </div>

            {/* Metadata strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Layers className="h-3.5 w-3.5 text-amber-600" />
                Model: <strong className="text-slate-800">{settings.cvModel}</strong> (Conf ≥{' '}
                {(settings.confidenceThreshold * 100).toFixed(0)}%)
              </span>
              {mode === 'sample' && (
                <span className="font-mono text-[11px]">{selectedScene.sensorMeta}</span>
              )}
            </div>
          </div>

          {/* Detected Objects Table */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                {analysisComplete ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-600" />
                )}
                Detected Objects ({results.length})
              </h2>
              {mode === 'upload' && (
                <button
                  type="button"
                  onClick={() => selectSampleScene(SAMPLE_MEDIA_SCENES[0])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
                >
                  <RotateCcw className="h-3 w-3" />
                  Load Sample Scene
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No detection records for the current view. Run AI Analysis with the FastAPI CV service connected or select a sample benchmark scene.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {results.map((det) => (
                  <button
                    key={det.id}
                    type="button"
                    onClick={() => setSelectedBoxId(det.id)}
                    className={`text-left p-3 rounded-lg border transition-colors ${
                      selectedBoxId === det.id
                        ? 'bg-amber-50 border-amber-300'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                          OBJECT_CLASS_META[det.objectClass].bgBadge
                        } ${OBJECT_CLASS_META[det.objectClass].textBadge}`}
                      >
                        {OBJECT_CLASS_META[det.objectClass].shortLabel}
                      </span>
                      <DamageBadge level={det.damageStatus} />
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-slate-900">{det.label}</p>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                      <span>Confidence: {(det.confidence * 100).toFixed(1)}%</span>
                      <span className="font-mono">
                        {det.gpsEstimate[0].toFixed(4)}, {det.gpsEstimate[1].toFixed(4)}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
