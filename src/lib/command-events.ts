/** Tiny decoupled bridge between the top-bar button and the command palette. */
export const OPEN_COMMAND_PALETTE = "command-palette:open";

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE));
}
