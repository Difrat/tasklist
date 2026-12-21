import React, { useState, useEffect } from "react";
import { api } from "../api";

interface ProfileModalProps {
  isOpen: boolean;
  userEmail?: string;
  onClose: () => void;
  onAccountDeleted: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  userEmail,
  onClose,
  onAccountDeleted,
}) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [showDangerZone, setShowDangerZone] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (newPassword.length < 8) {
      setPasswordStatus({
        type: "error",
        text: "Новый пароль должен содержать минимум 8 символов",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        text: "Новые пароли не совпадают",
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setPasswordStatus({
        type: "success",
        text: "Пароль успешно изменён, токен сессии обновлён",
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setPasswordStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Ошибка при смене пароля",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleDeleteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError(null);

    if (!deletePassword) {
      setDeleteError("Введите текущий пароль для подтверждения");
      return;
    }

    setIsDeleting(true);
    try {
      await api.deleteAccount(deletePassword);
      onAccountDeleted();
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Ошибка удаления аккаунта"
      );
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="matte-card w-full max-w-md rounded-2xl p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Заголовок */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">Личный кабинет</h2>
            {userEmail && (
              <p className="text-xs text-[var(--text-muted)] mt-0.5">{userEmail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="matte-inset w-8 h-8 rounded-xl flex items-center justify-center text-sm text-[var(--text-muted)] hover:text-[var(--itten-terracotta)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Смена пароля */}
        <form onSubmit={handlePasswordSubmit} className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--itten-indigo)]">
            Смена пароля
          </h3>

          <input
            type="password"
            placeholder="Текущий пароль"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="matte-inset w-full px-3.5 py-2 rounded-xl text-sm outline-none"
          />

          <input
            type="password"
            placeholder="Новый пароль (минимум 8 символов)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="matte-inset w-full px-3.5 py-2 rounded-xl text-sm outline-none"
          />

          <input
            type="password"
            placeholder="Повторите новый пароль"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            className="matte-inset w-full px-3.5 py-2 rounded-xl text-sm outline-none"
          />

          {passwordStatus && (
            <p
              className={`text-xs px-3 py-2 rounded-xl font-medium ${
                passwordStatus.type === "success"
                  ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : "bg-rose-500/10 text-[var(--itten-terracotta)]"
              }`}
            >
              {passwordStatus.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isChangingPassword}
            className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[var(--itten-indigo)] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
          >
            {isChangingPassword ? "Сохранение..." : "Обновить пароль"}
          </button>
        </form>

        <div className="border-t border-black/10 dark:border-white/10" />

        {/* Удаление аккаунта */}
        <div>
          {!showDangerZone ? (
            <button
              type="button"
              onClick={() => setShowDangerZone(true)}
              className="text-xs font-medium text-[var(--itten-terracotta)] hover:underline cursor-pointer"
            >
              Удалить аккаунт и все данные...
            </button>
          ) : (
            <form
              onSubmit={handleDeleteSubmit}
              className="space-y-3 p-4 rounded-xl border border-[var(--itten-terracotta)]/30 bg-rose-500/5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--itten-terracotta)]">
                  Удаление аккаунта
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setShowDangerZone(false);
                    setDeletePassword("");
                    setDeleteError(null);
                  }}
                  className="text-xs text-[var(--text-muted)] hover:underline cursor-pointer"
                >
                  Отмена
                </button>
              </div>

              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Это действие необратимо. Все ваши задачи и теги будут безвозвратно удалены.
              </p>

              <input
                type="password"
                placeholder="Подтвердите текущим паролем"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                required
                className="matte-inset w-full px-3.5 py-2 rounded-xl text-sm outline-none"
              />

              {deleteError && (
                <p className="text-xs font-medium text-[var(--itten-terracotta)]">
                  {deleteError}
                </p>
              )}

              <button
                type="submit"
                disabled={isDeleting}
                className="w-full py-2 px-4 rounded-xl text-xs font-semibold text-white bg-[var(--itten-terracotta)] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
              >
                {isDeleting ? "Удаление..." : "Навсегда удалить аккаунт"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
