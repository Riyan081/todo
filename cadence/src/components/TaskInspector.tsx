import { FormEvent, useEffect, useState } from 'react';
import { Calendar, Check, Flag, Folder, Plus, Trash2, X } from 'lucide-react';
import {
  TaskItem,
  TaskList,
  TaskPriority,
  TaskStatus,
} from '../types/todo';
import {
  fromDateTimeLocalValue,
  getOffsetDateTimeLocal,
  STATUS_LABEL,
  toDateTimeLocalValue,
} from '../utils/storage';

interface TaskInspectorProps {
  task: TaskItem | null;
  lists: TaskList[];
  onClose: () => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onDeleteTask: (id: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
}

const STATUS_OPTIONS: TaskStatus[] = ['todo', 'in_progress', 'done'];
const PRIORITY_OPTIONS: { value: TaskPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export function TaskInspector({
  task,
  lists,
  onClose,
  onUpdateTask,
  onDeleteTask,
  onAddSubtask,
  onToggleSubtask,
  onDeleteSubtask,
}: TaskInspectorProps) {
  const [titleDraft, setTitleDraft] = useState('');
  const [descDraft, setDescDraft] = useState('');
  const [subtaskDraft, setSubtaskDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (task) {
      setTitleDraft(task.title);
      setDescDraft(task.description);
      setSubtaskDraft('');
      setConfirmDelete(false);
    }
  }, [task?.id]);

  useEffect(() => {
    if (!task) return;
    setTitleDraft(task.title);
    setDescDraft(task.description);
  }, [task?.title, task?.description]);

  if (!task) return null;

  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const totalSubs = task.subtasks.length;
  const progressPct = totalSubs > 0 ? Math.round((completedSubs / totalSubs) * 100) : 0;

  const handleTitleBlur = () => {
    const trimmed = titleDraft.trim().slice(0, 100);
    if (trimmed && trimmed !== task.title) {
      onUpdateTask(task.id, { title: trimmed });
    } else if (!trimmed) {
      setTitleDraft(task.title);
    }
  };

  const handleDescBlur = () => {
    const next = descDraft.slice(0, 1000);
    if (next !== task.description) {
      onUpdateTask(task.id, { description: next });
    }
  };

  const handleAddSubtaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = subtaskDraft.trim();
    if (!trimmed) return;
    onAddSubtask(task.id, trimmed);
    setSubtaskDraft('');
  };

  const drawerBody = (
    <div className="flex h-full flex-col bg-surface-panel text-ink border-l border-outline">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-16 border-b border-outline shrink-0">
        <span className="type-label-sm text-ink-subtle">Task details</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close task details"
          className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer surface-transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {/* Title & Completion toggle */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={() =>
              onUpdateTask(task.id, {
                completed: !task.completed,
                status: task.completed ? 'todo' : 'done',
                completedAt: task.completed ? null : new Date().toISOString(),
              })
            }
            aria-label={task.completed ? 'Reopen task' : 'Mark complete'}
            className={`mt-1.5 inline-flex items-center justify-center w-5 h-5 rounded-[4px] border shrink-0 cursor-pointer surface-transition ${
              task.completed
                ? 'bg-brand border-brand text-on-brand'
                : 'border-ink-subtle hover:border-ink bg-canvas'
            }`}
          >
            {task.completed && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
          </button>

          <textarea
            value={titleDraft}
            maxLength={100}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                e.currentTarget.blur();
              }
            }}
            rows={2}
            aria-label="Task title"
            className={`w-full resize-none bg-transparent type-title-lg font-medium focus:outline-none rounded-[4px] px-1 -mx-1 focus:bg-canvas ${
              task.completed ? 'line-through text-ink-subtle' : 'text-ink'
            }`}
          />
        </div>

        {/* Status segmented control */}
        <div className="space-y-2">
          <label className="block type-label-sm text-ink-subtle">Status</label>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-[6px] bg-surface-low border border-outline">
            {STATUS_OPTIONS.map((status) => {
              const active = task.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() =>
                    onUpdateTask(task.id, {
                      status,
                      completed: status === 'done',
                      completedAt:
                        status === 'done' ? new Date().toISOString() : null,
                    })
                  }
                  className={`h-9 rounded-[4px] text-[13px] cursor-pointer whitespace-nowrap surface-transition ${
                    active
                      ? 'bg-inverse text-on-inverse font-medium'
                      : 'text-ink-muted hover:text-ink hover:bg-surface-overlay'
                  }`}
                >
                  {STATUS_LABEL[status]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Metadata fields */}
        <div className="space-y-4 py-4 border-y border-outline">
          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-[14px] text-ink-muted">
              <Folder className="w-4 h-4 text-ink-subtle" />
              <span>List</span>
            </span>
            <select
              value={task.listId}
              onChange={(e) => onUpdateTask(task.id, { listId: e.target.value })}
              aria-label="Task list"
              className="h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink cursor-pointer focus:outline-none focus:border-ink"
            >
              {lists.map((l) => (
                <option key={l.id} value={l.id} className="bg-canvas text-ink">
                  {l.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-[14px] text-ink-muted">
              <Flag className="w-4 h-4 text-ink-subtle" />
              <span>Priority</span>
            </span>
            <select
              value={task.priority}
              onChange={(e) =>
                onUpdateTask(task.id, {
                  priority: e.target.value as TaskPriority,
                })
              }
              aria-label="Task priority"
              className="h-9 px-2 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink cursor-pointer focus:outline-none focus:border-ink"
            >
              {PRIORITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-canvas text-ink">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-[14px] text-ink-muted">
              <Calendar className="w-4 h-4 text-ink-subtle" />
              <span>Due date and time</span>
            </span>
            <input
              type="datetime-local"
              value={toDateTimeLocalValue(task.dueDate)}
              onChange={(e) =>
                onUpdateTask(task.id, {
                  dueDate: fromDateTimeLocalValue(e.target.value),
                })
              }
              aria-label="Due date and time"
              className="w-full h-10 px-2 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink tabular-nums cursor-pointer focus:outline-none focus:border-ink"
            />
            <div className="flex items-center justify-end gap-1">
              <button
                type="button"
                onClick={() =>
                  onUpdateTask(task.id, {
                    dueDate: fromDateTimeLocalValue(getOffsetDateTimeLocal(0, 17, 0)),
                  })
                }
                className="px-2 py-1 rounded-[4px] text-[12px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer"
              >
                Today 5pm
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateTask(task.id, {
                    dueDate: fromDateTimeLocalValue(getOffsetDateTimeLocal(1, 10, 0)),
                  })
                }
                className="px-2 py-1 rounded-[4px] text-[12px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer"
              >
                Tomorrow
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateTask(task.id, {
                    dueDate: fromDateTimeLocalValue(getOffsetDateTimeLocal(7, 17, 0)),
                  })
                }
                className="px-2 py-1 rounded-[4px] text-[12px] text-ink-muted hover:text-ink hover:bg-surface-overlay cursor-pointer"
              >
                Next week
              </button>
              {task.dueDate && (
                <button
                  type="button"
                  onClick={() => onUpdateTask(task.id, { dueDate: null })}
                  className="px-2 py-1 rounded-[4px] text-[12px] text-brand-text hover:opacity-80 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="inspector-description" className="block type-label-sm text-ink-subtle">
              Description
            </label>
            <span className="text-[11px] tabular-nums text-ink-subtle">
              {descDraft.length}/1000
            </span>
          </div>
          <textarea
            id="inspector-description"
            value={descDraft}
            maxLength={1000}
            onChange={(e) => setDescDraft(e.target.value)}
            onBlur={handleDescBlur}
            placeholder="Write additional details, links, or decisions…"
            rows={4}
            className="w-full resize-y rounded-[6px] bg-canvas border border-outline px-3 py-2 text-[14px] leading-[1.55] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
          />
        </div>

        {/* Subtasks */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="type-label-sm text-ink-subtle">Subtasks</span>
            {totalSubs > 0 && (
              <span className="text-[12px] tabular-nums text-ink-subtle">
                {completedSubs}/{totalSubs} completed
              </span>
            )}
          </div>

          {totalSubs > 0 && (
            <div className="h-1 w-full bg-outline rounded-[2px] overflow-hidden">
              <div
                className="h-full bg-brand surface-transition"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}

          <div className="space-y-1">
            {task.subtasks.map((sub) => (
              <div
                key={sub.id}
                className="group flex items-center gap-2 py-1.5 px-2 rounded-[4px] hover:bg-surface-overlay"
              >
                <button
                  type="button"
                  onClick={() => onToggleSubtask(task.id, sub.id)}
                  aria-label={
                    sub.completed
                      ? `Uncheck "${sub.title}"`
                      : `Complete "${sub.title}"`
                  }
                  className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border shrink-0 cursor-pointer surface-transition ${
                    sub.completed
                      ? 'bg-inverse border-inverse text-on-inverse'
                      : 'border-ink-subtle bg-canvas hover:border-ink'
                  }`}
                >
                  {sub.completed && <Check className="w-3 h-3" strokeWidth={2.5} />}
                </button>
                <span
                  className={`flex-1 text-[14px] break-words ${
                    sub.completed ? 'line-through text-ink-subtle' : 'text-ink'
                  }`}
                >
                  {sub.title}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteSubtask(task.id, sub.id)}
                  aria-label={`Remove subtask "${sub.title}"`}
                  className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-ink-subtle hover:text-brand-text cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSubtaskSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={subtaskDraft}
              onChange={(e) => setSubtaskDraft(e.target.value)}
              placeholder="Add a subtask…"
              className="flex-1 h-9 px-3 rounded-[4px] bg-canvas border border-outline text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none focus:border-ink"
            />
            <button
              type="submit"
              disabled={!subtaskDraft.trim()}
              aria-label="Add subtask"
              className="inline-flex items-center justify-center w-9 h-9 bg-inverse text-on-inverse disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-outline flex items-center justify-between gap-4 shrink-0">
        <span className="text-[12px] text-ink-subtle tabular-nums">
          Added{' '}
          {new Date(task.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })}
        </span>

        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2 py-1.5 text-[13px] text-ink-muted hover:text-ink cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onDeleteTask(task.id)}
              className="px-3 py-1.5 bg-brand text-on-brand text-[13px] font-medium cursor-pointer hover:opacity-90"
            >
              Confirm delete
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 px-2 py-1.5 rounded-[4px] text-[13px] text-brand-text hover:bg-brand/10 cursor-pointer surface-transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete task</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        aria-label="Task inspector"
        className="hidden xl:block w-[380px] shrink-0 h-screen sticky top-0"
      >
        {drawerBody}
      </aside>

      <div
        className="xl:hidden fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-label="Task details"
      >
        <div
          className="fixed inset-0 bg-black/45 surface-transition"
          onClick={onClose}
          aria-hidden="true"
        />
        <aside className="relative z-10 w-[400px] max-w-[92vw] h-full">
          {drawerBody}
        </aside>
      </div>
    </>
  );
}
