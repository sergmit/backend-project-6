.PHONY: setup prepare install db-migrate db-generate build run hooks knip lint lint-fix test \
	docker-up docker-up-detached docker-down docker-logs docker-clean

setup: prepare install build db-migrate

prepare:
	cp -n .env.example .env || true

install:
	npm ci

db-migrate:
	node scripts/db-migrate.js

db-generate:
	npx drizzle-kit generate

build:
	npm run build

run: build docker-up-detached
	npm start

# mise пока раскатан не везде: хуки ставятся отдельной целью для тех, у кого он есть.
hooks:
	mise exec -- hk install --mise

# Только отчёт, без --fix: находки решает человек.
knip:
	npx knip

lint:
	npm run lint
	rumdl check .
	typos
	jactionlint
	hadolint Dockerfile
	$(MAKE) --no-print-directory knip

lint-fix:
	npm run lint:fix

test:
	npm test -s

docker-up:
	docker compose up --build

docker-up-detached:
	docker compose up -d --build

docker-down:
	docker compose down

docker-logs:
	docker compose logs -f

docker-clean:
	docker compose down -v
