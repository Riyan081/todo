import { type FormEvent, useState } from "react";
import { Calendar, Check, Flag, Trash2, X } from "lucide-react";
import type { TaskItem, TaskPriority, UpdateTaskPayload } from "../types/todo";
import { fromDateTimeLocal, toDateTimeLocal } from "../utils/date";

interface TaskInspectorProps {
  task: TaskItem;
  onClose: () => void;
  onSave: (id: string, payload: UpdateTaskPayload) => Promise<void>;
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function TaskInspector({
  task,
  onClose,
  onSave,
  onToggle,
  onDelete,
}: TaskInspectorProps) {
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority ?? "medium");
  const [dueLocal, setDueLocal] = useState(toDateTimeLocal(task.dueDate));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return setError("Title cannot be empty.");

    setError(null);
    setIsSaving(true);
    try {
      await onSave(task._id, {
        title: trimmed,
        description: description.trim(),
        priority,
        dueDate: fromDateTimeLocal(dueLocal),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-40 lg:static lg:inset-auto lg:w-[340px] shrink-0 flex justify-end">
      <div className="fixed inset-0 bg-black/40 lg:hidden" onClick={onClose} />

      <aside className="relative z-10 w-full max-w-[360px] lg:max-w-none h-full lg:h-screen lg:sticky lg:top-0 flex flex-col bg-surface-panel text-ink border-l border-outline">
        <div className="flex items-center justify-between px-5 h-16 border-b border-outline shrink-0">
          <span className="text-[13px] font-medium text-ink-subtle">Task details</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
          {error && (
            <div role="alert" className="rounded-[4px] border border-brand bg-brand/10 px-3 py-2 text-[13px] text-brand-text">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline">
            <button
              type="button"
              onClick={() => onToggle(task._id)}
              className={`inline-flex items-center gap-2 px-3 h-9 rounded-[4px] border text-[13px] font-medium cursor-pointer surface-transition ${
                task.completed
                  ? "bg-brand border-brand text-on-brand"
                  : "bg-canvas border-outline text-ink hover:border-ink-subtle"
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {task.completed ? "Completed" : "Mark complete"}
            </button>

            <button
              type="button"
              onClick={() => onDelete(task._id)}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-[4px] border border-outline text-[13px] text-brand-text hover:bg-brand/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Title</label>
            <input
              type="text"
              maxLength={100}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-[13px] font-medium text-ink">Description</label>
            <textarea
              rows={4}
              maxLength={1000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add notes…"
              className="w-full resize-none p-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
            />
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <Flag className="w-3.5 h-3.5 text-ink-subtle" />
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink cursor-pointer"
            >
              <option value="low" className="bg-canvas text-ink">Low</option>
              <option value="medium" className="bg-canvas text-ink">Medium</option>
              <option value="high" className="bg-canvas text-ink">High</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-[13px] font-medium text-ink">
              <Calendar className="w-3.5 h-3.5 text-ink-subtle" />
              Due date
            </label>
            <input
              type="datetime-local"
              value={dueLocal}
              onChange={(e) => setDueLocal(e.target.value)}
              className="w-full h-10 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink focus:outline-none focus:border-ink"
            />
            {dueLocal && (
              <button
                type="button"
                onClick={() => setDueLocal("")}
                className="text-[12px] text-ink-subtle hover:text-ink cursor-pointer"
              >
                Clear due date
              </button>
            )}
          </div>

          <button type="submit" disabled={isSaving} className="btn-primary w-full">
            {isSaving ? "Saving…" : "Save changes"}
          </button>
        </form>
      </aside>
    </div>
  );
}
