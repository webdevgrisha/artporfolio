import type { ZodType, z } from "zod";

import { HttpError } from "./httpError";
import { NetworkError } from "./networkError";

type HttpOptions = Omit<RequestInit, "body" | "credentials" | "method">;

/**
 * A read waits this long for the API before it fails as a lost connection, instead of a page
 * loading forever. A change has no limit: the server would still apply one the client gave up on,
 * and a save sent again would then fail as a conflict.
 */
const readTimeoutMilliseconds = 30_000;

/** The signal of a request: the caller's, and for a read also the end of its wait. */
function requestSignal(method: string, signal: AbortSignal | null | undefined) {
  if (method !== "GET") return signal;

  const timeout = AbortSignal.timeout(readTimeoutMilliseconds);

  return signal ? AbortSignal.any([signal, timeout]) : timeout;
}

interface GetOptions<TSchema extends ZodType> extends HttpOptions {
  path: string;
  schema: TSchema;
}

interface BodyOptions<TBody extends object, TSchema extends ZodType> extends HttpOptions {
  body: TBody;
  path: string;
  schema: TSchema;
}

interface ConditionalBodyOptions<TBody extends object, TSchema extends ZodType>
  extends BodyOptions<TBody, TSchema> {
  /** The tag of the representation the change was made against, sent in If-Match. */
  etag: string;
}

interface DeleteOptions extends HttpOptions {
  path: string;
}

/** A representation with its entity tag, which a later change sends back in If-Match. */
export interface Tagged<T> {
  data: T;
  etag: string;
}

interface PostVoidOptions extends HttpOptions {
  path: string;
}

interface RequestOptions extends HttpOptions {
  /** Sent as JSON; `FormData` is sent as `multipart/form-data`. */
  body?: object;
  method: "DELETE" | "GET" | "PATCH" | "POST" | "PUT";
}

function withIfMatch(headers: HeadersInit | undefined, etag: string): Headers {
  const requestHeaders = new Headers(headers);
  requestHeaders.set("If-Match", etag);

  return requestHeaders;
}

function readETag(response: Response): string {
  const etag = response.headers.get("ETag");

  if (!etag) {
    throw new Error(`The response of ${response.url} has no ETag`);
  }

  return etag;
}

class Http {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async get<TSchema extends ZodType>({
    path,
    schema,
    ...options
  }: GetOptions<TSchema>): Promise<z.output<TSchema>> {
    const response = await this.request(path, {
      ...options,
      method: "GET",
    });

    return schema.parse(await response.json());
  }

  /** A GET that also returns the ETag of the representation, for a later conditional change. */
  async getWithETag<TSchema extends ZodType>({
    path,
    schema,
    ...options
  }: GetOptions<TSchema>): Promise<Tagged<z.output<TSchema>>> {
    const response = await this.request(path, {
      ...options,
      method: "GET",
    });

    return { data: schema.parse(await response.json()), etag: readETag(response) };
  }

  async patch<TBody extends object, TSchema extends ZodType>({
    body,
    path,
    schema,
    ...options
  }: BodyOptions<TBody, TSchema>): Promise<z.output<TSchema>> {
    const response = await this.request(path, {
      ...options,
      body,
      method: "PATCH",
    });

    return schema.parse(await response.json());
  }

  async post<TBody extends object, TSchema extends ZodType>({
    body,
    path,
    schema,
    ...options
  }: BodyOptions<TBody, TSchema>): Promise<z.output<TSchema>> {
    const response = await this.request(path, {
      ...options,
      body,
      method: "POST",
    });

    return schema.parse(await response.json());
  }

  /**
   * A PUT that replaces the representation only while it still has the tag `etag`; the server
   * rejects it with 412 otherwise. Returns the new representation and its tag.
   */
  async putIfMatch<TBody extends object, TSchema extends ZodType>({
    body,
    etag,
    headers,
    path,
    schema,
    ...options
  }: ConditionalBodyOptions<TBody, TSchema>): Promise<Tagged<z.output<TSchema>>> {
    const response = await this.request(path, {
      ...options,
      body,
      headers: withIfMatch(headers, etag),
      method: "PUT",
    });

    return { data: schema.parse(await response.json()), etag: readETag(response) };
  }

  /**
   * A PUT that creates the resource only while there is none at `path` (If-None-Match: *, RFC 9110
   * §13.1.2); the server rejects it with 412 otherwise, so repeating it never makes a second one.
   * Returns the new representation and its tag.
   */
  async putIfNoneMatch<TBody extends object, TSchema extends ZodType>({
    body,
    headers,
    path,
    schema,
    ...options
  }: BodyOptions<TBody, TSchema>): Promise<Tagged<z.output<TSchema>>> {
    const requestHeaders = new Headers(headers);
    requestHeaders.set("If-None-Match", "*");

    const response = await this.request(path, {
      ...options,
      body,
      headers: requestHeaders,
      method: "PUT",
    });

    return { data: schema.parse(await response.json()), etag: readETag(response) };
  }

  /** A POST without a body whose response has no content, such as an action endpoint. */
  async postVoid({ path, ...options }: PostVoidOptions): Promise<void> {
    await this.request(path, {
      ...options,
      method: "POST",
    });
  }

  /**
   * A DELETE of the resource itself, such as a project, whatever version is saved: a table names a
   * resource by its title, and its rows have no tags. The resource is gone afterwards, so the
   * response has neither content nor a tag.
   */
  async deleteResource({ headers, path, ...options }: DeleteOptions): Promise<void> {
    await this.request(path, {
      ...options,
      headers: withIfMatch(headers, "*"),
      method: "DELETE",
    });
  }

  /**
   * Sends the request with the cookies of the session. A change needs no token: the browser tells
   * the API itself that it comes from a page of the admin (Sec-Fetch-Site).
   */
  private async request(
    path: string,
    { body, headers, signal, ...options }: RequestOptions,
  ): Promise<Response> {
    const isFormData = body instanceof FormData;
    const requestBody = isFormData ? body : body ? JSON.stringify(body) : undefined;
    const requestHeaders = new Headers(headers);

    // The browser sets the multipart Content-Type itself, with the boundary.
    if (body && !isFormData) {
      requestHeaders.set("Content-Type", "application/json");
    }

    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        body: requestBody,
        credentials: "include",
        headers: requestHeaders,
        signal: requestSignal(options.method, signal),
      });
    } catch (error) {
      // fetch rejects with a TypeError, which a bug in the code throws as well, or with the
      // TimeoutError of a read that waited too long.
      throw new NetworkError(error);
    }

    if (!response.ok) {
      throw new HttpError(response.status);
    }

    return response;
  }
}

export const http = new Http("/api");
