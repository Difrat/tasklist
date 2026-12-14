import { useState } from "react";
import type { Tag, Task, TaskPriority } from "../types";
import { getTagStyle } from "../utils/tagColors";

interface TaskItemProps {
  task: Task;
  allTags: Tag[];
  dark: boolean;
  onToggle: (taskId: number) => Promise<void>;
  onUpdateTags: (taskId: number, tagIds: number[]) => Promise<void>;
  onDelete: (taskId: number) => Promise<void>;
  onUpdatePriority: (taskId: number, priority: TaskPriority) => Promise<void>
}

export function TaskItem({
  task,
  allTags,
  dark,
  onToggle,
  onUpdateTags,
  onDelete,
  onUpdatePriority,
}: TaskItemProps) {
  const [editingTags, setEditingTags] = useState(false);

  async function handleToggleTaskTag(tagId: number) {
    const currentIds = task.tags.map((t) => t.id);
    const nextIds = currentIds.includes(tagId)
      ? currentIds.filter((id) => id !== tagId)
      : [...currentIds, tagId];
    await onUpdateTags(task.id, nextIds);
  }

  return (
    <div className="matte-card rounded-2xl p-4 space-y-3 transition">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <button
            type="button"
            onClick={() => void onToggle(task.id)}
            aria-label="Переключить статус задачи"
            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
              task.done
                ? "bg-[var(--itten-sage)] text-white"
                : "matte-inset hover:border-[var(--itten-sage)]"
            }`}
          >
            {task.done && "✓"}
          </button>

          <div className="min-w-0 space-y-1.5">
            <p
              className={`text-sm font-medium truncate ${
                task.done ? "line-through text-[var(--text-muted)]" : ""
              }`}
            >
              {task.title}
            </p>

            {/* Прикреплённые теги (со снятием в 1 клик) + кнопка редактирования тегов */}
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                value={task.priority}
                onChange={(e) => void onUpdatePriority(task.id, e.target.value as TaskPriority)}
                aria-label="Приоритет задачи"
                className="matte-inset px-2.5 py-1.5 rounded-xl text-xs font-medium outline-none cursor-pointer"
              >
                <option value="low">Низкий</option>
                <option value="medium">Средний</option>
                <option value="high">Высокий</option>
                </select>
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

      {/* Выпадающая панель выбора тегов для существующей задачи */}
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
  );
}

