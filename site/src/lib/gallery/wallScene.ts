/** A box on the wall, in centimetres: from the start of the wall and up from the floor. */
export interface WallBox {
  /** From the start of the wall, the left in a language read from the left. */
  start: number;
  /** Up from the floor. */
  bottom: number;
  width: number;
  height: number;
}

/** A work hung on a wall over a sofa, beside a person, all at their real sizes. */
export interface WallScene {
  /** The part of the wall in sight, in centimetres. */
  width: number;
  height: number;
  work: WallBox;
  sofa: WallBox;
  person: WallBox;
}

/** A person of an everyday height, standing, as an architect draws one for scale. */
export const personSize = { width: 50, height: 170 } as const;

/** A sofa for three, from the front. */
export const sofaSize = { width: 200, height: 85 } as const;

/** The middle of a work at the height of the eyes, as galleries and museums hang them. */
const eyeLevel = 145;

/** The room left between the back of a sofa and the foot of the work over it. */
const sofaGap = 25;

/** The room between the work, or the sofa under it if wider, and the person beside them. */
const personGap = 30;

/**
 * The wall in sight past what stands on it: little at the sides, so the scene stays as narrow as
 * it can for a phone held upright; more over the highest of them, for the light over the work.
 */
const sideMargin = 15;
const topMargin = 40;

/**
 * Where a work of `size` hangs on a wall beside things of a size everyone knows, so its own size
 * is seen at a glance: over a sofa, its middle at the height of the eyes unless that brings it
 * down onto the sofa, and a person standing beside them. The wall in sight is as large as they
 * need, so a small work stays small on it and a large one fits.
 */
export function wallScene(size: { width: number; height: number }): WallScene {
  const groupWidth = Math.max(size.width, sofaSize.width);
  const middle = sideMargin + groupWidth / 2;
  const workBottom = Math.max(sofaSize.height + sofaGap, eyeLevel - size.height / 2);
  const personStart = sideMargin + groupWidth + personGap;

  return {
    width: personStart + personSize.width + sideMargin,
    height: Math.max(workBottom + size.height, personSize.height) + topMargin,
    work: {
      start: middle - size.width / 2,
      bottom: workBottom,
      width: size.width,
      height: size.height,
    },
    sofa: { start: middle - sofaSize.width / 2, bottom: 0, ...sofaSize },
    person: { start: personStart, bottom: 0, ...personSize },
  };
}
