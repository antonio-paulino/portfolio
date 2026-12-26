/** Shared motion values (client-safe). The CSS side lives in styles/motion.css. */

/**
 * The critically damped spring (ratio ≈ 1) of the nav highlight and the side index:
 * it glides to its target and settles without a bounce.
 */
export const glideSpring = { type: "spring", stiffness: 340, damping: 36 } as const;

/**
 * How long a closing overlay keeps its content mounted: the `.overlay` exit fade
 * (0.22s in styles/motion.css) plus a frame.
 */
export const OVERLAY_EXIT_MS = 240;
