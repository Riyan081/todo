import { Check, Trash2 } from "lucide-react";
import type { TaskItem } from "../types/todo";
import { formatDueDate } from "../utils/date";

interface TaskCardProps {
  task: TaskItem;
  isSelected: boolean;
  onToggle: (id: string) => void;
  onSelect: (task: TaskItem) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({
  task,
  isSelected,
  onToggle,
  onSelect,
  onDelete,
}: TaskCardProps) {
  const isDone = task.completed;
  const due = formatDueDate(task.dueDate);

  return (
    <article
      className={`group flex items-start gap-3 rounded-[6px] border px-4 py-3 surface-transition ${
        isSelected
          ? "bg-surface-panel border-ink"
          : "bg-surface-panel border-outline hover:border-ink-subtle"
      }`}
    >
      <button
        type="button"
        onClick={() => onToggle(task._id)}
        aria-label={isDone ? `Reopen "${task.title}"` : `Mark "${task.title}" complete`}
        className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-[4px] border shrink-0 cursor-pointer surface-transition ${
          isDone
            ? "bg-brand border-brand text-on-brand"
            : task.priority === "high"
              ? "border-brand hover:bg-brand/10"
              : "border-ink-subtle hover:border-ink bg-canvas"
        }`}
      >
        {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
      </button>

      <button
        type="button"
        onClick={() => onSelect(task)}
        className="flex-1 min-w-0 text-left cursor-pointer space-y-1"
      >
        <p className={`text-[15px] leading-[1.45] break-words ${isDone ? "line-through text-ink-subtle" : "text-ink"}`}>
          {task.title}
        </p>

        {task.description && (
          <p className="text-[13px] text-ink-muted line-clamp-1">{task.description}</p>
        )}

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-subtle">
          <span
            className={
              task.priority === "high" && !isDone
                ? "text-brand-text font-medium"
                : task.priority === "medium" && !isDone
                  ? "text-accent-orange font-medium"
                  : ""
            }
          >
            {task.priority} priority
          </span>

          {due && (
            <span
              className={
                due.isOverdue && !isDone
                  ? "text-brand-text font-medium tabular-nums"
                  : "tabular-nums"
              }
            >
              {due.isOverdue && !isDone ? `Overdue · ${due.label}` : due.label}
            </span>
          )}
        </div>
      </button>

      <button
        type="button"
        onClick={() => onDelete(task._id)}
        aria-label={`Delete "${task.title}"`}
        className="p-1.5 rounded-[4px] text-ink-subtle hover:text-brand-text hover:bg-surface-overlay opacity-80 group-hover:opacity-100 cursor-pointer shrink-0"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </article>
  );
}
