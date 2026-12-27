import { runContainerCli } from "./lib/containerCli.js";

const exitCode = await runContainerCli(process.argv.slice(2));
if (exitCode !== null) {
  process.exit(exitCode);
}
