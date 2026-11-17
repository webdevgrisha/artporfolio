import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { adminHeaders } from "../../../support/adminSession.js";
import { routeApp } from "../../../support/routeApp.js";
import { startTestServer, type TestServer } from "../../../support/testServer.js";

const auth = vi.hoisted(() => ({
  createSession: vi.fn(),
  revokeSession: vi.fn(),
  verifySession: vi.fn(),
}));

const service = vi.hoisted(() => ({
  createPrint: vi.fn(),
  deletePrint: vi.fn(),
  getPrint: vi.fn(),
  listPrints: vi.fn(),
  replacePrint: vi.fn(),
}));

vi.mock("#modules/auth/service", () => auth);
vi.mock("#modules/gallery/prints/service", () => service);

import { galleryPrintsRouter } from "#modules/gallery/prints/routes";
import {
  NotFoundError,
  PreconditionFailedError,
  UnauthorizedError,
  UnprocessableContentError,
} from "#shared/http/errors";

const admin = { email: "admin@example.com", uid: "admin-uid" };
const workId = "11111111-1111-4111-8111-111111111111";
const body = {
  published: true,
  papers: [
    {
      paperId: "22222222-2222-4222-8222-222222222222",
      sizes: [
        {
          id: "33333333-3333-4333-8333-333333333333",
          size: { width: 30, height: 40 },
          quantity: 5,
          price: { amount: 40, currency: "USD", discountPercent: null },
        },
      ],
    },
  ],
};
const print = { workId, published: true, papers: [] };
const etag = '"read"';
const savedEtag = '"saved"';

let server: TestServer;

function send(method: string, path: string, headers: Record<string, string> = {}, data?: unknown) {
  return fetch(`${server.baseUrl}/api/gallery/prints${path}`, {
    body: data === undefined ? null : JSON.stringify(data),
    headers,
    method,
  });
}

function changeHeaders(): Record<string, string> {
  return { ...adminHeaders(), "Content-Type": "application/json", "If-Match": etag };
}

function createHeaders(): Record<string, string> {
  const { "If-Match": _, ...headers } = changeHeaders();

  return { ...headers, "If-None-Match": "*" };
}

beforeAll(async () => {
  server = await startTestServer(routeApp("/api/gallery/prints", galleryPrintsRouter));
});

beforeEach(() => {
  vi.clearAllMocks();
  auth.verifySession.mockResolvedValue(admin);
  service.listPrints.mockResolvedValue({ data: { prints: [print] }, etag });
  service.getPrint.mockResolvedValue({ data: print, etag });
  service.createPrint.mockResolvedValue({ data: print, etag: savedEtag });
  service.replacePrint.mockResolvedValue({ data: print, etag: savedEtag });
  service.deletePrint.mockResolvedValue(undefined);
});

afterAll(() => server.close());

describe("reading the prints", () => {
  it("lists them to the admin alone, kept from a shared cache", async () => {
    const response = await send("GET", "/", adminHeaders());

    expect(response.status).toBe(200);
    expect(response.headers.get("etag")).toBe(etag);
    expect(response.headers.get("cache-control")).toBe("private, no-cache");
    expect(await response.json()).toEqual({ prints: [print] });
  });

  it("returns the print of a work by the id of the work", async () => {
    const response = await send("GET", `/${workId}`, adminHeaders());

    expect(response.status).toBe(200);
    expect(service.getPrint).toHaveBeenCalledWith(workId);
  });

  it("refuses a visitor with 401: the site reads a print in its work", async () => {
    auth.verifySession.mockRejectedValue(new UnauthorizedError());

    expect((await send("GET", "/")).status).toBe(401);
    expect((await send("GET", `/${workId}`)).status).toBe(401);
  });

  it("finds no print of a work not named by a UUID, and passes on 404", async () => {
    expect((await send("GET", "/slon", adminHeaders())).status).toBe(404);
    expect(service.getPrint).not.toHaveBeenCalled();

    service.getPrint.mockRejectedValue(new NotFoundError("There is no print"));
    expect((await send("GET", `/${workId}`, adminHeaders())).status).toBe(404);
  });
});

describe("saving a print", () => {
  it("creates it with If-None-Match: * and returns 201 with its ETag", async () => {
    const response = await send("PUT", `/${workId}`, createHeaders(), body);

    expect(response.status).toBe(201);
    expect(response.headers.get("etag")).toBe(savedEtag);
    expect(service.createPrint).toHaveBeenCalledWith(workId, body);
  });

  it("replaces it against the ETag it was read with", async () => {
    const response = await send("PUT", `/${workId}`, changeHeaders(), body);

    expect(response.status).toBe(200);
    expect(service.replacePrint).toHaveBeenCalledWith(workId, body, etag);
  });

  it("returns 428 without If-Match or If-None-Match, and 400 for an invalid body", async () => {
    const { "If-Match": _, ...headers } = changeHeaders();

    expect((await send("PUT", `/${workId}`, headers, body)).status).toBe(428);
    expect(
      (await send("PUT", `/${workId}`, changeHeaders(), { published: true, papers: [] })).status,
    ).toBe(400);
    expect(service.replacePrint).not.toHaveBeenCalled();
  });

  it.each([
    [new PreconditionFailedError(), 412],
    [new UnprocessableContentError(), 422],
  ])("passes on %s as %i", async (error, status) => {
    service.createPrint.mockRejectedValue(error);

    expect((await send("PUT", `/${workId}`, createHeaders(), body)).status).toBe(status);
  });

  it("refuses a change without the session of the admin", async () => {
    auth.verifySession.mockRejectedValue(new UnauthorizedError());

    expect((await send("PUT", `/${workId}`, createHeaders(), body)).status).toBe(401);
    expect(service.createPrint).not.toHaveBeenCalled();
  });
});

describe("deleting a print", () => {
  it("deletes it against the ETag it was read with", async () => {
    const response = await send("DELETE", `/${workId}`, changeHeaders());

    expect(response.status).toBe(204);
    expect(service.deletePrint).toHaveBeenCalledWith(workId, etag);
  });

  it("returns 428 without If-Match", async () => {
    const { "If-Match": _, ...headers } = changeHeaders();

    expect((await send("DELETE", `/${workId}`, headers)).status).toBe(428);
  });
});
