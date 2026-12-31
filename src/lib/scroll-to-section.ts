/** How long to wait for the page to arrive before giving up. */
const PATIENCE_MS = 5000;

/** An open dialog holds the page still, and puts it back where it was when it lets go. */
const isHeld = () => [document.documentElement, document.body].some((element) => getComputedStyle(element).overflowY === "hidden");

/**
 * Brings a section into view after `router.push()`. Next looks for the `#hash` as soon as it
 * navigates, when the text may still be streaming in and the search is still closing, so it stays
 * at the top: this waits for both.
 */
export function scrollToSection(path: string, id: string) {
  const until = performance.now() + PATIENCE_MS;
  function look() {
    const section = window.location.pathname === path ? document.getElementById(id) : null;
    if (section && !isHeld()) section.scrollIntoView({ behavior: "instant", block: "start" });
    else if (performance.now() < until) requestAnimationFrame(look);
  }
  requestAnimationFrame(look);
}
