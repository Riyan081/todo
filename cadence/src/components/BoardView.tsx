import { DragEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import { TaskItem, TaskList, TaskStatus } from '../types/todo';
import { STATUS_LABEL } from '../utils/storage';
import { TaskCard } from './TaskCard';

interface BoardViewProps {
  tasks: TaskItem[];
  listsById: Record<string, TaskList>;
  selectedTaskId: string | null;
  onToggleComplete: (id: string) => void;
  onSelectTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onMoveTaskStatus: (id: string, nextStatus: TaskStatus) => void;
  onQuickAddInColumn: (status: TaskStatus) => void;
}

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'done'];

export function BoardView({
  tasks,
  listsById,
  selectedTaskId,
  onToggleComplete,
  onSelectTask,
  onDeleteTask,
  onMoveTaskStatus,
  onQuickAddInColumn,
}: BoardViewProps) {
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [activeDropColumn, setActiveDropColumn] = useState<TaskStatus | null>(null);

  const handleDragStart = (e: DragEvent<HTMLElement>, id: string) => {
    setDraggedTaskId(id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', id);
  };

  const handleColumnDragOver = (e: DragEvent<HTMLElement>, col: TaskStatus) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (activeDropColumn !== col) {
      setActiveDropColumn(col);
    }
  };

  const handleColumnDrop = (e: DragEvent<HTMLElement>, col: TaskStatus) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (id) {
      onMoveTaskStatus(id, col);
    }
    setDraggedTaskId(null);
    setActiveDropColumn(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column);
        const isOver = activeDropColumn === column;

        return (
          <section
            key={column}
            aria-label={STATUS_LABEL[column]}
            onDragOver={(e) => handleColumnDragOver(e, column)}
            onDragLeave={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                setActiveDropColumn(null);
              }
            }}
            onDrop={(e) => handleColumnDrop(e, column)}
            className={`flex flex-col rounded-[6px] border p-4 min-h-[320px] surface-transition ${
              isOver
                ? 'bg-surface-panel border-brand'
                : 'bg-surface-low border-outline'
            }`}
          >
            <header className="flex items-center justify-between mb-4 pb-2 border-b border-outline">
              <div className="flex items-center gap-2">
                <h2 className="type-label-sm text-ink">{STATUS_LABEL[column]}</h2>
                <span className="text-[13px] tabular-nums text-ink-subtle">
                  {columnTasks.length}
                </span>
              </div>
              {column !== 'done' && (
                <button
                  type="button"
                  onClick={() => onQuickAddInColumn(column)}
                  aria-label={`Add task to ${STATUS_LABEL[column]}`}
                  className="inline-flex items-center justify-center w-7 h-7 rounded-[4px] text-ink-subtle hover:text-ink hover:bg-surface-overlay cursor-pointer surface-transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </header>

            <div className="flex-1 space-y-2">
              {columnTasks.length === 0 ? (
                <div className="flex items-center justify-center h-28 rounded-[6px] border border-dashed border-outline px-4 text-center">
                  <p className="text-[13px] text-ink-subtle">
                    Drop a task here
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    list={listsById[task.listId]}
                    isSelected={selectedTaskId === task.id}
                    isDragging={draggedTaskId === task.id}
                    draggableEnabled
                    compact
                    onToggleComplete={onToggleComplete}
                    onSelect={onSelectTask}
                    onDelete={onDeleteTask}
                    onDragStart={handleDragStart}
                    onDragEnd={() => {
                      setDraggedTaskId(null);
                      setActiveDropColumn(null);
                    }}
                  />
                ))
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
