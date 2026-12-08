export const HERO_CONFIG = {
  wordmarkWide: ["SUPER STUDIO"], // used when width/height >= 0.95
  wordmarkTall: ["SUPER", "STUDIO"], // used on portrait screens
  chainLength: 12, // number of nodes in the liquid ribbon
  dropCount: 12, // floating organic ink droplets
  radii: [
    0.105, 0.112, 0.108, 0.098, 0.088, 0.076, 0.065, 0.055, 0.045, 0.036, 0.028, 0.02,
  ], // head -> tail, in screen-height units
  chainDelay: 0.032, // seconds between each node for a fast, snappy ribbon
  shadowLag: 0.09, // seconds the soft pale-gray shadow trail lags behind
  historySeconds: 1.5, // must exceed chainLength * chainDelay + shadowLag
  headStiffness: 145, // fast, responsive spring pull toward pointer
  headDamping: 14.5, // crisp fluid overshoot without sluggish drag
  idleSecondsBeforeAuto: 2.0, // pointer idle time before auto choreography
  maxStep: 1 / 120,
} as const;
