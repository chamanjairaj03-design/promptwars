import React, { useMemo, useState } from 'react';
import {
  AppSettings,
  DetectionRecord,
  Mission,
  PageId,
  ResponseRecommendation,
} from './types/disaster';
import { DEFAULT_SETTINGS, SAMPLE_MISSIONS } from './data/sampleMissions';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { DashboardPage } from './pages/DashboardPage';
import { DisasterMapPage } from './pages/DisasterMapPage';
import { AnalysisPage } from './pages/AnalysisPage';
import { DamageAssessmentPage } from './pages/DamageAssessmentPage';
import { RecommendationsPage } from './pages/RecommendationsPage';
import { AgentWorkflowPage } from './pages/AgentWorkflowPage';
import { ReportsPage } from './pages/ReportsPage';
import { MissionHistoryPage } from './pages/MissionHistoryPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [missions, setMissions] = useState<Mission[]>(SAMPLE_MISSIONS);
  const [activeMissionId, setActiveMissionId] = useState<string>(SAMPLE_MISSIONS[0].id);
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDetection, setSelectedDetection] = useState<DetectionRecord | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);

  const activeMission = useMemo(
    () => missions.find((m) => m.id === activeMissionId) ?? missions[0],
    [missions, activeMissionId]
  );

  const handleSelectMission = (missionId: string) => {
    setActiveMissionId(missionId);
    setSelectedDetection(null);
  };

  const handleAcknowledgeAlert = (alertId: string) => {
    setMissions((prev) =>
      prev.map((m) =>
        m.id !== activeMission.id
          ? m
          : {
              ...m,
              alerts: m.alerts.map((a) =>
                a.id === alertId ? { ...a, acknowledged: true } : a
              ),
            }
      )
    );
  };

  const handleUpdateRecommendationStatus = (
    recId: string,
    status: ResponseRecommendation['status']
  ) => {
    setMissions((prev) =>
      prev.map((m) =>
        m.id !== activeMission.id
          ? m
          : {
              ...m,
              recommendations: m.recommendations.map((r) =>
                r.id === recId ? { ...r, status } : r
              ),
            }
      )
    );
  };

  const handleInspectDetectionOnMap = (detection: DetectionRecord) => {
    setSelectedDetection(detection);
    setActivePage('map');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        edgeMode={settings.edgeDeploymentMode}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopNav
          missions={missions}
          activeMission={activeMission}
          onSelectMission={handleSelectMission}
          onAcknowledgeAlert={handleAcknowledgeAlert}
          onOpenMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActivePage}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardPage
              mission={activeMission}
              defaultMapLayer={settings.defaultMapLayer}
              onNavigate={setActivePage}
              onInspectDetectionOnMap={handleInspectDetectionOnMap}
            />
          )}

          {activePage === 'map' && (
            <DisasterMapPage
              mission={activeMission}
              defaultMapLayer={settings.defaultMapLayer}
              selectedDetection={selectedDetection}
              onSelectDetection={setSelectedDetection}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'analysis' && <AnalysisPage settings={settings} />}

          {activePage === 'damage' && (
            <DamageAssessmentPage
              mission={activeMission}
              defaultMapLayer={settings.defaultMapLayer}
            />
          )}

          {activePage === 'recommendations' && (
            <RecommendationsPage
              mission={activeMission}
              onUpdateRecommendationStatus={handleUpdateRecommendationStatus}
            />
          )}

          {activePage === 'workflow' && (
            <AgentWorkflowPage mission={activeMission} settings={settings} />
          )}

          {activePage === 'reports' && <ReportsPage mission={activeMission} />}

          {activePage === 'history' && (
            <MissionHistoryPage
              missions={missions}
              activeMissionId={activeMission.id}
              onSelectMission={handleSelectMission}
              onNavigate={setActivePage}
            />
          )}

          {activePage === 'settings' && (
            <SettingsPage settings={settings} onUpdateSettings={setSettings} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
