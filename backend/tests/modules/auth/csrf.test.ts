import express from "express";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { requireSameOrigin } from "#modules/auth/csrf";
import { errorHandler } from "#shared/middleware/error";

import { startTestServer, type TestServer } from "../../support/testServer.js";

let server: TestServer;

beforeAll(async () => {
  const app = express();

  app.post("/change", requireSameOrigin, (_request, response) => {
    response.status(204).end();
  });
  app.use(errorHandler);

  server = await startTestServer(app);
});

afterAll(() => server.close());

function change(headers: Record<string, string>) {
  return fetch(`${server.baseUrl}/change`, { headers, method: "POST" });
}

// CORS_ORIGINS of a local run allows http://localhost:5173 by default (shared/config/env.ts).
describe("requireSameOrigin", () => {
  it.each([
    ["a page of the same origin", { "Sec-Fetch-Site": "same-origin" }],
    ["the visitor's own action", { "Sec-Fetch-Site": "none" }],
    ["an allowed origin", { Origin: "http://localhost:5173", "Sec-Fetch-Site": "same-site" }],
    ["an older browser on an allowed origin", { Origin: "http://localhost:5173" }],
    ["no browser", {}],
  ])("lets through a change from %s", async (_case, headers) => {
    expect((await change(headers)).status).toBe(204);
  });

  it.each([
    ["another site", { Origin: "https://attacker.example", "Sec-Fetch-Site": "cross-site" }],
    ["another subdomain", { Origin: "https://other.example", "Sec-Fetch-Site": "same-site" }],
    ["another site that hides its origin", { "Sec-Fetch-Site": "cross-site" }],
    ["an older browser on another origin", { Origin: "https://attacker.example" }],
  ])("rejects a change from %s", async (_case, headers) => {
    expect((await change(headers)).status).toBe(403);
  });
});
