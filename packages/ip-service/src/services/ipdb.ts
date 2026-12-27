import { closeSync } from "node:fs";

import {
  IPv4,
  IPv6,
  loadVectorIndexFromFile,
  newWithVectorIndex,
  type Searcher,
  type Version,
} from "ip2region.js";

import { resolveDataFile } from "../lib/dataFile.js";

export type IpdbType = "v4" | "v6";

export interface Ip2RegionClient {
  search: (ip: string) => Promise<string>;
  getIOCount?: () => number;
  close?: () => void;
}

export interface CacheEntry {
  client: Ip2RegionClient;
  loadedAt: number;
}

export interface CacheState {
  v4?: CacheEntry;
  v6?: CacheEntry;
}

export const CACHE_TTL_MS = 60 * 60 * 1000;

const DEFAULT_FILES: Record<IpdbType, string> = {
  v4: "ip2region_v4.xdb",
  v6: "ip2region_v6.xdb",
};

const VERSIONS: Record<IpdbType, Version> = {
  v4: IPv4,
  v6: IPv6,
};

export const globalCache = globalThis as typeof globalThis & {
  __ipdbCache?: CacheState;
};

export function now() {
  return Date.now();
}

export function isExpired(entry: CacheEntry) {
  return now() - entry.loadedAt > CACHE_TTL_MS;
}

export interface LoadClientDeps {
  resolvePath?: (filename: string) => Promise<string>;
  loadVectorIndex?: (filePath: string) => Buffer;
  createSearcher?: (version: Version, filePath: string, vectorIndex: Buffer) => Searcher;
  closeFd?: (fd: number) => void;
}

export async function loadClient(
  type: IpdbType,
  deps: LoadClientDeps = {},
): Promise<Ip2RegionClient> {
  const resolvePath = deps.resolvePath ?? resolveDataFile;
  const filePath = await resolvePath(DEFAULT_FILES[type]);

  const loadIndex = deps.loadVectorIndex ?? loadVectorIndexFromFile;
  const vectorIndex = loadIndex(filePath);

  const create = deps.createSearcher ?? newWithVectorIndex;
  const searcher = create(VERSIONS[type], filePath, vectorIndex);
  const closeFd = deps.closeFd ?? closeSync;

  return {
    search: async (ip: string) => searcher.search(ip),
    getIOCount: () => searcher.getIOCount(),
    close: () => {
      // ip2region.js Searcher.close() calls async fs.close(fd) without a callback;
      // close the underlying fd synchronously and clear the handle instead.
      if (searcher.handle !== null && searcher.handle !== undefined) {
        const fd = searcher.handle;
        searcher.handle = null;
        try {
          closeFd(fd);
        } catch {
          // Ignore already-closed descriptors during reload.
        }
      }
    },
  } satisfies Ip2RegionClient;
}

export function isIpv6(ip: string) {
  return ip.includes(":");
}

export interface CacheRefresh {
  type: IpdbType;
  current: CacheEntry | undefined;
  now: number;
  load?: (type: IpdbType) => Promise<Ip2RegionClient>;
}

export async function refreshClient({ type, current, now, load }: CacheRefresh) {
  if (current && now - current.loadedAt <= CACHE_TTL_MS) {
    return current;
  }

  const nextClient = await (load ?? loadClient)(type);
  current?.client.close?.();
  return { client: nextClient, loadedAt: now } satisfies CacheEntry;
}

export async function getClient(type: IpdbType): Promise<Ip2RegionClient> {
  globalCache.__ipdbCache ??= {};

  const entry = globalCache.__ipdbCache[type];
  const loaded = await refreshClient({ type, current: entry, now: now() });
  globalCache.__ipdbCache[type] = loaded;
  return loaded.client;
}
