import { describe, expect, test } from "bun:test";

import { runContainerCli } from "../../src/lib/containerCli.js";
import { version } from "../../src/lib/version.js";

describe("containerCli", () => {
  test("--version prints package version and returns 0", async () => {
    const logs: string[] = [];
    const code = await runContainerCli(["--version"], {
      log: (msg) => logs.push(msg),
    });

    expect(code).toBe(0);
    expect(logs).toEqual([version]);
  });

  test("--healthcheck succeeds on 2xx with expected headers", async () => {
    let seenUrl = "";
    let seenInit: RequestInit | undefined;

    const code = await runContainerCli(["--healthcheck"], {
      env: { PORT: "7099" },
      fetchFn: async (input, init) => {
        seenUrl = input;
        seenInit = init;
        return new Response("ok", { status: 200 });
      },
    });

    expect(code).toBe(0);
    expect(seenUrl).toBe("http://127.0.0.1:7099/api/live");
    expect(seenInit?.redirect).toBe("error");
    expect(seenInit?.headers).toEqual({
      Host: "echo.nocoo.cloud",
      "X-Forwarded-Proto": "https",
    });
  });

  test("--healthcheck returns 1 on non-2xx or network error", async () => {
    const nonOk = await runContainerCli(["--healthcheck"], {
      fetchFn: async () => new Response("stale", { status: 503 }),
    });
    expect(nonOk).toBe(1);

    const errored = await runContainerCli(["--healthcheck"], {
      fetchFn: async () => {
        throw new Error("ECONNREFUSED");
      },
    });
    expect(errored).toBe(1);
  });

  test("--check-dashboard checks index.html and /admin 200", async () => {
    let accessed = "";
    let fetched = "";

    const code = await runContainerCli(["--check-dashboard"], {
      env: { PORT: "7010", DASHBOARD_DIR: "/custom/dist" },
      accessFn: async (p) => {
        accessed = p;
      },
      fetchFn: async (url) => {
        fetched = url;
        return new Response("<html></html>", { status: 200 });
      },
    });

    expect(code).toBe(0);
    expect(accessed).toBe("/custom/dist/index.html");
    expect(fetched).toBe("http://127.0.0.1:7010/admin");
  });

  test("--check-dashboard returns 1 when index.html missing or /admin non-200", async () => {
    const missing = await runContainerCli(["--check-dashboard"], {
      accessFn: async () => {
        throw new Error("ENOENT");
      },
      fetchFn: async () => new Response("ok", { status: 200 }),
    });
    expect(missing).toBe(1);

    const badStatus = await runContainerCli(["--check-dashboard"], {
      accessFn: async () => undefined,
      fetchFn: async () => new Response("missing", { status: 404 }),
    });
    expect(badStatus).toBe(1);
  });

  test("ipdb-fetch forwards IPDB_DIR and --verify flag", async () => {
    let seenOpts: { dataDir: string; verify: boolean } | undefined;

    const code = await runContainerCli(["ipdb-fetch", "--verify"], {
      env: { IPDB_DIR: "/staging" },
      ipdbFetchFn: async (opts) => {
        seenOpts = opts;
        return 0;
      },
    });

    expect(code).toBe(0);
    expect(seenOpts).toEqual({ dataDir: "/staging", verify: true });
  });

  test("default mode starts the server and returns null", async () => {
    let started = false;
    const code = await runContainerCli([], {
      startServerFn: async () => {
        started = true;
      },
    });

    expect(code).toBeNull();
    expect(started).toBe(true);
  });
});
