/**
 * Pixel-perfect (rect-based) collision between pipe and box.
 * Success = at least one pixel of the falling pipe overlaps the box at tap moment.
 */

export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/**
 * Returns true if two axis-aligned rectangles overlap by at least one pixel.
 */
export function rectsOverlap(a: Rect, b: Rect): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/**
 * Convert DOMRect or getBoundingClientRect() result to Rect.
 */
export function domRectToRect(r: DOMRect): Rect {
  return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
}
