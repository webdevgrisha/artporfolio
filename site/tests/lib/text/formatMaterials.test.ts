import { describe, expect, it } from "vitest";

import { formatMaterials } from "@/lib/text/formatMaterials";

describe("formatMaterials", () => {
  it("keeps the order of the artist and a capital only on the first", () => {
    expect(formatMaterials(["Холст", "Масло"], "ru")).toBe("Холст, масло");
    expect(formatMaterials(["Canvas", "Oil", "Gold leaf"], "en")).toBe("Canvas, oil, gold leaf");
  });

  it("keeps a name written in capitals", () => {
    expect(formatMaterials(["Акрил", "МДФ"], "ru")).toBe("Акрил, МДФ");
  });

  it("keeps the capitals of a language that writes every noun so", () => {
    expect(formatMaterials(["Öl", "Leinwand"], "de")).toBe("Öl, Leinwand");
  });

  it("joins the items as the language does, with no «and» before the last", () => {
    expect(formatMaterials(["Öl", "Leinwand", "Blattgold"], "de")).toBe("Öl, Leinwand, Blattgold");
    expect(formatMaterials(["画布", "油彩"], "zh-Hans")).toBe("画布、油彩");
  });

  it("writes a single material as it is", () => {
    expect(formatMaterials(["Бумага"], "ru")).toBe("Бумага");
  });
});
