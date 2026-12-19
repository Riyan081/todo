import { useState } from "react";
import { ArrowRight, Check, Clock, Lock, Search } from "lucide-react";
import { BrandMark } from "../components/BrandMark";
import { ThemeToggle } from "../components/ThemeToggle";
import type { AppRoute, ThemeMode } from "../types/todo";

interface LandingPageProps {
  isAuthenticated: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

const SAMPLE_TASKS = [
  { id: "1", title: "Finalize sprint release checklist", priority: "high", due: "Today, 5:00 PM", done: false },
  { id: "2", title: "Review API error handling & tests", priority: "medium", due: "Tomorrow, 11:00 AM", done: false },
  { id: "3", title: "Archive completed Q1 notes", priority: "low", due: "Yesterday", done: true },
] as const;

export function LandingPage({
  isAuthenticated,
  theme,
  onToggleTheme,
  onNavigate,
}: LandingPageProps) {
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({
    "1": false,
    "2": false,
    "3": true,
  });

  function toggleSample(id: string) {
    setDoneMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-outline">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <BrandMark />
            <span className="text-[20px] font-medium tracking-[-0.01em]" style={{ fontFamily: "var(--font-display)" }}>
              Kairo
            </span>
          </button>

          <div className="flex items-center gap-2">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {isAuthenticated ? (
              <button type="button" onClick={() => onNavigate("/dashboard")} className="btn-primary text-[14px]">
                Open workspace
              </button>
            ) : (
              <>
                <button type="button" onClick={() => onNavigate("/login")} className="btn-ghost text-[14px]">
                  Sign in
                </button>
                <button type="button" onClick={() => onNavigate("/register")} className="btn-primary text-[14px]">
                  Get started
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1120px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 space-y-20">
        {/* Hero */}
        <section className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[13px] font-medium uppercase tracking-wider text-brand-text">
              Focused task planner
            </p>
            <h1 className="type-display text-ink">
              Plan clearly. Finish what matters.
            </h1>
            <p className="type-title-lg text-ink-muted max-w-[48ch]">
              Organize daily work with priorities, due dates, instant search, and zero visual clutter.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate(isAuthenticated ? "/dashboard" : "/register")}
                className="btn-primary"
              >
                {isAuthenticated ? "Go to dashboard" : "Start for free"}
                <ArrowRight className="w-4 h-4" />
              </button>
              {!isAuthenticated && (
                <button type="button" onClick={() => onNavigate("/login")} className="btn-ghost border border-outline">
                  Sign in
                </button>
              )}
            </div>
          </div>

          {/* Interactive preview card */}
          <div className="lg:col-span-6">
            <div className="rounded-[6px] bg-surface-panel border border-outline p-5 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-outline">
                <span className="text-[13px] font-medium text-ink-muted">Today’s preview</span>
                <span className="text-[12px] text-ink-subtle tabular-nums">
                  {Object.values(doneMap).filter(Boolean).length}/{SAMPLE_TASKS.length} done
                </span>
              </div>
              {SAMPLE_TASKS.map((t) => {
                const isDone = doneMap[t.id];
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => toggleSample(t.id)}
                    className="w-full text-left rounded-[6px] bg-canvas border border-outline p-3 flex items-start gap-3 hover:border-ink-subtle cursor-pointer surface-transition"
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-[4px] border flex items-center justify-center shrink-0 ${
                        isDone ? "bg-inverse border-inverse text-on-inverse" : "border-outline"
                      }`}
                    >
                      {isDone && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-[14px] font-medium ${isDone ? "line-through text-ink-subtle" : "text-ink"}`}>
                        {t.title}
                      </p>
                      <p className="text-[12px] text-ink-subtle mt-0.5">
                        {t.priority} priority · {t.due}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3 clean feature highlights */}
        <section className="grid sm:grid-cols-3 gap-4 border-t border-outline pt-12">
          <div className="mistral-card space-y-2">
            <Clock className="w-5 h-5 text-brand-text" />
            <h2 className="text-[16px] font-medium text-ink">Due dates & status</h2>
            <p className="text-[14px] text-ink-muted">
              Track pending, upcoming, overdue, and completed tasks with live stats.
            </p>
          </div>
          <div className="mistral-card space-y-2">
            <Search className="w-5 h-5 text-accent-orange" />
            <h2 className="text-[16px] font-medium text-ink">Fast filter & sort</h2>
            <p className="text-[14px] text-ink-muted">
              Search titles and descriptions or sort by priority and deadline.
            </p>
          </div>
          <div className="mistral-card space-y-2">
            <Lock className="w-5 h-5 text-accent-tangerine" />
            <h2 className="text-[16px] font-medium text-ink">Private workspace</h2>
            <p className="text-[14px] text-ink-muted">
              Cookie-authenticated sessions keep every user’s tasks isolated.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-outline py-6 text-center text-[13px] text-ink-subtle">
        Kairo — Focused task planning
      </footer>
    </div>
  );
}
