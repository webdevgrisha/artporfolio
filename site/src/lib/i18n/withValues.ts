/**
 * A text of the interface with its places filled: `{count}` in «Set of {count}» takes the value of
 * `count`. The places keep their names in every language, wherever the words put them.
 */
export function withValues(text: string, values: Record<string, string | number>): string {
  return text.replace(/\{(\w+)\}/gu, (place, name: string) =>
    name in values ? String(values[name]) : place,
  );
}
