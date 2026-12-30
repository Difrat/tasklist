import { useEffect, useState } from "react";

interface DueCountdownProps {
  dueDate: string;
  done: boolean;
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  const hh = String(hours).padStart(2, "0");
  const mm = String(minutes).padStart(2, "0");
  const ss = String(seconds).padStart(2, "0");

  return days > 0 ? `${days}д ${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
}

export function DueCountdown({ dueDate, done }: DueCountdownProps) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const targetMs = Date.parse(dueDate);

  useEffect(() => {
    if (done || Number.isNaN(targetMs)) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [done, targetMs]);

  if (Number.isNaN(targetMs)) return null;

  const localFormatted = new Date(targetMs).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  if (done) {
    return (
      <span className="matte-inset inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] text-[var(--text-muted)] tabular-nums">
        до {localFormatted}
      </span>
    );
  }

  const diffSeconds = (targetMs - nowMs) / 1000;
  const overdue = diffSeconds <= 0;

  return (
    <span
      title={`Дедлайн: ${localFormatted}`}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums border ${
        overdue
          ? "bg-[var(--itten-terracotta)]/15 text-[var(--itten-terracotta)] border-[var(--itten-terracotta)]/40"
          : "matte-inset text-[var(--text-main)] border-transparent"
      }`}
    >
      {overdue
        ? `Просрочена +${formatDuration(Math.abs(diffSeconds))}`
        : `Осталось ${formatDuration(diffSeconds)}`}
    </span>
  );
}
