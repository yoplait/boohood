# BooHood — development commands. Run `make` or `make help` to list them.
# The application lives in src/. Works with the GNU make 3.81 bundled with macOS.

APP     := src
PORT    ?= 3000
URL     := http://localhost:$(PORT)
RUN     := .run
PIDFILE := $(RUN)/dev.pid
LOG     := $(RUN)/dev.log
COMPOSE := docker compose -f $(APP)/docker-compose.yml

.DEFAULT_GOAL := help
PROD_ENV := $(APP)/.env.production

.PHONY: help setup install env db-up db-down db-status migrate seed test-db \
        prod-migrate prod-seed prod-check changelog bump release \
        start stop restart status logs dev \
        test test-unit test-docs test-e2e lint typecheck check build \
        docker-build docker-run screenshots clean

help: ## Show this help
	@echo "BooHood — make targets (app in $(APP)/, default PORT=$(PORT))"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "}; {printf "  \033[33m%-13s\033[0m %s\n", $$1, $$2}'
	@echo ""
	@echo "Examples: make setup   make start   make start PORT=3100   make stop"

# ---------------------------------------------------------------- setup

setup: install env db-up migrate test-db seed ## First-time setup: deps, .env, database, migrations, demo data
	@echo ""
	@echo "Ready. Run 'make start' and open $(URL)"

install: ## Install npm dependencies (npm ci)
	cd $(APP) && npm ci

env: ## Create src/.env from the example if it does not exist
	@if [ -f $(APP)/.env ]; then echo "$(APP)/.env already exists"; \
	 else cp $(APP)/.env.example $(APP)/.env && echo "Created $(APP)/.env. Set DEMO_PASSWORD before seeding."; fi

# ---------------------------------------------------------------- database

db-up: ## Start PostgreSQL in Docker and wait until it is healthy
	$(COMPOSE) up -d --wait db

db-down: ## Stop PostgreSQL (data is kept)
	$(COMPOSE) stop db

db-status: ## Show the database container
	$(COMPOSE) ps

migrate: ## Apply database migrations
	cd $(APP) && npx prisma migrate deploy

seed: ## Load synthetic demo data (needs DEMO_PASSWORD in src/.env)
	cd $(APP) && npx prisma db seed

test-db: ## Create and migrate the separate test database
	cd $(APP) && npm run db:test:prepare

# ---------------------------------------------------------------- run

start: db-up ## Start database and dev server in the background
	@mkdir -p $(RUN)
	@if [ -f $(PIDFILE) ] && kill -0 $$(cat $(PIDFILE)) 2>/dev/null; then \
	 echo "Already running (PID $$(cat $(PIDFILE))) at $(URL)"; exit 0; fi; \
	 if nc -z localhost $(PORT) 2>/dev/null; then \
	 echo "Port $(PORT) is in use by another program. Try: make start PORT=3100"; exit 1; fi; \
	 cd $(APP) && APP_URL=$(URL) nohup node node_modules/next/dist/bin/next dev -p $(PORT) > ../$(LOG) 2>&1 & \
	 echo $$! > $(PIDFILE); \
	 printf "Starting BooHood on $(URL) "; \
	 for i in $$(seq 1 60); do \
	 if curl -fs $(URL)/api/health > /dev/null 2>&1; then echo " ready."; exit 0; fi; \
	 printf "."; sleep 1; done; \
	 echo " not ready after 60 s. See $(LOG)"; exit 1

stop: ## Stop the dev server and the database
	@if [ -f $(PIDFILE) ]; then \
	 PID=$$(cat $(PIDFILE)); \
	 if kill -0 $$PID 2>/dev/null; then pkill -TERM -P $$PID 2>/dev/null; kill $$PID; echo "Dev server stopped (PID $$PID)"; \
	 else echo "Dev server was not running"; fi; \
	 rm -f $(PIDFILE); \
	 else echo "Dev server was not started with make"; fi
	@$(COMPOSE) stop db

restart: stop start ## Stop and start again

status: ## Show dev server, health check and database status
	@if [ -f $(PIDFILE) ] && kill -0 $$(cat $(PIDFILE)) 2>/dev/null; then \
	 echo "Dev server: running (PID $$(cat $(PIDFILE))) at $(URL)"; else echo "Dev server: stopped"; fi
	@printf "Health:     "; curl -fs -m 5 $(URL)/api/health || echo "unreachable"; echo
	@$(COMPOSE) ps --format "Database:   {{.Name}} {{.Status}}" 2>/dev/null || echo "Database:   unknown"

logs: ## Follow the dev server log
	@tail -f $(LOG)

dev: db-up ## Run the dev server in the foreground (Ctrl-C to stop)
	cd $(APP) && APP_URL=$(URL) npx next dev -p $(PORT)

# ---------------------------------------------------------------- quality

test: db-up test-db ## Unit, integration and property-based tests
	cd $(APP) && npm test

test-unit: ## Unit tests only (no database needed)
	cd $(APP) && npm run test:unit

test-docs: ## Check documentation links and English/Spanish pairs
	cd $(APP) && npx vitest run tests/unit/docs.test.ts

test-e2e: db-up ## Playwright mobile end-to-end tests (port 3100)
	cd $(APP) && npm run test:e2e

lint: ## ESLint
	cd $(APP) && npm run lint

typecheck: ## TypeScript type check
	cd $(APP) && npm run typecheck

check: lint typecheck test ## Lint, type check and tests

build: ## Production build
	cd $(APP) && npm run build

# ---------------------------------------------------------------- docker and docs

docker-build: ## Build the production Docker image (boohood:local)
	docker build -t boohood:local $(APP)

docker-run: db-up ## Run the production image on port 3200 against the local database
	docker run --rm --name boohood-local --network boohood_default -p 3200:3000 \
	 -e DATABASE_URL="postgresql://boohood:boohood_local_only@db:5432/boohood?schema=public" \
	 -e APP_URL=http://localhost:3200 boohood:local

screenshots: ## Capture docs/screenshots from the running app (needs make start and seed)
	cd $(APP) && set -a && . ./.env && set +a && BASE_URL=$(URL) node scripts/screenshots.mjs

# ---------------------------------------------------------------- production (Neon + Vercel)
# Values come from src/.env.production (git-ignored). See docs/deploy-vercel.md.

prod-migrate: ## Apply migrations to the production database (uses DIRECT_DATABASE_URL)
	@test -f $(PROD_ENV) || { echo "Missing $(PROD_ENV). See docs/deploy-vercel.md"; exit 1; }
	cd $(APP) && set -a && . ./.env.production && set +a && \
	  DATABASE_URL="$${DIRECT_DATABASE_URL:-$${DATABASE_URL_UNPOOLED:-$$DATABASE_URL}}" npx prisma migrate deploy

prod-seed: ## Load demo data into production (asks first; replaces demo accounts only)
	@test -f $(PROD_ENV) || { echo "Missing $(PROD_ENV). See docs/deploy-vercel.md"; exit 1; }
	@printf "Replace the demo accounts in the PRODUCTION database? [y/N] "; read a; [ "$$a" = "y" ] || { echo "Cancelled"; exit 1; }
	cd $(APP) && set -a && . ./.env.production && set +a && \
	  NODE_ENV=production ALLOW_DEMO_SEED=1 DATABASE_URL="$${DIRECT_DATABASE_URL:-$${DATABASE_URL_UNPOOLED:-$$DATABASE_URL}}" npx prisma db seed

prod-check: ## Check the deployed app: make prod-check DEPLOY_URL=https://boohood.faresoft.tech
	@curl -fsS -m 15 $(DEPLOY_URL)/api/health && echo "" && \
	  printf "Landing: " && curl -s -o /dev/null -w "%{http_code}\n" -m 15 $(DEPLOY_URL)/ && \
	  printf "Unknown pass page: " && (curl -s -m 15 $(DEPLOY_URL)/join/not-a-pass | grep -q "not recognized" && echo ok || echo FAIL)

# ---------------------------------------------------------------- releases (see RELEASING.md)

VERSION_FILE := VERSION
CUR_VERSION  := $(shell tr -d '[:space:]' < $(VERSION_FILE) 2>/dev/null)

changelog: ## Regenerate CHANGELOG.md from git history (Conventional Commits)
	python3 $(APP)/scripts/generate_changelog.py

bump: ## Set the next version: make bump PART=patch|minor|major (commits VERSION)
	@case "$(PART)" in patch|minor|major) ;; *) echo "Use PART=patch, minor or major"; exit 1;; esac
	@NEW=$$(echo "$(CUR_VERSION)" | awk -F. -v p="$(PART)" '{ if (p=="major") {$$1++;$$2=0;$$3=0} else if (p=="minor") {$$2++;$$3=0} else {$$3++}; print $$1"."$$2"."$$3 }'); \
	  echo "$$NEW" > $(VERSION_FILE); git add $(VERSION_FILE); \
	  git commit -q -m "chore(release): bump version to $$NEW" && echo "VERSION: $(CUR_VERSION) -> $$NEW"

release: ## Tag v$(VERSION) on a clean, up-to-date main (local only; prints push commands)
	@test "$$(git branch --show-current)" = "main" || { echo "Releases are tagged from main"; exit 1; }
	@test -z "$$(git status --porcelain)" || { echo "Working tree is not clean"; exit 1; }
	@! git rev-parse -q --verify "refs/tags/v$(CUR_VERSION)" >/dev/null || { echo "Tag v$(CUR_VERSION) already exists. Run: make bump PART=..."; exit 1; }
	@python3 $(APP)/scripts/generate_changelog.py >/dev/null
	@git tag -a "v$(CUR_VERSION)" -m "v$(CUR_VERSION)"
	@python3 $(APP)/scripts/generate_changelog.py >/dev/null
	@if ! git diff --quiet -- CHANGELOG.md; then \
	  git tag -d "v$(CUR_VERSION)" >/dev/null; git add CHANGELOG.md; \
	  git commit -q -m "chore(changelog): update autogenerated changelog for v$(CUR_VERSION) [skip ci]"; \
	  git tag -a "v$(CUR_VERSION)" -m "v$(CUR_VERSION)"; fi
	@echo "Tagged v$(CUR_VERSION) on $$(git rev-parse --short HEAD). Publish with:"
	@echo "  git push origin main"
	@echo "  git push origin v$(CUR_VERSION)"
	@echo "Then bump the next version: make bump PART=patch|minor|major"

clean: ## Remove build output and test reports (keeps data and dependencies)
	rm -rf $(APP)/.next $(APP)/test-results $(APP)/playwright-report $(APP)/tsconfig.tsbuildinfo
