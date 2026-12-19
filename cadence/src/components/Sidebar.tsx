import { FormEvent, useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckSquare,
  Clock,
  Download,
  Inbox,
  LogOut,
  Moon,
  Plus,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import {
  ListAccent,
  OverviewFilter,
  TaskList,
  TaskPriority,
  TaskStats,
  ThemeMode,
  UserProfile,
} from '../types/todo';
import { BrandMark } from './BrandMark';
import { getUserInitials } from '../utils/storage';

interface SidebarProps {
  user: UserProfile;
  activeScope: OverviewFilter | string; // OverviewFilter or listId
  priorityFilter: TaskPriority | 'all';
  lists: TaskList[];
  stats: TaskStats;
  listCounts: Record<string, number>;
  theme: ThemeMode;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectScope: (scope: OverviewFilter | string) => void;
  onSelectPriority: (priority: TaskPriority | 'all') => void;
  onAddList: (name: string, accent: ListAccent) => void;
  onDeleteList: (listId: string) => void;
  onToggleTheme: () => void;
  onExportJSON: () => void;
  onClearCompleted: () => void;
  onOpenProfile: () => void;
  onGoHome: () => void;
  onLogout: () => void;
}

const ACCENT_SWATCH: Record<ListAccent, string> = {
  brand: 'bg-[#C4001D]',
  orange: 'bg-[#FA500F]',
  tangerine: 'bg-[#FF8204]',
  ink: 'bg-[#18181B] dark:bg-[#FBFBF8]',
};

const ACCENT_OPTIONS: { value: ListAccent; label: string }[] = [
  { value: 'brand', label: 'Red' },
  { value: 'orange', label: 'Orange' },
  { value: 'tangerine', label: 'Amber' },
  { value: 'ink', label: 'Neutral' },
];

export function Sidebar({
  user,
  activeScope,
  priorityFilter,
  lists,
  stats,
  listCounts,
  theme,
  isMobileOpen,
  onCloseMobile,
  onSelectScope,
  onSelectPriority,
  onAddList,
  onDeleteList,
  onToggleTheme,
  onExportJSON,
  onClearCompleted,
  onOpenProfile,
  onGoHome,
  onLogout,
}: SidebarProps) {
  const [isCreatingList, setIsCreatingList] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [newListAccent, setNewListAccent] = useState<ListAccent>('brand');
  const [pendingDeleteListId, setPendingDeleteListId] = useState<string | null>(null);

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed) return;
    onAddList(trimmed, newListAccent);
    setNewListName('');
    setNewListAccent('brand');
    setIsCreatingList(false);
  };

  const handleNavSelect = (scope: OverviewFilter | string) => {
    onSelectScope(scope);
    onCloseMobile();
  };

  const overviewViews: {
    id: OverviewFilter;
    label: string;
    count: number;
    icon: typeof Inbox;
    highlight?: boolean;
  }[] = [
    { id: 'all', label: 'All tasks', count: stats.total, icon: Inbox },
    { id: 'pending', label: 'Pending', count: stats.pending, icon: Clock },
    {
      id: 'overdue',
      label: 'Overdue',
      count: stats.overdue,
      icon: AlertCircle,
      highlight: stats.overdue > 0,
    },
    { id: 'upcoming', label: 'Upcoming', count: stats.upcoming, icon: CalendarClock },
    { id: 'completed', label: 'Completed', count: stats.completed, icon: CheckSquare },
  ];

  const priorityOptions: { id: TaskPriority | 'all'; label: string }[] = [
    { id: 'all', label: 'All priorities' },
    { id: 'high', label: 'High' },
    { id: 'medium', label: 'Medium' },
    { id: 'low', label: 'Low' },
  ];

  const content = (
    <div className="flex h-full flex-col bg-surface-low text-ink border-r border-outline select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-outline shrink-0">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0"
          title="Back to landing page"
        >
          <BrandMark />
          <span
            className="text-[20px] font-medium tracking-[-0.01em] text-ink"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Cadence
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-[6px] text-ink-muted hover:bg-surface-overlay hover:text-ink cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation scroll area */}
      <div className="flex-1 overflow-y-auto px-4 py-5 space-y-7">
        {/* Overview Views */}
        <section aria-label="Overview">
          <p className="type-label-sm text-ink-subtle px-2 mb-2">Overview</p>
          <nav className="space-y-1">
            {overviewViews.map(({ id, label, count, icon: Icon, highlight }) => {
              const isActive = activeScope === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavSelect(id)}
                  className={`w-full flex items-center justify-between px-2 py-2 min-h-[38px] rounded-[6px] text-[14px] cursor-pointer surface-transition ${
                    isActive
                      ? 'bg-surface-panel text-ink font-medium border border-outline'
                      : 'text-ink-variant hover:bg-surface-overlay border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2 whitespace-nowrap truncate">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive || highlight ? 'text-brand-text' : 'text-ink-subtle'
                      }`}
                      strokeWidth={1.75}
                    />
                    <span>{label}</span>
                  </span>
                  <span
                    className={`text-[13px] tabular-nums shrink-0 ${
                      highlight
                        ? 'text-brand-text font-medium'
                        : isActive
                          ? 'text-ink font-medium'
                          : 'text-ink-subtle'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </section>

        {/* Custom Lists */}
        <section aria-label="Lists">
          <div className="flex items-center justify-between px-2 mb-2">
            <p className="type-label-sm text-ink-subtle">Lists</p>
            <button
              type="button"
              onClick={() => {
                setIsCreatingList((prev) => !prev);
                setPendingDeleteListId(null);
              }}
              aria-label="Create new list"
              className="inline-flex items-center justify-center w-6 h-6 rounded-[4px] text-ink-subtle hover:text-ink hover:bg-surface-overlay cursor-pointer surface-transition"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            {lists.map((list) => {
              const isActive = activeScope === list.id;
              const isPendingDelete = pendingDeleteListId === list.id;
              const count = listCounts[list.id] ?? 0;

              return (
                <div
                  key={list.id}
                  className={`group flex items-center justify-between rounded-[6px] surface-transition ${
                    isActive
                      ? 'bg-surface-panel border border-outline'
                      : 'border border-transparent hover:bg-surface-overlay'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleNavSelect(list.id)}
                    className="flex-1 flex items-center gap-2 px-2 py-2 min-h-[38px] text-[14px] text-left cursor-pointer min-w-0"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-[2px] shrink-0 ${ACCENT_SWATCH[list.accent]}`}
                      aria-hidden="true"
                    />
                    <span
                      className={`truncate ${
                        isActive ? 'text-ink font-medium' : 'text-ink-variant'
                      }`}
                    >
                      {list.name}
                    </span>
                  </button>

                  <div className="flex items-center pr-2 shrink-0">
                    {isPendingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteList(list.id);
                            setPendingDeleteListId(null);
                          }}
                          aria-label={`Confirm delete ${list.name}`}
                          className="p-1 text-brand-text hover:opacity-80 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDeleteListId(null)}
                          aria-label="Cancel delete list"
                          className="p-1 text-ink-subtle hover:text-ink cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="text-[13px] tabular-nums text-ink-subtle group-hover:hidden">
                          {count}
                        </span>
                        {lists.length > 1 ? (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteListId(list.id)}
                            aria-label={`Delete list ${list.name}`}
                            className="hidden group-hover:inline-flex items-center justify-center p-1 rounded-[4px] text-ink-subtle hover:text-brand-text cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <span className="hidden group-hover:inline text-[13px] tabular-nums text-ink-subtle">
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {isCreatingList && (
            <form
              onSubmit={handleCreateSubmit}
              className="mt-2 p-2 rounded-[6px] bg-surface-panel border border-outline space-y-2"
            >
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="List name"
                maxLength={40}
                autoFocus
                className="w-full h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5" role="radiogroup" aria-label="List color">
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setNewListAccent(opt.value)}
                      aria-label={opt.label}
                      aria-checked={newListAccent === opt.value}
                      role="radio"
                      className={`w-5 h-5 rounded-[4px] ${ACCENT_SWATCH[opt.value]} cursor-pointer ${
                        newListAccent === opt.value
                          ? 'ring-2 ring-offset-2 ring-offset-surface-panel ring-ink'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreatingList(false);
                      setNewListName('');
                    }}
                    className="px-2 py-1 text-[13px] text-ink-muted hover:text-ink cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!newListName.trim()}
                    className="px-2 py-1 text-[13px] font-medium bg-inverse text-on-inverse disabled:opacity-40 cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>

        {/* Priority filter */}
        <section aria-label="Priority filter">
          <p className="type-label-sm text-ink-subtle px-2 mb-2">Priority</p>
          <div className="space-y-1">
            {priorityOptions.map((opt) => {
              const isSelected = priorityFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    onSelectPriority(opt.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between px-2 py-1.5 min-h-[34px] rounded-[6px] text-[14px] cursor-pointer surface-transition ${
                    isSelected
                      ? 'text-ink font-medium bg-surface-overlay'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-overlay'
                  }`}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <span className="text-[12px] text-brand-text" aria-hidden="true">
                      Active
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom utilities: Theme + Export/Clear + User Profile & Sign out */}
      <div className="px-4 py-4 border-t border-outline space-y-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
          className="w-full flex items-center justify-between px-2.5 h-9 rounded-[6px] bg-surface-panel border border-outline text-[13px] text-ink hover:border-ink-subtle cursor-pointer surface-transition"
        >
          <span className="flex items-center gap-2 whitespace-nowrap">
            {theme === 'light' ? (
              <Sun className="w-4 h-4 text-accent-orange" strokeWidth={1.75} />
            ) : (
              <Moon className="w-4 h-4 text-accent-tangerine" strokeWidth={1.75} />
            )}
            <span>{theme === 'light' ? 'Day mode' : 'Night mode'}</span>
          </span>
          <span className="text-[12px] text-ink-subtle">
            {theme === 'light' ? 'Light' : 'Dark'}
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-2 rounded-[4px] border border-outline text-[12px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer whitespace-nowrap surface-transition"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
          <button
            type="button"
            onClick={onClearCompleted}
            disabled={stats.completed === 0}
            className="flex-1 inline-flex items-center justify-center gap-1.5 h-8 px-2 rounded-[4px] border border-outline text-[12px] text-ink-muted hover:text-brand-text hover:bg-surface-overlay disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap surface-transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear done</span>
          </button>
        </div>

        {/* Account footer */}
        <div className="pt-2 border-t border-outline flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onOpenProfile();
              onCloseMobile();
            }}
            className="flex-1 flex items-center gap-2.5 p-1.5 rounded-[6px] hover:bg-surface-overlay text-left min-w-0 cursor-pointer surface-transition"
            title="Open profile and password settings"
          >
            <span className="w-8 h-8 rounded-[4px] bg-inverse text-on-inverse text-[12px] font-medium flex items-center justify-center shrink-0">
              {getUserInitials(user.name)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-ink truncate">
                {user.name}
              </span>
              <span className="block text-[11px] text-ink-subtle truncate">
                {user.email}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex items-center justify-center w-8 h-8 rounded-[4px] text-ink-subtle hover:text-brand-text hover:bg-surface-overlay cursor-pointer shrink-0 surface-transition"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[264px] shrink-0 h-screen sticky top-0">
        {content}
      </aside>

      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-label="Workspace navigation"
        >
          <div
            className="fixed inset-0 bg-black/50 surface-transition"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[85vw] h-full">
            {content}
          </aside>
        </div>
      )}
    </>
  );
}
