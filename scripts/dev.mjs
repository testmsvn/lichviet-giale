import { spawn } from "node:child_process";
const children = [
  spawn(process.execPath, ["--env-file=.env", "--watch", "server/index.mjs"], {
    stdio: "inherit",
  }),
  spawn(process.execPath, ["node_modules/vite/bin/vite.js"], {
    stdio: "inherit",
  }),
];
let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill("SIGTERM");
};
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, stop);
for (const child of children) child.on("exit", stop);
