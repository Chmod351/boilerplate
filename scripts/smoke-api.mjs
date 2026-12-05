import assert from "node:assert/strict";
import { spawn } from "node:child_process";

const server = spawn("bun", ["apps/api/dist/index.js"], {
  env: {
    ...process.env,
    API_HOST: "127.0.0.1",
    API_PORT: "18080",
    NODE_ENV: "production",
  },
  stdio: "ignore",
});

try {
  let response: Response | undefined;

  for (let attempt = 0; attempt < 30; attempt += 1) {
    try {
      response = await fetch("http://127.0.0.1:18080/health", {
        signal: AbortSignal.timeout(1_000),
      });
      break;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  assert.ok(response, "Built API did not start within the timeout");
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", service: "api" });
} finally {
  server.kill();
}
