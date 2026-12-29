import express from "express";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const service = vi.hoisted(() => ({ priceCart: vi.fn() }));

vi.mock("#modules/cart/service", () => service);

import { cartRouter } from "#modules/cart/routes";
import { UnprocessableContentError } from "#shared/http/errors";
import { parseJsonBody } from "#shared/middleware/content-type";
import { errorHandler } from "#shared/middleware/error";
import { startTestServer, type TestServer } from "../../support/testServer.js";

let server: TestServer;

const body = {
  currency: "EUR",
  lines: [
    {
      paperId: "22222222-2222-4222-8222-222222222222",
      sizeId: "33333333-3333-4333-8333-333333333333",
      offer: "print",
      quantity: 2,
      workId: "11111111-1111-4111-8111-111111111111",
    },
  ],
};
const quote = { currency: "EUR", lines: [], total: 0 };

function ask(sent: unknown, query = "", contentType = "application/json") {
  return fetch(`${server.baseUrl}/api/cart/quote${query}`, {
    body: typeof sent === "string" ? sent : JSON.stringify(sent),
    headers: { "Content-Type": contentType },
    method: "POST",
  });
}

beforeAll(async () => {
  // As in server.ts: before protectChanges, which would ask a visitor for the admin's session.
  const app = express();

  app.use(parseJsonBody);
  app.use("/api/cart", cartRouter);
  app.use(errorHandler);

  server = await startTestServer(app);
});

beforeEach(() => {
  vi.clearAllMocks();
  service.priceCart.mockResolvedValue(quote);
});

afterAll(() => server.close());

describe("POST /api/cart/quote", () => {
  it("prices the cart of a visitor without a session, in the language asked, never cached", async () => {
    const response = await ask(body, "?lang=de");

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual(quote);
    expect(service.priceCart).toHaveBeenCalledWith(body, "de");
  });

  it("returns 400 for a cart it cannot read, and prices nothing", async () => {
    const response = await ask({ ...body, currency: "XYZ" });

    expect(response.status).toBe(400);
    expect(service.priceCart).not.toHaveBeenCalled();
  });

  it("returns 400 for a language the site does not have", async () => {
    expect((await ask(body, "?lang=xx")).status).toBe(400);
  });

  it("returns 415 for a body that is not JSON, as a cross-site form sends", async () => {
    const response = await ask("currency=EUR", "", "application/x-www-form-urlencoded");

    expect(response.status).toBe(415);
    expect(service.priceCart).not.toHaveBeenCalled();
  });

  it("returns 422 for a currency without a rate", async () => {
    service.priceCart.mockRejectedValue(new UnprocessableContentError("There is no rate for EUR"));

    expect((await ask(body)).status).toBe(422);
  });
});
