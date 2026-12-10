# DIFRAT TaskList

Полнофункциональный веб-сервис для управления личными задачами и тегами со статистикой прогресса, фильтром поиска и продакшен-инфраструктурой, защищённой по стандарту **OWASP ASVS Level 2**.

🌐 **Живой стенд:** [https://tasklist.tbhw.ru](https://tasklist.tbhw.ru)

---

## 🛠 Технологический стек

### Backend
* **Python 3.11 / FastAPI** — асинхронный REST API со слоистой архитектурой (`routes -> services -> repositories`)
* **PostgreSQL 16 + SQLAlchemy + Alembic** — реляционная БД, параметризованный ORM и версионирование миграций
* **Pydantic v2 / pydantic-settings** — строгая валидация входящих данных и конфигураций
* **JWT + bcrypt** — stateless-аутентификация и безопасное хэширование паролей
* **Pytest** — интеграционные и модульные автотесты с изолированной тестовой БД

### Frontend
* **React + TypeScript + Vite** — одностраничное приложение (SPA) с типобезопасностью
* **Tailwind CSS** — адаптивный интерфейс со светлой и тёмной темами и виджетом прогресса

### Инфраструктура и безопасность (OWASP ASVS Level 2)
* **Docker & Docker Compose** — контейнеризация всех сервисов с изоляцией портов на `127.0.0.1`
* **Nginx + Let's Encrypt (Certbot)** — обратный прокси, HTTP/2, HSTS, OCSP Stapling, Rate Limiting и строгий `Content-Security-Policy` (CSP)
* **GitHub Actions CI/CD** — автоматический прогон `pytest` на Pull Request и деплой на VPS по SSH-ключу при слиянии в `main`
* **Hardened Linux VPS** — UFW, Fail2ban, SSH-доступ строго по криптографическим ключам и ежедневные автоматические бэкапы PostgreSQL (`pg_dump` + `cron`)

---

## ✨ Ключевые возможности и меры защиты

* **Управление задачами и тегами:** создание, переключение статуса выполнения, удаление, привязка произвольного количества тегов и живая статистика прогресса.
* **Гибкая фильтрация:** поиск по названию (с экранированием спецсимволов `LIKE`), фильтр по статусу (*Все / Активные / Выполненные*) и по тегам.
* **Защита данных и аутентификации:**
  * Полная изоляция данных пользователей на уровне репозиториев (защита от IDOR).
  * Нормализация `email` и защита от Timing Attack при входе.
  * Отключение интерактивной документации (`/docs`, `/redoc`, `/openapi.json`) в продакшен-окружении.
  * Автоматический сброс сессии на клиенте при истечении JWT (`401 Unauthorized`) и обработка ограничений частоты запросов (`429 Too Many Requests`).

---

## 🚀 Быстрый локальный запуск

1. **Клонируйте репозиторий:**
   ```bash
   mkdir opt/tasklist
   cd opt/tasklist
   git clone https://github.com/Difrat/tasklist.git
   ```

2. **Создайте файл `.env` на основе `.env.example`:**
   ```bash
   cp .env.example .env
   ```
   Заполните в `.env` параметры подключения к БД и криптостойкий `SECRET_KEY` (минимум 32 символа):
   ```env
   POSTGRES_USER=tasklist
   POSTGRES_PASSWORD=local_dev_password_123
   POSTGRES_DB=tasklist

   DATABASE_URL=postgresql+psycopg://tasklist:local_dev_password_123@postgres:5432/tasklist
   TEST_DATABASE_URL=postgresql+psycopg://tasklist:local_dev_password_123@postgres:5432/tasklist_test

   SECRET_KEY=your_super_secret_key_at_least_32_characters_long
   ACCESS_TOKEN_EXPIRE_MINUTES=60
   ENVIRONMENT=dev
   ```

3. **Запустите проект в Docker Compose:**
   ```bash
   docker compose up -d --build
   ```

4. **Откройте приложение в браузере:**
   * **Фронтенд:** `http://localhost:5173`
   * **Swagger UI (доступен при `ENVIRONMENT=dev`):** `http://localhost:8000/docs`

---

## 🧪 Запуск автотестов

```bash
docker compose exec postgres psql -U tasklist -d tasklist -c "CREATE DATABASE tasklist_test;"
python -m pytest -v
```

---

## 📄 Лицензия

Проект распространяется в образовательных и портфолио-целях.
