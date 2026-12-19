import { DragEvent, useState } from 'react';
import { Check, ChevronRight, GripVertical, Trash2, X } from 'lucide-react';
import { TaskItem, TaskList } from '../types/todo';
import {
  formatDueDateTime,
  PRIORITY_LABEL,
  STATUS_LABEL,
} from '../utils/storage';

interface TaskCardProps {
  task: TaskItem;
  list?: TaskList;
  isSelected: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  draggableEnabled?: boolean;
  compact?: boolean;
  onToggleComplete: (id: string) => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onDragStart?: (e: DragEvent<HTMLElement>, id: string) => void;
  onDragOver?: (e: DragEvent<HTMLElement>, id: string) => void;
  onDragLeave?: () => void;
  onDrop?: (e: DragEvent<HTMLElement>, id: string) => void;
  onDragEnd?: () => void;
}

export function TaskCard({
  task,
  list,
  isSelected,
  isDragging = false,
  isDragOver = false,
  draggableEnabled = false,
  compact = false,
  onToggleComplete,
  onSelect,
  onDelete,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}: TaskCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isDone = task.completed;
  const dueInfo = formatDueDateTime(task.dueDate);
  const completedSubs = task.subtasks.filter((s) => s.completed).length;
  const totalSubs = task.subtasks.length;

  const metadataParts: { key: string; content: string; className?: string }[] = [];

  if (list && !compact) {
    metadataParts.push({ key: 'list', content: list.name });
  }

  if (task.status === 'in_progress' && !isDone && !compact) {
    metadataParts.push({
      key: 'status',
      content: STATUS_LABEL.in_progress,
      className: 'text-ink-variant font-medium',
    });
  }

  metadataParts.push({
    key: 'priority',
    content: `${PRIORITY_LABEL[task.priority]} priority`,
    className:
      task.priority === 'high' && !isDone
        ? 'text-brand-text font-medium'
        : task.priority === 'medium' && !isDone
          ? 'text-accent-orange font-medium'
          : undefined,
  });

  if (dueInfo) {
    metadataParts.push({
      key: 'due',
      content:
        dueInfo.isOverdue && !isDone
          ? `Overdue · ${dueInfo.label}`
          : dueInfo.label,
      className:
        dueInfo.isOverdue && !isDone
          ? 'text-brand-text font-medium tabular-nums'
          : dueInfo.isToday && !isDone
            ? 'text-ink font-medium tabular-nums'
            : 'tabular-nums',
    });
  }

  if (totalSubs > 0) {
    metadataParts.push({
      key: 'subtasks',
      content: `${completedSubs}/${totalSubs} subtasks`,
      className: 'tabular-nums',
    });
  }

  return (
    <article
      draggable={draggableEnabled}
      onDragStart={onDragStart ? (e) => onDragStart(e, task.id) : undefined}
      onDragOver={onDragOver ? (e) => onDragOver(e, task.id) : undefined}
      onDragLeave={onDragLeave}
      onDrop={onDrop ? (e) => onDrop(e, task.id) : undefined}
      onDragEnd={onDragEnd}
      className={`group relative flex items-start gap-2 rounded-[6px] border px-4 py-3 surface-transition ${
        isSelected
          ? 'bg-surface-panel border-ink'
          : 'bg-surface-panel border-outline hover:border-ink-subtle'
      } ${isDragging ? 'opacity-40' : ''} ${
        isDragOver ? 'border-t-2 border-t-[#C4001D]' : ''
      }`}
    >
      {draggableEnabled && !compact && (
        <span
          className="hidden sm:inline-flex items-center justify-center w-4 h-6 mt-0.5 text-ink-subtle opacity-0 group-hover:opacity-60 cursor-grab active:cursor-grabbing shrink-0"
          aria-hidden="true"
        >
          <GripVertical className="w-4 h-4" />
        </span>
      )}

      {/* Completion checkbox */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleComplete(task.id);
        }}
        aria-label={
          isDone
            ? `Reopen "${task.title}"`
            : `Mark "${task.title}" complete`
        }
        aria-pressed={isDone}
        className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-[4px] border shrink-0 cursor-pointer surface-transition ${
          isDone
            ? 'bg-brand border-brand text-on-brand'
            : task.priority === 'high'
              ? 'border-brand hover:bg-brand/10'
              : 'border-ink-subtle hover:border-ink bg-canvas'
        }`}
      >
        {isDone && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
      </button>

      {/* Main clickable content */}
      <button
        type="button"
        onClick={() => onSelect(task.id)}
        className="flex-1 min-w-0 text-left cursor-pointer space-y-1"
      >
        <p
          className={`text-[16px] leading-[1.45] break-words ${
            isDone ? 'line-through text-ink-subtle' : 'text-ink'
          }`}
        >
          {task.title}
        </p>

        {task.description && !compact && (
          <p className="text-[14px] leading-[1.45] text-ink-muted line-clamp-1">
            {task.description}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-ink-subtle pt-0.5">
          {metadataParts.map((part, idx) => (
            <span key={part.key} className="inline-flex items-center gap-2">
              {idx > 0 && (
                <span aria-hidden="true" className="text-ink-subtle/60">
                  ·
                </span>
              )}
              <span className={part.className}>{part.content}</span>
            </span>
          ))}
        </div>
      </button>

      {/* Actions with inline delete confirmation */}
      <div className="flex items-center gap-1 shrink-0 pt-0.5">
        {confirmingDelete ? (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="px-2 py-1 bg-brand text-on-brand text-[12px] font-medium cursor-pointer hover:opacity-90 whitespace-nowrap"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmingDelete(false);
              }}
              aria-label="Cancel delete"
              className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] text-ink-subtle hover:text-ink hover:bg-surface-overlay cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConfirmingDelete(true);
              }}
              aria-label={`Delete "${task.title}"`}
              className="inline-flex items-center justify-center w-8 h-8 rounded-[4px] text-ink-subtle hover:text-brand-text hover:bg-surface-overlay opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer surface-transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {!compact && (
              <button
                type="button"
                onClick={() => onSelect(task.id)}
                aria-label={`Edit details for "${task.title}"`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-[4px] text-ink-subtle hover:text-ink hover:bg-surface-overlay cursor-pointer surface-transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </>
        )}
      </div>
    </article>
  );
}
