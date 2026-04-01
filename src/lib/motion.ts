export const motionDuration = {
  fast: 0.14,
  base: 0.2,
  slow: 0.28,
  mapFly: 0.9,
} as const;

export const motionEase = {
  out: [0.16, 1, 0.3, 1],
  inOut: [0.4, 0, 0.2, 1],
} as const;

export const listItemOffset = 8;
export const listItemStagger = 0.04;

export function withReducedMotion<T>(
  prefersReducedMotion: boolean,
  reducedValue: T,
  fullMotionValue: T
): T {
  return prefersReducedMotion ? reducedValue : fullMotionValue;
}
