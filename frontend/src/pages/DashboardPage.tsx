import { useCallback, useEffect, useRef, useState } from "react";
import { LayoutGrid, List, Menu, Plus, Search, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { BrandLogo } from "../components/BrandMark";
import { Sidebar } from "../components/Sidebar";
import { TaskCard } from "../components/TaskCard";
import { TaskComposer } from "../components/TaskComposer";
import { TaskInspector } from "../components/TaskInspector";
import { useAuth } from "../context/useAuth";
import {
  createTask,
  deleteTask,
  getTasks,
  getTaskStats,
  toggleTask,
  updateTask,
} from "../services/api";
import type {
  CreateTaskPayload,
  SortOption,
  TaskItem,
  TaskPriority,
  TaskStats,
  TaskStatusFilter,
  UpdateTaskPayload,
} from "../types/todo";
import { formatHeaderDate } from "../utils/date";

const STATUS_META: Record<TaskStatusFilter, { title: string; subtitle: string }> = {
  all: { title: "All tasks", subtitle: "Every task owned by your account." },
  pending: { title: "Pending", subtitle: "Open tasks waiting to be completed." },
  overdue: { title: "Overdue", subtitle: "Open tasks past their scheduled due time." },
  upcoming: { title: "Upcoming", subtitle: "Open tasks scheduled ahead." },
  completed: { title: "Completed", subtitle: "Finished tasks with recorded completion times." },
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const composerInputRef = useRef<HTMLInputElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [stats, setStats] = useState<TaskStats>({
    pending: 0,
    completed: 0,
    overdue: 0,
    upcoming: 0,
  });
  const [statusFilter, setStatusFilter] = useState<TaskStatusFilter>("all");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "all">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortOption>("dueDate");
  const [layoutMode, setLayoutMode] = useState<"list" | "grid">("list");
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTasks = useCallback(async () => {
    return getTasks({
      status: statusFilter === "all" ? undefined : statusFilter,
      priority: priorityFilter === "all" ? undefined : priorityFilter,
      search: search.trim() || undefined,
      sort,
    });
  }, [statusFilter, priorityFilter, search, sort]);

  const refreshStats = useCallback(async () => {
    const nextStats = await getTaskStats();
    setStats(nextStats);
  }, []);

  const refreshAll = useCallback(async () => {
    const [nextTasks, nextStats] = await Promise.all([fetchTasks(), getTaskStats()]);
    setTasks(nextTasks);
    setStats(nextStats);
  }, [fetchTasks]);

  useEffect(() => {
    let active = true;
    getTaskStats()
      .then((nextStats) => {
        if (active) setStats(nextStats);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      fetchTasks()
        .then((list) => {
          if (!active) return;
          setTasks(list);
          setError(null);
        })
        .catch((err) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : "Failed to load tasks.");
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, search ? 200 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchTasks, search]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        composerInputRef.current?.focus();
      } else if (e.key === "/") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!user) return null;

  const selectedTask = tasks.find((t) => t._id === selectedTaskId) ?? null;

  const statCards: {
    id: Exclude<TaskStatusFilter, "all">;
    label: string;
    value: number;
    highlight?: boolean;
  }[] = [
    { id: "pending", label: "Pending", value: stats.pending },
    { id: "completed", label: "Completed", value: stats.completed },
    { id: "overdue", label: "Overdue", value: stats.overdue, highlight: stats.overdue > 0 },
    { id: "upcoming", label: "Upcoming", value: stats.upcoming },
  ];

  async function handleCreateTask(payload: CreateTaskPayload) {
    await createTask(payload);
    await refreshAll();
  }

  async function handleToggleTask(id: string) {
    const prevTasks = tasks;
    setTasks((curr) =>
      curr.map((t) => (t._id === id ? { ...t, completed: !t.completed } : t)),
    );
    try {
      await toggleTask(id);
      await refreshAll();
    } catch (err) {
      setTasks(prevTasks);
      setError(err instanceof Error ? err.message : "Unable to update task.");
    }
  }

  async function handleSaveTask(id: string, payload: UpdateTaskPayload) {
    await updateTask(id, payload);
    await refreshAll();
  }

  async function handleDeleteTask(id: string) {
    const prevTasks = tasks;
    setTasks((curr) => curr.filter((t) => t._id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);
    try {
      await deleteTask(id);
      await refreshStats();
    } catch (err) {
      setTasks(prevTasks);
      setError(err instanceof Error ? err.message : "Unable to delete task.");
    }
  }

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      <Sidebar
        user={user}
        statusFilter={statusFilter}
        priorityFilter={priorityFilter}
        stats={stats}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onSelectStatus={setStatusFilter}
        onSelectPriority={setPriorityFilter}
        onLogout={handleLogout}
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
            <BrandLogo />
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-10 py-6 lg:py-8 space-y-6">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline">
            <div className="space-y-1.5 min-w-0">
              <p className="text-[13px] text-ink-subtle">{formatHeaderDate()}</p>
              <h1 className="type-headline-lg text-ink">{STATUS_META[statusFilter].title}</h1>
              <p className="text-[14px] text-ink-muted">{STATUS_META[statusFilter].subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => composerInputRef.current?.focus()}
              className="btn-primary self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" strokeWidth={2.25} />
              <span>Add task</span>
            </button>
          </div>

          {/* Clickable 4-Card Overview Stats Row */}
          <section aria-label="Task overview statistics" className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statCards.map((card) => {
              const isActive = statusFilter === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setStatusFilter(isActive ? "all" : card.id)}
                  aria-pressed={isActive}
                  className={`text-left rounded-[6px] border px-4 py-3 cursor-pointer surface-transition ${
                    isActive
                      ? "bg-surface-panel border-ink"
                      : "bg-surface-low border-outline hover:border-ink-subtle"
                  }`}
                >
                  <p className="text-[13px] text-ink-subtle">{card.label}</p>
                  <p
                    className={`text-[28px] font-medium tabular-nums leading-[1.2] mt-1 ${
                      card.highlight ? "text-brand-text" : "text-ink"
                    }`}
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    {card.value}
                  </p>
                </button>
              );
            })}
          </section>

          {statusFilter !== "completed" && (
            <TaskComposer inputRef={composerInputRef} onCreateTask={handleCreateTask} />
          )}

          {/* Toolbar: Search, Priority, Sort, Layout Switch */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title or description… (/)"
                aria-label="Search tasks"
                className="w-full h-10 pl-9 pr-8 rounded-[6px] bg-surface-low border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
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
                onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | "all")}
                aria-label="Filter by priority"
                className="h-10 px-3 rounded-[6px] bg-surface-low border border-outline text-[13px] text-ink cursor-pointer focus:outline-none focus:border-ink"
              >
                <option value="all" className="bg-canvas text-ink">All priorities</option>
                <option value="high" className="bg-canvas text-ink">High priority</option>
                <option value="medium" className="bg-canvas text-ink">Medium priority</option>
                <option value="low" className="bg-canvas text-ink">Low priority</option>
              </select>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort tasks"
                className="h-10 px-3 rounded-[6px] bg-surface-low border border-outline text-[13px] text-ink cursor-pointer focus:outline-none focus:border-ink"
              >
                <option value="dueDate" className="bg-canvas text-ink">Due earliest</option>
                <option value="dueDate_desc" className="bg-canvas text-ink">Due latest</option>
                <option value="priority" className="bg-canvas text-ink">Priority</option>
                <option value="newest" className="bg-canvas text-ink">Newest</option>
                <option value="oldest" className="bg-canvas text-ink">Oldest</option>
              </select>

              <div
                className="inline-flex items-center p-1 rounded-[6px] bg-surface-low border border-outline"
                role="group"
                aria-label="View layout"
              >
                <button
                  type="button"
                  onClick={() => setLayoutMode("list")}
                  aria-label="List view"
                  aria-pressed={layoutMode === "list"}
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-[4px] cursor-pointer surface-transition ${
                    layoutMode === "list"
                      ? "bg-surface-panel text-ink border border-outline"
                      : "text-ink-muted hover:text-ink border border-transparent"
                  }`}
                >
                  <List className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={layoutMode === "grid"}
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-[4px] cursor-pointer surface-transition ${
                    layoutMode === "grid"
                      ? "bg-surface-panel text-ink border border-outline"
                      : "text-ink-muted hover:text-ink border border-transparent"
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="rounded-[6px] border border-brand bg-brand/10 px-4 py-3 text-[14px] text-brand-text">
              {error}
            </div>
          )}

          {isLoading ? (
            <p className="text-[14px] text-ink-muted py-8 text-center">Loading tasks…</p>
          ) : tasks.length === 0 ? (
            <div className="rounded-[6px] border border-outline bg-surface-panel p-8 text-center space-y-1">
              <p className="text-[15px] font-medium text-ink">No tasks found</p>
              <p className="text-[13px] text-ink-muted">
                {search || priorityFilter !== "all" || statusFilter !== "all"
                  ? "Try clearing your search or filters."
                  : "Add your first task above to get started."}
              </p>
            </div>
          ) : (
            <div className={layoutMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-3" : "space-y-2"}>
              {tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  isSelected={selectedTask?._id === task._id}
                  onToggle={handleToggleTask}
                  onSelect={(t) => setSelectedTaskId(t._id)}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {selectedTask && (
        <TaskInspector
          key={selectedTask._id}
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onSave={handleSaveTask}
          onToggle={handleToggleTask}
          onDelete={handleDeleteTask}
        />
      )}
    </div>
  );
}
