interface DifratLogoProps {
  size?: number;
  showText?: boolean;
}

export function DifratLogo({ size = 44, showText = true }: DifratLogoProps) {
  return (
    <div className="inline-flex items-center gap-3.5 select-none">
      {/* Фиксированное тёмное вдавленное окошко, не зависящее от темы сайта */}
      <div
        style={{
          width: size,
          height: size,
          backgroundColor: "#181E1B",
          boxShadow:
            "inset 2px 2px 5px rgba(0, 0, 0, 0.65), inset -1px -1px 3px rgba(255, 255, 255, 0.06)",
          border: "1px solid rgba(110, 161, 133, 0.22)",
        }}
        className="rounded-xl flex items-center justify-center shrink-0 p-1.5"
      >
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://w3.org"
          aria-label="DIFRAT Logo"
        >
          {/* Левый нижний треугольник + луч (Пыльный шалфей) */}
          <g stroke="#6EA185" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="8,52 20,31 32,52" />
            <line x1="8" y1="52" x2="32" y2="38" />
          </g>

          {/* Правый нижний треугольник + луч (Приглушённая терракота) */}
          <g stroke="#DF845C" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="56,52 44,31 32,52" />
            <line x1="56" y1="52" x2="32" y2="38" />
          </g>

          {/* Верхний треугольник + луч (Пыльная слива) */}
          <g stroke="#9E8BB3" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="32,10 20,31 44,31" />
            <line x1="32" y1="10" x2="32" y2="38" />
          </g>

          {/* Центральная белая точка пересечения трёх лучей */}
          <circle cx="32" cy="38" r="2.2" fill="#FFFFFF" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-wider">DIFRAT</span>
          <span className="text-[11px] font-medium tracking-widest uppercase text-[var(--text-muted)]">
            TaskList
          </span>
        </div>
      )}
    </div>
  );
}