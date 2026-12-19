import {
  AlertCircle,
  CalendarClock,
  CheckSquare,
  Clock,
  Inbox,
  LogOut,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import type { TaskPriority, TaskStats, TaskStatusFilter, UserProfile } from "../types/todo";
import { getUserInitials } from "../utils/date";
import { BrandLogo } from "./BrandMark";
import { ThemeToggle } from "./ThemeToggle";

interface SidebarProps {
  user: UserProfile;
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriority | "all";
  stats: TaskStats;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  onSelectStatus: (status: TaskStatusFilter) => void;
  onSelectPriority: (priority: TaskPriority | "all") => void;
  onLogout: () => void;
}

export function Sidebar({
  user,
  statusFilter,
  priorityFilter,
  stats,
  isMobileOpen,
  onCloseMobile,
  onSelectStatus,
  onSelectPriority,
  onLogout,
}: SidebarProps) {
  const total = stats.pending + stats.completed;

  const views: {
    id: TaskStatusFilter;
    label: string;
    count: number;
    icon: typeof Inbox;
    alert?: boolean;
  }[] = [
    { id: "all", label: "All tasks", count: total, icon: Inbox },
    { id: "pending", label: "Pending", count: stats.pending, icon: Clock },
    { id: "overdue", label: "Overdue", count: stats.overdue, icon: AlertCircle, alert: stats.overdue > 0 },
    { id: "upcoming", label: "Upcoming", count: stats.upcoming, icon: CalendarClock },
    { id: "completed", label: "Completed", count: stats.completed, icon: CheckSquare },
  ];

  const priorities: { id: TaskPriority | "all"; label: string }[] = [
    { id: "all", label: "All priorities" },
    { id: "high", label: "High" },
    { id: "medium", label: "Medium" },
    { id: "low", label: "Low" },
  ];

  const body = (
    <div className="flex h-full flex-col bg-surface-low text-ink border-r border-outline select-none">
      <div className="flex items-center justify-between px-4 h-16 border-b border-outline shrink-0">
        <BrandLogo />

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close menu"
          className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-ink-muted hover:bg-surface-overlay cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div className="space-y-1">
          <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
            Overview
          </p>
          {views.map(({ id, label, count, icon: Icon, alert }) => {
            const active = statusFilter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  onSelectStatus(id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 h-9 rounded-[6px] text-[14px] cursor-pointer surface-transition ${
                  active
                    ? "bg-surface-panel text-ink font-medium border border-outline"
                    : "text-ink-muted hover:bg-surface-overlay hover:text-ink border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${alert ? "text-brand-text" : "text-ink-subtle"}`} />
                  {label}
                </span>
                <span className={`text-[12px] tabular-nums ${alert ? "text-brand-text font-medium" : "text-ink-subtle"}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
            Priority
          </p>
          {priorities.map((p) => {
            const active = priorityFilter === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectPriority(p.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-2.5 h-8 rounded-[6px] text-[13px] cursor-pointer surface-transition ${
                  active
                    ? "bg-surface-panel text-ink font-medium border border-outline"
                    : "text-ink-muted hover:bg-surface-overlay hover:text-ink border border-transparent"
                }`}
              >
                <span>{p.label}</span>
                {p.id !== "all" && (
                  <span
                    className={`w-2 h-2 rounded-full ${
                      p.id === "high"
                        ? "bg-brand"
                        : p.id === "medium"
                          ? "bg-accent-orange"
                          : "bg-ink-subtle"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 border-t border-outline space-y-2 shrink-0">
        <Link
          to="/profile"
          onClick={onCloseMobile}
          className="w-full flex items-center gap-2.5 p-2 rounded-[6px] hover:bg-surface-overlay text-left surface-transition"
        >
          <span className="w-8 h-8 rounded-[6px] bg-surface-panel border border-outline flex items-center justify-center text-[12px] font-medium text-ink shrink-0">
            {getUserInitials(user.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-ink truncate">{user.name}</p>
            <p className="text-[12px] text-ink-subtle truncate">{user.email}</p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle showLabel className="flex-1" />

          <button
            type="button"
            onClick={onLogout}
            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-[6px] border border-outline bg-surface-panel text-[13px] text-ink-muted hover:text-brand-text cursor-pointer surface-transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[256px] shrink-0 h-screen sticky top-0">{body}</aside>

      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={onCloseMobile} />
          <aside className="relative z-10 w-[268px] h-full">{body}</aside>
        </div>
      )}
    </>
  );
}
