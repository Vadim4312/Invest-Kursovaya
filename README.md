Вот как его запустить

Инструкция по запуску проекта

  1. Запуск базы данных (PostgreSQL)

  cd /Users/sasha/repositories/vadim
  docker-compose up -d

  Это запустит PostgreSQL на порту 5432 с базой данных investtracker.

  2. Запуск бэкенда (FastAPI)

  cd /Users/sasha/repositories/vadim/backend

  # Создание виртуального окружения (если ещё не создано)
  python -m venv venv

  # Активация виртуального окружения
  .\venv\Scripts\activate

  # Установка зависимостей
  pip install -r requirements.txt

  # Применение миграций базы данных
  alembic upgrade head

  # Заполнение тестовыми данными (опционально)
  python seed.py

  # Запуск сервера
  uvicorn app.main:app --host 0.0.0.0 --port 8000

  Бэкенд будет доступен на http://localhost:8000

  3. Запуск фронтенда (React + Vite)

  cd /Users/sasha/repositories/vadim/frontend

  # Установка зависимостей
  npm install

  # Запуск dev-сервера
  npm run dev

  Фронтенд будет доступен на http://localhost:5173

  ---
  Тестовые пользователи (после запуска seed.py)

  | Email            | Пароль      |
  |------------------|-------------|
  | test@example.com | password123 |
  | demo@example.com | password123 |

  ---
  Остановка

  # Остановить PostgreSQL
  cd /Users/sasha/repositories/vadim
  docker-compose down

  # Остановить бэкенд и фронтенд - просто нажми Ctrl+C в терминалах
