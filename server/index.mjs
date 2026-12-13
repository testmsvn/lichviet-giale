import { configuration } from "./config.mjs";
import { createApp } from "./app.mjs";
const config = configuration();
const service = createApp(config);
const server = service.app.listen(config.port, "0.0.0.0", () =>
  console.log(
    `Lịch Việt API: http://localhost:${config.port}; public origin: ${config.origin}`,
  ),
);
for (const signal of ["SIGTERM", "SIGINT"])
  process.on(signal, () =>
    server.close(() => {
      service.close();
      process.exit(0);
    }),
  );
