// Isolated fake OAuth providers for Playwright only. Never used by server/index.mjs.
import { fixture } from "./helpers.mjs";
const service = await fixture(4173);
console.log("Isolated browser test server: " + service.config.origin);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, async () => {
    await service.close();
    process.exit(0);
  });
