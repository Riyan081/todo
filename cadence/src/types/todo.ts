export type TaskStatus = 'todo' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high';

export type OverviewFilter = 'all' | 'pending' | 'completed' | 'overdue' | 'upcoming';

export type SortOption = 'manual' | 'due_date' | 'priority' | 'created';

export type LayoutMode = 'list' | 'board';

export type ThemeMode = 'light' | 'dark';

export type ListAccent = 'brand' | 'orange' | 'tangerine' | 'ink';

export type AppRoute = '/' | '/login' | '/register' | '/dashboard' | '/profile';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskList {
  id: string;
  userId: string;
  name: string;
  accent: ListAccent;
}

export interface TaskItem {
  id: string;
  user: string; // owner user ID — strictly enforced on every operation
  title: string; // max 100 chars
  description: string; // max 1000 chars
  priority: TaskPriority;
  dueDate: string | null; // UTC ISO string (date + time)
  completed: boolean;
  completedAt: string | null;
  status: TaskStatus; // synced with completed for Board view
  listId: string;
  subtasks: Subtask[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  pending: number;
  completed: number;
  overdue: number;
  upcoming: number;
  total: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoredUserRecord extends UserProfile {
  passwordHash: string;
  passwordSalt: string;
}

export interface AuthSession {
  token: string;
  userId: string;
  expiresAt: string;
}

export interface DatabaseSchema {
  users: StoredUserRecord[];
  lists: TaskList[];
  tasks: TaskItem[];
}
