import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { runIpdbFetch } from "../../src/lib/ipdbFetch.js";

let tempDir: string;

beforeEach(() => {
  tempDir = mkdtempSync(path.join(tmpdir(), "echo-fetch-"));
});

afterEach(() => {
  rmSync(tempDir, { recursive: true, force: true });
});

describe("runIpdbFetch", () => {
  test("downloads and verifies mmdb and xdb sources", async () => {
    const written = new Map<string, number>();
    const logs: string[] = [];

    const code = await runIpdbFetch({
      dataDir: tempDir,
      verify: true,
      deps: {
        sources: [
          { name: "test.mmdb", url: "https://example.test/test.mmdb", minSize: 4 },
          { name: "test.xdb", url: "https://example.test/test.xdb", minSize: 4 },
        ],
        retryBaseDelayMs: 0,
        fetchFn: async () => new Response(new Uint8Array([1, 2, 3, 4, 5]), { status: 200 }),
        writeFileFn: async (filePath, data) => {
          written.set(path.basename(filePath), data.byteLength);
        },
        openMmdbFn: async () => ({ get: () => ({ country: "US" }) }),
        log: (msg) => logs.push(msg),
        warn: () => undefined,
        error: () => undefined,
      },
    });

    expect(code).toBe(0);
    expect(written.get("test.mmdb")).toBe(5);
    expect(written.get("test.xdb")).toBe(5);
    expect(logs.some((l) => l.includes("All databases verified"))).toBe(true);
  });

  test("retries transient download errors and succeeds", async () => {
    let attempts = 0;
    const warnings: string[] = [];

    const code = await runIpdbFetch({
      dataDir: tempDir,
      verify: false,
      deps: {
        sources: [{ name: "a.mmdb", url: "https://example.test/a.mmdb", minSize: 2 }],
        maxRetries: 2,
        retryBaseDelayMs: 0,
        fetchFn: async () => {
          attempts++;
          if (attempts === 1) return new Response("fail", { status: 502 });
          return new Response(new Uint8Array([1, 2, 3]), { status: 200 });
        },
        writeFileFn: async () => undefined,
        log: () => undefined,
        warn: (msg) => warnings.push(msg),
        error: () => undefined,
      },
    });

    expect(code).toBe(0);
    expect(attempts).toBe(2);
    expect(warnings).toHaveLength(1);
  });

  test("returns 1 when file is smaller than minSize", async () => {
    const errors: string[] = [];

    const code = await runIpdbFetch({
      dataDir: tempDir,
      deps: {
        sources: [{ name: "tiny.mmdb", url: "https://example.test/tiny.mmdb", minSize: 100 }],
        maxRetries: 1,
        retryBaseDelayMs: 0,
        fetchFn: async () => new Response(new Uint8Array([1, 2]), { status: 200 }),
        writeFileFn: async () => undefined,
        log: () => undefined,
        warn: () => undefined,
        error: (msg) => errors.push(msg),
      },
    });

    expect(code).toBe(1);
    expect(errors.some((e) => e.includes("file too small"))).toBe(true);
  });

  test("returns 1 when mmdb verification fails", async () => {
    const errors: string[] = [];

    const code = await runIpdbFetch({
      dataDir: tempDir,
      verify: true,
      deps: {
        sources: [{ name: "bad.mmdb", url: "https://example.test/bad.mmdb", minSize: 2 }],
        maxRetries: 1,
        retryBaseDelayMs: 0,
        fetchFn: async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }),
        writeFileFn: async () => undefined,
        openMmdbFn: async () => {
          throw new Error("corrupt mmdb");
        },
        log: () => undefined,
        warn: () => undefined,
        error: (msg) => errors.push(msg),
      },
    });

    expect(code).toBe(1);
    expect(errors.some((e) => e.includes("corrupt mmdb"))).toBe(true);
  });
});
