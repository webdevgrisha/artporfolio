const centimetresPerInch = 2.54;

/**
 * A side in inches, rounded to hundredths. A side measured in inches with two decimals and saved in
 * centimetres comes back as measured: 16 inches are stored as 40.64 cm and read as 16 again.
 */
function toInches(centimetres: number): number {
  return Math.round((centimetres / centimetresPerInch) * 100) / 100;
}

type Size = { width: number; height: number };

/** A size in centimetres, of a work or a print, with the same size in inches. */
export function withInches(size: Size): { size: Size; sizeInches: Size } {
  return { size, sizeInches: { width: toInches(size.width), height: toInches(size.height) } };
}
