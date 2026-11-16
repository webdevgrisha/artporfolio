import type { z } from "zod";

import type { Language } from "@/lib/i18n/languages";

import { ApiError } from "./apiError";
import { apiUrl } from "./apiUrl";

/** A visitor waits this long for the API before the page tells them to try again. */
const timeoutMilliseconds = 5_000;

/**
 * Sends a JSON body to a resource of the API that answers with data, such as `cart/quote`, in the
 * language of the page, and checks the answer against the schema the page relies on. Rejects with
 * ApiError when no usable data came: an error status, no answer in time, or an answer of another
 * shape.
 */
export async function postForJson<Schema extends z.ZodType>(
  path: string,
  body: unknown,
  schema: Schema,
  { language }: { language: Language },
): Promise<z.output<Schema>> {
  const url = apiUrl(path);

  url.searchParams.set("lang", language);

  let response: Response;

  try {
    response = await fetch(url, {
      body: JSON.stringify(body),
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      method: "POST",
      signal: AbortSignal.timeout(timeoutMilliseconds),
    });
  } catch (error) {
    throw new ApiError(`POST ${url.pathname} got no answer`, undefined, { cause: error });
  }

  if (!response.ok) {
    throw new ApiError(`POST ${url.pathname} answered ${response.status}`, response.status);
  }

  const parsed = schema.safeParse(await response.json().catch(() => undefined));

  if (!parsed.success) {
    throw new ApiError(`POST ${url.pathname} answered an unexpected shape`, response.status, {
      cause: parsed.error,
    });
  }

  return parsed.data;
}
