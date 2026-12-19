import { type FormEvent, type RefObject, useState } from "react";
import { Calendar, Flag, Plus } from "lucide-react";
import type { CreateTaskPayload, TaskPriority } from "../types/todo";
import { fromDateTimeLocal } from "../utils/date";

interface TaskComposerProps {
  inputRef: RefObject<HTMLInputElement | null>;
  onCreateTask: (payload: CreateTaskPayload) => Promise<void>;
}

export function TaskComposer({ inputRef, onCreateTask }: TaskComposerProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueLocal, setDueLocal] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;

    setError(null);
    setIsSaving(true);
    try {
      await onCreateTask({
        title: trimmed,
        description: description.trim() || undefined,
        priority,
        dueDate: fromDateTimeLocal(dueLocal),
      });
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueLocal("");
      setIsExpanded(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create task.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-[6px] bg-surface-panel border border-outline">
      <div className="flex items-center gap-2 px-4 py-2 min-h-[54px]">
        <Plus className="w-5 h-5 text-brand-text shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          placeholder="Add a task… (Press N to focus)"
          className="flex-1 bg-transparent text-[15px] text-ink placeholder:text-ink-subtle focus:outline-none min-w-0"
          aria-label="New task title"
        />
        <button
          type="submit"
          disabled={!title.trim() || isSaving}
          className="btn-primary !h-9 !px-4 text-[14px]"
        >
          {isSaving ? "Adding…" : "Add task"}
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-3 border-t border-outline space-y-3">
          {error && (
            <div role="alert" className="rounded-[4px] border border-brand bg-brand/10 px-3 py-1.5 text-[13px] text-brand-text">
              {error}
            </div>
          )}

          <textarea
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional description…"
            rows={2}
            className="w-full resize-none rounded-[4px] bg-canvas border border-outline px-3 py-2 text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[4px] bg-canvas border border-outline text-[13px] text-ink-variant">
                <Flag className="w-3.5 h-3.5 text-ink-subtle" />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="bg-transparent text-ink focus:outline-none cursor-pointer"
                >
                  <option value="low" className="bg-canvas text-ink">Low priority</option>
                  <option value="medium" className="bg-canvas text-ink">Medium priority</option>
                  <option value="high" className="bg-canvas text-ink">High priority</option>
                </select>
              </label>

              <label className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-[4px] bg-canvas border border-outline text-[13px] text-ink-variant">
                <Calendar className="w-3.5 h-3.5 text-ink-subtle" />
                <input
                  type="datetime-local"
                  value={dueLocal}
                  onChange={(e) => setDueLocal(e.target.value)}
                  className="bg-transparent text-ink focus:outline-none text-[13px]"
                />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setIsExpanded(false)}
              className="text-[13px] text-ink-subtle hover:text-ink cursor-pointer"
            >
              Collapse
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
