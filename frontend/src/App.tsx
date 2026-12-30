import { useCallback, useEffect, useState } from "react";
import { api, getStoredToken, setStoredToken } from "./api";
import { AuthForm } from "./components/AuthForm";
import { DifratLogo } from "./components/DifratLogo";
import { ProfileModal } from "./components/ProfileModal";
import { StatsWidget } from "./components/StatsWidget";
import { TaskFilters, type StatusFilter } from "./components/TaskFilters";
import { TaskForm } from "./components/TaskForm";
import { TaskItem } from "./components/TaskItem";
import { ThemeToggle } from "./components/ThemeToggle";
import type { Tag, Task, TaskStats, User, TaskPriority, SortBy } from "./types";

export default function App() {
  const [dark, setDark] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats>({ total: 0, completed: 0, active: 0 });
  const [tags, setTags] = useState<Tag[]>([]);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>("id");
  const [overdueOnly, setOverdueOnly] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const loadDashboardData = useCallback(async () => {
    const doneParam = status === "all" ? undefined : status === "completed";
    try {
      const [freshTasks, freshStats, freshTags] = await Promise.all([
        api.getTasks({
          done: doneParam,
          search: search.trim() || undefined,
          tag: selectedTag || undefined,
          priority: selectedPriority || undefined,
          sort_by: sortBy,
          overdue_only: overdueOnly || undefined,
        }),
        api.getStats(),
        api.getTags(),
      ]);
      setTasks(freshTasks);
      setStats(freshStats);
      setTags(freshTags);
    } catch (err) {
      console.error("Ошибка загрузки данных:", err);
    }
  }, [status, search, selectedTag, selectedPriority, sortBy, overdueOnly]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setStoredToken(null);
      setUser(null);
      setIsProfileOpen(false);
    };
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    if (!getStoredToken()) {
      setCheckingAuth(false);
      return;
    }
    api
      .getMe()
      .then((me) => setUser(me))
      .catch(() => setStoredToken(null))
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (user) {
      void loadDashboardData();
    }
  }, [user, loadDashboardData]);

  async function handleCreateTask(
    title: string,
    tagIds: number[],
    priority: TaskPriority,
    dueDate: string | null
  ) {
    await api.createTask(title, tagIds, priority, dueDate);
    await loadDashboardData();
  }

  async function handleCreateTag(name: string) {
    const tag = await api.createTag(name);
    setTags((prev) => [...prev, tag]);
    return tag;
  }

  async function handleToggleTask(taskId: number) {
    await api.toggleTask(taskId);
    await loadDashboardData();
  }

  async function handleUpdateTaskTags(taskId: number, tagIds: number[]) {
    await api.updateTask(taskId, { tag_ids: tagIds });
    await loadDashboardData();
  }

  async function handleUpdateTaskPriority(taskId: number, priority: TaskPriority) {
    await api.updateTask(taskId, { priority });
    await loadDashboardData();
  }

  async function handleUpdateTaskDueDate(taskId: number, dueDate: string | null) {
    await api.updateTask(taskId, { due_date: dueDate });
    await loadDashboardData();
  }

  async function handleDeleteTask(taskId: number) {
    await api.deleteTask(taskId);
    await loadDashboardData();
  }

  async function handleDeleteTag(tagId: number) {
    const deleted = tags.find((t) => t.id === tagId);
    await api.deleteTag(tagId);
    if (deleted && selectedTag === deleted.name) {
      setSelectedTag(null);
    }
    await loadDashboardData();
  }

  async function handleLogout() {
    try {
      await api.logout();
    } catch {
      // Игнорируем ошибку (например, если токен уже истёк) — всё равно очищаем сессию локально
    } finally {
      setStoredToken(null);
      setUser(null);
      setIsProfileOpen(false);
    }
  }

  function handleAccountDeleted() {
    setStoredToken(null);
    setUser(null);
    setIsProfileOpen(false);
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center text-[var(--text-muted)]">
        Загрузка...
      </div>
    );
  }

  if (!user) {
    return (
      <AuthForm
        onSuccess={(loggedUser) => setUser(loggedUser)}
        dark={dark}
        onToggleTheme={() => setDark((prev) => !prev)}
      />
    );
  }

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Шапка */}
        <header className="matte-card rounded-2xl p-5 flex items-center justify-between">
          <DifratLogo size={42} />
          <div className="flex items-center gap-3">
            <ThemeToggle dark={dark} onToggle={() => setDark((prev) => !prev)} />

            <button
              type="button"
              onClick={() => setIsProfileOpen(true)}
              title="Личный кабинет и безопасность"
              className="matte-inset px-3.5 py-1.5 rounded-xl text-sm font-medium flex items-center gap-2 hover:text-[var(--itten-indigo)] transition cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span className="hidden sm:inline max-w-[180px] truncate">{user.email}</span>
            </button>

            <button
              onClick={handleLogout}
              className="matte-inset px-3.5 py-1.5 rounded-xl text-sm font-medium hover:text-[var(--itten-terracotta)] cursor-pointer"
            >
              Выйти
            </button>
          </div>
        </header>

        {/* Статистика */}
        <StatsWidget stats={stats} />

        {/* Форма создания задачи и тегов */}
        <TaskForm
          tags={tags}
          dark={dark}
          onCreateTask={handleCreateTask}
          onCreateTag={handleCreateTag}
          onDeleteTag={handleDeleteTag}
        />

        {/* Фильтры и поиск */}
        <TaskFilters
          search={search}
          onSearchChange={setSearch}
          status={status}
          onStatusChange={setStatus}
          tags={tags}
          dark={dark}
          selectedTag={selectedTag}
          onTagChange={setSelectedTag}
          selectedPriority={selectedPriority}
          onPriorityChange={setSelectedPriority}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          overdueOnly={overdueOnly}
          onOverdueOnlyChange={setOverdueOnly}
        />

        {/* Список задач */}
        <section className="space-y-3">
          {tasks.length === 0 ? (
            <div className="matte-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
              Задач по текущим фильтрам пока нет
            </div>
          ) : (
            tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                allTags={tags}
                onToggle={handleToggleTask}
                onUpdateTags={handleUpdateTaskTags}
                onDelete={handleDeleteTask}
                dark={dark}
                onUpdatePriority={handleUpdateTaskPriority}
                onUpdateDueDate={handleUpdateTaskDueDate}
              />
            ))
          )}
        </section>
      </div>

      {/* Модальное окно личного кабинета */}
      <ProfileModal
        isOpen={isProfileOpen}
        userEmail={user.email}
        onClose={() => setIsProfileOpen(false)}
        onAccountDeleted={handleAccountDeleted}
      />
    </div>
  );
}
