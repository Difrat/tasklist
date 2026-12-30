import { useState, type FormEvent } from "react";
import type { Tag, TaskPriority } from "../types";
import { getTagStyle } from "../utils/tagColors";

interface TaskFormProps {
  tags: Tag[];
  dark: boolean;
  onCreateTask: (
    title: string,
    tagIds: number[],
    priority: TaskPriority,
    dueDate: string | null
  ) => Promise<void>;
  onCreateTag: (name: string) => Promise<Tag>;
  onDeleteTag: (tagId: number) => Promise<void>;
}

export function TaskForm({
  tags,
  dark,
  onCreateTask,
  onCreateTag,
  onDeleteTag,
}: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [newTagName, setNewTagName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [addingTag, setAddingTag] = useState(false);
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [dueInput, setDueInput] = useState("");

  function toggleTag(id: number) {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  async function handleAddTask(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      const dueIso = dueInput ? new Date(dueInput).toISOString() : null;
      await onCreateTask(trimmed, selectedTagIds, priority, dueIso);
      setTitle("");
      setSelectedTagIds([]);
      setPriority("medium");
      setDueInput("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddTag() {
    const trimmed = newTagName.trim();
    if (!trimmed || addingTag) return;
    setAddingTag(true);
    try {
      const created = await onCreateTag(trimmed);
      setNewTagName("");
      setSelectedTagIds((prev) => (prev.includes(created.id) ? prev : [...prev, created.id]));
    } finally {
      setAddingTag(false);
    }
  }

  async function handleRemoveTag(tagId: number) {
    await onDeleteTag(tagId);
    setSelectedTagIds((prev) => prev.filter((id) => id !== tagId));
  }

  return (
    <div className="matte-card rounded-2xl p-6 space-y-4">
      <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex items-center">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TaskPriority)}
            aria-label="Приоритет задачи"
            className="matte-inset appearance-none pl-4 pr-9 py-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[var(--itten-sage)] cursor-pointer"
          >
            <option value="low">Низкий</option>
            <option value="medium">Средний</option>
            <option value="high">Высокий</option>
          </select>
          <svg
            className="w-4 h-4 pointer-events-none absolute right-3 opacity-75"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        <input
          maxLength={500}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая задача..."
          className="matte-inset flex-1 px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[var(--itten-sage)]"
        />

        <input
          type="datetime-local"
          step={1}
          value={dueInput}
          onChange={(e) => setDueInput(e.target.value)}
          aria-label="Дедлайн задачи"
          title="Дедлайн (необязательно)"
          className="matte-inset px-3 py-2.5 rounded-xl text-xs outline-none focus:ring-2 focus:ring-[var(--itten-sage)] cursor-pointer"
        />

        <button
          type="submit"
          disabled={submitting || !title.trim()}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[var(--itten-terracotta)] hover:opacity-95 transition disabled:opacity-50 cursor-pointer shrink-0"
        >
          + Добавить
        </button>
      </form>

      {/* Выбор, создание и удаление тегов в единой палитре */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[var(--text-muted)] mr-1">Теги:</span>
        {tags.map((tag) => {
          const active = selectedTagIds.includes(tag.id);
          const style = getTagStyle(tag.id, dark);
          return (
            <div
              key={tag.id}
              style={{
                backgroundColor: style.bg,
                color: style.text,
                borderColor: style.border,
              }}
              className={`inline-flex items-center rounded-lg text-xs font-medium border transition ${
                active ? "ring-2 ring-offset-1 ring-[var(--itten-sage)] opacity-100" : "opacity-80 hover:opacity-100"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleTag(tag.id)}
                className="px-2.5 py-1 cursor-pointer"
              >
                {active ? "✓ " : ""}#{tag.name}
              </button>
              <button
                type="button"
                onClick={() => void handleRemoveTag(tag.id)}
                title={`Удалить тег #${tag.name}`}
                aria-label={`Удалить тег ${tag.name}`}
                className="pr-2 pl-0.5 py-1 opacity-60 hover:opacity-100 cursor-pointer"
              >
                ×
              </button>
            </div>
          );
        })}

        <div className="inline-flex items-center gap-1.5 ml-auto">
          <input
            type="text"
            maxLength={50}
            disabled={addingTag}
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void handleAddTag();
              }
            }}
            placeholder="+ новый тег"
            className="matte-inset w-28 px-2.5 py-1 rounded-lg text-xs outline-none disabled:opacity-50"
          />
          {newTagName.trim() && (
            <button
              type="button"
              disabled={addingTag}
              onClick={() => void handleAddTag()}
              className="px-2.5 py-1 rounded-lg text-xs font-medium text-white bg-[var(--itten-plum)] cursor-pointer disabled:opacity-50"
            >
              ОК
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

