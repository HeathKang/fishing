import { useState, type ReactNode } from 'react';
import {
  Compass,
  CheckCircle2,
  Circle,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Waves,
} from 'lucide-react';
import { LESSONS, type LessonId } from '../../data/fishingGuideData';
import { useAppStore } from '../../store/useAppStore';

interface AppShellProps {
  stage: ReactNode;
  panel: ReactNode;
}

export function AppShell({ stage, panel }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const activeLesson = useAppStore((s) => s.activeLesson);
  const completedLessons = useAppStore((s) => s.completedLessons);
  const setActiveLesson = useAppStore((s) => s.setActiveLesson);
  const markLessonComplete = useAppStore((s) => s.markLessonComplete);

  const currentIndex = LESSONS.findIndex((l) => l.id === activeLesson);
  const currentMeta = LESSONS[currentIndex] || LESSONS[0];

  const goTo = (id: LessonId) => {
    setActiveLesson(id);
    setDrawerOpen(false);
  };

  const handleNext = () => {
    markLessonComplete(currentMeta.id);
    if (currentIndex < LESSONS.length - 1) {
      setActiveLesson(LESSONS[currentIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setActiveLesson(LESSONS[currentIndex - 1].id);
    }
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#f4f8fc] text-slate-900">
      {/* Top Navbar */}
      <header className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen((v) => !v)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="打开课程目录"
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-teal-500 text-white shadow-sm">
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                  出海与入渔
                </span>
                <span className="hidden rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-sky-800 sm:inline-block">
                  3D 钓鱼入门 · 船钓黄鱼篇
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 text-xs text-slate-500 md:flex">
            <Waves className="h-3.5 w-3.5 text-sky-600" />
            <span>
              第 <strong className="text-slate-900">{currentIndex + 1}</strong> / {LESSONS.length} 课
            </span>
          </div>
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
            已学 {completedLessons.length}/{LESSONS.length}
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Desktop Sidebar + Mobile Drawer */}
        <aside
          className={`${
            drawerOpen ? 'translate-x-0' : '-translate-x-full'
          } fixed inset-y-14 left-0 z-30 flex w-64 shrink-0 flex-col border-r border-slate-200/90 bg-white/98 transition-transform duration-200 lg:static lg:inset-auto lg:translate-x-0`}
        >
          <div className="border-b border-slate-100 px-4 py-3">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              课程目录 · 零基础进阶
            </div>
          </div>

          <nav className="custom-scroll flex-1 space-y-1.5 overflow-y-auto p-3">
            {LESSONS.map((lesson) => {
              const isActive = lesson.id === activeLesson;
              const isDone = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => goTo(lesson.id)}
                  className={`group flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    isActive
                      ? 'border-sky-300 bg-sky-50/90 shadow-sm'
                      : 'border-transparent bg-transparent hover:border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isDone ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Circle
                        className={`h-4 w-4 ${
                          isActive ? 'text-sky-600' : 'text-slate-300 group-hover:text-slate-400'
                        }`}
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`text-[10.5px] font-bold ${
                          isActive ? 'text-sky-700' : 'text-slate-400'
                        }`}
                      >
                        LESSON {lesson.number}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                          isActive
                            ? 'bg-sky-200/70 text-sky-900'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {lesson.badge}
                      </span>
                    </div>
                    <div
                      className={`mt-0.5 text-[13px] font-bold leading-snug ${
                        isActive ? 'text-slate-900' : 'text-slate-700'
                      }`}
                    >
                      {lesson.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-100 bg-slate-50/70 p-3 text-[11.5px] leading-relaxed text-slate-500">
            <strong className="text-slate-700">核心心法：</strong>
            海钓看流选铅、找底轻逗；黄鱼嘴薄，见到竿尖颤抖点顿要稳稳提竿！
          </div>
        </aside>

        {/* Backdrop for mobile drawer */}
        {drawerOpen && (
          <div
            className="fixed inset-0 top-14 z-20 bg-slate-900/25 backdrop-blur-xs lg:hidden"
            onClick={() => setDrawerOpen(false)}
          />
        )}

        {/* Center 3D Canvas + Right Controls/Guide */}
        <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
          {/* 3D Viewport */}
          <div className="relative h-[42vh] min-h-[280px] w-full shrink-0 border-b border-slate-200 lg:h-full lg:flex-1 lg:border-b-0 lg:border-r">
            {stage}
          </div>

          {/* Right Teaching & Controls Panel */}
          <section className="flex flex-1 flex-col overflow-hidden bg-white lg:w-[410px] lg:flex-none xl:w-[450px]">
            {/* Lesson Header */}
            <div className="border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[11px] font-bold text-sky-800">
                  第 {currentMeta.number} 课
                </span>
                <span className="text-xs font-medium text-slate-400">{currentMeta.badge}</span>
              </div>
              <h1 className="mt-1 text-lg font-extrabold tracking-tight text-slate-900">
                {currentMeta.title}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500">{currentMeta.subtitle}</p>
            </div>

            {/* Scrollable Interactive Content */}
            <div className="custom-scroll flex-1 overflow-y-auto px-5 py-4">
              {panel}

              {/* Key Takeaway Banner */}
              <div className="mt-4 rounded-xl border border-amber-200/80 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950">
                <div className="font-bold text-amber-900">💡 一句话记住本课</div>
                <p className="mt-1">{currentMeta.keyTakeaway}</p>
              </div>
            </div>

            {/* Footer Prev/Next Bar */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-slate-50/80 px-4 py-2.5">
              <button
                type="button"
                onClick={handlePrev}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                上一课
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-sky-700"
              >
                {currentIndex < LESSONS.length - 1 ? '学完并看下一课' : '标记本课已学完'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
