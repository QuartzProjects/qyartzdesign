import type { StaticImageData } from "next/image";

/**
 * One breakpoint of a picture's box: from `query` (empty for the smallest screens) the box
 * is `width` wide in `unit`, with the shape `ratio` (width ÷ height).
 */
export type Box = { query: string; width: number; unit: "px" | "vw"; ratio: number };

/**
 * The `sizes` for a picture that covers its box (object-fit: cover). A picture wider than
 * its box is drawn at the box's height and cropped at the sides, so it is drawn wider than
 * the box: a 16:9 picture in a 4:5 box about 2.2 times as wide. Asking for the box's own
 * width would fetch a file too small for it and leave it soft.
 */
export function coverSizes(boxes: Box[], picture: StaticImageData): string {
  const ratio = picture.width / picture.height;
  return boxes
    .map(({ query, width, unit, ratio: boxRatio }) => {
      const drawn = Math.round(width * Math.max(1, ratio / boxRatio));
      return `${query} ${drawn}${unit}`.trim();
    })
    .join(", ");
}
