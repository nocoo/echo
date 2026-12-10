import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "echo-collector",
    compatibilityDate: "2025-05-01",
    entrypoint: "src/index.ts",
    workersDev: false,
    previewUrls: false,
    domains: ["echo-collector.worker.hexly.ai"],
    env: {
      ENVIRONMENT: bindings.text("production"),
      ECHO: bindings.kv({
        id: "c8b08f1809d2416db8f2c0270c0a04a9",
      }),
    },
  },
});
