import { runIpdbFetch } from "../src/lib/ipdbFetch.js";

const code = await runIpdbFetch({
  dataDir: process.env.IPDB_DIR ?? "data",
  verify: process.argv.includes("--verify"),
});
process.exit(code);
