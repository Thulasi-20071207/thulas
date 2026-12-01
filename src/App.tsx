import { useEffect, useReducer, useState } from 'react';
import {
  ClipboardList,
  CloudUpload,
  Download,
  Gauge,
  Lightbulb,
  Map,
  MapPin,
  Menu,
  Radar,
  Radio,
  Siren,
  X,
} from 'lucide-react';
import { NAV, initialState, reducer } from '@/lib/store';
import { PROJECT, REGIONS } from '@/lib/domain';
import { isDbConfigured } from '@/lib/supabase';
import type { PageId } from '@/lib/types';
import { HomePage } from '@/pages/HomePage';
import { LocationPage } from '@/pages/LocationPage';
import { UploadPage } from '@/pages/UploadPage';
import { DetectionPage } from '@/pages/DetectionPage';
import { AssessmentPage } from '@/pages/AssessmentPage';
import { PriorityPage } from '@/pages/PriorityPage';
import { MapPage } from '@/pages/MapPage';
import { RecommendationsPage } from '@/pages/RecommendationsPage';
import { ReportsPage } from '@/pages/ReportsPage';

const ICONS: Record<PageId, React.ReactNode> = {
  home: <Siren size={16} />,
  location: <MapPin size={16} />,
  upload: <CloudUpload size={16} />,
  detection: <Radar size={16} />,
  assessment: <ClipboardList size={16} />,
  priority: <Gauge size={16} />,
  map: <Map size={16} />,
  recommendations: <Lightbulb size={16} />,
  reports: <Download size={16} />,
};

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [page, setPage] = useState<PageId>('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setSidebarOpen(false);
  }, [page]);

  const navigate = (p: PageId) => setPage(p);
  const region = REGIONS.find((r) => r.id === state.regionId) ?? null;

  return (
    <div className="min-h-screen bg-navy-950">
      {/* Top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-navy-700/70 bg-navy-900/95 px-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <button
            className="rounded-lg p-2 text-slate-300 transition-colors hover:bg-navy-800 lg:hidden"
            onClick={() => setSidebarOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {sidebarOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-lg shadow-blue-500/25">
              <Siren size={17} />
            </span>
            <div className="leading-tight">
              <p className="text-sm font-bold tracking-wide text-white">{PROJECT.shortName}</p>
              <p className="hidden text-[10px] font-medium uppercase tracking-wider text-slate-500 sm:block">
                Flood Emergency Operations · Chennai
              </p>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {region && (
            <span className="hidden rounded-full border border-blue-500/40 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300 sm:inline-flex">
              Zone: {region.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-300">
            <Radio size={11} className="animate-pulse-soft" />
            LIVE EVENT
          </span>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`fixed inset-y-0 left-0 top-14 z-20 w-64 transform border-r border-navy-700/70 bg-navy-900 transition-transform duration-200 lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <nav className="flex h-full flex-col gap-1 overflow-y-auto p-3">
            {NAV.map((item) => {
              const active = page === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all ${
                    active
                      ? 'bg-blue-600/20 text-blue-200 ring-1 ring-blue-500/40'
                      : 'text-slate-400 hover:bg-navy-800 hover:text-slate-200'
                  }`}
                >
                  <span className={active ? 'text-blue-300' : 'text-slate-500'}>{ICONS[item.id]}</span>
                  <span className="flex-1">{item.label}</span>
                  {item.step != null && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        active ? 'bg-blue-500/30 text-blue-200' : 'bg-navy-800 text-slate-500'
                      }`}
                    >
                      {item.step}
                    </span>
                  )}
                </button>
              );
            })}
            <div className="mt-auto rounded-lg border border-navy-700/60 bg-navy-950/60 p-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">System status</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                AI processing: not connected
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Database: {isDbConfigured ? 'connected' : 'offline'}
              </p>
            </div>
          </nav>
        </aside>

        {sidebarOpen && (
          <div className="fixed inset-0 top-14 z-10 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main content */}
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div key={page} className="animate-fade-in mx-auto max-w-7xl">
            {page === 'home' && <HomePage state={state} onNavigate={navigate} />}
            {page === 'location' && (
              <LocationPage
                regionId={state.regionId}
                onSelect={(id) => dispatch({ type: 'SELECT_REGION', regionId: id })}
                onNavigate={navigate}
              />
            )}
            {page === 'upload' && (
              <UploadPage
                regionId={state.regionId}
                images={state.images}
                onAddImages={(images) => dispatch({ type: 'ADD_IMAGES', images })}
                onRemoveImage={(id) => dispatch({ type: 'REMOVE_IMAGE', id })}
                onNavigate={navigate}
              />
            )}
            {page === 'detection' && (
              <DetectionPage images={state.images} detections={state.detections} onNavigate={navigate} />
            )}
            {page === 'assessment' && (
              <AssessmentPage
                regionId={state.regionId}
                damages={state.damages}
                onSetDamages={(damages) => dispatch({ type: 'SET_DAMAGES', damages })}
                onNavigate={navigate}
              />
            )}
            {page === 'priority' && (
              <PriorityPage
                priorities={state.priorities}
                onSetPriorities={(priorities) => dispatch({ type: 'SET_PRIORITIES', priorities })}
                onNavigate={navigate}
              />
            )}
            {page === 'map' && <MapPage state={state} />}
            {page === 'recommendations' && <RecommendationsPage state={state} />}
            {page === 'reports' && <ReportsPage state={state} />}
          </div>
        </main>
      </div>
    </div>
  );
}
