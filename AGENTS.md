# AGENTS.md

## Project

Hexlet learning project (task manager): Fastify 5 + Drizzle ORM (PostgreSQL) + Eta templates; frontend assets via Vite + Tailwind v4 (+ Bootstrap CSS). Plain JS ESM (`"type": "module"`), Node 22, `// @ts-check` JSDoc — no TypeScript, no typecheck command.

## Commands

- `make setup` — first-time setup: `.env.example` → `.env`, `npm ci`, build Vite assets, apply migrations; fails if Postgres is unreachable
- `make docker-up` — full dev stack: Postgres + node (watch mode) + nginx at http://localhost:8080; also `docker-down` / `docker-logs` / `docker-clean` (`-v` wipes DB volumes)
- `npm run lint` / `make lint` — oxlint + oxfmt (`npm run lint`), plus rumdl, typos, jactionlint, hadolint and `npx knip` in `make lint`. Manual diagnostics only — **not** part of CI. External tools come from `mise.toml` (`mise install`). The codebase is currently oxfmt-formatted and oxlint-clean
- `npm run lint:fix` — `oxfmt && oxlint --fix`; would reformat the whole repo — don't run wholesale unless asked
- `npm test` — Jest (`--runInBand`), tests match `__tests__/**/*.test.js`; requires a running Postgres (globalSetup creates `app_test` and applies migrations). Single test: `npx jest __tests__/some.test.js`
- `npm run build` — Vite bundles `assets/js/main.js` + `assets/css/source.css` into `dist/` as `main.js` / `main.css`; `prebuild` wipes `dist/` first
- `make db-generate` — generate SQL migration in `drizzle/` after editing `server/db/schema.js`
- `make db-migrate` — apply migrations via `scripts/db-migrate.js`
- `npm start` — run server via fastify-cli: `fastify start server/index.js`
- `make hooks` — install the hk git hook (pre-push runs `make test`; no lint hook); needs mise
- `npx knip` — report unused files/dependencies (diagnostic, does not block)

There are no `start-backend` / `start-frontend` Makefile targets — use `make docker-up` or `npm start`. Vite is the real frontend build.

## Architecture

- `server/index.js` — Fastify app factory (default-export plugin, loaded by fastify-cli). Registers: passport form strategy (`server/lib/passportStrategies/`), secure-session (requires `SESSION_KEY`), i18next (lng `ru`, fallback `en`; strings in `server/locales/`), Eta views (`server/views/`, layout `layouts/application.eta`), static files from `dist/` under `/assets/`
- `server/routes/index.js` — add each new route module to the `controllers` array; named routes via fastify-reverse-routes (`app.reverse('name')`, exposed to templates as `route(name)`)
- `routes.md` — registry of all HTTP routes. Whenever routes in `server/routes/` are added, changed, or removed, update `routes.md` accordingly
- Templates receive helpers from `server/helpers/index.js` in the Eta default context; render with `reply.render('view/path', locals)`
- `server/db/` — Drizzle client (pg Pool) in `index.js`, schema in `schema.js` (`users`, `task_statuses`, `labels`, `tasks`, `task_labels` + relations). Env loaded via `process.loadEnvFile()` in try/catch — inside Docker, compose env vars win over `.env`
- `server/lib/secure.cjs` — deliberate CJS island (`.cjs` in an ESM package); passwords are plain SHA-256 hex (curriculum requirement)
- `server/lib/sentry.js` — `setupErrorTracking()` initializes `@sentry/node` for Sentry (project DSN in `SENTRY_DSN`); no-op without DSN and under `NODE_ENV=test`. Fastify errors are captured by the SDK's own diagnostics-channel integration — no custom error handler
- `Dockerfile` — production image: `npm ci`, `npm run build`, startup runs `scripts/db-migrate.js` then `npm start`; `docker-compose.yml` overrides node `command` with `docker/node/entrypoint.sh`
- `docker/node/entrypoint.sh` — dev container boot: waits for Postgres, re-runs `npm ci` if `package-lock.json` hash changed, applies migrations, `vite build` + watch, then fastify in watch mode

## Environment

- `.env` (copy of `.env.example`): `SESSION_KEY` (long hex, cookie encryption) + `DATABASE_HOST/PORT/NAME/USER/PASSWORD`; `DATABASE_HOST=db` targets the compose/Hexlet Postgres service, override with `localhost` for host runs (Jest sets it itself via `__tests__/helpers/env.js`)
- `.env`: `SENTRY_DSN` (project DSN from https://sergey-9x.sentry.io) enables error reporting to Sentry; `SENTRY_ENVIRONMENT` sets the event environment (defaults to `NODE_ENV`); empty DSN disables it
- `.npmrc` sets `legacy-peer-deps=true` (keep it, `npm ci` depends on it) and `node-options=--no-warnings --experimental-vm-modules` for Jest ESM
- `mise.toml` pins Node 22 (same as `.node-version` and Dockerfile) and lists hk/pkl/rumdl/typos/jactionlint/shellcheck/hadolint

## CI

- `.github/workflows/nodejs.yml` — build + tests on a Postgres service, then a Docker image build (`push: false`); lint is intentionally not a CI gate
- `.github/dependabot.yml` (github-actions/npm/docker) + `.github/workflows/dependabot-automerge.yml` from the Hexlet boilerplate
- `.github/workflows/hexlet-check.yml` stays untouched (see Constraints)

## Constraints

- Never delete, edit, or rename `.github/workflows/hexlet-check.yml`, and don't rename the repo — Hexlet auto-tests depend on it (stated in README and the workflow header)
- Don't hand-edit applied migrations in `drizzle/`; change `server/db/schema.js` and run `make db-generate`
