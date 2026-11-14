import { currencyStorageKey } from "@/lib/site/currency";

/** The currency the visitor picked, kept in the browser, or null when none is or it is blocked. */
export function storedCurrency(): string | null {
  try {
    return localStorage.getItem(currencyStorageKey);
  } catch {
    return null;
  }
}
