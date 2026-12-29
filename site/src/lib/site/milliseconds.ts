/**
 * A CSS time, such as the value of a token of motion, in milliseconds: `800ms` and `.8s` alike, as
 * the build writes a time in whichever unit is shorter. Anything else is 0, as no time at all.
 */
export function milliseconds(time: string): number {
  const match = /^\s*(-?(?:\d+\.?\d*|\.\d+))(ms|s)\s*$/u.exec(time);

  if (match === null) {
    return 0;
  }

  const [, amount = "0", unit] = match;

  return Number(amount) * (unit === "s" ? 1000 : 1);
}
