# Echo

Native-hybrid monorepo: IP API (`packages/ip-service/`, Bun/Hono, MMDB/ip2region), admin console (`packages/dashboard/`, Vite/React/`@nocoo/basalt`), DNS collector (`packages/collector/`, Cloudflare Worker + `ECHO` KV), UDP DNS probe (`packages/dns-probe/`, Go/Docker), and SwiftBar helper (`swiftbar/`).
Docs: [README](README.md) · [Docs Index](docs/README.md) · [Testing](docs/05-testing.md) · [DNS Design](docs/07-dns-leak-detection.md) · [Operations](docs/09-operations.md) · [Dashboard](docs/10-dashboard.md) · [Retrospective](Retrospective.md)

## Commands & Pitfalls

- Local dev: `bun run dev` serves IP + console on `:7010` (`echo.dev.hexly.ai`); defaults `STATE_DIR=./state`, `DASHBOARD_DIR=packages/dashboard/dist`.
- IP datasets: dev needs local DBs in `packages/ip-service/data/` or `IPDB_DIR` via `bun run --cwd packages/ip-service ipdb:update` (never committed).
- Package checks: run `typecheck` (`bun check --no-script`), `lint` (`bun lint --no-script --max-warnings=0`), `format` (`bun fmt --check --no-script`), `test:coverage` (`bun test`), `test:e2e` via `--cwd packages/{ip-service,dashboard,collector}` (or root `bun run check`); `collector` uses `cloudflare.config.ts` + `@cloudflare/vite-plugin` (`cf dev`, `cf workers types`, `cf build` → `.cloudflare/output`, `cf deploy --prebuilt --dry-run`), and its typecheck is local-only.
- Hooks & config: Bun 1.5.0 native config lives in root `bunfig.toml` plus per-package `[test]` overrides in `packages/{ip-service,dashboard}/bunfig.toml`; zero-dep Git hooks live in `.githooks/{pre-commit,pre-push}` (`git config core.hooksPath .githooks`).
- Release: authorized releases run `bun run --cwd packages/ip-service release` (`minor`/`major`/`-- --dry-run`); `main` push deploys Docker; verify `/api/live`.

## Invariants

- **Version & runtime**: IP version lives in `packages/ip-service/package.json`; use JSON import attributes (`with { type: "json" }`) and avoid env newlines.
- **IP lookup & data**: Preserve attribution/merging; `?ip=` needs a non-revoked `X-Api-Key` (invalid keys fall back to requester IP); trust proxy headers only.
- **Admin auth & CSRF**: Keys live in `$STATE_DIR/echo.db` (no `ECHO_API_KEY` env); empty `ALLOWED_EMAILS` rejects logins; `Origin` must match `PUBLIC_ORIGIN`.
- **Console routing**: `/admin/*` falls back to `DASHBOARD_DIR/index.html` (404 if unbuilt); `/` stays JSON and unknown `/api/*` return JSON 404.
- **Console structure**: Keep dashboard pages thin; put fetching/derivation in `src/lib` and `src/app/<page>/use-*.ts` for DOM-free unit testing.
- **Liveness & staleness**: Uncached `/api/live` runs a bounded (2,000 ms) local lookup without DB paths/diagnostics; DB >7d old reports `degraded` (503) with `ageDays`. For `/api/live` and monitoring setup, use `system1-live`.
- **Prod deploy & proxy**: jp4 `proxy-caddy` must overwrite `X-Forwarded-For` with `CF-Connecting-IP`; `/data` is RO host DBs, `/state` is RW SQLite.
- **Collector**: `/api/live` checks Worker liveness only (never probes/writes KV); report/read routes are unauth with token dedupe and 300s KV TTL.
- **DNS probe**: UDP-only Go/Docker service on jp2 `:53`; changing its IP requires updating `ns1` A record & Uptime Kuma ([Ops](docs/09-operations.md)).
- **Local-only test isolation**: Worker tests use local Miniflare with per-run state and `_test_marker`; DNS tests use a local receiver, never jp2 UDP `:53`.

## Quality Exceptions

Follows `system1-quality` ([quality-slots.yml](.github/workflows/quality-slots.yml); `quality / Z1: Gate` required on `main`, Docker CD `D1`–`D5` via [pipeline.yml](.github/workflows/pipeline.yml)).

- `L2 Runtime`: `N/A` (covered by `L1`/`L3`); `P1 Package`: `N/A` (private monorepo).
- `L1` runs `bun test --coverage` via `base-ci` `bun-test` (`lcov_gate.ts`) enforcing aggregate >=90% lines/functions on `ip-service` (excl. `index.ts`/`ipProvider.ts`/`version.ts`) and `dashboard` (excl. `tests/unit/setup.ts`/`src/components/**`/`src/app/**/*.tsx`/`src/main.tsx`); `source-globs` is omitted because L3/L4-only files sit outside L1, and Bun LCOV emits no `BRF/BRH` branch records.
- `S2` (`bun lint` / `bun fmt`) replaces Biome without `css/*`, `html/*`, `performance/noDelete`, or `security/noSecrets` rules (`G1` `gitleaks` covers secrets); `[fmt].ignorePatterns` excludes Markdown, TOML, YAML, `bun.lock`, workflows, coverage, dist, data, and `.cloudflare`.
- `Collector` checks, Go `dns-probe` tests/OSV, `SwiftBar` coverage, and DNS/client E2E are `planned`; signed-in avatar and docs alignment are `manual`.

## Resources & Isolation

| Lane | Endpoint / State | Boundary |
| --- | --- | --- |
| Dev (IP + Console) | `127.0.0.1:7010` (`https://echo.dev.hexly.ai`), `data/`, `./state`, `packages/dashboard/dist` | Single port matching prod; free `:7010` first; preserve daily data |
| Tests (`L3` / `L4`) | Random local ports, temp `STATE_DIR`/`SPOOL_DIR`/`IPDB_DIR` (synthetic XDB/MMDB) & temp dist | Isolated per run; verifies instance ID & stops server before cleanup |
| Collector dev | Local `cf dev` / Miniflare `ECHO` KV (`cloudflare.config.ts`, `.cloudflare/`) | Local only; per-run `_test_marker` wiring is `planned` |
| Prod | `https://echo.nocoo.cloud` (jp4), `echo-collector.worker.hexly.ai`, jp2 UDP `:53` | Never target in automated tests; read-only unless deploy authorized |
