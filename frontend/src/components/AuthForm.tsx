import { useState, type FormEvent } from "react";
import { api, setStoredToken } from "../api";
import type { User } from "../types";
import { DifratLogo } from "./DifratLogo";
import { ThemeToggle } from "./ThemeToggle";

interface AuthFormProps {
  onSuccess: (user: User) => void;
  dark: boolean;
  onToggleTheme: () => void;
}

export function AuthForm({ onSuccess, dark, onToggleTheme }: AuthFormProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === "register") {
        await api.register(email, password);
      }
      const tokenData = await api.login(email, password);
      setStoredToken(tokenData.access_token);
      const user = await api.getMe();
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Не удалось выполнить вход");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="matte-card w-full max-w-md rounded-2xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <DifratLogo size={46} />
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
        </div>

        {/* Переключатель Вход / Регистрация */}
        <div className="matte-inset grid grid-cols-2 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              mode === "login"
                ? "bg-[var(--itten-sage)] text-white shadow-sm"
                : "text-[var(--text-muted)]"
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
            className={`py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              mode === "register"
                ? "bg-[var(--itten-plum)] text-white shadow-sm"
                : "text-[var(--text-muted)]"
            }`}
          >
            Регистрация
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@example.com"
              className="matte-inset w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[var(--itten-sage)]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Пароль
            </label>
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="matte-inset w-full px-4 py-2.5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-[var(--itten-sage)]"
            />
          </div>

          {error && (
            <div className="p-3 rounded-xl text-sm text-white bg-[var(--itten-terracotta)]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl font-semibold text-white bg-[var(--itten-terracotta)] hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
          >
            {loading
              ? "Загрузка..."
              : mode === "login"
              ? "Войти в аккаунт"
              : "Создать аккаунт"}
          </button>
        </form>
      </div>
    </div>
  );
}
