// Source: Arc UI motion tokens (free tier), https://uiarc.dev, via the platform
// design system. Licence: MIT. One place for the site's easing and timing.
export const EASE = {
  enter: [0.16, 1, 0.3, 1],
  exit: [0.7, 0, 0.84, 0],
  standard: [0.22, 1, 0.36, 1],
  inOut: [0.65, 0, 0.35, 1],
} as const;

export const SPRING = {
  /** The gliding nav highlight. */
  morph: { type: "spring", stiffness: 380, damping: 32, mass: 0.8 },
  gentle: { type: "spring", stiffness: 200, damping: 26 },
} as const;
