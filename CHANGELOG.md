# Changelog

## [v2.1.39] - 2027-01-02

### Changed
- Upgrade @nocoo/basalt to ^3.10.5 and polish mobile Safari shell (#450)
- Bump ws from 8.23.1 to 8.23.4 (#446)

## [v2.1.38] - 2026-12-29

### Fixed
- Align `/api/live` with `system1-live`: emit plain `X.Y.Z` version without `v` prefix, add shared 2,000 ms deadline, use `down`/`degraded` unhealthy statuses with `checks` and `console.error`, and add `charset=utf-8`, `nosniff`, and `noindex` headers on `ip-service` and `collector`.

## [v2.1.37] - 2026-12-27

### Changed
- Switch to bun aot distroless
- Use xdb vector index
- Normalize page spacing, banners, attached tables, and danger tokens
- Migrate visual badges, progress bar, and card spacing to Basalt 3.10 primitives
- Normalize basalt shell, forwardRef link adapter, and semantic tones
- Bump @nocoo/basalt to ^3.10.0
- Bump @nocoo/basalt to ^3.8.0
- Bump base-ci to v2026.29

### Fixed
- Bump vulnerable hono/es-toolkit for G2 OSV check

## [v2.1.36] - 2026-12-20

### Changed
- Upgrade `@nocoo/basalt` to `^3.7.0`, remove the `[data-slot="sheet-close"]` CSS hide hack, replace `PersistedSidebarProvider` with `<SidebarProvider storageKey="echo:sidebar-collapsed">` (removing the redundant inner provider in `SidebarDrawer`), and adopt structured `SidebarItem` rows.

## [v2.1.35] - 2026-12-19

### Changed
- Migrate to Bun 1.5.0 native test, lint, format, and typecheck toolchain, replacing Vitest, Biome, TypeScript 7, and Husky with `bunfig.toml` and `.githooks/`.
- Bump `nocoo/base-ci` to `v2026.28` (`75d55d9`) in `pipeline.yml` and `quality-slots.yml`.
- Bump `packages/ip-service/Dockerfile` base images to `oven/bun:1.5.0`.

## [v2.1.34] - 2026-12-18

### Changed
- Bump `nocoo/base-ci` to `v2026.27` (`a8a3184`) and Node.js to `26.15.1` (CVE-2026-143945).

## [v2.1.33] - 2026-12-18

### Changed
- Simplify login badge card

## [v2.1.32] - 2026-12-18

### Changed
- Adopt basalt login-badge component
- Upgrade semver to 7.8.6
- Upgrade @types/react to 19.3.4
- Upgrade @biomejs/biome to 2.6.11
- Upgrade jsdom to 31.3.0
- Upgrade @playwright/test to 1.66.0
- Upgrade cf to 1.1.0
- Upgrade @cloudflare/vite-plugin 2.0.3
- Upgrade vite to 8.4.2
- Upgrade react-router to 8.5.4
- Upgrade lru-cache to 11.6.0
- Upgrade ip2region.js to 3.2.2
- Upgrade jose to 6.3.1
- Migrate from wrangler to cf cli 1.0
- Normalize agents.md to v3
- Update broken workflow links to pipeline.yml
- Upgrade wrangler to 4.171.0 (#413)
- Upgrade @playwright/test to 1.65.2 (#412)
- Upgrade vite to 8.4.1 and @vitejs/plugin-react to 6.3.1 (#417, #415)
- Upgrade maxmind to 5.1.1 (#416)
- Upgrade @biomejs/biome to 2.6.10 (#418)
- Upgrade lru-cache to 11.5.4 (#409)
- Upgrade vite to 8.4.0 (#406)
- Upgrade vitest and @vitest/coverage-v8 to 5.1.2 (#404, #405)
- Upgrade react-router to 8.5.3 (#403)
- Upgrade hono to 4.13.23 (#402)
- Upgrade @types/react to 19.3.3 (#401)
- Upgrade @biomejs/biome to 2.6.9 (#400)
- Upgrade wrangler to 4.169.1 (#392)
- Upgrade @cloudflare/workers-types to 5.20261129.1 (#377)
- Upgrade @nocoo/basalt to 3.6.3
- Migrate to zero-secret Tailscale SSH and production environment
- Align coverage exclusions and 90/85 thresholds
- Enable PR concurrency cancellation and upgrade base-ci to v2026.25
- Use prod-deps for ip-service runner and tighten .dockerignore
- Migrate to unified pipeline.yml (base-ci v2026.24)
- Upgrade base-ci to v2026.20 (ldd-aware setup-playwright)
- Bump base-ci pins to v2026.19
- Bump base-ci to v2026.18 and adopt setup-playwright and z1-gate
- Move L2 IP E2E to L3, exclude Views, and set 80% L1 floor
- Align workflows with base-ci v2026.17
- Enforce allowOnly and passWithNoTests false in L1 vitest config
- Upgrade @nocoo/basalt to 3.6.0
- Bump jose to 6.2.18 (#397)
- Bump vitest to 5.1.1 (#396)
- Bump react-router to 8.5.2 (#395)
- Bump @vitest/coverage-v8 to 5.1.1 (#394)
- Bump hono to 4.13.19 (#391)
- Bump @biomejs/biome to 2.6.8 (#390)
- Bump @playwright/test to 1.65.1 (#387)
- Bump maxmind to 5.1.0 (#384)
- Bump base-ci to v2026.16
- Normalize AGENTS.md to system1 v2 standard

### Fixed
- Bump ws override to ^8.23.1 for GHSA-37g9-w4hg-h9qr
- Pass --ignore-scripts to prod-deps install to skip husky
- Hide duplicate sheet close button in SidebarDrawer
- Dedupe basalt in vitest and wrap mobile sidebar in provider

## [v2.1.31] - 2026-11-20

### Changed
- Upgrade `@nocoo/basalt` to `^3.5.1` and drop `lucide-react` in favor of `@nocoo/basalt/icons`
- Migrate `StatCard` to `@nocoo/basalt/components/stat-card`, adopt 2-line Basalt CSS, and align sidebar default width (`240px`)

## [v2.1.30] - 2026-11-10

## [v2.1.29] - 2026-11-08

### Added
- Explain a loopback or private result

### Changed
- Add a local compose that reuses the production image

## [v2.1.28] - 2026-11-07

### Added
- Open on the caller's own address

## [v2.1.27] - 2026-11-07

### Fixed
- Align the lookup cards and colour the summary chips

## [v2.1.26] - 2026-11-07

### Added
- Apply the visual language to the console pages
- Add the shared visual language

### Fixed
- Separate provider outcomes, fix contrast and density
- Make the freshness bar mean freshness

## [v2.1.25] - 2026-11-07

### Fixed
- Normalise the 0 placeholder to an empty field

## [v2.1.24] - 2026-11-07

### Added
- Rebuild the sign-in page as the standard badge card

## [v2.1.23] - 2026-11-07

### Added
- Align the shell with the Basalt contracts
- Generate the Echo mark and read the version at build time
- Log why a callback is rejected
- Serve the console from the IP service on one port
- Ship the dashboard in the image and mount state
- Build the five admin console pages
- Serve the dashboard build from the ip service
- Add the console backend and dashboard scaffold
- Report data age in days and go outdated past a week
- Expose database refresh time
- Replace Vercel with jp4 Docker and host-side IP database refresh

### Changed
- Display the product name in lower case
- Verify the console without shell-escaped quotes
- Smoke the console in the container and at the edge
- Reflect the image build and the wider dashboard gate
- Tie PUBLIC_ORIGIN to the origin used in the browser
- Record the admin console status
- Record the dashboard dev port in the isolation table
- Cover the admin boundary over real http
- Describe the admin console and the new api key model
- Gate the dashboard with the same L1 checks as the IP service
- Plan the Vite + Basalt management console
- Point the image manifest at packages/ip-service/Dockerfile
- Join the tailnet before SSH and pass Tailscale federation secrets
- Bump wrangler 4.152.0 → 4.156.2
- Bump @biomejs/biome 2.6.3 → 2.6.4

### Fixed
- Bind the drawer to its sheet and tooltip the theme toggle
- Match routes exactly and give each page its own skeleton
- Bind the global fetch before storing it
- Run the console container as the configured uid so sqlite is writable
- Judge per-file staleness on elapsed time and keep dist out of the build context
- Guard the console and gate the key dialog
- Tighten session, oauth and freshness rules
- Render the collapsed rail with icon items and tooltips

### Removed
- Drop the remaining Vercel configuration

## [v2.1.22] - 2026-11-03

## [v2.1.21] - 2026-11-02

## [v2.1.20] - 2026-10-26

### Changed
- Release v2.1.19
- Override undici 7.29.1 → 7.30.1 (security)
- Bump wrangler 4.151.3 → 4.152.0
- Bump @cloudflare/workers-types 5.20261019.1 → 5.20261024.1
- Bump @biomejs/biome 2.5.15 → 2.6.3
- Pin node 22.23.4 in release
- Re-pin base-ci to ac635753
- Patch vite override 8.0.16 -> 8.1.6
- Bump vitest and @vitest/coverage-v8 5.0.4 -> 5.0.5
- Bump wrangler 4.150.0 -> 4.151.3
- Bump @cloudflare/workers-types 5.20261013.1 -> 5.20261019.1

## [v2.1.18] - 2026-10-21

### Changed
- Bump @cloudflare/workers-types 5.20261013.1 -> 5.20261019.1
- Bump wrangler 4.150.0 -> 4.151.3
- Bump vitest and @vitest/coverage-v8 5.0.4 -> 5.0.5
- Patch vite override 8.0.16 -> 8.1.6

## [v2.1.17] - 2026-10-19

### Changed
- Upgrade base-ci to v2026.9
- Release v2.1.16
- Bump @cloudflare/workers-types 5.20261012.1 -> 5.20261013.1
- Bump wrangler 4.149.0 -> 4.150.0
- Restore unrelated bun types lock entries
- Upgrade wrangler to 4.149.0 (#335)
- Upgrade vitest to 5.0.4 (#334)
- Upgrade hono to 4.13.13 (#333)
- Upgrade @vitest/coverage-v8 to 5.0.4 (#332)
- Upgrade @cloudflare/workers-types to 5.20261012.1 (#331)

## [v2.1.15] - 2026-10-12

### Changed
- Patch source-map-js (#329)
- Patch sharp (#328)

## [v2.1.14] - 2026-10-05

### Changed
- Bump biome (#326)

### Fixed
- Honor absolute ip database directories
- Resolve isolated ipdb verification paths
- Retain baseline bun type lock
- Patch undici 7.x (#325)

## [v2.1.13] - 2026-09-28

### Changed
- Upgrade wrangler to 4.136.3 (#323)
- Upgrade @cloudflare/workers-types to 5.20260922.1 (#322)
- Migrate claude handbook to agents.md
- Upgrade wrangler to 4.136.1 (#320)
- Upgrade @cloudflare/workers-types to 5.20260921.1 (#319)

## [v2.1.12] - 2026-09-21

### Added
- Expose public versioned live endpoint

### Changed
- Update workers-types
- Update wrangler
- Update lru-cache
- Align biome schema
- Update biome
- Standardize agent handbook and retrospective
- Update hono
- Align vitest 5.0.1
- Bump workers types to 5.20260914.1
- Bump wrangler to 4.131.2

### Fixed
- Disable worker default and preview urls

## [v2.1.11] - 2026-09-14

### Changed
- Bump wrangler to 4.131.1
- Bump biome to 2.5.13
- Bump wrangler to 4.131.0
- Bump yaml to 2.9.1
- Update cloudflare workers types
- Migrate CI and release workflows to base-ci quality and release-source

### Fixed
- Verify echo release with source version
- Release only after successful tag ci

## [v2.1.10] - 2026-09-11

### Added
- Adopt echo object logo

### Changed
- Bump wrangler to 4.130.0
- Upgrade Cloudflare workers types
- Refresh bilingual project readmes
- Bump wrangler to 4.129.1
- Bump workers-types to 5.20260907.1

### Fixed
- Verify IP database availability in live checks
- Upgrade sharp to 0.35.4
- Use countryCode for SwiftBar flag emoji
- Run workspace checks before pushing

## [v2.1.9] - 2026-09-07

### Changed
- Bump workers-types to 5.20260906.1
- Bump wrangler and workers-types
- Bump hono to 4.13.7
- Bump vitest to 5.0.0
- Bump biome to 2.5.12
- Bump biome to 2.5.11
- Bump workers-types to 5.20260831.1
- Bump wrangler to 4.127.1
- Bump hono to 4.13.5

## [v2.1.8] - 2026-08-31

### Changed
- Bump hono 4.13.3 → 4.13.4

## [v2.1.7] - 2026-08-24

### Changed
- Bump workers-types 5.20260822.1 → 5.20260823.1
- Bump workers-types 5.20260821.1 → 5.20260822.1
- Bump @biomejs/biome 2.5.9 → 2.5.10
- Bump wrangler 4.124.0 → 4.125.0
- Bump workers-types 5.20260820.1 → 5.20260821.1
- Bump workers-types 5.20260819.1 → 5.20260820.1 (#220)
- Bump vitest and coverage-v8 to 4.1.11
- Bump workers-types 5.20260818.1 → 5.20260819.1
- Bump wrangler to 4.124.0
- Bump hono 4.13.2 → 4.13.3
- Bump @cloudflare/workers-types 5.20260817.1 → 5.20260818.1
- Bump @biomejs/biome 2.5.8 → 2.5.9
- Bump workers types to 5.20260817.1

## [v2.1.6] - 2026-08-17

### Changed
- Bump wrangler to 4.123.0
- Bump hono to 4.13.2
- Bump golang.org/x/mod to v0.40.0
- Bump workers types to 5.20260814.1
- Bump workers types to 5.20260813.1
- Bump wrangler to 4.122.0
- Bump wrangler to 4.121.0
- Bump workers types to 5.20260812.1
- Bump @biomejs/biome 2.5.7 → 2.5.8
- Bump wrangler to 4.120.1
- Bump workers types to 5.20260811.1

## [v2.1.5] - 2026-08-10

### Changed
- Bump workers types to 5.20260810.1
- Bump workers types to 5.20260809.1
- Bump workers types to 5.20260808.1
- Bump wrangler to 4.120.0
- Bump hono 4.13.0 to 4.13.1
- Upgrade ip-service to TypeScript 7.0.2
- Bump wrangler to 4.119.0
- Bump biome 2.5.6 to 2.5.7
- Bump workers types to 5.20260804.1
- Bump hono 4.12.34 to 4.13.0
- Pin undici override → ^7.29.0 (GHSA-4cwx-7wf7-3272)
- Bump ip-service hono 4.12.33 → 4.13.0 (GHSA-8j4g-w8fx-2239)
- Bump collector wrangler 4.116.0 → 4.118.0
- Bump collector @cloudflare/workers-types 5.20260730.1 → 5.20260801.1
- Bump ip-service hono 4.12.32 → 4.12.33
- Bump ip-service maxmind 5.0.6 → 5.0.7

### Fixed
- Secure nanoid transitive dependency
- Isolate TypeScript 7 from Vercel builder

## [v2.1.4] - 2026-08-03

### Changed
- Bump collector wrangler 4.113.0 → 4.116.0
- Bump ip-service mmdb-lib 3.0.2 → 3.0.3
- Bump ip-service hono 4.12.31 → 4.12.32
- Bump collector @cloudflare/workers-types 5.20260722.1 → 5.20260730.1
- Bump @biomejs/biome 2.5.5 → 2.5.6

## [v2.1.3] - 2026-07-27

### Changed
- Add root postcss ^8.5.18 override to fix GHSA-r28c-9q8g-f849
- Bump @cloudflare/workers-types 5.20260721.1 → 5.20260722.1 in collector (#146)
- Bump dns-probe golang.org/x/net 0.55.0 → 0.56.0
- Add sharp ^0.35.3 override to fix GHSA-f88m-g3jw-g9cj
- Bump collector wrangler 4.112→4.113 and @cloudflare/workers-types 5.20260719.1→5.20260721.1
- Bump @biomejs/biome 2.5.4 → 2.5.5

## [v2.1.2] - 2026-07-21

### Fixed
- Revert ip-service to typescript 6.0.3 for vercel builder

## [v2.1.1] - 2026-07-20

### Fixed
- Install @typescript/native-preview to unblock vercel

## [v2.1.0] - 2026-07-20

### Changed
- Replace eslint with biome
- Unify typescript to 7.0.2 across all packages
- Scope biome check to packages

### Fixed
- Enable biome noUnusedExpressions
- Fail biome lint on warnings

## [v2.0.11] - 2026-07-20

### Changed
- Bump typescript ^6.0.3 → ^7.0.2 in collector
- Bump @cloudflare/workers-types 5.20260718.1 → 5.20260719.1 in collector
- Bump @cloudflare/workers-types 5.20260717.1 → 5.20260718.1 in collector
- Bump hono 4.12.30 → 4.12.31 in ip-service
- Bump wrangler 4.111.0 → 4.112.0 in collector
- Bump @cloudflare/workers-types 5.20260716.1 → 5.20260717.1 in collector
- Parse release.yml with yaml, cover named/chained/block-scalar steps
- Guard weekly-bump against reintroducing `bun install`
- Bump @cloudflare/workers-types 5.20260715.1 → 5.20260716.1 in collector
- Bump wrangler 4.110.0 → 4.111.0 in collector
- Bump @cloudflare/workers-types 5.20260713.1 → 5.20260715.1 in collector
- Bump @cloudflare/workers-types 5.20260712.1 → 5.20260713.1 in collector
- Bump typescript-eslint 8.63.0 → 8.64.0 in ip-service
- Bump hono 4.12.29 → 4.12.30 in ip-service
- Bump @cloudflare/workers-types 5.20260711.1 → 5.20260712.1 in collector
- Bump @cloudflare/workers-types 5.20260710.1 → 5.20260711.1 in collector
- Bump @cloudflare/workers-types 5.20260708.1 → 5.20260710.1 in collector
- Bump eslint 10.6.0 → 10.7.0 in ip-service
- Bump hono 4.12.28 → 4.12.29 in ip-service
- Bump wrangler 4.107.1 → 4.110.0 in collector (#107)
- Bump @cloudflare/workers-types 5.20260706.1 → 5.20260708.1 in collector
- Bump wrangler 4.107.0 → 4.107.1 in collector
- Bump lru-cache 11.5.1 → 11.5.2 in ip-service
- Bump @cloudflare/workers-types 5.20260705.1 → 5.20260706.1 in collector
- Bump hono 4.12.27 → 4.12.28 in ip-service
- Bump typescript-eslint 8.62.1 → 8.63.0 in ip-service
- Bump vitest & @vitest/coverage-v8 4.1.9 → 4.1.10 in ip-service

### Fixed
- Drop redundant bun install in weekly-bump

## [v2.0.10] - 2026-07-06

### Changed
- Bump @cloudflare/workers-types 5.20260704.1 → 5.20260705.1 in collector
- Bump @cloudflare/workers-types 5.20260703.1 → 5.20260704.1 in collector
- Bump @cloudflare/workers-types 4.20260702.1 → 5.20260703.1 in collector
- Bump wrangler 4.106.0 → 4.107.0 in collector
- Bump @cloudflare/workers-types 4.20260701.1 → 4.20260702.1 in collector
- Add root .npmrc for supply chain security baseline
- Bump @cloudflare/workers-types 4.20260630.1 → 4.20260701.1 in collector (#84)
- Bump wrangler 4.105.0 → 4.106.0 in collector
- Bump @cloudflare/workers-types 4.20260629.1 → 4.20260630.1 in collector
- Upgrade dependencies (batch 2026-06-30) (#79)

## [v2.0.9] - 2026-06-29

### Changed
- Bump @cloudflare/workers-types 4.20260626.1 → 4.20260628.1 in collector
- Bump eslint 10.5.0 → 10.6.0 in ip-service
- Bump @cloudflare/workers-types 4.20260625.1 → 4.20260626.1 in collector
- Bump wrangler 4.104.0 → 4.105.0 in collector
- Bump @cloudflare/workers-types 4.20260624.1 → 4.20260625.1 in collector
- Bump @cloudflare/workers-types 4.20260623.1 → 4.20260624.1 in collector
- Bump hono 4.12.26 → 4.12.27 in ip-service
- Bump wrangler 4.103.0 → 4.104.0 in collector
- Bump @cloudflare/workers-types 4.20260621.1 → 4.20260623.1 in collector
- Bump typescript-eslint to 8.62.0 in ip-service (#60)

## [v2.0.8] - 2026-06-22

### Changed
- Bump @cloudflare/workers-types to 4.20260621.1
- Bump @cloudflare/workers-types 4.20260619.1 → 4.20260620.1 in collector
- Bump wrangler 4.102.0 → 4.103.0 in collector
- Bump @cloudflare/workers-types 4.20260617.1 → 4.20260619.1 in collector
- Bump hono 4.12.25 → 4.12.26 in ip-service
- Pin base-ci reusable workflow to v2026.5 SHA
- Bump wrangler to ^4.102.0 to pull undici 7.28.0
- Bump @cloudflare/workers-types 4.20260616.1 → 4.20260617.1 (#46)
- Bump wrangler 4.100.0 → 4.101.0
- Bump @cloudflare/workers-types 4.20260615.1 → 4.20260616.1
- Bump @cloudflare/workers-types 4.20260613.1 → 4.20260615.1
- Bump typescript-eslint 8.61.0 → 8.61.1
- Bump vitest & @vitest/coverage-v8 4.1.8 → 4.1.9

### Fixed
- Update dbip-city mmdb source to GitHub Releases
- Pin vite & ws via root overrides to patch security advisories

## [v2.0.7] - 2026-06-15

### Changed
- Bump @cloudflare/workers-types 4.20260612.1 → 4.20260613.1
- Bump @cloudflare/workers-types 4.20260611.1 → 4.20260612.1
- Bump eslint 10.4.1 → 10.5.0 in ip-service
- Override esbuild to ^0.28.1 (security)
- Bump collector dev deps
- Bump ip-service deps

### Fixed
- Disable Git-based preview deploys at repo root
- Disable husky in weekly-bump release job
- Add git identity to weekly-bump job
- Drop unsupported working-directory input, use cd in commands

## [v2.0.6] - 2026-06-05

## [v2.0.5] - 2026-06-05

### Added
- Monorepo restructure with DNS leak detection packages
- Add collector package (Cloudflare Worker for DNS results)
- Add dns-probe package (Go authoritative DNS server)

### Changed
- Bump dns-probe alpine runtime 3.21 → 3.23
- Bump dns-probe go directive 1.26.3 → 1.26.4
- Bump dns-probe indirect deps
- Bump collector dev deps
- Bump ip-service patch/minor deps
- Add DNS leak detection usage guide
- Add DNS leak detection infrastructure maintenance guide
- Update workflows for monorepo directory layout
- Restructure as Bun workspace monorepo

### Fixed
- Dns-probe token extraction and collector KV binding
- Deploy from packages/ip-service, remove rootDirectory dependency
- Run vercel deploy from repo root to avoid double rootDirectory
- Use remote Vercel build instead of local prebuilt
- Add includeFiles for data in vercel.json, install rg in CI
- Add DOM lib to tsconfig and update vercel.json for monorepo deploy
- Update release script paths for monorepo layout
- Update ip-service Dockerfile for monorepo build context
- Remove accidentally committed Go binary, update gitignore

### Removed
- Drop bun-types, unify on @types/bun

## [v2.0.4] - 2026-05-25

### Changed
- Fix strict lint violations in test files
- Upgrade ESLint to strict + stylisticTypeChecked

## [v2.0.3] - 2026-05-25

### Fixed
- Use production domain for health check with retry

## [v2.0.2] - 2026-05-25

### Added
- Compress data files at build, decompress to /tmp at runtime

### Changed
- Ignore .claude/ directory

## [v2.0.1] - 2026-05-25

### Added
- Expand fetch script to download all 4 provider databases
- Parallel query orchestrator with best-answer selection
- Add LRU cache (100 entries, 10min TTL) for lookup results
- Implement CirclProvider for country + ASN lookup
- Implement IpLocationDbProvider for city + ASN lookup
- Implement IplocateProvider for ASN + country lookup
- Add shared MMDB reader utility with singleton cache
- Expand IpLocation schema with geo coordinates and ASN fields

### Changed
- Disable Vercel Git auto-deploy, deploy only via release CI
- Add commands & version management sections to CLAUDE.md
- Check all MMDB files and validate multi-provider response
- Update development guide for multi-provider 2.0 architecture
- Update README and clean up dead code for multi-provider architecture
- Add release workflow with Vercel CLI deploy and weekly cron
- Document IP_PROVIDER env var and supported values
- Use provider metadata in API response instead of hardcoded values
- Wire ipLookup to use IpProvider abstraction
- Add provider factory with env-var selection
- Implement Ip2RegionProvider wrapping existing ipdb logic
- Add IpProvider interface and source-agnostic IpLocation model

### Fixed
- Empty-location ip2region no longer wins over valid providers
- SelectBest no longer mutates original ProviderResult
- ASN-only ip-location-db no longer wins over complete results
- Return 500 when all providers fail instead of silent 200
- Fail fast on unsupported IP_PROVIDER at app startup

## [v1.1.2] - 2026-05-24

### Added
- Upgrade /api/live to surety standard
- Add automated release script

### Changed
- Bump base-ci to v2026.2 with ignore-scripts (Shai-Hulud defense)
- Enable L2 gate in CI
- Enforce L1 coverage gate in hook and CI
- Migrate from bun test to vitest with 95% coverage
- Upgrade base-ci to v2026.1
- Add G2 security scanning (gitleaks + osv-scanner)
- Add typecheck script + lint-staged
- Ignore GHSA-458j-xx4x-4375 hono medium CVE
- 6DQ L1+G1 — coverage threshold + max-warnings=0 (#1)
- Strengthen pre-commit and pre-push hooks
- Migrate to nocoo/base-ci@v2026
- Add GitHub Actions CI workflow
- Migrate dev port 7012 → 7010
- Add vercel env var trailing newline retrospective
- Add json import attribute retrospective

### Fixed
- Upgrade all dependencies
- Upgrade hono to fix CVE
- Resolve e2e test dependency issue
- Upgrade hono to fix GHSA-458j-xx4x-4375
- 迁移到 base-ci@v2026，禁用 L2 E2E
- Update hono + ignore indirect CVEs
- Add json import attribute for node.js compatibility

### Removed
- Remove stale hono CVE ignores from osv-scanner.toml

## [v1.1.1] - 2026-05-24

### Added
- Upgrade /api/live to surety standard
- Add automated release script

### Changed
- Bump base-ci to v2026.2 with ignore-scripts (Shai-Hulud defense)
- Enable L2 gate in CI
- Enforce L1 coverage gate in hook and CI
- Migrate from bun test to vitest with 95% coverage
- Upgrade base-ci to v2026.1
- Add G2 security scanning (gitleaks + osv-scanner)
- Add typecheck script + lint-staged
- Ignore GHSA-458j-xx4x-4375 hono medium CVE
- 6DQ L1+G1 — coverage threshold + max-warnings=0 (#1)
- Strengthen pre-commit and pre-push hooks
- Migrate to nocoo/base-ci@v2026
- Add GitHub Actions CI workflow
- Migrate dev port 7012 → 7010
- Add vercel env var trailing newline retrospective
- Add json import attribute retrospective

### Fixed
- Upgrade hono to fix CVE
- Resolve e2e test dependency issue
- Upgrade hono to fix GHSA-458j-xx4x-4375
- 迁移到 base-ci@v2026，禁用 L2 E2E
- Update hono + ignore indirect CVEs
- Add json import attribute for node.js compatibility

### Removed
- Remove stale hono CVE ignores from osv-scanner.toml

## v1.1.0

### Features

- Rename health endpoint from `/health` to `/api/live`
- `/api/live` now returns service version (`v1.1.0`)
- Add API key gated IP query: `GET /api/ip?ip=x.x.x.x` with `X-Api-Key` header
- Silent fallback to source IP when unauthenticated
- Add root service info endpoint (`GET /`)
- Add IP lookup API with ip2region (`GET /api/ip`)
- Add SwiftBar macOS menu bar plugin for latency monitoring
- Add ipdb fetch and cache script

### Fixes

- Add structured API error responses (`invalid_ip`, `lookup_failed`)
- Add `.js` extensions for Vercel compatibility
- Add SwiftBar globals declaration

### Chores

- Add Vercel and Docker deploy configs
- Add e2e and unit test infrastructure
- Raise API test coverage
- Documentation overhaul
