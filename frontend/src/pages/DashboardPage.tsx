import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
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

const STATUS_TITLES: Record<TaskStatusFilter, string> = {
  all: "All tasks",
  pending: "Pending",
  overdue: "Overdue",
  upcoming: "Upcoming",
  completed: "Completed",
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const composerInputRef = useRef<HTMLInputElement | null>(null);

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
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!user) return null;

  const selectedTask = tasks.find((t) => t._id === selectedTaskId) ?? null;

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

      <main className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 bg-canvas/95 backdrop-blur-sm border-b border-outline px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-outline bg-surface-panel cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-[18px] font-medium text-ink truncate" style={{ fontFamily: "var(--font-display)" }}>
              {STATUS_TITLES[statusFilter]}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-40 sm:w-56">
              <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search…"
                aria-label="Search tasks"
                className="w-full h-9 pl-9 pr-3 rounded-[4px] bg-surface-panel border border-outline text-[13px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
              />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort tasks"
              className="h-9 px-2.5 rounded-[4px] bg-surface-panel border border-outline text-[13px] text-ink focus:outline-none focus:border-ink cursor-pointer"
            >
              <option value="dueDate" className="bg-canvas text-ink">Due earliest</option>
              <option value="dueDate_desc" className="bg-canvas text-ink">Due latest</option>
              <option value="priority" className="bg-canvas text-ink">Priority</option>
              <option value="newest" className="bg-canvas text-ink">Newest</option>
              <option value="oldest" className="bg-canvas text-ink">Oldest</option>
            </select>
          </div>
        </header>

        <div className="flex-1 max-w-[820px] w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
          <TaskComposer inputRef={composerInputRef} onCreateTask={handleCreateTask} />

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
            <div className="space-y-2">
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
        </div>
      </main>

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
