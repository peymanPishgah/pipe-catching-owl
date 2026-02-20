/**
 * Layout helpers for percentage-based, resolution-independent positioning.
 */

export function percentToVh(percent: number): string {
  return `${percent}vh`;
}

export function percentToVw(percent: number): string {
  return `${percent}vw`;
}

/** Get random integer in [min, max] inclusive */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Random delay in ms from config range [min, max] */
export function randomDelayMs(range: [number, number]): number {
  return randomInt(range[0], range[1]);
}
