import type { Tag, TaskPriority, SortBy } from "../types";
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
  selectedPriority: TaskPriority | null;
  onPriorityChange: (priority: TaskPriority | null) => void;
  sortBy: SortBy;
  onSortByChange: (sortBy: SortBy) => void;
  overdueOnly: boolean;
  onOverdueOnlyChange: (value: boolean) => void;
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
  selectedPriority,
  onPriorityChange,
  sortBy,
  onSortByChange,
  overdueOnly,
  onOverdueOnlyChange,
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

      {/* Фильтр по приоритету, просроченным и сортировка */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[var(--text-muted)] mr-1">Приоритет:</span>
          {(
            [
              { id: null, label: "Все" },
              { id: "high", label: "Высокий" },
              { id: "medium", label: "Средний" },
              { id: "low", label: "Низкий" },
            ] as const
          ).map((item) => (
            <button
              key={String(item.id)}
              type="button"
              onClick={() => onPriorityChange(item.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                selectedPriority === item.id
                  ? "bg-[var(--itten-plum)] text-white"
                  : "matte-inset text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => onOverdueOnlyChange(!overdueOnly)}
            className={`ml-1 px-3 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
              overdueOnly
                ? "bg-[var(--itten-terracotta)] text-white"
                : "matte-inset text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Просроченные
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">Сортировка:</span>
          <div className="relative flex items-center">
            <select
              value={sortBy}
              onChange={(e) => onSortByChange(e.target.value as SortBy)}
              aria-label="Сортировка задач"
              className="matte-inset appearance-none pl-3.5 pr-8 py-1.5 rounded-lg text-xs font-medium outline-none focus:ring-2 focus:ring-[var(--itten-plum)] cursor-pointer"
            >
              <option value="id">По дате</option>
              <option value="priority">По приоритету</option>
              <option value="due_date">По дедлайну</option>
            </select>
            <svg
              className="w-3.5 h-3.5 pointer-events-none absolute right-2.5 opacity-75"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}



