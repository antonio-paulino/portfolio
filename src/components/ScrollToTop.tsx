"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import { useDictionary } from "@/i18n/DictionaryProvider";

const THRESHOLD = 400;

/**
 * Discreet "back to top" button, shown once the page has scrolled past 400px. On phones it would
 * cover the text being read, so there it only shows while scrolling back up. Sits above the dock.
 */
export function ScrollToTop() {
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const { backToTop } = useDictionary();

  useMotionValueEvent(scrollY, "change", (y) => {
    const delta = y - (scrollY.getPrevious() ?? 0);
    if (y <= THRESHOLD || window.matchMedia("(width >= 48rem)").matches) setVisible(y > THRESHOLD);
    // A finger resting on the screen moves it by a pixel or two.
    else if (Math.abs(delta) > 3) setVisible(delta < 0);
  });

  function toTop() {
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    // Hand focus to the page top so keyboard users don't lose their place when the button hides.
    document.querySelector<HTMLElement>("main")?.focus({ preventScroll: true });
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={toTop}
          aria-label={backToTop}
          title={backToTop}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          whileTap={{ scale: 0.94 }}
          className="fixed right-5 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-30 flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-surface text-ink-primary transition-colors hover:border-accent-interactive/40 md:bottom-6 md:size-9"
        >
          <KeyboardArrowUp aria-hidden="true" sx={{ fontSize: 20 }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
