import { HttpResponse, http as mswHttp } from "msw/http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ZodError, z } from "zod";

import { http } from "@/shared/api/http";
import { HttpError } from "@/shared/api/httpError";
import { NetworkError } from "@/shared/api/networkError";

import { problem } from "../../support/handlers";
import { server } from "../../support/server";

const itemSchema = z.object({ name: z.string() });

afterEach(() => {
  vi.restoreAllMocks();
});

describe("http", () => {
  it("sends the request under /api with the cookies and returns the parsed body", async () => {
    // The interceptor does not pass the credentials mode on to the request it gives the handler.
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    server.use(
      mswHttp.get("/api/items/1", () => HttpResponse.json({ extra: true, name: "Холст" })),
    );

    await expect(http.get({ path: "/items/1", schema: itemSchema })).resolves.toEqual({
      name: "Холст",
    });
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/items/1",
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("sends an object as JSON with its headers", async () => {
    let request: Request | undefined;
    server.use(
      mswHttp.post("/api/items/1", ({ request: received }) => {
        request = received.clone();
        return HttpResponse.json({ name: "Холст" });
      }),
    );

    await http.post({
      body: { name: "Холст" },
      headers: { "X-Request": "edit" },
      path: "/items/1",
      schema: itemSchema,
    });

    expect(request?.headers.get("Content-Type")).toBe("application/json");
    expect(request?.headers.get("X-Request")).toBe("edit");
    await expect(request?.json()).resolves.toEqual({ name: "Холст" });
  });

  it("sends FormData as multipart with the boundary set by the browser", async () => {
    let request: Request | undefined;
    server.use(
      mswHttp.post("/api/items", ({ request: received }) => {
        request = received.clone();
        return HttpResponse.json({ name: "Холст" });
      }),
    );
    const body = new FormData();
    body.set("alt", "Портрет");
    body.set("file", new File(["photo"], "photo.png", { type: "image/png" }));

    await http.post({ body, path: "/items", schema: itemSchema });

    expect(request?.headers.get("Content-Type")).toMatch(/^multipart\/form-data; boundary=/);
    const formData = await request?.formData();
    expect(formData?.get("alt")).toBe("Портрет");
    expect(formData?.get("file")).toBeInstanceOf(File);
  });

  it("resolves a request without a body or content", async () => {
    server.use(
      mswHttp.post("/api/items/1/publish", ({ request }) => {
        expect(request.headers.has("Content-Type")).toBe(false);
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(http.postVoid({ path: "/items/1/publish" })).resolves.toBeUndefined();
  });

  it("rejects an error response with its status", async () => {
    server.use(mswHttp.get("/api/items/1", () => problem(404)));

    const request = http.get({ path: "/items/1", schema: itemSchema });

    await expect(request).rejects.toBeInstanceOf(HttpError);
    await expect(request).rejects.toMatchObject({ status: 404 });
  });

  it("rejects a request that got no response as a network error", async () => {
    server.use(mswHttp.get("/api/items/1", () => HttpResponse.error()));

    await expect(http.get({ path: "/items/1", schema: itemSchema })).rejects.toBeInstanceOf(
      NetworkError,
    );
  });

  it("rejects a response that does not match the schema", async () => {
    server.use(mswHttp.get("/api/items/1", () => HttpResponse.json({ name: 1 })));

    await expect(http.get({ path: "/items/1", schema: itemSchema })).rejects.toBeInstanceOf(
      ZodError,
    );
  });
});

describe("http entity tags", () => {
  const etag = '"list-tag"';

  it("returns the ETag of a representation with its body", async () => {
    server.use(
      mswHttp.get("/api/items", () =>
        HttpResponse.json({ name: "Холст" }, { headers: { ETag: etag } }),
      ),
    );

    await expect(http.getWithETag({ path: "/items", schema: itemSchema })).resolves.toEqual({
      data: { name: "Холст" },
      etag,
    });
  });

  it("sends a conditional PUT with If-Match and returns the new ETag", async () => {
    let request: Request | undefined;
    server.use(
      mswHttp.put("/api/items", ({ request: received }) => {
        request = received.clone();
        return HttpResponse.json({ name: "Холст" }, { headers: { ETag: '"new-tag"' } });
      }),
    );

    const result = await http.putIfMatch({
      body: { name: "Холст" },
      etag,
      path: "/items",
      schema: itemSchema,
    });

    expect(request?.headers.get("Content-Type")).toBe("application/json");
    expect(request?.headers.get("If-Match")).toBe(etag);
    expect(result).toEqual({ data: { name: "Холст" }, etag: '"new-tag"' });
  });

  it("deletes whatever version is saved, expecting no ETag back", async () => {
    let request: Request | undefined;
    server.use(
      mswHttp.delete("/api/items/1", ({ request: received }) => {
        request = received;
        return new HttpResponse(null, { status: 204 });
      }),
    );

    await expect(http.deleteResource({ path: "/items/1" })).resolves.toBeUndefined();
    expect(request?.headers.get("If-Match")).toBe("*");
  });

  it("fails a read that waits too long as a lost connection", async () => {
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(AbortSignal.abort(new DOMException("Timed out", "TimeoutError")));
    server.use(mswHttp.get("/api/items/1", () => HttpResponse.json({ name: "Холст" })));

    await expect(http.get({ path: "/items/1", schema: itemSchema })).rejects.toBeInstanceOf(
      NetworkError,
    );
    expect(timeout).toHaveBeenCalledWith(30_000);
  });

  it("gives a change no time limit", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    server.use(mswHttp.post("/api/items/1", () => new HttpResponse(null, { status: 204 })));

    await http.postVoid({ path: "/items/1" });

    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/items/1",
      expect.objectContaining({ signal: undefined }),
    );
  });

  it("rejects a response without the ETag it was asked for", async () => {
    server.use(mswHttp.get("/api/untagged", () => HttpResponse.json({ name: "Холст" })));

    await expect(http.getWithETag({ path: "/untagged", schema: itemSchema })).rejects.toThrow(
      "has no ETag",
    );
  });
});
