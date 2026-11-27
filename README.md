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

<!-- Добавьте примеры запуска и запись asciinema — именно это смотрит работодатель -->

## Мониторинг ошибок (Bugsink)

В проект встроен self-hosted трекер ошибок [Bugsink](https://www.bugsink.com/) — он совместим с протоколом Sentry, поэтому приложение отправляет ошибки через официальный SDK `@sentry/node`.

Bugsink поднимается вместе с остальным стеком:

```bash
make docker-up
```

Веб-интерфейс доступен на http://localhost:8000 (логин/пароль по умолчанию — `admin` / `admin`, задаются через `BUGSINK_SUPERUSER`).

Чтобы включить отправку ошибок:

1. Откройте http://localhost:8000 и создайте проект.
2. Скопируйте DSN проекта.
3. Пропишите его в `.env`:
   - при запуске в Docker — `SENTRY_DSN=http://<key>@bugsink:8000/1`;
   - при локальном запуске (`npm start`) — `SENTRY_DSN=http://<key>@localhost:8000/1`.
4. Перезапустите приложение.

Пустой `SENTRY_DSN` отключает отправку: в тестах (`NODE_ENV=test`) и локальной разработке без DSN SDK не инициализируется.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
