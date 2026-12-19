FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS deps
WORKDIR /app
COPY package.json bun.lock ./
COPY packages/ip-service/package.json ./packages/ip-service/
COPY packages/collector/package.json ./packages/collector/
COPY packages/dashboard/package.json ./packages/dashboard/
RUN bun install --frozen-lockfile

FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS prod-deps
WORKDIR /app
COPY package.json bun.lock ./
COPY packages/ip-service/package.json ./packages/ip-service/
COPY packages/collector/package.json ./packages/collector/
COPY packages/dashboard/package.json ./packages/dashboard/
RUN bun install --frozen-lockfile --production --ignore-scripts

FROM deps AS dashboard
WORKDIR /app
COPY packages/dashboard ./packages/dashboard
RUN bun run --cwd packages/dashboard build

FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS runner
WORKDIR /app/packages/ip-service
COPY --from=prod-deps /app/node_modules /app/node_modules
COPY --from=prod-deps /app/packages/ip-service/node_modules ./node_modules
COPY packages/ip-service/src ./src
COPY packages/ip-service/scripts ./scripts
COPY packages/ip-service/package.json ./package.json
COPY packages/ip-service/tsconfig.json ./tsconfig.json
COPY --from=dashboard /app/packages/dashboard/dist /app/packages/dashboard/dist
ENV NODE_ENV=production
ENV PORT=7010
ENV IPDB_DIR=/data
ENV STATE_DIR=/state
ENV DASHBOARD_DIR=/app/packages/dashboard/dist
EXPOSE 7010
CMD ["bun", "run", "src/index.ts"]
