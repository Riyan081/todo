import { FormEvent, RefObject, useEffect, useState } from 'react';
import { Calendar, Flag, Folder, Plus, X } from 'lucide-react';
import { TaskList, TaskPriority } from '../types/todo';
import {
  fromDateTimeLocalValue,
  getOffsetDateTimeLocal,
} from '../utils/storage';

interface TaskComposerProps {
  inputRef: RefObject<HTMLInputElement | null>;
  lists: TaskList[];
  defaultListId: string;
  onCreateTask: (payload: {
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string | null;
    listId: string;
  }) => Promise<void> | void;
}

export function TaskComposer({
  inputRef,
  lists,
  defaultListId,
  onCreateTask,
}: TaskComposerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueLocal, setDueLocal] = useState('');
  const [listId, setListId] = useState(defaultListId);
  const [isExpanded, setIsExpanded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setListId(defaultListId);
  }, [defaultListId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    if (trimmed.length > 100) {
      setError('Title must be 100 characters or fewer.');
      return;
    }

    setError(null);
    try {
      await onCreateTask({
        title: trimmed,
        description: description.trim(),
        priority,
        dueDate: fromDateTimeLocalValue(dueLocal),
        listId: lists.some((l) => l.id === listId)
          ? listId
          : lists[0]?.id ?? defaultListId,
      });

      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueLocal('');
      setIsExpanded(false);
      inputRef.current?.focus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create task.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[6px] bg-surface-panel border border-outline surface-transition"
    >
      <div className="flex items-center gap-2 px-4 py-2 min-h-[56px]">
        <Plus className="w-5 h-5 text-brand-text shrink-0" strokeWidth={2} />
        <input
          ref={inputRef}
          type="text"
          value={title}
          maxLength={100}
          onChange={(e) => setTitle(e.target.value)}
          onFocus={() => setIsExpanded(true)}
          placeholder="Add a task… (Press Enter to save, N to focus)"
          className="flex-1 bg-transparent text-[16px] text-ink placeholder:text-ink-subtle focus:outline-none min-w-0"
          aria-label="New task title"
        />
        <button
          type="submit"
          disabled={!title.trim()}
          className="btn-primary !h-10 !px-4 text-[14px]"
        >
          Add task
        </button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-3 border-t border-outline space-y-3">
          {error && (
            <div
              role="alert"
              className="rounded-[4px] border border-brand bg-brand/10 px-3 py-1.5 text-[13px] text-brand-text"
            >
              {error}
            </div>
          )}

          <textarea
            value={description}
            maxLength={1000}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add optional description or details…"
            rows={2}
            className="w-full resize-none rounded-[4px] bg-canvas border border-outline px-3 py-2 text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
            aria-label="New task description"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* List selector */}
              <label className="inline-flex items-center gap-1.5 h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[13px] text-ink-variant">
                <Folder className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                <span className="sr-only">List</span>
                <select
                  value={listId}
                  onChange={(e) => setListId(e.target.value)}
                  className="bg-transparent text-ink focus:outline-none cursor-pointer"
                >
                  {lists.map((l) => (
                    <option key={l.id} value={l.id} className="bg-canvas text-ink">
                      {l.name}
                    </option>
                  ))}
                </select>
              </label>

              {/* Priority selector */}
              <label className="inline-flex items-center gap-1.5 h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[13px] text-ink-variant">
                <Flag className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                <span className="sr-only">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="bg-transparent text-ink focus:outline-none cursor-pointer"
                >
                  <option value="low" className="bg-canvas text-ink">
                    Low priority
                  </option>
                  <option value="medium" className="bg-canvas text-ink">
                    Medium priority
                  </option>
                  <option value="high" className="bg-canvas text-ink">
                    High priority
                  </option>
                </select>
              </label>

              {/* Due date + time picker */}
              <label className="inline-flex items-center gap-1.5 h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[13px] text-ink-variant">
                <Calendar className="w-3.5 h-3.5 text-ink-subtle shrink-0" />
                <span className="sr-only">Due date and time</span>
                <input
                  type="datetime-local"
                  value={dueLocal}
                  onChange={(e) => setDueLocal(e.target.value)}
                  className="bg-transparent text-ink focus:outline-none cursor-pointer tabular-nums"
                />
              </label>

              {/* Quick date/time buttons */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setDueLocal(getOffsetDateTimeLocal(0, 17, 0))}
                  className="h-9 px-2 rounded-[4px] text-[13px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer whitespace-nowrap surface-transition"
                >
                  Today 5pm
                </button>
                <button
                  type="button"
                  onClick={() => setDueLocal(getOffsetDateTimeLocal(1, 10, 0))}
                  className="h-9 px-2 rounded-[4px] text-[13px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer whitespace-nowrap surface-transition"
                >
                  Tomorrow
                </button>
                {dueLocal && (
                  <button
                    type="button"
                    onClick={() => setDueLocal('')}
                    aria-label="Clear due date"
                    className="h-9 px-1.5 rounded-[4px] text-ink-subtle hover:text-ink hover:bg-surface-overlay cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsExpanded(false);
                setDescription('');
                setError(null);
              }}
              className="text-[13px] text-ink-muted hover:text-ink cursor-pointer px-2 py-1"
            >
              Collapse
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
