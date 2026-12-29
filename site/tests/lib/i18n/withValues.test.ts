import { describe, expect, it } from "vitest";

import { withValues } from "@/lib/i18n/withValues";

describe("withValues", () => {
  it("fills each place by its name, wherever the words put it", () => {
    expect(withValues("Page {page} of {count}", { count: 3, page: 1 })).toBe("Page 1 of 3");
    expect(withValues("{count} 件のセット", { count: 30 })).toBe("30 件のセット");
  });

  it("leaves a place without a value as it is", () => {
    expect(withValues("Set of {count}", {})).toBe("Set of {count}");
  });
});
