import { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Lock,
  Moon,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { AppRoute, ThemeMode } from '../types/todo';
import { BrandMark } from '../components/BrandMark';

interface LandingPageProps {
  isAuthenticated: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface PreviewTask {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  dueLabel: string;
  overdue?: boolean;
  completed: boolean;
}

const INITIAL_PREVIEW_TASKS: PreviewTask[] = [
  {
    id: 'p1',
    title: 'Finalize Q1 release checklist and rollout notes',
    priority: 'high',
    dueLabel: 'Today, 5:00 PM',
    completed: false,
  },
  {
    id: 'p2',
    title: 'Prepare customer feedback synthesis deck',
    priority: 'high',
    dueLabel: 'Overdue · Yesterday, 4:00 PM',
    overdue: true,
    completed: false,
  },
  {
    id: 'p3',
    title: 'Review dark mode typography contrast ratios',
    priority: 'medium',
    dueLabel: 'Tomorrow, 11:00 AM',
    completed: false,
  },
  {
    id: 'p4',
    title: 'Archive completed sprint documentation',
    priority: 'low',
    dueLabel: 'Yesterday, 6:00 PM',
    completed: true,
  },
];

export function LandingPage({
  isAuthenticated,
  theme,
  onToggleTheme,
  onNavigate,
}: LandingPageProps) {
  const [previewTasks, setPreviewTasks] = useState<PreviewTask[]>(INITIAL_PREVIEW_TASKS);

  const togglePreviewTask = (id: string) => {
    setPreviewTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const previewStats = {
    pending: previewTasks.filter((t) => !t.completed).length,
    completed: previewTasks.filter((t) => t.completed).length,
    overdue: previewTasks.filter((t) => !t.completed && t.overdue).length,
    upcoming: previewTasks.filter((t) => !t.completed && !t.overdue).length,
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Clean 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-outline">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BrandMark />
            <span
              className="text-[20px] font-medium tracking-[-0.01em] text-ink"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cadence
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-[15px] text-ink-variant"
          >
            <button
              type="button"
              onClick={() => scrollToSection('overview')}
              className="hover:text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('privacy')}
              className="hover:text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
            >
              Privacy
            </button>
            {!isAuthenticated ? (
              <button
                type="button"
                onClick={() => onNavigate('/login')}
                className="hover:text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/profile')}
                className="hover:text-ink hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                Profile
              </button>
            )}
          </nav>

          {/* Zone 3: Theme toggle + 1 Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
              className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] border border-outline bg-surface-panel text-ink hover:border-ink-subtle cursor-pointer surface-transition"
            >
              {theme === 'light' ? (
                <Moon className="w-4 h-4 text-ink-muted" />
              ) : (
                <Sun className="w-4 h-4 text-accent-tangerine" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/register')}
              className="btn-primary !h-10 !px-4 text-[14px]"
            >
              <span>{isAuthenticated ? 'Open dashboard' : 'Get started'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <p className="type-label-sm text-brand-text">Personal task workspace</p>
                <h1 className="type-display text-ink">
                  Private tasks, built for calm daily execution.
                </h1>
                <p className="text-[17px] leading-[1.55] text-ink-muted max-w-[52ch]">
                  Manage separate user accounts, schedule tasks with exact date and time,
                  and track pending, completed, overdue, and upcoming work in one flat,
                  distraction-free workspace.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/register')}
                  className="btn-primary !px-6"
                >
                  <span>{isAuthenticated ? 'Go to dashboard' : 'Create free account'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(isAuthenticated ? '/profile' : '/login')}
                  className="btn-ghost border border-outline hover:border-ink-subtle !h-12 !px-6"
                >
                  {isAuthenticated ? 'Account profile' : 'Sign in'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-subtle pt-2">
                <span>Separate user accounts</span>
                <span aria-hidden="true">·</span>
                <span>Day and night mode</span>
                <span aria-hidden="true">·</span>
                <span>Saved locally in browser</span>
              </div>
            </div>

            {/* Right Interactive Live Preview Panel */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="flex-1 rounded-[6px] bg-surface-panel border border-outline p-4 sm:p-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-outline pb-4">
                    <div>
                      <p className="type-label-sm text-ink-subtle">Interactive preview</p>
                      <h2 className="type-headline-sm text-ink">Today’s focus</h2>
                    </div>
                    <span className="text-[12px] text-ink-subtle">Click to toggle</span>
                  </div>

                  {/* Live computed stats inside preview */}
                  <div className="grid grid-cols-4 gap-2">
                    <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
                      <p className="text-[12px] text-ink-subtle">Pending</p>
                      <p className="text-[20px] font-medium tabular-nums text-ink">
                        {previewStats.pending}
                      </p>
                    </div>
                    <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
                      <p className="text-[12px] text-ink-subtle">Completed</p>
                      <p className="text-[20px] font-medium tabular-nums text-ink">
                        {previewStats.completed}
                      </p>
                    </div>
                    <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
                      <p className="text-[12px] text-ink-subtle">Overdue</p>
                      <p
                        className={`text-[20px] font-medium tabular-nums ${
                          previewStats.overdue > 0 ? 'text-brand-text' : 'text-ink'
                        }`}
                      >
                        {previewStats.overdue}
                      </p>
                    </div>
                    <div className="rounded-[4px] bg-canvas border border-outline px-3 py-2">
                      <p className="text-[12px] text-ink-subtle">Upcoming</p>
                      <p className="text-[20px] font-medium tabular-nums text-ink">
                        {previewStats.upcoming}
                      </p>
                    </div>
                  </div>

                  {/* Interactive rows */}
                  <div className="space-y-2">
                    {previewTasks.map((task) => (
                      <button
                        key={task.id}
                        type="button"
                        onClick={() => togglePreviewTask(task.id)}
                        className="w-full flex items-start gap-3 px-4 py-3 rounded-[6px] bg-canvas border border-outline hover:border-ink-subtle text-left cursor-pointer surface-transition"
                      >
                        <span
                          className={`mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded-[4px] border shrink-0 surface-transition ${
                            task.completed
                              ? 'bg-brand border-brand text-on-brand'
                              : task.priority === 'high'
                                ? 'border-brand'
                                : 'border-ink-subtle'
                          }`}
                        >
                          {task.completed && <Check className="w-3 h-3" strokeWidth={2.5} />}
                        </span>
                        <span className="min-w-0 flex-1 space-y-0.5">
                          <span
                            className={`block text-[14px] leading-[1.4] ${
                              task.completed
                                ? 'line-through text-ink-subtle'
                                : 'text-ink'
                            }`}
                          >
                            {task.title}
                          </span>
                          <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-ink-subtle">
                            <span
                              className={
                                task.priority === 'high' && !task.completed
                                  ? 'text-brand-text font-medium'
                                  : task.priority === 'medium' && !task.completed
                                    ? 'text-accent-orange font-medium'
                                    : ''
                              }
                            >
                              {task.priority[0].toUpperCase() + task.priority.slice(1)} priority
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`tabular-nums ${
                                task.overdue && !task.completed
                                  ? 'text-brand-text font-medium'
                                  : ''
                              }`}
                            >
                              {task.dueLabel}
                            </span>
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Computed Overview Categories */}
        <section
          id="overview"
          className="border-t border-outline bg-surface-low"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="type-label-sm text-ink-subtle">Computed status</p>
              <h2 className="type-headline-lg text-ink">
                Four overview views calculated from completion and due time.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                {
                  index: '01',
                  label: 'Pending',
                  rule: 'Every open task where completed is false, including tasks without a due date.',
                },
                {
                  index: '02',
                  label: 'Completed',
                  rule: 'Finished work with a recorded completion timestamp, ready to review or reopen.',
                },
                {
                  index: '03',
                  label: 'Overdue',
                  rule: 'Open tasks whose scheduled date and time has passed the current clock.',
                },
                {
                  index: '04',
                  label: 'Upcoming',
                  rule: 'Open tasks with a due date and time scheduled ahead of the current moment.',
                },
              ].map((item) => (
                <div
                  key={item.index}
                  className="rounded-[6px] bg-surface-panel border border-outline p-6 space-y-3"
                >
                  <p className="text-[13px] tabular-nums text-brand-text font-medium">
                    {item.index}
                  </p>
                  <h3 className="type-headline-sm text-ink">{item.label}</h3>
                  <p className="text-[14px] leading-[1.55] text-ink-muted">
                    {item.rule}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 3: Asymmetric Feature Grid */}
        <section id="features" className="border-t border-outline">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="type-label-sm text-ink-subtle">Capabilities</p>
              <h2 className="type-headline-lg text-ink">
                Built for focused planning without visual noise.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <article className="lg:col-span-7 rounded-[6px] bg-surface-panel border border-outline p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-ink-subtle text-[13px]">
                    <Search className="w-4 h-4 text-brand-text" />
                    <span>Instant discovery</span>
                  </div>
                  <h3 className="type-headline-md text-ink">
                    01. Debounced search, multi-facet filters, and sorting
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[60ch]">
                    Search across task titles, descriptions, lists, and subtasks with a
                    300ms debounce. Combine status tabs, priority filters, and custom
                    sorting—or drag tasks to arrange your own order in List and Board views.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-subtle border-t border-outline pt-4">
                  <span>Title and description search</span>
                  <span aria-hidden="true">·</span>
                  <span>Priority levels</span>
                  <span aria-hidden="true">·</span>
                  <span>Kanban drag and drop</span>
                </div>
              </article>

              <article className="lg:col-span-5 rounded-[6px] bg-surface-panel border border-outline p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-ink-subtle text-[13px]">
                    <Clock className="w-4 h-4 text-accent-orange" />
                    <span>Time precision</span>
                  </div>
                  <h3 className="type-headline-sm text-ink">
                    02. Date and time scheduling
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-ink-muted">
                    Schedule deadlines down to the exact minute using native date-and-time
                    pickers stored in UTC and displayed in your local timezone.
                  </p>
                </div>
                <p className="text-[13px] text-ink-subtle border-t border-outline pt-4 tabular-nums">
                  Local input ↔ UTC storage
                </p>
              </article>

              <article className="lg:col-span-5 rounded-[6px] bg-surface-panel border border-outline p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-ink-subtle text-[13px]">
                    <SlidersHorizontal className="w-4 h-4 text-accent-tangerine" />
                    <span>Profile &amp; preferences</span>
                  </div>
                  <h3 className="type-headline-sm text-ink">
                    03. Personal profile and day/night themes
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-ink-muted">
                    Update your name, contact details, and bio, change your password with
                    current-password verification, and toggle cleanly between Day and Night mode.
                  </p>
                </div>
                <p className="text-[13px] text-ink-subtle border-t border-outline pt-4">
                  Keyboard shortcuts: N · / · T · Esc
                </p>
              </article>

              <article className="lg:col-span-7 rounded-[6px] bg-surface-panel border border-outline p-6 lg:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 text-ink-subtle text-[13px]">
                    <Lock className="w-4 h-4 text-brand-text" />
                    <span>Task lifecycle</span>
                  </div>
                  <h3 className="type-headline-md text-ink">
                    04. Full CRUD with safe delete confirmations
                  </h3>
                  <p className="text-[15px] leading-[1.6] text-ink-muted max-w-[60ch]">
                    Create, inspect, edit, toggle complete or reopen, attach checklists,
                    and delete tasks with inline confirmation and undo notifications so
                    nothing is lost by accident.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-subtle border-t border-outline pt-4">
                  <span>Subtask checklists</span>
                  <span aria-hidden="true">·</span>
                  <span>Confirm before delete</span>
                  <span aria-hidden="true">·</span>
                  <span>JSON export</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Section 4: Privacy Architecture */}
        <section id="privacy" className="border-t border-outline bg-surface-low">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="type-label-sm text-brand-text">Account privacy</p>
                <h2 className="type-headline-lg text-ink">
                  Strict per-user isolation on every action.
                </h2>
                <p className="text-[15px] leading-[1.6] text-ink-muted">
                  Every task belongs exclusively to the account that created it. You can
                  register multiple accounts in the app to verify that tasks, lists, and
                  statistics remain completely separated between users.
                </p>
              </div>

              <div className="lg:col-span-7 divide-y divide-outline border-y border-outline">
                {[
                  {
                    title: 'Owner derived from the active session',
                    detail:
                      'Creating a task attaches the authenticated user ID automatically—request fields cannot reassign ownership.',
                  },
                  {
                    title: 'Every query matches task ID and owner together',
                    detail:
                      'Listing, viewing, editing, toggling, and deleting always check ownership and return 404 when a task belongs to another user.',
                  },
                  {
                    title: 'Salted password hashing',
                    detail:
                      'Passwords are hashed with SHA-256 and a per-user random salt before storage. Plaintext passwords are never saved or returned.',
                  },
                  {
                    title: 'Whitelisted profile and task updates',
                    detail:
                      'Update handlers only accept approved fields (title, description, priority, dueDate, completed) to prevent mass assignment.',
                  },
                ].map((row) => (
                  <div key={row.title} className="py-5 space-y-1">
                    <h3 className="text-[16px] font-medium text-ink">{row.title}</h3>
                    <p className="text-[14px] leading-[1.55] text-ink-muted">
                      {row.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Closing Call to Action */}
        <section className="border-t border-outline">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-16 lg:py-24 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="type-headline-lg text-ink">
                Ready to organize your day?
              </h2>
              <p className="text-[16px] text-ink-muted">
                Create an account in seconds or explore the workspace with the demo login.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/login')}
                className="btn-ghost border border-outline !h-12 !px-6"
              >
                {isAuthenticated ? 'Profile' : 'Sign in'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate(isAuthenticated ? '/dashboard' : '/register')}
                className="btn-primary !px-6"
              >
                <span>{isAuthenticated ? 'Open dashboard' : 'Get started'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-outline bg-surface-low">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-ink-subtle">
          <div className="flex items-center gap-2 text-ink">
            <BrandMark className="w-4 h-4" />
            <span
              className="font-medium text-[15px]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cadence
            </span>
            <span aria-hidden="true" className="text-ink-subtle">
              ·
            </span>
            <span className="text-ink-subtle">Personal task workspace</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="hover:text-ink cursor-pointer"
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="hover:text-ink cursor-pointer"
            >
              Register
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              className="hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? 'Switch to night' : 'Switch to day'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
