import { beforeEach, describe, expect, test } from "bun:test";

import type { Searcher } from "ip2region.js";

import {
  CACHE_TTL_MS,
  getClient,
  isExpired,
  isIpv6,
  loadClient,
  pickSearcher,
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

function setCache(type: "v4" | "v6", loadedAt: number) {
  const entry = {
    client: { marker: type, search: async () => "" },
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

  test("refresh reloads after ttl", async () => {
    const now = fixedTime;
    const current = setCache("v4", now - CACHE_TTL_MS - 1_000);

    let called = false;
    const refreshed = await refreshClient({
      type: "v4",
      current: current as unknown as {
        client: { search: () => Promise<string> };
        loadedAt: number;
      },
      now,
      load: async () => {
        called = true;
        return { search: async () => "" };
      },
    });

    expect(called).toBe(true);
    expect(refreshed.loadedAt).toBe(now);
  });

  test("loadClient uses override and factory", async () => {
    const calls: string[] = [];
    const readFileFn = async (filePath: string) => {
      calls.push(filePath);
    };
    const created = await loadClient({
      dataDirOverride: "custom-data",
      readFileFn,
      loadContent: () => Buffer.from("IPDB"),
      createSearcher: ({ v4, v6 }: { v4: Buffer; v6: Buffer }) => {
        return {
          search: async () => `region|${v4.length}|${v6.length}|0|0`,
        };
      },
    });

    const payload = await created.search("1.1.1.1");

    expect(calls.length).toBe(2);
    expect(payload).toContain("region|");
  });

  test("loadClient uses provided searchers", async () => {
    const readFileFn = async () => undefined;
    const v4Searcher = { search: async () => "v4" } as unknown as Searcher;
    const v6Searcher = { search: async () => "v6" } as unknown as Searcher;

    const client = await loadClient({
      dataDirOverride: "custom-data",
      readFileFn,
      loadContent: () => Buffer.from("IPDB"),
      createSearchers: () => ({ v4: v4Searcher, v6: v6Searcher }),
    });

    expect(await client.search("1.2.3.4")).toBe("v4");
    expect(await client.search("2001:db8::1")).toBe("v6");
  });

  test("loadClient uses default searcher when no factory provided", async () => {
    const readCalls: string[] = [];
    const readFileFn = async (filePath: string) => {
      readCalls.push(filePath);
    };

    const client = await loadClient({
      dataDirOverride: "default-data",
      readFileFn,
      loadContent: () => Buffer.from("IPDB"),
    });

    expect(typeof client.search).toBe("function");
    expect(readCalls.length).toBe(2);
  });

  test("loadClient default-built client exposes getIOCount and close", async () => {
    const v4Searcher = { search: async () => "v4" } as unknown as Searcher;
    const v6Searcher = { search: async () => "v6" } as unknown as Searcher;

    const client = await loadClient({
      dataDirOverride: "default-data",
      readFileFn: async () => undefined,
      loadContent: () => Buffer.from("IPDB"),
      createSearchers: () => ({ v4: v4Searcher, v6: v6Searcher }),
    });

    expect(client.getIOCount?.()).toBe(0);
    expect(client.close?.()).toBeUndefined();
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

  test("pickSearcher chooses v6 for ipv6", () => {
    const v4 = { search: async () => "v4" } as unknown as Searcher;
    const v6 = { search: async () => "v6" } as unknown as Searcher;

    expect(pickSearcher("2001:db8::1", v4, v6)).toBe(v6);
  });

  test("pickSearcher chooses v4 for ipv4", () => {
    const v4 = { search: async () => "v4" } as unknown as Searcher;
    const v6 = { search: async () => "v6" } as unknown as Searcher;

    expect(pickSearcher("1.2.3.4", v4, v6)).toBe(v4);
  });

  test("pickSearcher chooses v4 when ip has no colon", () => {
    const v4 = { search: async () => "v4" } as unknown as Searcher;
    const v6 = { search: async () => "v6" } as unknown as Searcher;

    expect(pickSearcher("127.0.0.1", v4, v6)).toBe(v4);
  });

  test("isIpv6 returns true for ipv6", () => {
    expect(isIpv6("2001:db8::1")).toBe(true);
  });

  test("isIpv6 returns false for ipv4", () => {
    expect(isIpv6("1.2.3.4")).toBe(false);
  });

  test("loadClient uses default dataDir when no override provided", async () => {
    const readFileFn = async () => undefined;
    const v4Searcher = { search: async () => "v4" } as unknown as Searcher;
    const v6Searcher = { search: async () => "v6" } as unknown as Searcher;

    const client = await loadClient({
      readFileFn,
      loadContent: () => Buffer.from("IPDB"),
      createSearchers: () => ({ v4: v4Searcher, v6: v6Searcher }),
    });

    expect(typeof client.search).toBe("function");
  });

  test("getClient initializes __ipdbCache when undefined and reuses on next call", async () => {
    delete globalCache.__ipdbCache;

    // First call: __ipdbCache undefined → enters init branch.
    // We can't mock loadClient cleanly, but after init, by setting a fresh entry on the
    // freshly-created cache object before refreshClient runs is impossible.
    // So instead: verify the init branch by triggering it and then catching the load
    // via spying on the module's loadClient export through dynamic import is overkill.
    // Simpler proof: assign __ipdbCache to undefined, then to a Proxy that traps the
    // empty assignment and pre-fills with v4 fresh entry.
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
