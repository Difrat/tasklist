import type { Tag, Task, TaskStats, TokenOut, User, TaskPriority, SortBy } from "./types";

const API_URL =
  import.meta.env.VITE_API_URL ??
  (import.meta.env.DEV ? "http://localhost:8000" : "/api");
const TOKEN_KEY = "difrat_access_token";

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!headers.has("Content-Type") && options.body && !(options.body instanceof URLSearchParams)) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Слишком много запросов. Подождите немного и попробуйте снова.");
    }

    const isPasswordCheckEndpoint =
      path === "/auth/login" ||
      path === "/auth/change_password" ||
      (path === "/auth/me" && options.method === "DELETE");

    if (response.status === 401 && !isPasswordCheckEndpoint) {
      setStoredToken(null);
      window.dispatchEvent(new Event("auth:unauthorized"));
    }

    const errorData = await response.json().catch(() => null);
    const detail =
      typeof errorData?.detail === "string"
        ? errorData.detail
        : `Ошибка запроса (${response.status})`;
    throw new Error(detail);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Авторизация и профиль
  register: (email: string, password: string) =>
    request<User>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  login: (email: string, password: string) =>
    request<TokenOut>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request<void>("/auth/logout", {
      method: "POST",
    }),

  getMe: () => request<User>("/auth/me"),

  changePassword: async (current_password: string, new_password: string) => {
    const data = await request<TokenOut | null>("/auth/change_password", {
      method: "PATCH",
      body: JSON.stringify({ current_password, new_password }),
    });
    if (data?.access_token) {
      setStoredToken(data.access_token);
    }
  },

  deleteAccount: async (password: string) => {
    await request<void>("/auth/me", {
      method: "DELETE",
      body: JSON.stringify({ password }),
    });
    setStoredToken(null);
  },

  // Задачи и статистика
  getTasks: (params?: {
    done?: boolean;
    search?: string;
    tag?: string;
    priority?: TaskPriority;
    sort_by?: SortBy;
    overdue_only?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.priority) query.set("priority", params.priority);
    if (params?.sort_by) query.set("sort_by", params.sort_by);
    if (params?.done !== undefined) query.set("done", String(params.done));
    if (params?.overdue_only) query.set("overdue_only", "true");
    if (params?.search) query.set("search", params.search);
    if (params?.tag) query.set("tag", params.tag);
    const qs = query.toString();
    return request<Task[]>(`/tasks${qs ? `?${qs}` : ""}`);
  },

  getStats: () => request<TaskStats>("/tasks/stats"),

  createTask: (
    title: string,
    tagIds: number[] = [],
    priority: TaskPriority = "medium",
    dueDate: string | null = null
  ) =>
    request<Task>("/tasks", {
      method: "POST",
      body: JSON.stringify({
        title,
        done: false,
        tag_ids: tagIds,
        priority,
        due_date: dueDate,
      }),
    }),

  toggleTask: (taskId: number) =>
    request<Task>(`/tasks/${taskId}/toggle`, { method: "PATCH" }),

  updateTask: (
    taskId: number,
    payload: {
      title?: string;
      done?: boolean;
      tag_ids?: number[];
      priority?: TaskPriority;
      due_date?: string | null;
    }
  ) =>
    request<Task>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  deleteTask: (taskId: number) =>
    request<void>(`/tasks/${taskId}`, { method: "DELETE" }),

  // Теги
  getTags: () => request<Tag[]>("/tags"),

  createTag: (name: string) =>
    request<Tag>("/tags", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),

  deleteTag: (tagId: number) =>
    request<void>(`/tags/${tagId}`, { method: "DELETE" }),
};
