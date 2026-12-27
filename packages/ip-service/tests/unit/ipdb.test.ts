import { beforeEach, describe, expect, test } from "bun:test";

import { IPv4, IPv6, type Searcher, type Version } from "ip2region.js";

import {
  CACHE_TTL_MS,
  getClient,
  isExpired,
  isIpv6,
  loadClient,
  refreshClient,
} from "../../src/services/ipdb.js";

interface CacheState {
  v4?: { client: unknown; loadedAt: number };
  v6?: { client: unknown; loadedAt: number };
}

const globalCache = globalThis as typeof globalThis & {
  __ipdbCache?: CacheState;
};

const fixedTime = 1_700_000_000_000;

function setCache(type: "v4" | "v6", loadedAt: number, onClose?: () => void) {
  const entry = {
    client: { marker: type, search: async () => "", close: onClose },
    loadedAt,
  };

  globalCache.__ipdbCache ??= {};

  globalCache.__ipdbCache[type] = entry;
  return entry;
}

describe("ipdb cache", () => {
  beforeEach(() => {
    globalCache.__ipdbCache = {};
  });

  test("returns cached searcher within ttl", async () => {
    const realNow = Date.now;
    Date.now = () => fixedTime;

    try {
      const entry = setCache("v4", fixedTime - 1_000);

      const client = await getClient("v4");

      expect(client).toBe(entry.client);
    } finally {
      Date.now = realNow;
    }
  });

  test("refresh keeps current within ttl", async () => {
    const now = fixedTime;
    const current = setCache("v6", now - 1_000);

    const refreshed = await refreshClient({
      type: "v6",
      current: current as unknown as {
        client: { search: () => Promise<string> };
        loadedAt: number;
      },
      now,
    });

    expect(refreshed).toBe(current);
  });

  test("refresh reloads after ttl and closes the previous client", async () => {
    const now = fixedTime;
    let closed = false;
    const current = setCache("v4", now - CACHE_TTL_MS - 1_000, () => {
      closed = true;
    });

    let loadedType: string | undefined;
    const refreshed = await refreshClient({
      type: "v4",
      current: current as unknown as {
        client: { search: () => Promise<string>; close?: () => void };
        loadedAt: number;
      },
      now,
      load: async (type) => {
        loadedType = type;
        return { search: async () => "" };
      },
    });

    expect(loadedType).toBe("v4");
    expect(closed).toBe(true);
    expect(refreshed.loadedAt).toBe(now);
  });

  test("loadClient loads only the v4 vector index for v4", async () => {
    const resolved: string[] = [];
    const loaded: string[] = [];
    const created: { version: Version; filePath: string; vectorIndex: Buffer }[] = [];

    const client = await loadClient("v4", {
      resolvePath: async (filename) => {
        resolved.push(filename);
        return `/tmp/${filename}`;
      },
      loadVectorIndex: (filePath) => {
        loaded.push(filePath);
        return Buffer.from("VEC4");
      },
      createSearcher: (version, filePath, vectorIndex) => {
        created.push({ version, filePath, vectorIndex });
        return {
          handle: 42,
          search: async (ip: string) => `v4:${ip}`,
          getIOCount: () => 2,
        } as unknown as Searcher;
      },
      closeFd: () => undefined,
    });

    expect(resolved).toEqual(["ip2region_v4.xdb"]);
    expect(loaded).toEqual(["/tmp/ip2region_v4.xdb"]);
    expect(created).toHaveLength(1);
    expect(created[0]?.version).toBe(IPv4);
    expect(await client.search("1.1.1.1")).toBe("v4:1.1.1.1");
    expect(client.getIOCount?.()).toBe(2);
  });

  test("loadClient loads only the v6 vector index for v6 and closes fd once", async () => {
    const resolved: string[] = [];
    const closedFds: number[] = [];
    const fakeSearcher = {
      handle: 99 as number | null,
      search: async (ip: string) => `v6:${ip}`,
      getIOCount: () => 3,
    } as unknown as Searcher;

    const client = await loadClient("v6", {
      resolvePath: async (filename) => {
        resolved.push(filename);
        return `/tmp/${filename}`;
      },
      loadVectorIndex: () => Buffer.from("VEC6"),
      createSearcher: (version) => {
        expect(version).toBe(IPv6);
        return fakeSearcher;
      },
      closeFd: (fd) => {
        closedFds.push(fd);
      },
    });

    expect(resolved).toEqual(["ip2region_v6.xdb"]);
    expect(await client.search("2001:db8::1")).toBe("v6:2001:db8::1");
    expect(client.getIOCount?.()).toBe(3);

    client.close?.();
    client.close?.();
    expect(closedFds).toEqual([99]);
    expect(fakeSearcher.handle).toBeNull();
  });

  test("loadClient close ignores closeFd errors", async () => {
    const fakeSearcher = {
      handle: 77 as number | null,
      search: async () => "ok",
      getIOCount: () => 0,
    } as unknown as Searcher;

    const client = await loadClient("v4", {
      resolvePath: async (filename) => `/tmp/${filename}`,
      loadVectorIndex: () => Buffer.from("VEC"),
      createSearcher: () => fakeSearcher,
      closeFd: () => {
        throw new Error("EBADF");
      },
    });

    expect(() => client.close?.()).not.toThrow();
    expect(fakeSearcher.handle).toBeNull();
  });

  test("isExpired returns true when ttl exceeded", () => {
    const entry = {
      client: { search: async () => "" },
      loadedAt: fixedTime - CACHE_TTL_MS - 1,
    };

    const realNow = Date.now;
    Date.now = () => fixedTime;

    try {
      expect(isExpired(entry)).toBe(true);
    } finally {
      Date.now = realNow;
    }
  });

  test("isIpv6 returns true for ipv6", () => {
    expect(isIpv6("2001:db8::1")).toBe(true);
  });

  test("isIpv6 returns false for ipv4", () => {
    expect(isIpv6("1.2.3.4")).toBe(false);
  });

  test("getClient initializes __ipdbCache when undefined and reuses on next call", async () => {
    delete globalCache.__ipdbCache;

    const fresh = { client: { search: async () => "ok" }, loadedAt: Date.now() };
    let assigned = false;
    Object.defineProperty(globalCache, "__ipdbCache", {
      configurable: true,
      get() {
        return (this as { __v?: CacheState }).__v;
      },
      set(v) {
        const self = this as { __v?: CacheState };
        if (!assigned && v && Object.keys(v).length === 0) {
          self.__v = { v4: fresh };
          assigned = true;
        } else {
          self.__v = v;
        }
      },
    });

    try {
      const client = await getClient("v4");
      expect(client).toBe(fresh.client);
      expect(assigned).toBe(true);
    } finally {
      const value = globalCache.__ipdbCache;
      Object.defineProperty(globalCache, "__ipdbCache", {
        configurable: true,
        writable: true,
        value,
      });
    }
  });
});
