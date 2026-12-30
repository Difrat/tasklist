import { useState } from "react";
import type { Tag, Task, TaskPriority } from "../types";
import { getTagStyle } from "../utils/tagColors";
import { DueCountdown } from "./DueCountdown";

interface TaskItemProps {
  task: Task;
  allTags: Tag[];
  dark: boolean;
  onToggle: (taskId: number) => Promise<void>;
  onUpdateTags: (taskId: number, tagIds: number[]) => Promise<void>;
  onDelete: (taskId: number) => Promise<void>;
  onUpdatePriority: (taskId: number, priority: TaskPriority) => Promise<void>;
  onUpdateDueDate: (taskId: number, dueDate: string | null) => Promise<void>;
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function TaskItem({
  task,
  allTags,
  dark,
  onToggle,
  onUpdateTags,
  onDelete,
  onUpdatePriority,
  onUpdateDueDate,
}: TaskItemProps) {
  const [editingTags, setEditingTags] = useState(false);
  const [editingDue, setEditingDue] = useState(false);
  const [dueDraft, setDueDraft] = useState(() => toDatetimeLocalValue(task.due_date));

  async function handleToggleTaskTag(tagId: number) {
    const currentIds = task.tags.map((t) => t.id);
    const nextIds = currentIds.includes(tagId)
      ? currentIds.filter((id) => id !== tagId)
      : [...currentIds, tagId];
    await onUpdateTags(task.id, nextIds);
  }

  async function handleSaveDue() {
    const nextIso = dueDraft ? new Date(dueDraft).toISOString() : null;
    await onUpdateDueDate(task.id, nextIso);
    setEditingDue(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => void onToggle(task.id)}
        aria-label="Переключить статус задачи"
        className={`absolute left-4 top-6 z-10 w-6 h-6 rounded-lg flex items-center justify-center transition cursor-pointer ${
          task.done
            ? "bg-[var(--itten-sage)] text-white shadow-sm"
            : "matte-inset hover:border-[var(--itten-sage)]"
        }`}
      >
        {task.done && "✓"}
      </button>

      <div
        className={`matte-card rounded-2xl p-4 pl-13.5 space-y-3 transition-opacity duration-200 ${
          task.done ? "opacity-30" : "opacity-100"
        }`}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5 flex-1">
            <p className="text-sm font-medium truncate">{task.title}</p>

            <div className="flex flex-wrap items-center gap-1.5">
              <div className="relative flex items-center">
                <select
                  value={task.priority}
                  onChange={(e) => void onUpdatePriority(task.id, e.target.value as TaskPriority)}
                  aria-label="Приоритет задачи"
                  className="matte-inset appearance-none pl-3 pr-7 py-1.5 rounded-xl text-xs font-medium outline-none cursor-pointer"
                >
                  <option value="low">Низкий</option>
                  <option value="medium">Средний</option>
                  <option value="high">Высокий</option>
                </select>
                <svg
                  className="w-3 h-3 pointer-events-none absolute right-2 opacity-75"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>

              {task.due_date && (
                <DueCountdown dueDate={task.due_date} done={task.done} />
              )}

              <button
                type="button"
                onClick={() => {
                  setDueDraft(toDatetimeLocalValue(task.due_date));
                  setEditingDue((prev) => !prev);
                }}
                className="px-2 py-0.5 rounded-md text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] matte-inset cursor-pointer"
              >
                {editingDue ? "Закрыть" : task.due_date ? "срок" : "+ срок"}
              </button>

              {task.tags.map((tag) => {
                const style = getTagStyle(tag.id, dark);
                return (
                  <span
                    key={tag.id}
                    style={{
                      backgroundColor: style.bg,
                      color: style.text,
                      borderColor: style.border,
                    }}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border"
                  >
                    <span>#{tag.name}</span>
                    <button
                      type="button"
                      onClick={() => void handleToggleTaskTag(tag.id)}
                      title={`Снять тег #${tag.name} с задачи`}
                      aria-label={`Снять тег ${tag.name}`}
                      className="opacity-60 hover:opacity-100 cursor-pointer leading-none"
                    >
                      ×
                    </button>
                  </span>
                );
              })}

              {allTags.length > 0 && (
                <button
                  type="button"
                  onClick={() => setEditingTags((prev) => !prev)}
                  className="px-2 py-0.5 rounded-md text-[11px] text-[var(--text-muted)] hover:text-[var(--text-main)] matte-inset cursor-pointer"
                >
                  {editingTags ? "Готово" : "+ тег"}
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void onDelete(task.id)}
            aria-label="Удалить задачу"
            className="matte-inset px-2.5 py-1.5 rounded-xl text-xs text-[var(--text-muted)] hover:text-[var(--itten-terracotta)] shrink-0 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {editingDue && (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
            <input
              type="datetime-local"
              step={1}
              value={dueDraft}
              onChange={(e) => setDueDraft(e.target.value)}
              className="matte-inset px-2.5 py-1 rounded-lg text-xs outline-none"
            />
            <button
              type="button"
              onClick={() => void handleSaveDue()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-white bg-[var(--itten-sage)] cursor-pointer"
            >
              Сохранить
            </button>
            {task.due_date && (
              <button
                type="button"
                onClick={() => {
                  void onUpdateDueDate(task.id, null);
                  setEditingDue(false);
                }}
                className="px-2.5 py-1 rounded-lg text-xs text-[var(--itten-terracotta)] matte-inset cursor-pointer"
              >
                Сбросить
              </button>
            )}
          </div>
        )}

        {editingTags && (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex flex-wrap gap-1.5">
            {allTags.map((tag) => {
              const attached = task.tags.some((t) => t.id === tag.id);
              const style = getTagStyle(tag.id, dark);
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => void handleToggleTaskTag(tag.id)}
                  style={
                    attached
                      ? {
                          backgroundColor: style.bg,
                          color: style.text,
                          borderColor: style.border,
                        }
                      : undefined
                  }
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                    attached ? "" : "matte-inset border-transparent text-[var(--text-muted)]"
                  }`}
                >
                  {attached ? "✓ " : "+ "}#{tag.name}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

