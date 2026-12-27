import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import maxmind from "maxmind";

export interface IpdbSource {
  name: string;
  url: string;
  minSize: number;
}

export const IPDB_SOURCES: readonly IpdbSource[] = [
  {
    name: "ip2region_v4.xdb",
    url: "https://raw.githubusercontent.com/lionsoul2014/ip2region/master/data/ip2region_v4.xdb",
    minSize: 1_000_000,
  },
  {
    name: "ip2region_v6.xdb",
    url: "https://raw.githubusercontent.com/lionsoul2014/ip2region/master/data/ip2region_v6.xdb",
    minSize: 500_000,
  },
  {
    name: "iplocate-asn.mmdb",
    url: "https://github.com/iplocate/ip-address-databases/raw/main/ip-to-asn/ip-to-asn.mmdb",
    minSize: 1_000_000,
  },
  {
    name: "iplocate-country.mmdb",
    url: "https://github.com/iplocate/ip-address-databases/raw/main/ip-to-country/ip-to-country.mmdb",
    minSize: 500_000,
  },
  {
    name: "ip-location-db-asn.mmdb",
    url: "https://cdn.jsdelivr.net/npm/@ip-location-db/asn-mmdb/asn.mmdb",
    minSize: 1_000_000,
  },
  {
    name: "ip-location-db-city.mmdb",
    url: "https://github.com/sapics/ip-location-db/releases/latest/download/dbip-city-ipv4.mmdb",
    minSize: 5_000_000,
  },
  {
    name: "circl-country-asn.mmdb",
    url: "https://cra.circl.lu/opendata/geo-open/mmdb-country-asn/latest.mmdb",
    minSize: 1_000_000,
  },
];

export interface IpdbFetchDeps {
  sources?: readonly IpdbSource[];
  maxRetries?: number;
  retryBaseDelayMs?: number;
  fetchFn?: (url: string) => Promise<Response>;
  writeFileFn?: (filePath: string, data: Uint8Array) => Promise<void>;
  openMmdbFn?: (filePath: string) => Promise<{ get: (ip: string) => unknown }>;
  log?: (msg: string) => void;
  warn?: (msg: string) => void;
  error?: (msg: string) => void;
}

export interface IpdbFetchOptions {
  dataDir?: string;
  verify?: boolean;
  deps?: IpdbFetchDeps;
}

async function downloadWithRetry(
  source: IpdbSource,
  dataDir: string,
  deps: Required<
    Pick<
      IpdbFetchDeps,
      "maxRetries" | "retryBaseDelayMs" | "fetchFn" | "writeFileFn" | "log" | "warn"
    >
  >,
): Promise<void> {
  const filePath = path.join(dataDir, source.name);

  for (let attempt = 1; attempt <= deps.maxRetries; attempt++) {
    try {
      const res = await deps.fetchFn(source.url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const buffer = new Uint8Array(await res.arrayBuffer());
      if (buffer.byteLength < source.minSize) {
        throw new Error(`file too small: ${buffer.byteLength} bytes (min ${source.minSize})`);
      }

      await deps.writeFileFn(filePath, buffer);
      deps.log(`✓ ${source.name} (${(buffer.byteLength / 1024 / 1024).toFixed(1)} MB)`);
      return;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (attempt === deps.maxRetries) {
        throw new Error(
          `failed to download ${source.name} after ${deps.maxRetries} attempts: ${msg}`,
          { cause: err },
        );
      }
      deps.warn(`⚠ ${source.name} attempt ${attempt} failed: ${msg}, retrying...`);
      if (deps.retryBaseDelayMs > 0) {
        await new Promise((r) => setTimeout(r, deps.retryBaseDelayMs * attempt));
      }
    }
  }
}

export async function runIpdbFetch(options: IpdbFetchOptions = {}): Promise<number> {
  const dataDir = options.dataDir ?? process.env.IPDB_DIR ?? "data";
  const verify = options.verify ?? false;
  const sources = options.deps?.sources ?? IPDB_SOURCES;
  const maxRetries = options.deps?.maxRetries ?? 3;
  const retryBaseDelayMs = options.deps?.retryBaseDelayMs ?? 1000;
  const fetchFn = options.deps?.fetchFn ?? ((url: string) => fetch(url));
  const writeFileFn =
    options.deps?.writeFileFn ??
    (async (filePath: string, data: Uint8Array) => {
      await writeFile(filePath, data);
    });
  const openMmdbFn = options.deps?.openMmdbFn ?? ((filePath: string) => maxmind.open(filePath));
  const log = options.deps?.log ?? console.log;
  const warn = options.deps?.warn ?? console.warn;
  const error = options.deps?.error ?? console.error;

  await mkdir(dataDir, { recursive: true });
  log(`Downloading ${sources.length} database files to ${dataDir}/\n`);

  const results = await Promise.allSettled(
    sources.map((source) =>
      downloadWithRetry(source, dataDir, {
        maxRetries,
        retryBaseDelayMs,
        fetchFn,
        writeFileFn,
        log,
        warn,
      }),
    ),
  );

  const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  if (failed.length > 0) {
    error(`\n✗ ${failed.length} download(s) failed:`);
    for (const f of failed) {
      error(`  - ${f.reason}`);
    }
    return 1;
  }

  log(`\n✓ All ${sources.length} files downloaded successfully.`);

  if (verify) {
    log("\nVerifying databases...");
    for (const source of sources) {
      const filePath = path.resolve(dataDir, source.name);
      if (source.name.endsWith(".mmdb")) {
        try {
          const reader = await openMmdbFn(filePath);
          const result = reader.get("1.1.1.1");
          log(
            `  ✓ ${source.name}: ${result ? "data found" : "no data for 1.1.1.1 (may be normal)"}`,
          );
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          error(`  ✗ ${source.name}: ${msg}`);
          return 1;
        }
      } else {
        log(`  ✓ ${source.name}: skipped (xdb format)`);
      }
    }
    log("\n✓ All databases verified.");
  }

  return 0;
}
