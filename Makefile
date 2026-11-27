.PHONY: setup prepare install db-migrate db-generate build run lint lint-fix test \
	docker-up docker-up-detached docker-down docker-logs docker-clean

setup: prepare install db-migrate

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

lint:
	npm run lint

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
