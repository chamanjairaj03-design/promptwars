import React, { useEffect, useState, useCallback } from 'react';
import TopTelemetryBar from './components/TopTelemetryBar.jsx';
import DroneFeedPanel from './components/DroneFeedPanel.jsx';
import ChennaiFloodMap from './components/ChennaiFloodMap.jsx';
import ResponseQueuePanel from './components/ResponseQueuePanel.jsx';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
  const [mission, setMission] = useState(null);
  const [detections, setDetections] = useState([]);
  const [facilities, setFacilities] = useState([]);
  const [responsePlans, setResponsePlans] = useState([]);
  const [accuracyReport, setAccuracyReport] = useState(null);
  const [selectedDetection, setSelectedDetection] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  const loadMissionData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/missions`);
      if (!res.ok) throw new Error(`API ${res.status}: Failed to fetch missions`);
      const data = await res.json();

      const activeMission = data.missions?.[0] || null;
      setMission(activeMission);
      setDetections(data.detections || []);
      setFacilities(data.chennai_facilities || []);
      setResponsePlans(data.response_plans || []);

      if (!selectedDetection && data.detections?.length > 0) {
        setSelectedDetection(data.detections[0]);
      }

      if (activeMission?.id) {
        const accRes = await fetch(`${API_BASE}/accuracy-report/${activeMission.id}`);
        if (accRes.ok) {
          setAccuracyReport(await accRes.json());
        }
      }
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  }, [selectedDetection]);

  useEffect(() => {
    loadMissionData();
  }, []);

  const handleAnalyzeFrame = async (payload) => {
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/analyze-frame`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          mission_id: mission?.id,
        }),
      });
      if (!res.ok) throw new Error(`Analyze failed (${res.status})`);
      const result = await res.json();

      if (result.detection) {
        setDetections((prev) => [result.detection, ...prev]);
        setSelectedDetection(result.detection);
      }
      if (result.response_plan) {
        setResponsePlans((prev) => [result.response_plan, ...prev]);
      }
      if (result.accuracy_report) {
        setAccuracyReport(result.accuracy_report);
      }
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExport = (format) => {
    if (!mission?.id) return;
    window.open(`${API_BASE}/export/${mission.id}?format=${format}`, '_blank');
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-[#070b14] text-slate-100 overflow-hidden">
      <TopTelemetryBar
        mission={mission}
        accuracyReport={accuracyReport}
        detectionCount={detections.length}
        onExportGeoJSON={() => handleExport('geojson')}
        onExportCSV={() => handleExport('csv')}
      />

      {error && (
        <div className="bg-red-950/80 border-b border-red-500/40 px-4 py-1.5 text-xs text-red-200 flex items-center justify-between">
          <span>Backend connection notice: {error}</span>
          <button
            onClick={loadMissionData}
            className="underline font-semibold hover:text-white"
          >
            Retry
          </button>
        </div>
      )}

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <DroneFeedPanel
          detections={detections}
          selectedDetectionId={selectedDetection?.id}
          onSelectDetection={setSelectedDetection}
          onAnalyzeFrame={handleAnalyzeFrame}
          isAnalyzing={isAnalyzing}
        />

        <ChennaiFloodMap
          detections={detections}
          facilities={facilities}
          responsePlans={responsePlans}
          selectedDetection={selectedDetection}
          onSelectDetection={setSelectedDetection}
        />

        <ResponseQueuePanel
          responsePlans={responsePlans}
          detections={detections}
          selectedDetectionId={selectedDetection?.id}
          onSelectDetection={setSelectedDetection}
        />
      </main>
    </div>
  );
}
