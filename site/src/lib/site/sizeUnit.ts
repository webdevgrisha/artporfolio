/** Where the browser keeps the unit of size the visitor picked, read before the first paint. */
export const sizeUnitStorageKey = "sizeUnit";

/**
 * The regions that measure in inches, ISO 3166-1: a visitor whose language names one of them sees
 * the sizes in inches until they pick a unit; everyone else, in centimetres.
 */
export const inchRegions = ["US", "LR", "MM"];
