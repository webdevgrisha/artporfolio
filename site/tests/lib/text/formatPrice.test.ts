import { describe, expect, it } from "vitest";

import { formatPrice } from "@/lib/text/formatPrice";

describe("formatPrice", () => {
  it("writes a whole amount as the language does, without cents", () => {
    expect(formatPrice(1500, "USD", "en")).toBe("$1,500");
    // German puts a no-break space between the amount and the sign.
    expect(formatPrice(240, "EUR", "de")).toBe("240\u00a0€");
  });
});
