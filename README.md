# Менеджер задач (JS)

[![hexlet-check](https://github.com/sergmit/backend-project-6/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/sergmit/backend-project-6/actions)

На практике узнаете про проектирование баз данных, PaaS, мониторинг ошибок, Vite, ORM, фреймворк Fastify, шаблонизацию и Tailwind CSS.

Учебный проект Хекслета: https://ru.hexlet.io/programs/backend
Как это должно работать: https://files.hexlet.app/a/0rk6cs

[Ссылка на проект](https://backend-project-6-35qw.onrender.com/)


## Стек

- JavaScript

## Установка

<!-- Опишите установку: клонирование, зависимости, переменные окружения -->

```bash
git clone https://github.com/sergmit/backend-project-6.git
cd backend-project-6
```

## Использование

```bash
make setup      # .env, зависимости, сборка ассетов, миграции
make docker-up  # Postgres + приложение + nginx: http://localhost:8080
make test       # тесты (нужен поднятый Postgres)
```

Подключение к Postgres задаётся строкой `DATABASE_URL` — если она задана (в том числе в проверке Хекслета), она имеет приоритет. Иначе используются отдельные переменные `DATABASE_*` из `.env.example`: `DATABASE_HOST` равен `db` (адрес Postgres в docker compose). Если запускаете `npm start` напрямую на хосте, переопределите его в `.env` на `localhost` (для `npm test` это делается автоматически).

Инструменты разработки задаёт `mise.toml`: `mise install` ставит Node 22 и утилиты проверок. Git-хук ставится отдельно командой `make hooks` — он запускает только тесты перед push.

## CI

- `.github/workflows/nodejs.yml` — сборка и тесты с сервисом Postgres, затем сборка Docker-образа без публикации.
- `npm run lint` / `make lint` — ручные проверки (oxlint, oxfmt, а в `make lint` также rumdl, typos, jactionlint, hadolint и knip); в CI линтер не запускается. Для внешних утилит нужен `mise install`.
- `.github/workflows/hexlet-check.yml` — автоматические тесты Хекслета, этот файл нельзя удалять или редактировать.

## Мониторинг ошибок (Sentry)

Ошибки приложения отправляются в проект [Sentry](https://sergey-9x.sentry.io) через официальный SDK `@sentry/node`.

Чтобы включить отправку ошибок:

1. Откройте https://sergey-9x.sentry.io и создайте проект с платформой Node.js (если ещё нет).
2. В настройках проекта откройте **Settings → Client Keys (DSN)** и скопируйте DSN.
3. Пропишите его в `.env`: `SENTRY_DSN=https://<ключ>@<хост>/<id>`.
4. Перезапустите приложение (`make docker-up` или `npm start`).

Пустой `SENTRY_DSN` отключает отправку: в тестах (`NODE_ENV=test`) и локальной разработке без DSN SDK не инициализируется.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
