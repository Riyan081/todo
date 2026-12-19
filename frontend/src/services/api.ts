import axios from "axios";
import type {
  CreateTaskPayload,
  TaskItem,
  TaskQueryParams,
  TaskStats,
  UpdateTaskPayload,
  UserProfile,
} from "../types/todo";

const api = axios.create({
  baseURL: "/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg =
      err.response?.data?.error ||
      err.response?.data?.message ||
      err.message ||
      "Request failed";
    throw new Error(msg);
  },
);

// Auth
export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}) {
  const { data } = await api.post("/auth/register", payload);
  return data.data as UserProfile;
}

export async function loginUser(payload: { email: string; password: string }) {
  const { data } = await api.post("/auth/login", payload);
  return data.data as UserProfile;
}

export async function logoutUser() {
  await api.post("/auth/logout");
}

// User
export async function getMe() {
  const { data } = await api.get("/users/me");
  return data.user as UserProfile;
}

export async function updateMe(payload: {
  name?: string;
  phone?: string;
  bio?: string;
  avatarurl?: string;
}) {
  const { data } = await api.patch("/users/me", payload);
  return data.user as UserProfile;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  await api.patch("/users/change-password", payload);
}

// Tasks
export async function getTasks(params: TaskQueryParams = {}) {
  const { data } = await api.get("/tasks", { params });
  return data.data as TaskItem[];
}

export async function getTaskStats() {
  const { data } = await api.get("/tasks/stats");
  return data.stats as TaskStats;
}

export async function createTask(payload: CreateTaskPayload) {
  const { data } = await api.post("/tasks", payload);
  return data.data as TaskItem;
}

export async function updateTask(id: string, payload: UpdateTaskPayload) {
  const { data } = await api.patch(`/tasks/${id}`, payload);
  return data.task as TaskItem;
}

export async function toggleTask(id: string) {
  const { data } = await api.patch(`/tasks/${id}/toggle`);
  return data.task as TaskItem;
}

export async function deleteTask(id: string) {
  await api.delete(`/tasks/${id}`);
}
