import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Compass } from 'lucide-react';
import { APP_MODES, type AppModeId, type ComponentsTabId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

interface AppShellProps {
  stage: ReactNode;
  panel: ReactNode;
  dock?: ReactNode;
}

const COMPONENT_SUBTABS: { id: ComponentsTabId; label: string }[] = [
  { id: 'rigs', label: '🧩 6大钓组拆解' },
  { id: 'bait', label: '🪱 选饵挂钩' },
  { id: 'knots', label: '🪢 3D绑结' },
];

export function AppShell({ stage, panel, dock }: AppShellProps) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(true);

  const activeMode = useAppStore((s) => s.activeMode);
  const componentsTab = useAppStore((s) => s.componentsTab);
  const timeOfDay = useAppStore((s) => s.timeOfDay);
  const setActiveMode = useAppStore((s) => s.setActiveMode);
  const setComponentsTab = useAppStore((s) => s.setComponentsTab);

  const isNight = activeMode === 'workbench' && timeOfDay === 'night';
  const currentMeta = APP_MODES.find((m) => m.id === activeMode) || APP_MODES[0];

  const glassCard = isNight
    ? 'border-slate-700/80 bg-slate-900/84 text-slate-100'
    : 'border-[#24304a]/14 bg-white/86 text-slate-800';

  return (
    <div className="relative h-screen w-screen overflow-hidden select-none">
      {/* Full-bleed Drafting Table 3D Stage */}
      <main className="h-full w-full">{stage}</main>

      {/* Top-Left Floating Brand + 3-Mode Orthogonal Pill Bar */}
      <header className="pointer-events-none absolute left-3 top-3 z-30 flex flex-wrap items-center gap-2">
        <div
          className={`pointer-events-auto flex items-center gap-2 rounded-2xl border px-2.5 py-1.5 shadow-sm backdrop-blur-md ${glassCard}`}
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#24304a] to-[#149895] text-white shadow-xs">
            <Compass className="h-4 w-4" />
          </div>
          <div className="hidden pr-1 sm:block">
            <div className="text-xs font-extrabold tracking-tight">出海与入渔</div>
            <div className={`text-[9.5px] ${isNight ? 'text-slate-400' : 'text-slate-500'}`}>
              海钓正交实验工作台
            </div>
          </div>
        </div>

        {/* 3-Mode Segmented Pill Switcher */}
        <nav
          className={`pointer-events-auto flex items-center gap-1 rounded-2xl border p-1 shadow-sm backdrop-blur-md ${glassCard}`}
        >
          {APP_MODES.map((m) => {
            const active = m.id === activeMode;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMode(m.id as AppModeId)}
                className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition sm:px-3 ${
                  active
                    ? 'bg-[#24304a] text-white shadow-xs'
                    : isNight
                    ? 'text-slate-300 hover:bg-slate-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="mr-1 hidden font-mono text-[10px] opacity-65 md:inline">
                  {m.number}
                </span>
                {m.shortTitle}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Desktop Left Floating Inspector Drawer (Electronics 101 aesthetic) */}
      <aside className="pointer-events-none fixed bottom-3 left-3 top-16 z-20 hidden items-start gap-1.5 lg:flex">
        {desktopOpen && (
          <div
            className={`pointer-events-auto flex max-h-full w-[348px] xl:w-[372px] flex-col overflow-hidden rounded-2xl border shadow-xl backdrop-blur-md ${glassCard}`}
          >
            {/* Card Header */}
            <div
              className={`shrink-0 border-b px-4 py-3 ${
                isNight ? 'border-slate-700/75' : 'border-slate-200/75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#149895]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#149895]">
                  {currentMeta.number} · {currentMeta.badge}
                </span>
                <button
                  type="button"
                  onClick={() => setDesktopOpen(false)}
                  className={`rounded-lg p-1 text-xs transition ${
                    isNight
                      ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                      : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                  }`}
                  title="收起左侧控制面板"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
              </div>
              <h1 className="mt-1 text-sm font-extrabold tracking-tight">{currentMeta.title}</h1>
              <p className={`mt-0.5 text-[11px] leading-snug ${isNight ? 'text-slate-400' : 'text-slate-500'}`}>
                {currentMeta.subtitle}
              </p>

              {/* Sub-tabs inside Mode 02: Components & Craft */}
              {activeMode === 'components' && (
                <div className="mt-2.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-500/10 p-1">
                  {COMPONENT_SUBTABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setComponentsTab(t.id)}
                      className={`rounded-lg py-1.5 text-[10.5px] font-bold transition ${
                        componentsTab === t.id
                          ? 'bg-white text-[#24304a] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Scrollable Body */}
            <div className="custom-scroll flex-1 overflow-y-auto px-4 py-3">{panel}</div>
          </div>
        )}

        {!desktopOpen && (
          <button
            type="button"
            onClick={() => setDesktopOpen(true)}
            className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold shadow-md backdrop-blur-md transition ${glassCard}`}
          >
            <ChevronRight className="h-4 w-4 text-[#149895]" />
            展开参数面板
          </button>
        )}
      </aside>

      {/* Desktop Bottom-Right Quick Dock */}
      {dock && (
        <div className="pointer-events-none fixed bottom-3 right-3 z-20 hidden lg:block">
          {dock}
        </div>
      )}

      {/* Mobile Collapsible Bottom Sheet (<lg viewports) */}
      <div className="pointer-events-none fixed inset-x-2 bottom-2 z-20 flex flex-col items-end gap-1.5 lg:hidden">
        {dock && <div className="max-w-full">{dock}</div>}

        <div
          className={`pointer-events-auto flex w-full flex-col overflow-hidden rounded-2xl border shadow-xl backdrop-blur-md transition-all ${glassCard} ${
            mobileSheetExpanded ? 'max-h-[42vh]' : 'max-h-11'
          }`}
        >
          <button
            type="button"
            onClick={() => setMobileSheetExpanded((v) => !v)}
            className={`flex h-11 shrink-0 items-center justify-between px-3.5 text-left ${
              mobileSheetExpanded
                ? isNight
                  ? 'border-b border-slate-700/70'
                  : 'border-b border-slate-200/80'
                : ''
            }`}
          >
            <div className="flex items-center gap-2 truncate">
              <span className="rounded bg-[#149895]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#149895]">
                {currentMeta.number}
              </span>
              <span className="truncate text-xs font-extrabold">{currentMeta.title}</span>
            </div>
            {mobileSheetExpanded ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
            )}
          </button>

          {mobileSheetExpanded && (
            <div className="custom-scroll flex-1 overflow-y-auto px-3 py-2.5">
              {activeMode === 'components' && (
                <div className="mb-2.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-500/10 p-1">
                  {COMPONENT_SUBTABS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setComponentsTab(t.id)}
                      className={`rounded-lg py-1.5 text-[10.5px] font-bold transition ${
                        componentsTab === t.id
                          ? 'bg-white text-[#24304a] shadow-xs'
                          : 'text-slate-600'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
              {panel}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
