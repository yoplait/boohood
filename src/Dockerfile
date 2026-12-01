# Multi-stage build for the standalone Next.js server.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json prisma.config.ts ./
COPY prisma ./prisma
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# The Prisma CLI with its full dependency tree, used only to run migrations at start.
FROM node:24-alpine AS migrator
WORKDIR /m
COPY package.json ./app-package.json
RUN PRISMA=$(node -p "require('./app-package.json').devDependencies.prisma") \
 && DOTENV=$(node -p "require('./app-package.json').devDependencies.dotenv") \
 && npm init -y >/dev/null \
 && npm install --omit=dev --no-audit --no-fund "prisma@$PRISMA" "dotenv@$DOTENV"

FROM node:24-alpine AS run
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
RUN addgroup -S app && adduser -S app -G app
COPY --from=migrator --chown=app:app /m/node_modules ./node_modules
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
COPY --from=build --chown=app:app /app/prisma ./prisma
COPY --from=build --chown=app:app /app/prisma.config.ts ./
USER app
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["sh", "-c", "node node_modules/prisma/build/index.js migrate deploy && node server.js"]
