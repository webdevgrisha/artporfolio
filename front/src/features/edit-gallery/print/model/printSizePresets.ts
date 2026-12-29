/** Sizes prints are often made in, in centimetres, as the form holds them. */
export const printSizePresets: readonly { label: string; width: string; height: string }[] = [
  { label: "A4", width: "21", height: "29,7" },
  { label: "A3", width: "29,7", height: "42" },
  { label: "A2", width: "42", height: "59,4" },
  { label: "30 × 40", width: "30", height: "40" },
  { label: "50 × 70", width: "50", height: "70" },
];
