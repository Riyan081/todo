import { DragEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  LayoutGrid,
  List,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  AppRoute,
  LayoutMode,
  ListAccent,
  OverviewFilter,
  SortOption,
  TaskItem,
  TaskList,
  TaskPriority,
  TaskStatus,
  ThemeMode,
} from '../types/todo';
import { useAuth } from '../context/AuthContext';
import {
  apiClearCompleted,
  apiCreateList,
  apiCreateTask,
  apiDeleteList,
  apiDeleteTask,
  apiGetLists,
  apiGetTasks,
  apiReorderTasks,
  apiRestoreTask,
  apiToggleTask,
  apiUpdateTask,
  computeTaskStats,
  exportUserDataAsJSON,
  matchesOverviewFilter,
} from '../services/mockBackend';
import {
  createClientId,
  formatHeaderDate,
  PRIORITY_RANK,
} from '../utils/storage';
import { BrandMark } from '../components/BrandMark';
import { Sidebar } from '../components/Sidebar';
import { TaskComposer } from '../components/TaskComposer';
import { TaskCard } from '../components/TaskCard';
import { BoardView } from '../components/BoardView';
import { TaskInspector } from '../components/TaskInspector';

interface DashboardPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onNavigate: (route: AppRoute) => void;
}

interface ToastMessage {
  id: string;
  text: string;
  undoAction?: () => Promise<void> | void;
}

const OVERVIEW_TITLES: Record<OverviewFilter, string> = {
  all: 'All tasks',
  pending: 'Pending',
  completed: 'Completed',
  overdue: 'Overdue',
  upcoming: 'Upcoming',
};

const OVERVIEW_SUBTITLES: Record<OverviewFilter, string> = {
  all: 'Every task owned by your account.',
  pending: 'Open tasks waiting to be completed.',
  completed: 'Finished work with recorded completion dates.',
  overdue: 'Open tasks whose scheduled time has passed.',
  upcoming: 'Open tasks scheduled ahead of now.',
};

function isOverviewFilter(scope: string): scope is OverviewFilter {
  return (
    scope === 'all' ||
    scope === 'pending' ||
    scope === 'completed' ||
    scope === 'overdue' ||
    scope === 'upcoming'
  );
}

export function DashboardPage({
  theme,
  onToggleTheme,
  onNavigate,
}: DashboardPageProps) {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [lists, setLists] = useState<TaskList[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeScope, setActiveScope] = useState<OverviewFilter | string>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [sortOption, setSortOption] = useState<SortOption>('manual');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('list');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverTaskId, setDragOverTaskId] = useState<string | null>(null);

  const composerInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Load owner-scoped data when user changes
  useEffect(() => {
    if (!user) return;
    let active = true;
    setIsLoadingData(true);
    setLoadError(null);

    Promise.all([apiGetLists(), apiGetTasks()])
      .then(([userLists, userTasks]) => {
        if (!active) return;
        setLists(userLists);
        setTasks(userTasks);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Unable to load tasks.');
      })
      .finally(() => {
        if (active) setIsLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  // 300ms debounced search
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim().toLowerCase());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        if (isMobileSidebarOpen) {
          setIsMobileSidebarOpen(false);
        } else if (selectedTaskId) {
          setSelectedTaskId(null);
        } else if (document.activeElement === searchInputRef.current) {
          setSearchInput('');
          setDebouncedSearch('');
          searchInputRef.current?.blur();
        }
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        composerInputRef.current?.focus();
      } else if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        onToggleTheme();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileSidebarOpen, selectedTaskId, onToggleTheme]);

  const showToast = (text: string, undoAction?: () => Promise<void> | void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: createClientId('toast'), text, undoAction });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  };

  const listsById = useMemo(() => {
    const map: Record<string, TaskList> = {};
    for (const l of lists) map[l.id] = l;
    return map;
  }, [lists]);

  const stats = useMemo(() => computeTaskStats(tasks), [tasks]);

  const listCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const l of lists) map[l.id] = 0;
    for (const t of tasks) {
      if (!t.completed && map[t.listId] !== undefined) {
        map[t.listId] += 1;
      }
    }
    return map;
  }, [tasks, lists]);

  const visibleTasks = useMemo(() => {
    const filtered = tasks.filter((task) => {
      if (isOverviewFilter(activeScope)) {
        if (!matchesOverviewFilter(task, activeScope)) return false;
      } else {
        if (task.listId !== activeScope) return false;
      }

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
        return false;
      }

      if (debouncedSearch) {
        const listName = listsById[task.listId]?.name.toLowerCase() ?? '';
        const matches =
          task.title.toLowerCase().includes(debouncedSearch) ||
          task.description.toLowerCase().includes(debouncedSearch) ||
          task.subtasks.some((s) =>
            s.title.toLowerCase().includes(debouncedSearch)
          ) ||
          listName.includes(debouncedSearch);
        if (!matches) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortOption === 'manual') return a.order - b.order;
      if (sortOption === 'priority') {
        const diff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
        return diff !== 0 ? diff : a.order - b.order;
      }
      if (sortOption === 'due_date') {
        if (!a.dueDate && !b.dueDate) return a.order - b.order;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    return sorted;
  }, [tasks, activeScope, priorityFilter, debouncedSearch, sortOption, listsById]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? null,
    [tasks, selectedTaskId]
  );

  if (!user) return null;

  const pageTitle = isOverviewFilter(activeScope)
    ? OVERVIEW_TITLES[activeScope]
    : listsById[activeScope]?.name ?? 'All tasks';

  const pageSubtitle = isOverviewFilter(activeScope)
    ? OVERVIEW_SUBTITLES[activeScope]
    : `Tasks organized in ${listsById[activeScope]?.name ?? 'this list'}.`;

  const defaultComposerListId = isOverviewFilter(activeScope)
    ? lists[0]?.id ?? ''
    : activeScope;

  const refreshTasks = async () => {
    const fresh = await apiGetTasks();
    setTasks(fresh);
  };

  // CRUD handlers backed by owner-scoped service
  const handleCreateTask = async (payload: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string | null;
    listId: string;
  }) => {
    const created = await apiCreateTask(payload);
    setTasks((prev) => [created, ...prev]);
    showToast(`Added "${created.title}"`);
  };

  const handleToggleComplete = async (taskId: string) => {
    try {
      const updated = await apiToggleTask(taskId);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      showToast(
        updated.completed
          ? `Completed "${updated.title}"`
          : `Reopened "${updated.title}"`,
        async () => {
          const reverted = await apiToggleTask(taskId);
          setTasks((prev) => prev.map((t) => (t.id === taskId ? reverted : t)));
        }
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update task.');
    }
  };

  const handleUpdateTask = async (taskId: string, patch: Partial<TaskItem>) => {
    try {
      const updated = await apiUpdateTask(taskId, patch);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save changes.');
    }
  };

  const handleMoveTaskStatus = async (taskId: string, nextStatus: TaskStatus) => {
    try {
      const updated = await apiUpdateTask(taskId, { status: nextStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not move task.');
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const removed = await apiDeleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      if (selectedTaskId === taskId) setSelectedTaskId(null);

      showToast(`Deleted "${removed.title}"`, async () => {
        await apiRestoreTask(removed);
        await refreshTasks();
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete task.');
    }
  };

  const handleAddSubtask = async (taskId: string, title: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextSubs = [
      ...task.subtasks,
      { id: createClientId('sub'), title, completed: false },
    ];
    await handleUpdateTask(taskId, { subtasks: nextSubs });
  };

  const handleToggleSubtask = async (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextSubs = task.subtasks.map((s) =>
      s.id === subtaskId ? { ...s, completed: !s.completed } : s
    );
    await handleUpdateTask(taskId, { subtasks: nextSubs });
  };

  const handleDeleteSubtask = async (taskId: string, subtaskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    const nextSubs = task.subtasks.filter((s) => s.id !== subtaskId);
    await handleUpdateTask(taskId, { subtasks: nextSubs });
  };

  const handleAddList = async (name: string, accent: ListAccent) => {
    try {
      const created = await apiCreateList(name, accent);
      setLists((prev) => [...prev, created]);
      setActiveScope(created.id);
      showToast(`Created list "${created.name}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not create list.');
    }
  };

  const handleDeleteList = async (listId: string) => {
    try {
      const listName = listsById[listId]?.name ?? 'list';
      const { fallbackListId } = await apiDeleteList(listId);
      setLists((prev) => prev.filter((l) => l.id !== listId));
      setTasks((prev) =>
        prev.map((t) => (t.listId === listId ? { ...t, listId: fallbackListId } : t))
      );
      if (activeScope === listId) setActiveScope('all');
      showToast(`Deleted "${listName}"`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not delete list.');
    }
  };

  const handleClearCompleted = async () => {
    try {
      const removed = await apiClearCompleted();
      if (removed.length === 0) return;
      setTasks((prev) => prev.filter((t) => !t.completed));
      if (selectedTaskId && removed.some((t) => t.id === selectedTaskId)) {
        setSelectedTaskId(null);
      }
      showToast(
        `Cleared ${removed.length} completed task${removed.length === 1 ? '' : 's'}`,
        async () => {
          for (const task of removed) {
            await apiRestoreTask(task);
          }
          await refreshTasks();
        }
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not clear tasks.');
    }
  };

  const handleQuickAddInColumn = async (status: TaskStatus) => {
    const label = status === 'in_progress' ? 'New in-progress task' : 'New task';
    const created = await apiCreateTask({
      title: label,
      description: '',
      priority: 'medium',
      dueDate: null,
      listId: defaultComposerListId,
      status,
    });
    setTasks((prev) => [created, ...prev]);
    setSelectedTaskId(created.id);
  };

  const handleListDragStart = (e: DragEvent<HTMLElement>, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleListDragOver = (e: DragEvent<HTMLElement>, targetId: string) => {
    if (sortOption !== 'manual') return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverTaskId !== targetId && draggedTaskId !== targetId) {
      setDragOverTaskId(targetId);
    }
  };

  const handleListDrop = async (e: DragEvent<HTMLElement>, targetId: string) => {
    e.preventDefault();
    const sourceId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverTaskId(null);

    if (!sourceId || sourceId === targetId || sortOption !== 'manual') return;

    const sorted = [...tasks].sort((a, b) => a.order - b.order);
    const fromIndex = sorted.findIndex((t) => t.id === sourceId);
    const toIndex = sorted.findIndex((t) => t.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;

    const [moved] = sorted.splice(fromIndex, 1);
    sorted.splice(toIndex, 0, moved);
    const reordered = sorted.map((t, idx) => ({ ...t, order: idx }));
    setTasks(reordered);
    await apiReorderTasks(reordered.map((t) => t.id));
  };

  const statCards: {
    id: OverviewFilter;
    label: string;
    value: number;
    highlight?: boolean;
  }[] = [
    { id: 'pending', label: 'Pending', value: stats.pending },
    { id: 'completed', label: 'Completed', value: stats.completed },
    {
      id: 'overdue',
      label: 'Overdue',
      value: stats.overdue,
      highlight: stats.overdue > 0,
    },
    { id: 'upcoming', label: 'Upcoming', value: stats.upcoming },
  ];

  return (
    <div className="min-h-screen flex bg-canvas text-ink">
      <Sidebar
        user={user}
        activeScope={activeScope}
        priorityFilter={priorityFilter}
        lists={lists}
        stats={stats}
        listCounts={listCounts}
        theme={theme}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectScope={(scope) => {
          setActiveScope(scope);
          if (scope === 'completed') setLayoutMode('list');
        }}
        onSelectPriority={setPriorityFilter}
        onAddList={handleAddList}
        onDeleteList={handleDeleteList}
        onToggleTheme={onToggleTheme}
        onExportJSON={() => {
          exportUserDataAsJSON(user, lists, tasks);
          showToast('Exported your tasks to JSON');
        }}
        onClearCompleted={handleClearCompleted}
        onOpenProfile={() => onNavigate('/profile')}
        onGoHome={() => onNavigate('/')}
        onLogout={() => {
          logout();
          onNavigate('/');
        }}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 h-14 bg-canvas border-b border-outline">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-[6px] text-ink hover:bg-surface-overlay cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <BrandMark />
            <span
              className="text-[18px] font-medium tracking-[-0.01em] whitespace-nowrap"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Cadence
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
            className="inline-flex items-center justify-center w-10 h-10 rounded-[6px] border border-outline bg-surface-panel text-ink cursor-pointer"
          >
            {theme === 'light' ? (
              <Sun className="w-4 h-4 text-accent-orange" />
            ) : (
              <Moon className="w-4 h-4 text-accent-tangerine" />
            )}
          </button>
        </header>

        <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline">
            <div className="space-y-1.5 min-w-0">
              <p className="text-[13px] text-ink-subtle">{formatHeaderDate()}</p>
              <h1 className="type-headline-lg text-ink">{pageTitle}</h1>
              <p className="text-[14px] text-ink-muted">{pageSubtitle}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={`Switch to ${theme === 'light' ? 'night' : 'day'} mode`}
                className="hidden lg:inline-flex items-center justify-center gap-2 h-12 px-4 border border-outline bg-surface-panel text-[14px] text-ink hover:border-ink-subtle cursor-pointer whitespace-nowrap surface-transition"
              >
                {theme === 'light' ? (
                  <Moon className="w-4 h-4 text-ink-muted" />
                ) : (
                  <Sun className="w-4 h-4 text-accent-tangerine" />
                )}
                <span>{theme === 'light' ? 'Night' : 'Day'}</span>
              </button>

              <button
                type="button"
                onClick={() => composerInputRef.current?.focus()}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" strokeWidth={2.25} />
                <span>Add task</span>
              </button>
            </div>
          </div>

          {/* Clickable 4-Card Overview Stats Row */}
          <section
            aria-label="Task overview statistics"
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            {statCards.map((card) => {
              const isActive = activeScope === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setActiveScope(isActive ? 'all' : card.id);
                    if (card.id === 'completed') setLayoutMode('list');
                  }}
                  aria-pressed={isActive}
                  className={`text-left rounded-[6px] border px-4 py-3 cursor-pointer surface-transition ${
                    isActive
                      ? 'bg-surface-panel border-ink'
                      : 'bg-surface-low border-outline hover:border-ink-subtle'
                  }`}
                >
                  <p className="text-[13px] text-ink-subtle">{card.label}</p>
                  <p
                    className={`text-[28px] font-medium tabular-nums leading-[1.2] mt-1 ${
                      card.highlight ? 'text-brand-text' : 'text-ink'
                    }`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {card.value}
                  </p>
                </button>
              );
            })}
          </section>

          {/* Inline Task Composer */}
          {activeScope !== 'completed' && (
            <TaskComposer
              inputRef={composerInputRef}
              lists={lists}
              defaultListId={defaultComposerListId}
              onCreateTask={handleCreateTask}
            />
          )}

          {/* Toolbar: Debounced search, status tabs, priority filter, sort, layout switch */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title or description… (/)"
                aria-label="Search tasks"
                className="w-full h-10 pl-9 pr-8 rounded-[6px] bg-surface-low border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                  }}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-subtle hover:text-ink cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={priorityFilter}
                onChange={(e) =>
                  setPriorityFilter(e.target.value as TaskPriority | 'all')
                }
                aria-label="Filter by priority"
                className="h-10 px-3 rounded-[6px] bg-surface-low border border-outline text-[13px] text-ink cursor-pointer focus:outline-none focus:border-ink"
              >
                <option value="all" className="bg-canvas text-ink">
                  All priorities
                </option>
                <option value="high" className="bg-canvas text-ink">
                  High priority
                </option>
                <option value="medium" className="bg-canvas text-ink">
                  Medium priority
                </option>
                <option value="low" className="bg-canvas text-ink">
                  Low priority
                </option>
              </select>

              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                aria-label="Sort tasks"
                className="h-10 px-3 rounded-[6px] bg-surface-low border border-outline text-[13px] text-ink cursor-pointer focus:outline-none focus:border-ink"
              >
                <option value="manual" className="bg-canvas text-ink">
                  Manual order
                </option>
                <option value="due_date" className="bg-canvas text-ink">
                  Due date
                </option>
                <option value="priority" className="bg-canvas text-ink">
                  Priority
                </option>
                <option value="created" className="bg-canvas text-ink">
                  Newest first
                </option>
              </select>

              {activeScope !== 'completed' && (
                <div
                  className="inline-flex items-center p-1 rounded-[6px] bg-surface-low border border-outline"
                  role="group"
                  aria-label="View layout"
                >
                  <button
                    type="button"
                    onClick={() => setLayoutMode('list')}
                    aria-label="List view"
                    aria-pressed={layoutMode === 'list'}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-[4px] cursor-pointer surface-transition ${
                      layoutMode === 'list'
                        ? 'bg-surface-panel text-ink border border-outline'
                        : 'text-ink-muted hover:text-ink border border-transparent'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('board')}
                    aria-label="Board view"
                    aria-pressed={layoutMode === 'board'}
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-[4px] cursor-pointer surface-transition ${
                      layoutMode === 'board'
                        ? 'bg-surface-panel text-ink border border-outline'
                        : 'text-ink-muted hover:text-ink border border-transparent'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Active filter summary */}
          {(priorityFilter !== 'all' || debouncedSearch || activeScope !== 'all') && (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-muted">
              <span>
                Showing{' '}
                <strong className="text-ink tabular-nums">
                  {visibleTasks.length}
                </strong>{' '}
                {visibleTasks.length === 1 ? 'task' : 'tasks'}
              </span>
              {priorityFilter !== 'all' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Priority: {priorityFilter}</span>
                </>
              )}
              {debouncedSearch && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Matching “{debouncedSearch}”</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  setActiveScope('all');
                  setPriorityFilter('all');
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
                className="text-brand-text hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Error banner */}
          {loadError && (
            <div
              role="alert"
              className="rounded-[6px] border border-brand bg-brand/10 px-4 py-3 text-[14px] text-brand-text"
            >
              {loadError}
            </div>
          )}

          {/* Main Task Content */}
          {isLoadingData ? (
            <div className="space-y-2" aria-busy="true" aria-label="Loading tasks">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-[72px] rounded-[6px] bg-surface-low border border-outline animate-pulse"
                />
              ))}
            </div>
          ) : layoutMode === 'board' && activeScope !== 'completed' ? (
            <BoardView
              tasks={visibleTasks}
              listsById={listsById}
              selectedTaskId={selectedTaskId}
              onToggleComplete={handleToggleComplete}
              onSelectTask={(id) =>
                setSelectedTaskId((prev) => (prev === id ? null : id))
              }
              onDeleteTask={handleDeleteTask}
              onMoveTaskStatus={handleMoveTaskStatus}
              onQuickAddInColumn={handleQuickAddInColumn}
            />
          ) : visibleTasks.length === 0 ? (
            <div className="rounded-[6px] bg-surface-low border border-outline py-16 px-6 text-center space-y-4">
              <div className="space-y-1 max-w-sm mx-auto">
                <h2 className="type-headline-sm text-ink">
                  {debouncedSearch || priorityFilter !== 'all'
                    ? 'No matching tasks'
                    : activeScope === 'completed'
                      ? 'No completed tasks yet'
                      : activeScope === 'overdue'
                        ? 'Nothing overdue'
                        : 'No tasks yet'}
                </h2>
                <p className="text-[14px] text-ink-muted">
                  {debouncedSearch || priorityFilter !== 'all'
                    ? 'Try clearing your search or adjusting the priority filter.'
                    : activeScope === 'completed'
                      ? 'Tasks you check off will appear here.'
                      : activeScope === 'overdue'
                        ? 'All scheduled tasks are on track.'
                        : 'Add your first task above to get started.'}
                </p>
              </div>

              {debouncedSearch || priorityFilter !== 'all' ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                    setPriorityFilter('all');
                  }}
                  className="btn-primary"
                >
                  Clear filters
                </button>
              ) : (
                activeScope !== 'completed' &&
                activeScope !== 'overdue' && (
                  <button
                    type="button"
                    onClick={() => composerInputRef.current?.focus()}
                    className="btn-primary"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add your first task</span>
                  </button>
                )
              )}
            </div>
          ) : (
            <div className="space-y-2" role="list" aria-label="Tasks">
              {visibleTasks.map((task) => (
                <div key={task.id} role="listitem">
                  <TaskCard
                    task={task}
                    list={listsById[task.listId]}
                    isSelected={selectedTaskId === task.id}
                    isDragging={draggedTaskId === task.id}
                    isDragOver={dragOverTaskId === task.id}
                    draggableEnabled={sortOption === 'manual'}
                    onToggleComplete={handleToggleComplete}
                    onSelect={(id) =>
                      setSelectedTaskId((prev) => (prev === id ? null : id))
                    }
                    onDelete={handleDeleteTask}
                    onDragStart={handleListDragStart}
                    onDragOver={handleListDragOver}
                    onDragLeave={() => setDragOverTaskId(null)}
                    onDrop={handleListDrop}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setDragOverTaskId(null);
                    }}
                  />
                </div>
              ))}
            </div>
          )}

          {/* Subtle keyboard shortcut legend */}
          <footer className="pt-8 pb-4 border-t border-outline flex flex-wrap items-center justify-between gap-4 text-[13px] text-ink-subtle">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>N to add</span>
              <span aria-hidden="true">·</span>
              <span>/ to search</span>
              <span aria-hidden="true">·</span>
              <span>T for day/night</span>
              <span aria-hidden="true">·</span>
              <span>Esc to close details</span>
            </div>
            <span>Private to {user.email}</span>
          </footer>
        </main>
      </div>

      <TaskInspector
        task={selectedTask}
        lists={lists}
        onClose={() => setSelectedTaskId(null)}
        onUpdateTask={handleUpdateTask}
        onDeleteTask={handleDeleteTask}
        onAddSubtask={handleAddSubtask}
        onToggleSubtask={handleToggleSubtask}
        onDeleteSubtask={handleDeleteSubtask}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 flex items-center gap-4 px-4 h-12 bg-inverse text-on-inverse border border-outline"
        >
          <span className="text-[14px] max-w-[260px] truncate">{toast.text}</span>
          {toast.undoAction && (
            <button
              type="button"
              onClick={async () => {
                await toast.undoAction?.();
                setToast(null);
              }}
              className="text-[14px] font-medium text-[#FA500F] hover:underline cursor-pointer shrink-0"
            >
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="text-on-inverse/70 hover:text-on-inverse cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
