import type { TaskStats } from "../types";

interface StatsWidgetProps {
  stats: TaskStats;
}

export function StatsWidget({ stats }: StatsWidgetProps) {
  const percent = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="matte-card rounded-2xl p-6 space-y-5">
      <div className="grid grid-cols-3 gap-4">
        <div className="matte-inset rounded-xl p-4">
          <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Всего задач</div>
          <div className="text-2xl font-bold mt-1 text-[var(--itten-sage)]">{stats.total}</div>
        </div>

        <div className="matte-inset rounded-xl p-4">
          <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Активные</div>
          <div className="text-2xl font-bold mt-1 text-[var(--itten-terracotta)]">{stats.active}</div>
        </div>

        <div className="matte-inset rounded-xl p-4">
          <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">Выполнено</div>
          <div className="text-2xl font-bold mt-1 text-[var(--itten-plum)]">{stats.completed}</div>
        </div>
      </div>

      {/* Прогресс-бар */}
            {/* Прогресс-бар с постепенным раскрытием триады Иттена */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs text-[var(--text-muted)]">
          <span>Прогресс выполнения</span>
          <span className="font-semibold text-[var(--text-main)]">{percent}%</span>
        </div>
        <div className="matte-inset h-3 rounded-full overflow-hidden p-0.5">
          <div
            className="h-full rounded-full overflow-hidden transition-all duration-500"
            style={{ width: `${percent}%` }}
          >
            <div
              className="h-full w-full"
              style={{
                minWidth: "600px",
                background:
                  "linear-gradient(90deg, var(--itten-sage) 0%, var(--itten-terracotta) 50%, var(--itten-plum) 100%)",
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}