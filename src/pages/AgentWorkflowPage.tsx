import React, { useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Cpu,
  Loader2,
  Play,
  RotateCcw,
} from 'lucide-react';
import { AgentNodeState, AppSettings, Mission } from '../types/disaster';
import { DEFAULT_AGENT_PIPELINE } from '../data/sampleMissions';

interface AgentWorkflowPageProps {
  mission: Mission;
  settings: AppSettings;
}

export const AgentWorkflowPage: React.FC<AgentWorkflowPageProps> = ({
  mission,
  settings,
}) => {
  const [agents, setAgents] = useState<AgentNodeState[]>(DEFAULT_AGENT_PIPELINE);
  const [isRunning, setIsRunning] = useState(false);

  const completedCount = agents.filter((a) => a.status === 'completed').length;
  const overallProgress = Math.round(
    agents.reduce((sum, a) => sum + a.progress, 0) / agents.length
  );

  const runPipelineSimulation = async () => {
    if (isRunning) return;
    setIsRunning(true);

    // Reset all agents
    setAgents(
      DEFAULT_AGENT_PIPELINE.map((a) => ({
        ...a,
        status: 'idle',
        progress: 0,
      }))
    );

    for (let i = 0; i < DEFAULT_AGENT_PIPELINE.length; i++) {
      setAgents((prev) =>
        prev.map((a, idx) =>
          idx === i ? { ...a, status: 'running', progress: 45 } : a
        )
      );
      await new Promise((r) => setTimeout(r, 380));
      setAgents((prev) =>
        prev.map((a, idx) =>
          idx === i ? { ...a, status: 'completed', progress: 100 } : a
        )
      );
    }

    setIsRunning(false);
  };

  const resetPipeline = () => {
    if (isRunning) return;
    setAgents(DEFAULT_AGENT_PIPELINE);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Agentic AI Assessment Pipeline</h1>
          <p className="text-sm text-slate-500">
            7-agent autonomous orchestration from multi-source collection to prioritized emergency response
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetPipeline}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={runPipelineSimulation}
            disabled={isRunning}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-semibold disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" />
            {isRunning ? 'Executing Pipeline...' : 'Run Pipeline Demonstration'}
          </button>
        </div>
      </div>

      {/* Overall Pipeline Summary Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Pipeline Status:{' '}
                <span className="text-emerald-700">
                  {isRunning
                    ? 'Processing Mission Telemetry'
                    : completedCount === agents.length
                    ? 'All 7 Agents Completed'
                    : 'Ready'}
                </span>
              </p>
              <p className="text-xs text-slate-500">
                Target Mission: {mission.name} • Runtime:{' '}
                {settings.edgeDeploymentMode ? settings.edgeRuntime : 'Cloud GPU Cluster'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs tabular-nums">
            <div>
              <span className="text-slate-500">Agents Done:</span>{' '}
              <strong className="text-slate-900">
                {completedCount}/{agents.length}
              </strong>
            </div>
            <div>
              <span className="text-slate-500">Overall Progress:</span>{' '}
              <strong className="text-slate-900">{overallProgress}%</strong>
            </div>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-amber-500 transition-all duration-300"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
      </div>

      {/* 7 Agent Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {agents.map((agent) => {
          const isDone = agent.status === 'completed';
          const isActive = agent.status === 'running';
          return (
            <div
              key={agent.id}
              className={`bg-white rounded-xl border p-4 shadow-sm flex flex-col justify-between gap-3 transition-colors ${
                isActive
                  ? 'border-amber-400 ring-2 ring-amber-100'
                  : 'border-slate-200'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500">
                    <span className="h-5 w-5 rounded-md bg-slate-900 text-amber-400 flex items-center justify-center text-[11px]">
                      {agent.step}
                    </span>
                    STAGE {agent.step}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isDone
                        ? 'bg-emerald-50 text-emerald-700'
                        : isActive
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {isDone && <CheckCircle2 className="h-3 w-3" />}
                    {isActive && <Loader2 className="h-3 w-3 animate-spin" />}
                    {agent.status.charAt(0).toUpperCase() + agent.status.slice(1)}
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-slate-900">{agent.name}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{agent.description}</p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                  <span>Progress</span>
                  <span className="font-semibold text-slate-800">{agent.progress}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isDone ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${agent.progress}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-700 bg-slate-50 rounded-lg px-2.5 py-2 border border-slate-100">
                  {agent.status === 'idle' ? 'Waiting for upstream stage...' : agent.outputSummary}
                </p>
              </div>
            </div>
          );
        })}

        {/* Aggregated Output Card */}
        <div className="bg-slate-900 text-white rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3 md:col-span-2 xl:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                <Cpu className="h-3.5 w-3.5" />
                Pipeline Output & Edge Readiness
              </span>
              <h2 className="mt-1 text-base font-semibold">
                Synthesized Mission Intelligence — {mission.name}
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-md bg-slate-800 text-amber-300 text-xs font-mono">
              {settings.edgeDeploymentMode ? 'Edge ONNX Ready' : 'Cloud API'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-slate-800/80 rounded-lg p-3">
              <p className="text-slate-400">Objects Georeferenced</p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {mission.metrics.totalDetectedObjects}
              </p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3">
              <p className="text-slate-400">Flooded Extent</p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {mission.metrics.affectedAreaKm2} km²
              </p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3">
              <p className="text-slate-400">Damaged Structures</p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {mission.metrics.damagedBuildings}
              </p>
            </div>
            <div className="bg-slate-800/80 rounded-lg p-3">
              <p className="text-slate-400">Action Plans</p>
              <p className="mt-1 text-lg font-bold tabular-nums">
                {mission.recommendations.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 pt-1">
            <span>
              Modular FastAPI + Python orchestrator interfaces ready for YOLOv8/YOLO11, GDAL/Rasterio, and Jetson Orin deployment.
            </span>
            <span className="inline-flex items-center gap-1 text-amber-400 font-medium">
              Stage 1 <ArrowRight className="h-3 w-3" /> Stage 7 Verified
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
