FROM oven/bun:1.5.0@sha256:01967713f1169462f5d7a800801b3371a1061262bb44b9425a9049cee5d8eed8 AS deps
ARG BUN_CONFIG_REGISTRY
WORKDIR /app
COPY package.json bun.lock ./
COPY packages/ip-service/package.json ./packages/ip-service/
COPY packages/collector/package.json ./packages/collector/
COPY packages/dashboard/package.json ./packages/dashboard/
RUN bun install --frozen-lockfile

FROM deps AS dashboard
WORKDIR /app
COPY packages/dashboard ./packages/dashboard
RUN bun run --cwd packages/dashboard build

FROM deps AS builder
WORKDIR /app
COPY packages/ip-service ./packages/ip-service
RUN mkdir -p /out && \
    bun build --compile --aot --trim \
      --no-compile-autoload-dotenv \
      --no-compile-autoload-bunfig \
      packages/ip-service/src/container-main.ts \
      --outfile /out/echo

FROM gcr.io/distroless/cc-debian12:nonroot@sha256:9dac0a79194e45a7da0158a9c6da57b217585af0786db3845d1f0ec1a0dd182f AS runner
WORKDIR /app
COPY --from=builder /out/echo /app/echo
COPY --from=dashboard /app/packages/dashboard/dist /app/packages/dashboard/dist
ENV NODE_ENV=production \
    PORT=7010 \
    IPDB_DIR=/data \
    STATE_DIR=/state \
    DASHBOARD_DIR=/app/packages/dashboard/dist
USER 1000:1000
EXPOSE 7010
ENTRYPOINT ["/app/echo"]
