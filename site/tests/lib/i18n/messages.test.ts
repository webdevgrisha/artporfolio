import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import { languages } from "@/lib/i18n/languages";
import english from "@/lib/i18n/messages/en.json";

/** The places of a text to fill, such as `{count}`, sorted. */
function places(text: string): string[] {
  return (text.match(/\{\w+\}/gu) ?? []).sort();
}

const messagesDirectory = new URL("../../../src/lib/i18n/messages/", import.meta.url);

describe.each(languages.filter((language) => language !== "en"))("messages/%s.json", (language) => {
  it("has a text for each key of English and no other key", async () => {
    const file = new URL(`${language}.json`, messagesDirectory);
    const messages = JSON.parse(await readFile(file, "utf8")) as Record<string, unknown>;

    expect(Object.keys(messages).sort()).toEqual(Object.keys(english).sort());
    for (const text of Object.values(messages)) {
      expect(text).toEqual(expect.stringMatching(/\S/));
    }
  });

  it("keeps the places of each text, such as {count}, under their English names", async () => {
    const file = new URL(`${language}.json`, messagesDirectory);
    const messages = JSON.parse(await readFile(file, "utf8")) as Record<string, string>;

    for (const [key, text] of Object.entries(english)) {
      expect(places(messages[key] ?? ""), key).toEqual(places(text));
    }
  });
});
