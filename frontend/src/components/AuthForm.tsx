import React, { useState } from "react";
import { api, setStoredToken } from "../api";
import { DifratLogo } from "./DifratLogo";
import { ThemeToggle } from "./ThemeToggle";
import type { User } from "../types";

interface AuthFormProps {
  onSuccess: (user: User) => void;
  dark: boolean;
  onToggleTheme: () => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({
  onSuccess,
  dark,
  onToggleTheme,
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        await api.register(email, password);
      }
      const tokenData = await api.login(email, password);
      setStoredToken(tokenData.access_token);
      const me = await api.getMe();
      onSuccess(me);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка авторизации");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="matte-card w-full max-w-md rounded-3xl p-7 space-y-6">
        {/* Шапка карточки */}
        <div className="flex items-center justify-between">
          <DifratLogo size={42} />
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
        </div>

        {/* Переключатель Вход / Регистрация */}
        <div className="matte-inset p-1.5 rounded-2xl grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mode === "login"
                ? "bg-[var(--itten-sage)] text-white shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`py-2 rounded-xl text-sm font-semibold transition cursor-pointer ${
              mode === "register"
                ? "bg-[var(--itten-sage)] text-white shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
            }`}
          >
            Регистрация
          </button>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              required
              className="matte-inset w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-1 focus:ring-[var(--itten-sage)] transition"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="matte-inset w-full px-4 py-3 rounded-xl text-sm outline-none focus:ring-1 focus:ring-[var(--itten-sage)] transition"
            />
          </div>

          {/* Обновлённое уведомление об ошибке */}
          {error && (
            <div
              role="alert"
              className="matte-inset flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl border-l-4 border-[var(--itten-terracotta)] bg-[var(--itten-terracotta)]/10 text-xs text-[var(--itten-terracotta)] font-medium animate-fade-in"
            >
              <svg
                className="w-4 h-4 shrink-0 mt-0.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white bg-[var(--itten-terracotta)] hover:opacity-95 disabled:opacity-50 shadow-md transition cursor-pointer"
          >
            {loading
              ? "Подождите..."
              : mode === "login"
              ? "Войти в аккаунт"
              : "Создать аккаунт"}
          </button>
        </form>
      </div>
    </div>
  );
};
