import { describe, expect, it } from "vitest";

import { formatWorkDate, type GalleryWork, monthOptions } from "@/entities/gallery";
import { formatPrice } from "@/features/edit-gallery/work/model/formatPrice";
import { formatWorkFormat } from "@/features/edit-gallery/work/model/workFormat";
import { workFormSchema } from "@/features/edit-gallery/work/model/workFormSchema";
import {
  emptyWorkFormValues,
  toWorkFormValues,
  toWorkSize,
} from "@/features/edit-gallery/work/model/workFormValues";
import {
  discountedAmount,
  discountedPriceIn,
} from "@/features/edit-gallery/work/model/workPriceAmount";
import { toWorkPrice } from "@/features/edit-gallery/work/model/workPriceInput";
import {
  toEditionBody,
  toOriginalBody,
  toPrintBody,
} from "@/features/edit-gallery/work/model/workSaleBody";
import { formatWorkSize } from "@/features/edit-gallery/work/model/workSize";

import { fieldErrors } from "../../../../support/schema";

const work = {
  ...emptyWorkFormValues,
  description: "Масло, холст.",
  height: "70",
  month: "3",
  photo: new File([""], "elephant.png"),
  sectionIds: ["section-1"],
  materialIds: ["material-1"],
  colorIds: ["color-1"],
  paletteIds: ["palette-1"],
  photoAlt: "Слон на закате",
  title: "Слон",
  width: "50",
  year: "2024",
};

/** A saved work, with only the fields the form reads. */
const savedWork = {
  description: "",
  month: 3,
  country: "PL",
  city: "Варшава",
  photo: { alt: "Стрекоза" },
  processPhotos: [],
  sectionIds: [],
  materialIds: [],
  colorIds: [],
  paletteIds: [],
  format: "diptych",
  saleStatus: "reserved",
  published: false,
  original: { status: "reserved", price: null },
  edition: null,
  print: null,
  size: { height: 27.9, width: 21.6 },
  title: "Стрекоза",
  year: 2025,
} as unknown as GalleryWork;

describe("workFormSchema", () => {
  it("needs every field but the process photos", () => {
    expect(fieldErrors(workFormSchema, work)).toEqual({});
    expect(fieldErrors(workFormSchema, emptyWorkFormValues)).toEqual({
      description: ["Введите описание"],
      height: ["Введите размер"],
      colorIds: ["Выберите хотя бы один цвет"],
      materialIds: ["Выберите хотя бы один материал"],
      month: ["Выберите месяц"],
      paletteIds: ["Выберите хотя бы одну палитру"],
      photo: ["Выберите фото"],
      sectionIds: ["Выберите хотя бы один раздел"],
      title: ["Введите название"],
      width: ["Введите размер"],
      year: ["Введите год"],
    });
  });

  it("takes sides with up to two decimals, after a comma or a point", () => {
    expect(fieldErrors(workFormSchema, { ...work, width: "29,7", height: "8.5" })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, width: "29,755", height: "abc" })).toEqual({
      height: ["Введите число, например 29,7"],
      width: ["Введите число, например 29,7"],
    });
  });

  it("needs sides above zero and within the limit", () => {
    expect(fieldErrors(workFormSchema, { ...work, width: "0", height: "10001" })).toEqual({
      height: [`Не больше ${(10_000).toLocaleString("ru")}`],
      width: ["Размер больше нуля"],
    });
  });

  it("takes a year from 1900 up to this year", () => {
    const thisYear = new Date().getFullYear();

    expect(fieldErrors(workFormSchema, { ...work, year: String(thisYear) })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, year: "1899" })).toEqual({
      year: ["Не раньше 1900"],
    });
    expect(fieldErrors(workFormSchema, { ...work, year: String(thisYear + 1) })).toEqual({
      year: ["Год ещё не наступил"],
    });
    expect(fieldErrors(workFormSchema, { ...work, year: "24" })).toEqual({
      year: ["Введите год четырьмя цифрами"],
    });
  });

  it("takes up to 20 process photos, each with its description", () => {
    const row = () => ({
      alt: "Набросок",
      file: new File([""], "sketch.png"),
      status: "new" as const,
    });

    expect(
      fieldErrors(workFormSchema, { ...work, photos: Array.from({ length: 20 }, row) }),
    ).toEqual({});
    expect(
      fieldErrors(workFormSchema, { ...work, photos: Array.from({ length: 21 }, row) }),
    ).toEqual({ photos: ["Не больше 20 фото"] });
    expect(fieldErrors(workFormSchema, { ...work, photos: [{ ...row(), alt: "" }] })).toEqual({
      "photos.0.alt": ["Опишите, что на фото"],
    });
  });

  it("takes this month, but not a month to come", () => {
    const now = new Date();
    const year = String(now.getFullYear());
    const month = now.getMonth() + 1;

    expect(fieldErrors(workFormSchema, { ...work, month: String(month), year })).toEqual({});

    if (month < 12) {
      expect(fieldErrors(workFormSchema, { ...work, month: String(month + 1), year })).toEqual({
        month: ["Этот месяц ещё не наступил"],
      });
    }
  });

  it("limits the texts", () => {
    expect(
      fieldErrors(workFormSchema, {
        ...work,
        description: "a".repeat(2_001),
        title: "a".repeat(101),
      }),
    ).toEqual({
      description: ["Не длиннее 2000 символов"],
      title: ["Не длиннее 100 символов"],
    });
  });
});

describe("the materials in the form", () => {
  it("takes up to ten materials", () => {
    const ids = (count: number) => Array.from({ length: count }, (_, index) => `m${String(index)}`);

    expect(fieldErrors(workFormSchema, { ...work, materialIds: ids(10) })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, materialIds: ids(11) })).toEqual({
      materialIds: ["Не больше 10 материалов"],
    });
  });
});

describe("the colors in the form", () => {
  it("takes up to ten colors", () => {
    const ids = (count: number) => Array.from({ length: count }, (_, index) => `c${String(index)}`);

    expect(fieldErrors(workFormSchema, { ...work, colorIds: ids(10) })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, colorIds: ids(11) })).toEqual({
      colorIds: ["Не больше 10 цветов"],
    });
  });
});

describe("the palettes in the form", () => {
  it("takes up to five palettes", () => {
    const ids = (count: number) => Array.from({ length: count }, (_, index) => `p${String(index)}`);

    expect(fieldErrors(workFormSchema, { ...work, paletteIds: ids(5) })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, paletteIds: ids(6) })).toEqual({
      paletteIds: ["Не больше 5 палитр"],
    });
  });
});

describe("the format in the form", () => {
  it("shows the format in the table", () => {
    expect(formatWorkFormat("single")).toBe("Одна работа");
    expect(formatWorkFormat("diptych")).toBe("Диптих");
    expect(formatWorkFormat("triptych")).toBe("Триптих");
  });
});

describe("the place in the form", () => {
  it("takes no city, or a city up to 100 characters", () => {
    expect(fieldErrors(workFormSchema, { ...work, city: "" })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, city: "а".repeat(100) })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, city: "а".repeat(101) })).toEqual({
      city: ["Не длиннее 100 символов"],
    });
  });

  it("shows a new work on the site, and a saved one as it was saved", () => {
    expect(emptyWorkFormValues.published).toBe(true);
    expect(toWorkFormValues(savedWork).published).toBe(false);
  });

  it("shows the saved original, and none as not for sale", () => {
    expect(toWorkFormValues(savedWork)).toMatchObject({
      saleKind: "original",
      originalStatus: "reserved",
    });
    expect(toWorkFormValues({ ...savedWork, original: null })).toMatchObject({
      saleKind: "notForSale",
      originalStatus: "available",
    });
  });

  it("shows the saved country and city, and no country as none chosen", () => {
    expect(toWorkFormValues(savedWork)).toMatchObject({ city: "Варшава", country: "PL" });
    expect(toWorkFormValues({ ...savedWork, country: null }).country).toBe("");
  });
});

describe("the price in the form", () => {
  it("takes a work without a price or a discount", () => {
    expect(
      fieldErrors(workFormSchema, { ...work, originalPrice: "", originalDiscount: "" }),
    ).toEqual({});
    expect(toWorkPrice({ price: " ", discountPercent: "" })).toBeNull();
  });

  it("takes a price in whole dollars, split into thousands or not", () => {
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "1500" })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "1 500" })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "1\u00a0500" })).toEqual({});
    expect(toWorkPrice({ price: "1 500", discountPercent: "" })).toEqual({
      amount: 1500,
      currency: "USD",
      discountPercent: null,
    });
  });

  it("needs a whole price above zero and within the limit", () => {
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "499,99" })).toEqual({
      originalPrice: ["Введите целое число, например 1 500"],
    });
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "0" })).toEqual({
      originalPrice: ["Цена больше нуля"],
    });
    expect(fieldErrors(workFormSchema, { ...work, originalPrice: "100000001" })).toEqual({
      originalPrice: [`Не больше ${(100_000_000).toLocaleString("ru")}`],
    });
  });

  it("takes a discount of a whole percent from 1 to 99, only with a price", () => {
    const priced = { ...work, originalPrice: "500" };

    expect(fieldErrors(workFormSchema, { ...priced, originalDiscount: "10" })).toEqual({});
    expect(fieldErrors(workFormSchema, { ...priced, originalDiscount: "0" })).toEqual({
      originalDiscount: ["От 1 до 99"],
    });
    expect(fieldErrors(workFormSchema, { ...priced, originalDiscount: "100" })).toEqual({
      originalDiscount: ["От 1 до 99"],
    });
    expect(fieldErrors(workFormSchema, { ...priced, originalDiscount: "12,5" })).toEqual({
      originalDiscount: ["Введите целое число"],
    });
    expect(fieldErrors(workFormSchema, { ...work, originalDiscount: "10" })).toEqual({
      originalDiscount: ["Сначала укажите цену"],
    });
  });

  it("refuses a discount that leaves nothing to pay", () => {
    expect(
      fieldErrors(workFormSchema, { ...work, originalPrice: "1", originalDiscount: "99" }),
    ).toEqual({
      originalDiscount: ["Итоговая цена получается 0 $, уменьшите скидку"],
    });
    expect(
      fieldErrors(workFormSchema, { ...work, originalPrice: "50", originalDiscount: "99" }),
    ).toEqual({});
  });

  it("shows a saved price and discount and reads them back", () => {
    const values = toWorkFormValues({
      ...savedWork,
      original: {
        status: "available",
        price: { amount: 1500, currency: "USD", discountPercent: 10, finalAmount: 1350 },
      },
    });

    expect(values).toMatchObject({ originalDiscount: "10", originalPrice: "1500" });
    expect(toOriginalBody(values)).toEqual({
      status: "available",
      price: { amount: 1500, currency: "USD", discountPercent: 10 },
    });
  });

  it("does not check the price of an original not for sale, and saves none", () => {
    const kept = { ...work, saleKind: "notForSale" as const, originalPrice: "abc" };

    expect(fieldErrors(workFormSchema, kept)).toEqual({});
    expect(toOriginalBody(kept)).toBeNull();
  });

  it("computes the price after the discount as the server does, in whole dollars", () => {
    expect(discountedAmount(500, null)).toBe(500);
    expect(discountedAmount(500, 10)).toBe(450);
    // 999 × 0.85 = 849.15
    expect(discountedAmount(999, 15)).toBe(849);
  });

  it("shows a price in dollars, split into thousands", () => {
    expect(formatPrice(1500, "USD").replace(/\s/g, " ")).toBe("1 500 $");
  });
});

describe("the price in another currency in the form", () => {
  it("is the price by the rate, with the same percent taken off", () => {
    expect(discountedPriceIn(1500, 3.9097, null)).toBe(6000);
    expect(discountedPriceIn(1500, 3.9097, 20)).toBe(4800);
  });

  it("never leaves nothing to pay", () => {
    expect(discountedPriceIn(60, 0.7423, 99)).toBe(1);
  });
});

describe("the size in the form", () => {
  it("shows a saved size with a comma and reads it back as numbers", () => {
    const values = toWorkFormValues(savedWork);

    expect(values).toMatchObject({
      format: "diptych",
      height: "27,9",
      width: "21,6",
      year: "2025",
    });
    expect(toWorkSize(values)).toEqual({ height: 27.9, width: 21.6 });
  });
});

describe("formatWorkSize", () => {
  it("shows the width first, in centimetres with a comma", () => {
    expect(formatWorkSize({ height: 42, width: 29.7 })).toBe("29,7 × 42 см");
  });
});

describe("the date of a work", () => {
  it("names the months for the list and the table", () => {
    expect(monthOptions[0]).toEqual({ label: "Январь", value: "1" });
    expect(monthOptions[11]).toEqual({ label: "Декабрь", value: "12" });
    expect(formatWorkDate({ month: 3, year: 2024 })).toBe("март 2024");
  });
});

describe("the edition in the form", () => {
  const edition = {
    ...work,
    saleKind: "edition" as const,
    editionCopies: "30",
    editionQuantity: "12",
    editionPrice: "180",
  };

  it("saves the copies, those left and the price of each, and no original", () => {
    expect(fieldErrors(workFormSchema, edition)).toEqual({});
    expect(toEditionBody({ ...edition, editionDiscount: "10", editionQuantity: " 0 " })).toEqual({
      copies: 30,
      quantity: 0,
      price: { amount: 180, currency: "USD", discountPercent: 10 },
    });
    expect(toOriginalBody(edition)).toBeNull();
  });

  it("needs copies within the limits, no more left than printed, and a price", () => {
    expect(
      fieldErrors(workFormSchema, {
        ...edition,
        editionCopies: "",
        editionQuantity: "",
        editionPrice: "",
      }),
    ).toEqual({
      editionCopies: ["Введите количество"],
      editionQuantity: ["Введите количество"],
      editionPrice: ["Введите цену"],
    });
    expect(fieldErrors(workFormSchema, { ...edition, editionCopies: "1" })).toEqual({
      editionCopies: ["Не меньше 2"],
    });
    expect(fieldErrors(workFormSchema, { ...edition, editionCopies: "1001" })).toEqual({
      editionCopies: [`Не больше ${(1_000).toLocaleString("ru")}`],
    });
    expect(fieldErrors(workFormSchema, { ...edition, editionQuantity: "31" })).toEqual({
      editionQuantity: ["Не больше 30"],
    });
  });

  it("saves no prints of an edition, whatever was typed", () => {
    const printed = { ...edition, hasPrint: true, printWidth: "abc" };

    expect(fieldErrors(workFormSchema, printed)).toEqual({});
    expect(toPrintBody(printed)).toBeNull();
  });

  it("checks and saves nothing of an edition for another choice", () => {
    const original = { ...edition, saleKind: "original" as const, editionCopies: "abc" };

    expect(fieldErrors(workFormSchema, original)).toEqual({});
    expect(toEditionBody(original)).toBeNull();
  });

  it("shows a saved edition and reads it back", () => {
    const values = toWorkFormValues({
      ...savedWork,
      original: null,
      edition: {
        copies: 30,
        quantity: 12,
        price: { amount: 180, currency: "USD", discountPercent: null, finalAmount: 180 },
      },
    });

    expect(values).toMatchObject({
      saleKind: "edition",
      editionCopies: "30",
      editionQuantity: "12",
      editionPrice: "180",
    });
    expect(toEditionBody(values)).toEqual({
      copies: 30,
      quantity: 12,
      price: { amount: 180, currency: "USD", discountPercent: null },
    });
  });
});

describe("the prints in the form", () => {
  const cotton = { materialId: "cotton", quantity: "20", price: "40", discount: "" };
  const rice = { materialId: "rice", quantity: "3", price: "80", discount: "10" };
  const printed = {
    ...work,
    hasPrint: true,
    printWidth: "21",
    printHeight: "29,7",
    printPapers: [cotton],
  };

  it("saves no prints while the box is not ticked, whatever was typed", () => {
    const unticked = { ...printed, hasPrint: false, printWidth: "abc" };

    expect(fieldErrors(workFormSchema, unticked)).toEqual({});
    expect(toPrintBody(unticked)).toBeNull();
  });

  it("saves their size and each paper, with how many are left and the price of each", () => {
    const papers = [{ ...cotton, quantity: " 0 " }, rice];

    expect(fieldErrors(workFormSchema, { ...printed, printPapers: papers })).toEqual({});
    expect(toPrintBody({ ...printed, printPapers: papers })).toEqual({
      size: { width: 21, height: 29.7 },
      papers: [
        {
          materialId: "cotton",
          quantity: 0,
          price: { amount: 40, currency: "USD", discountPercent: null },
        },
        {
          materialId: "rice",
          quantity: 3,
          price: { amount: 80, currency: "USD", discountPercent: 10 },
        },
      ],
    });
  });

  it("needs a size, as a work has", () => {
    expect(fieldErrors(workFormSchema, { ...printed, printWidth: "", printHeight: "0" })).toEqual({
      printWidth: ["Введите размер"],
      printHeight: ["Размер больше нуля"],
    });
  });

  it("needs each paper chosen once, with a whole count within the limit and a price", () => {
    const papers = (paper: Partial<typeof cotton>) => ({
      ...printed,
      printPapers: [{ ...cotton, ...paper }],
    });

    expect(
      fieldErrors(workFormSchema, papers({ materialId: "", quantity: "", price: "" })),
    ).toEqual({
      "printPapers.0.materialId": ["Выберите бумагу"],
      "printPapers.0.quantity": ["Введите количество"],
      "printPapers.0.price": ["Введите цену"],
    });
    expect(fieldErrors(workFormSchema, papers({ quantity: "2,5" }))).toEqual({
      "printPapers.0.quantity": ["Введите целое число"],
    });
    expect(fieldErrors(workFormSchema, papers({ quantity: "1001" }))).toEqual({
      "printPapers.0.quantity": [`Не больше ${(1_000).toLocaleString("ru")}`],
    });
    expect(
      fieldErrors(workFormSchema, {
        ...printed,
        printPapers: [cotton, { ...rice, materialId: "cotton" }],
      }),
    ).toEqual({ "printPapers.1.materialId": ["Эта бумага уже есть"] });
  });

  it("shows saved prints and reads them back", () => {
    const values = toWorkFormValues({
      ...savedWork,
      print: {
        size: { width: 21, height: 29.7 },
        papers: [
          {
            materialId: "cotton",
            quantity: 7,
            price: { amount: 40, currency: "USD", discountPercent: null, finalAmount: 40 },
          },
        ],
      },
    });

    expect(values).toMatchObject({
      hasPrint: true,
      printWidth: "21",
      printHeight: "29,7",
      printPapers: [{ materialId: "cotton", quantity: "7", price: "40", discount: "" }],
    });
    expect(toPrintBody(values)).toEqual({
      size: { width: 21, height: 29.7 },
      papers: [
        {
          materialId: "cotton",
          quantity: 7,
          price: { amount: 40, currency: "USD", discountPercent: null },
        },
      ],
    });
  });

  it("starts with one paper to choose, for a work without prints and for prints on none left", () => {
    const empty = [{ materialId: "", quantity: "", price: "", discount: "" }];

    expect(toWorkFormValues(savedWork)).toMatchObject({ hasPrint: false, printPapers: empty });
    expect(
      toWorkFormValues({ ...savedWork, print: { size: { width: 21, height: 30 }, papers: [] } })
        .printPapers,
    ).toEqual(empty);
  });
});
