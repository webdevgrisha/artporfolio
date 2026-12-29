import { describe, expect, it } from "vitest";

import { tidyPriceText, toWorkPrice } from "@/features/edit-gallery/work/model/workPriceInput";

describe("a price as typed, once its field is left", () => {
  it("is split into thousands, as a saved price is shown", () => {
    expect(tidyPriceText("2100")).toBe("2 100");
    expect(tidyPriceText("1 500 000")).toBe("1 500 000");
    expect(tidyPriceText("950")).toBe("950");
  });

  it("stays as typed while empty or wrong, so its error still points at it", () => {
    expect(tidyPriceText("")).toBe("");
    expect(tidyPriceText("12,5")).toBe("12,5");
    expect(tidyPriceText("-50")).toBe("-50");
    expect(tidyPriceText("0")).toBe("0");
  });

  it("is read back as the number typed", () => {
    expect(toWorkPrice({ price: tidyPriceText("2100"), discountPercent: "" })).toMatchObject({
      amount: 2100,
    });
  });
});
