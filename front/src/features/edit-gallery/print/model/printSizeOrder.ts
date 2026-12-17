interface Sized {
  size: { width: number; height: number };
}

/** Orders sizes from the smallest sheet; of two the same, the narrower first. */
export function bySizeArea(first: Sized, second: Sized): number {
  return (
    first.size.width * first.size.height - second.size.width * second.size.height ||
    first.size.width - second.size.width
  );
}
