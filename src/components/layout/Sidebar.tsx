import React from 'react';
import {
  Activity,
  AlertTriangle,
  Bot,
  FileSpreadsheet,
  History,
  Image as ImageIcon,
  LayoutDashboard,
  Map as MapIcon,
  Radio,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { PageId } from '../../types/disaster';

interface SidebarProps {
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  edgeMode: boolean;
}

const NAV_ITEMS: Array<{ id: PageId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'map', label: 'Disaster Map', icon: MapIcon },
  { id: 'analysis', label: 'Image & Video Analysis', icon: ImageIcon },
  { id: 'damage', label: 'Damage Assessment', icon: AlertTriangle },
  { id: 'recommendations', label: 'AI Recommendations', icon: ShieldAlert },
  { id: 'workflow', label: 'Agent Workflow', icon: Bot },
  { id: 'reports', label: 'Reports', icon: FileSpreadsheet },
  { id: 'history', label: 'Mission History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  edgeMode,
}) => {
  const navContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-slate-900 flex items-center justify-center shadow-sm">
            <Radio className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 tracking-tight leading-none">
              DisasterAI
            </p>
            <p className="text-[11px] font-medium text-slate-500 mt-1">
              Response Command
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPage(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-amber-50 text-slate-900 border border-amber-200/80 shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-amber-600' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{item.label}</span>
              {isActive && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom edge/system status */}
      <div className="p-3 border-t border-slate-200 bg-slate-50/70">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              System Mode
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
              <Activity className="h-3 w-3" />
              Ready
            </span>
          </div>
          <p className="mt-1 text-xs font-medium text-slate-800">
            {edgeMode ? 'Edge-Ready (ONNX FP16)' : 'Cloud Geospatial Mode'}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Sample Telemetry • CRS WGS84
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};
