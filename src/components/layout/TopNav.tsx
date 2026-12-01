import React, { useState } from 'react';
import {
  Bell,
  Check,
  ChevronDown,
  MapPin,
  Menu,
  Radio,
  User,
} from 'lucide-react';
import { EmergencyAlert, Mission, PageId } from '../../types/disaster';
import { DamageBadge } from '../ui/StatusFeedback';

interface TopNavProps {
  missions: Mission[];
  activeMission: Mission;
  onSelectMission: (missionId: string) => void;
  onAcknowledgeAlert: (alertId: string) => void;
  onOpenMenu: () => void;
  onNavigate: (page: PageId) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  missions,
  activeMission,
  onSelectMission,
  onAcknowledgeAlert,
  onOpenMenu,
  onNavigate,
}) => {
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = activeMission.alerts.filter((a) => !a.acknowledged).length;

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
      {/* Left: Mobile menu + App logo on small screens + Mission Selector */}
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <div className="h-8 w-8 rounded-lg bg-slate-900 flex items-center justify-center">
            <Radio className="h-4 w-4 text-amber-400" />
          </div>
          <span className="font-bold text-sm text-slate-900">DisasterAI</span>
        </div>

        <div className="hidden sm:flex items-center gap-2 min-w-0 max-w-md flex-1">
          <MapPin className="h-4 w-4 text-amber-600 shrink-0" />
          <label htmlFor="mission-selector" className="sr-only">
            Active Disaster Mission
          </label>
          <div className="relative flex-1 min-w-0">
            <select
              id="mission-selector"
              value={activeMission.id}
              onChange={(e) => onSelectMission(e.target.value)}
              className="w-full appearance-none bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg pl-3 pr-8 py-1.5 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400 truncate"
            >
              {missions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.status})
                </option>
              ))}
            </select>
            <ChevronDown className="h-4 w-4 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="hidden xl:flex items-center gap-2 pl-2 border-l border-slate-200">
          <span className="text-xs text-slate-500">Severity:</span>
          <DamageBadge level={activeMission.severity} />
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Notifications dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setAlertsOpen((v) => !v);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            aria-label="Emergency notifications"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {alertsOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-lg z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                  Emergency Alerts ({activeMission.alerts.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAlertsOpen(false);
                    onNavigate('map');
                  }}
                  className="text-xs font-medium text-amber-700 hover:text-amber-800"
                >
                  View on Map
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {activeMission.alerts.map((alert: EmergencyAlert) => (
                  <div key={alert.id} className="p-3.5 hover:bg-slate-50/70">
                    <div className="flex items-start justify-between gap-2">
                      <DamageBadge level={alert.severity} />
                      <span className="text-[11px] text-slate-400">{alert.timestamp}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-slate-900">{alert.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{alert.location}</p>
                    {!alert.acknowledged && (
                      <button
                        type="button"
                        onClick={() => onAcknowledgeAlert(alert.id)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 hover:text-amber-800"
                      >
                        <Check className="h-3 w-3" />
                        Acknowledge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User profile */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((v) => !v);
              setAlertsOpen(false);
            }}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50"
          >
            <div className="h-7 w-7 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center text-xs font-semibold">
              AR
            </div>
            <div className="hidden md:block text-left">
              <p className="text-xs font-semibold text-slate-900 leading-none">
                Dr. Ananya Rao
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-none">
                Incident Commander
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400 hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl border border-slate-200 shadow-lg z-40 p-3">
              <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100">
                <div className="h-8 w-8 rounded-full bg-slate-900 text-amber-400 flex items-center justify-center">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900">Dr. Ananya Rao</p>
                  <p className="text-[11px] text-slate-500">NDRF Geospatial Cell</p>
                </div>
              </div>
              <div className="pt-2 space-y-1">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('settings');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  System & Model Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onNavigate('history');
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  Switch Mission Archive
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
