import { access } from "node:fs/promises";
import path from "node:path";

import { runIpdbFetch } from "./ipdbFetch.js";
import { version } from "./version.js";

export interface ContainerCliDeps {
  env?: Record<string, string | undefined>;
  fetchFn?: (input: string, init?: RequestInit) => Promise<Response>;
  accessFn?: (filePath: string) => Promise<void>;
  ipdbFetchFn?: (opts: { dataDir: string; verify: boolean }) => Promise<number>;
  startServerFn?: () => Promise<void>;
  log?: (msg: string) => void;
}

export async function runContainerCli(
  args: readonly string[],
  deps: ContainerCliDeps = {},
): Promise<number | null> {
  const env = deps.env ?? process.env;
  const fetchFn = deps.fetchFn ?? ((input: string, init?: RequestInit) => fetch(input, init));
  const accessFn = deps.accessFn ?? ((filePath: string) => access(filePath));
  const ipdbFetchFn = deps.ipdbFetchFn ?? ((opts) => runIpdbFetch(opts));
  const log = deps.log ?? console.log;
  const port = env.PORT ?? "7010";
  const command = args[0];

  if (command === "--version") {
    log(version);
    return 0;
  }

  if (command === "--healthcheck") {
    try {
      const host = env.HEALTHCHECK_HOST ?? "echo.nocoo.cloud";
      const res = await fetchFn(`http://127.0.0.1:${port}/api/live`, {
        redirect: "error",
        headers: {
          Host: host,
          "X-Forwarded-Proto": "https",
        },
      });
      return res.ok ? 0 : 1;
    } catch {
      return 1;
    }
  }

  if (command === "--check-dashboard") {
    const dashboardDir = env.DASHBOARD_DIR ?? "/app/packages/dashboard/dist";
    try {
      await accessFn(path.join(dashboardDir, "index.html"));
      const res = await fetchFn(`http://127.0.0.1:${port}/admin`);
      return res.status === 200 ? 0 : 1;
    } catch {
      return 1;
    }
  }

  if (command === "ipdb-fetch") {
    return ipdbFetchFn({
      dataDir: env.IPDB_DIR ?? "data",
      verify: args.includes("--verify"),
    });
  }

  if (deps.startServerFn) {
    await deps.startServerFn();
  } else {
    await import("../index.js");
  }
  return null;
}
