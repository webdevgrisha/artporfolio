/**
 * The languages that write every noun with a capital, so a material keeps its capital wherever it
 * stands in the list: «Öl, Leinwand».
 */
const capitalNouns = new Set(["de"]);

/**
 * The materials of a work as a label in a gallery writes them, in the order the artist gave:
 * «Холст, масло», «Canvas, oil», «画布、油彩». Only the first starts with a capital, unless the
 * language writes every noun so; a name in capitals, such as «МДФ», keeps them.
 */
export function formatMaterials(titles: readonly string[], languageTag: string): string {
  const keepsCapitals = capitalNouns.has(new Intl.Locale(languageTag).language);
  const items = titles.map((title, index) =>
    index === 0 || keepsCapitals ? title : withSmallInitial(title, languageTag),
  );

  return items.join(listSeparator(languageTag));
}

/**
 * What the language puts between the items of a list, a comma in most and «、» in Japanese: the
 * one between two of the middle, as a label lists the materials without an «and» before the last.
 */
function listSeparator(languageTag: string): string {
  const list = new Intl.ListFormat(languageTag, { style: "narrow", type: "conjunction" });
  const text = list.format(["\u0000", "\u0001", "\u0002"]);

  return text.slice(text.indexOf("\u0000") + 1, text.indexOf("\u0001"));
}

/** «Масло» → «масло»; a word whose second letter is a capital too, as «МДФ», is left as it is. */
function withSmallInitial(title: string, languageTag: string): string {
  const [first = "", second = ""] = [...title];
  const isName = second !== second.toLocaleLowerCase(languageTag);

  return isName ? title : first.toLocaleLowerCase(languageTag) + title.slice(first.length);
}
