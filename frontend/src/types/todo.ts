export type TaskPriority = "low" | "medium" | "high";

export type TaskStatusFilter = "all" | "pending" | "completed" | "overdue" | "upcoming";

export type SortOption = "dueDate" | "dueDate_desc" | "newest" | "oldest" | "priority";

export type ThemeMode = "light" | "dark";

export type AppRoute = "/" | "/login" | "/register" | "/dashboard" | "/profile";

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  avatarurl: string;
  createdAt: string;
  updatedAt: string;
}

export interface TaskItem {
  _id: string;
  user: string | { _id: string; name: string; email: string };
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  completed: boolean;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskStats {
  pending: number;
  completed: number;
  overdue: number;
  upcoming: number;
}

export interface TaskQueryParams {
  status?: Exclude<TaskStatusFilter, "all">;
  priority?: TaskPriority;
  search?: string;
  sort?: SortOption;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string | null;
  priority?: TaskPriority;
  dueDate?: string | null;
  completed?: boolean;
}
