import type { Tag } from "../types";
import { getTagStyle } from "../utils/tagColors";

export type StatusFilter = "all" | "active" | "completed";

interface TaskFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilter;
  onStatusChange: (value: StatusFilter) => void;
  tags: Tag[];
  dark: boolean;
  selectedTag: string | null;
  onTagChange: (tagName: string | null) => void;
}

export function TaskFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  tags,
  dark,
  selectedTag,
  onTagChange,
}: TaskFiltersProps) {
  return (
    <div className="matte-card rounded-2xl p-5 space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="🔍 Поиск по названию задачи..."
          className="matte-inset flex-1 px-4 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[var(--itten-sage)]"
        />

        <div className="matte-inset p-1 rounded-xl inline-flex gap-1 self-start">
          {(
            [
              { id: "all", label: "Все" },
              { id: "active", label: "Активные" },
              { id: "completed", label: "Выполненные" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onStatusChange(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                status === tab.id
                  ? "bg-[var(--itten-terracotta)] text-white shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Фильтр по тегам в единых цветах */}
      {tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] mr-1">Фильтр по тегу:</span>
          <button
            type="button"
            onClick={() => onTagChange(null)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              selectedTag === null
                ? "bg-[var(--itten-sage)] text-white"
                : "matte-inset text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Все теги
          </button>
          {tags.map((tag) => {
            const active = selectedTag === tag.name;
            const style = getTagStyle(tag.id, dark);
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onTagChange(active ? null : tag.name)}
                style={{
                  backgroundColor: style.bg,
                  color: style.text,
                  borderColor: style.border,
                }}
                className={`px-3 py-1 rounded-lg text-xs font-medium border transition cursor-pointer ${
                  active ? "ring-2 ring-offset-1 ring-[var(--itten-sage)] opacity-100" : "opacity-80 hover:opacity-100"
                }`}
              >
                {active ? "✓ " : ""}#{tag.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

