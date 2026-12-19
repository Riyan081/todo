import {
  AuthSession,
  DatabaseSchema,
  ListAccent,
  OverviewFilter,
  StoredUserRecord,
  Subtask,
  TaskItem,
  TaskList,
  TaskPriority,
  TaskStats,
  TaskStatus,
  UserProfile,
} from '../types/todo';

export const THEME_KEY = 'cadence-theme';
const DB_KEY = 'cadence-db-v2';
const SESSION_KEY = 'cadence-session-v2';

export const DEMO_EMAIL = 'alex@cadence.app';
export const DEMO_PASSWORD = 'password123';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 10)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function createSalt(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint8Array(12);
    crypto.getRandomValues(buf);
    return bytesToHex(buf);
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * Computes a salted SHA-256 hash using Web Crypto API so plaintext passwords
 * are never persisted in localStorage.
 */
async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return bytesToHex(new Uint8Array(digest));
  }
  // Deterministic fallback for restricted non-secure contexts
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return `fb-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function sanitizeUser(record: StoredUserRecord): UserProfile {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    phone: record.phone,
    bio: record.bio,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  };
}

function offsetHoursISO(hoursFromNow: number): string {
  const date = new Date();
  date.setMinutes(0, 0, 0);
  date.setHours(date.getHours() + hoursFromNow);
  return date.toISOString();
}

function createDefaultListsForUser(userId: string): TaskList[] {
  return [
    { id: createId('list'), userId, name: 'Product', accent: 'brand' },
    { id: createId('list'), userId, name: 'Operations', accent: 'orange' },
    { id: createId('list'), userId, name: 'Research', accent: 'tangerine' },
    { id: createId('list'), userId, name: 'Personal', accent: 'ink' },
  ];
}

async function createSeedDatabase(): Promise<DatabaseSchema> {
  const demoId = 'user-demo-alex';
  const salt = 'cadence-demo-salt-2026';
  const passwordHash = await hashPassword(DEMO_PASSWORD, salt);
  const nowIso = new Date().toISOString();

  const lists = createDefaultListsForUser(demoId);
  const [productList, opsList, researchList, personalList] = lists;

  const tasks: TaskItem[] = [
    {
      id: 'task-demo-1',
      user: demoId,
      title: 'Finalize Q1 release checklist and rollout notes',
      description:
        'Confirm migration checklist, verify copy updates for onboarding, and share the rollout timeline before standup.',
      priority: 'high',
      dueDate: offsetHoursISO(4),
      completed: false,
      completedAt: null,
      status: 'in_progress',
      listId: productList.id,
      subtasks: [
        { id: 'sub-1', title: 'Audit changelog entries', completed: true },
        { id: 'sub-2', title: 'Verify mobile viewport spacing', completed: true },
        { id: 'sub-3', title: 'Share summary with team', completed: false },
      ],
      order: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-2',
      user: demoId,
      title: 'Prepare customer feedback synthesis deck',
      description:
        'Group interviews from the last two weeks into clear themes with supporting quotes.',
      priority: 'high',
      dueDate: offsetHoursISO(-18),
      completed: false,
      completedAt: null,
      status: 'todo',
      listId: researchList.id,
      subtasks: [
        { id: 'sub-4', title: 'Export interview notes', completed: true },
        { id: 'sub-5', title: 'Highlight top friction points', completed: false },
      ],
      order: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-3',
      user: demoId,
      title: 'Review dark mode typography contrast ratios',
      description:
        'Confirm secondary label legibility across Snow and Near Black surfaces against WCAG AA targets.',
      priority: 'medium',
      dueDate: offsetHoursISO(22),
      completed: false,
      completedAt: null,
      status: 'todo',
      listId: productList.id,
      subtasks: [],
      order: 2,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-4',
      user: demoId,
      title: 'Schedule vendor renewal call for Q2 tooling',
      description: 'Compare annual seat counts before confirming the renewal quote.',
      priority: 'medium',
      dueDate: offsetHoursISO(52),
      completed: false,
      completedAt: null,
      status: 'todo',
      listId: opsList.id,
      subtasks: [
        { id: 'sub-6', title: 'Gather seat utilization numbers', completed: false },
      ],
      order: 3,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-5',
      user: demoId,
      title: 'Draft onboarding checklist for new interns',
      description: 'Keep setup steps concise with links to shared conventions.',
      priority: 'low',
      dueDate: null,
      completed: false,
      completedAt: null,
      status: 'in_progress',
      listId: opsList.id,
      subtasks: [
        { id: 'sub-7', title: 'Outline first-week milestones', completed: true },
        { id: 'sub-8', title: 'Add keyboard shortcut guide', completed: false },
      ],
      order: 4,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-6',
      user: demoId,
      title: 'Book dental checkup and renew gym pass',
      description: '',
      priority: 'low',
      dueDate: offsetHoursISO(120),
      completed: false,
      completedAt: null,
      status: 'todo',
      listId: personalList.id,
      subtasks: [],
      order: 5,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-demo-7',
      user: demoId,
      title: 'Archive completed sprint documentation',
      description: 'Move closed specs into the 2026 archive folder.',
      priority: 'low',
      dueDate: offsetHoursISO(-26),
      completed: true,
      completedAt: nowIso,
      status: 'done',
      listId: opsList.id,
      subtasks: [],
      order: 6,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];

  return {
    users: [
      {
        id: demoId,
        name: 'Alex Moreau',
        email: DEMO_EMAIL,
        phone: '+33 1 42 68 53 00',
        bio: 'Product lead organizing weekly release cycles and research notes.',
        passwordHash,
        passwordSalt: salt,
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
    lists,
    tasks,
  };
}

let dbInitPromise: Promise<DatabaseSchema> | null = null;

async function readDB(): Promise<DatabaseSchema> {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DatabaseSchema;
      if (
        Array.isArray(parsed.users) &&
        Array.isArray(parsed.lists) &&
        Array.isArray(parsed.tasks)
      ) {
        return parsed;
      }
    }
  } catch {
    // Fall through to seed
  }

  if (!dbInitPromise) {
    dbInitPromise = createSeedDatabase().then((seeded) => {
      writeDB(seeded);
      return seeded;
    });
  }
  return dbInitPromise;
}

function writeDB(db: DatabaseSchema): void {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed.token || !parsed.userId || !parsed.expiresAt) return null;
    if (new Date(parsed.expiresAt).getTime() <= Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createSession(userId: string): AuthSession {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  const payload = btoa(
    JSON.stringify({ sub: userId, iat: Math.floor(Date.now() / 1000) })
  );
  const token = `cad.${payload}.${createSalt().slice(0, 16)}`;
  const session: AuthSession = { token, userId, expiresAt };
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage errors
  }
  return session;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore
  }
}

function requireAuth(db: DatabaseSchema): StoredUserRecord {
  const session = getStoredSession();
  if (!session) {
    throw new ApiError(401, 'Not authorized. Please sign in.');
  }
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    clearSession();
    throw new ApiError(401, 'User account no longer exists.');
  }
  return user;
}

// ---------------------------------------------------------------------------
// Auth API (/api/auth/*)
// ---------------------------------------------------------------------------

export async function apiRegister(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ token: string; user: UserProfile }> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!name) throw new ApiError(400, 'Name is required.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }
  if (password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters long.');
  }

  const db = await readDB();
  if (db.users.some((u) => u.email === email)) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const nowIso = new Date().toISOString();
  const userId = createId('user');

  const newUser: StoredUserRecord = {
    id: userId,
    name,
    email,
    phone: '',
    bio: '',
    passwordHash,
    passwordSalt: salt,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const defaultLists = createDefaultListsForUser(userId);
  db.users.push(newUser);
  db.lists.push(...defaultLists);
  writeDB(db);

  const session = createSession(userId);
  return { token: session.token, user: sanitizeUser(newUser) };
}

export async function apiLogin(input: {
  email: string;
  password: string;
}): Promise<{ token: string; user: UserProfile }> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required.');
  }

  const db = await readDB();
  const user = db.users.find((u) => u.email === email);
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const candidateHash = await hashPassword(password, user.passwordSalt);
  if (candidateHash !== user.passwordHash) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const session = createSession(user.id);
  return { token: session.token, user: sanitizeUser(user) };
}

export function apiLogout(): void {
  clearSession();
}

// ---------------------------------------------------------------------------
// User Profile API (/api/users/me*)
// ---------------------------------------------------------------------------

export async function apiGetMe(): Promise<UserProfile> {
  const db = await readDB();
  const user = requireAuth(db);
  return sanitizeUser(user);
}

export async function apiUpdateProfile(patch: {
  name: string;
  phone?: string;
  bio?: string;
}): Promise<UserProfile> {
  const name = patch.name.trim();
  if (!name) throw new ApiError(400, 'Name cannot be empty.');

  const db = await readDB();
  const user = requireAuth(db);

  // Whitelisted fields only (prevents mass assignment of email, id, or passwordHash)
  user.name = name.slice(0, 80);
  user.phone = (patch.phone ?? '').trim().slice(0, 40);
  user.bio = (patch.bio ?? '').trim().slice(0, 300);
  user.updatedAt = new Date().toISOString();

  writeDB(db);
  return sanitizeUser(user);
}

export async function apiChangePassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  if (!input.currentPassword) {
    throw new ApiError(400, 'Current password is required.');
  }
  if (input.newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters long.');
  }

  const db = await readDB();
  const user = requireAuth(db);

  const currentHash = await hashPassword(input.currentPassword, user.passwordSalt);
  if (currentHash !== user.passwordHash) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const newSalt = createSalt();
  user.passwordSalt = newSalt;
  user.passwordHash = await hashPassword(input.newPassword, newSalt);
  user.updatedAt = new Date().toISOString();

  writeDB(db);
}

// ---------------------------------------------------------------------------
// Lists API (owner-scoped)
// ---------------------------------------------------------------------------

export async function apiGetLists(): Promise<TaskList[]> {
  const db = await readDB();
  const user = requireAuth(db);
  const owned = db.lists.filter((l) => l.userId === user.id);
  if (owned.length === 0) {
    const defaults = createDefaultListsForUser(user.id);
    db.lists.push(...defaults);
    writeDB(db);
    return defaults;
  }
  return owned;
}

export async function apiCreateList(name: string, accent: ListAccent): Promise<TaskList> {
  const trimmed = name.trim();
  if (!trimmed) throw new ApiError(400, 'List name is required.');

  const db = await readDB();
  const user = requireAuth(db);
  const list: TaskList = {
    id: createId('list'),
    userId: user.id,
    name: trimmed.slice(0, 40),
    accent,
  };
  db.lists.push(list);
  writeDB(db);
  return list;
}

export async function apiDeleteList(listId: string): Promise<{ fallbackListId: string }> {
  const db = await readDB();
  const user = requireAuth(db);
  const ownedLists = db.lists.filter((l) => l.userId === user.id);
  const target = ownedLists.find((l) => l.id === listId);
  if (!target) {
    throw new ApiError(404, 'List not found.');
  }
  if (ownedLists.length <= 1) {
    throw new ApiError(400, 'At least one list is required.');
  }

  const fallback = ownedLists.find((l) => l.id !== listId)!;
  db.lists = db.lists.filter((l) => !(l.id === listId && l.userId === user.id));
  db.tasks = db.tasks.map((t) =>
    t.user === user.id && t.listId === listId ? { ...t, listId: fallback.id } : t
  );
  writeDB(db);
  return { fallbackListId: fallback.id };
}

// ---------------------------------------------------------------------------
// Tasks API (/api/tasks/*) — strict owner scoping on every operation
// ---------------------------------------------------------------------------

export function computeTaskStats(tasks: TaskItem[]): TaskStats {
  const now = Date.now();
  let pending = 0;
  let completed = 0;
  let overdue = 0;
  let upcoming = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else {
      pending += 1;
      if (task.dueDate) {
        const dueMs = new Date(task.dueDate).getTime();
        if (!Number.isNaN(dueMs)) {
          if (dueMs < now) {
            overdue += 1;
          } else {
            upcoming += 1;
          }
        }
      }
    }
  }

  return { pending, completed, overdue, upcoming, total: tasks.length };
}

export function matchesOverviewFilter(task: TaskItem, filter: OverviewFilter): boolean {
  const now = Date.now();
  if (filter === 'all') return true;
  if (filter === 'pending') return !task.completed;
  if (filter === 'completed') return task.completed;
  if (filter === 'overdue') {
    return (
      !task.completed &&
      Boolean(task.dueDate) &&
      new Date(task.dueDate as string).getTime() < now
    );
  }
  if (filter === 'upcoming') {
    return (
      !task.completed &&
      Boolean(task.dueDate) &&
      new Date(task.dueDate as string).getTime() >= now
    );
  }
  return true;
}

export async function apiGetTasks(): Promise<TaskItem[]> {
  const db = await readDB();
  const user = requireAuth(db);
  // Owner-scoped query: never returns another user's tasks
  return db.tasks.filter((t) => t.user === user.id).sort((a, b) => a.order - b.order);
}

export async function apiGetTaskById(taskId: string): Promise<TaskItem> {
  const db = await readDB();
  const user = requireAuth(db);
  // Matches ID AND owner together; returns 404 (not 403) if missing or owned by someone else
  const task = db.tasks.find((t) => t.id === taskId && t.user === user.id);
  if (!task) {
    throw new ApiError(404, 'Task not found.');
  }
  return task;
}

export async function apiCreateTask(input: {
  title: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
  listId?: string;
  status?: TaskStatus;
}): Promise<TaskItem> {
  const title = input.title.trim();
  if (!title) throw new ApiError(400, 'Task title is required.');
  if (title.length > 100) {
    throw new ApiError(400, 'Task title cannot exceed 100 characters.');
  }

  const description = (input.description ?? '').trim();
  if (description.length > 1000) {
    throw new ApiError(400, 'Description cannot exceed 1000 characters.');
  }

  const db = await readDB();
  const user = requireAuth(db);

  const ownedLists = db.lists.filter((l) => l.userId === user.id);
  const validList = ownedLists.find((l) => l.id === input.listId) ?? ownedLists[0];
  const myTasks = db.tasks.filter((t) => t.user === user.id);
  const minOrder = myTasks.reduce((min, t) => (t.order < min ? t.order : min), 0);

  const nowIso = new Date().toISOString();
  const status: TaskStatus = input.status ?? 'todo';
  const completed = status === 'done';

  const newTask: TaskItem = {
    id: createId('task'),
    user: user.id, // always derived from verified session token
    title,
    description,
    priority: input.priority ?? 'medium',
    dueDate: input.dueDate ? new Date(input.dueDate).toISOString() : null,
    completed,
    completedAt: completed ? nowIso : null,
    status,
    listId: validList?.id ?? '',
    subtasks: [],
    order: minOrder - 1,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  db.tasks.unshift(newTask);
  writeDB(db);
  return newTask;
}

export async function apiUpdateTask(
  taskId: string,
  patch: Partial<{
    title: string;
    description: string;
    priority: TaskPriority;
    dueDate: string | null;
    completed: boolean;
    status: TaskStatus;
    listId: string;
    subtasks: Subtask[];
    order: number;
  }>
): Promise<TaskItem> {
  const db = await readDB();
  const user = requireAuth(db);

  const idx = db.tasks.findIndex((t) => t.id === taskId && t.user === user.id);
  if (idx === -1) {
    throw new ApiError(404, 'Task not found.');
  }

  const current = db.tasks[idx];
  const nowIso = new Date().toISOString();

  // Whitelist allowed fields only (prevents overriding `user` or `id`)
  const nextTitle =
    patch.title !== undefined ? patch.title.trim().slice(0, 100) : current.title;
  if (!nextTitle) throw new ApiError(400, 'Task title cannot be empty.');

  const nextDescription =
    patch.description !== undefined
      ? patch.description.slice(0, 1000)
      : current.description;

  let nextStatus = current.status;
  let nextCompleted = current.completed;
  let nextCompletedAt = current.completedAt;

  if (patch.status !== undefined) {
    nextStatus = patch.status;
    nextCompleted = patch.status === 'done';
    nextCompletedAt = nextCompleted ? current.completedAt ?? nowIso : null;
  } else if (patch.completed !== undefined) {
    nextCompleted = patch.completed;
    nextStatus = patch.completed ? 'done' : 'todo';
    nextCompletedAt = patch.completed ? nowIso : null;
  }

  let nextListId = current.listId;
  if (patch.listId !== undefined) {
    const owned = db.lists.some(
      (l) => l.id === patch.listId && l.userId === user.id
    );
    if (owned) nextListId = patch.listId;
  }

  const nextDueDate =
    patch.dueDate !== undefined
      ? patch.dueDate
        ? new Date(patch.dueDate).toISOString()
        : null
      : current.dueDate;

  const updated: TaskItem = {
    ...current,
    title: nextTitle,
    description: nextDescription,
    priority: patch.priority ?? current.priority,
    dueDate: nextDueDate,
    completed: nextCompleted,
    completedAt: nextCompletedAt,
    status: nextStatus,
    listId: nextListId,
    subtasks: patch.subtasks ?? current.subtasks,
    order: patch.order ?? current.order,
    updatedAt: nowIso,
  };

  db.tasks[idx] = updated;
  writeDB(db);
  return updated;
}

export async function apiToggleTask(taskId: string): Promise<TaskItem> {
  const db = await readDB();
  const user = requireAuth(db);

  const idx = db.tasks.findIndex((t) => t.id === taskId && t.user === user.id);
  if (idx === -1) {
    throw new ApiError(404, 'Task not found.');
  }

  const current = db.tasks[idx];
  const nextCompleted = !current.completed;
  const nowIso = new Date().toISOString();

  const updated: TaskItem = {
    ...current,
    completed: nextCompleted,
    completedAt: nextCompleted ? nowIso : null,
    status: nextCompleted ? 'done' : 'todo',
    updatedAt: nowIso,
  };

  db.tasks[idx] = updated;
  writeDB(db);
  return updated;
}

export async function apiDeleteTask(taskId: string): Promise<TaskItem> {
  const db = await readDB();
  const user = requireAuth(db);

  const idx = db.tasks.findIndex((t) => t.id === taskId && t.user === user.id);
  if (idx === -1) {
    throw new ApiError(404, 'Task not found.');
  }

  const [removed] = db.tasks.splice(idx, 1);
  writeDB(db);
  return removed;
}

export async function apiRestoreTask(task: TaskItem): Promise<void> {
  const db = await readDB();
  const user = requireAuth(db);
  if (task.user !== user.id) {
    throw new ApiError(404, 'Task not found.');
  }
  if (!db.tasks.some((t) => t.id === task.id)) {
    db.tasks.push(task);
    writeDB(db);
  }
}

export async function apiReorderTasks(orderedIds: string[]): Promise<void> {
  const db = await readDB();
  const user = requireAuth(db);

  const orderMap = new Map<string, number>();
  orderedIds.forEach((id, idx) => orderMap.set(id, idx));

  db.tasks = db.tasks.map((t) => {
    if (t.user === user.id && orderMap.has(t.id)) {
      return { ...t, order: orderMap.get(t.id)! };
    }
    return t;
  });
  writeDB(db);
}

export async function apiClearCompleted(): Promise<TaskItem[]> {
  const db = await readDB();
  const user = requireAuth(db);
  const removed = db.tasks.filter((t) => t.user === user.id && t.completed);
  db.tasks = db.tasks.filter((t) => !(t.user === user.id && t.completed));
  writeDB(db);
  return removed;
}

export function exportUserDataAsJSON(user: UserProfile, lists: TaskList[], tasks: TaskItem[]): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    account: { name: user.name, email: user.email },
    lists,
    tasks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `cadence-tasks-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
