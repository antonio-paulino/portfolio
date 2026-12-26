"use client";

import { useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import { useDictionary } from "@/i18n/DictionaryProvider";

const THRESHOLD = 400;

/** Discreet "back to top" button, shown once the page has scrolled past 400px. Sits above the mobile dock. */
export function ScrollToTop() {
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const { backToTop } = useDictionary();

  useMotionValueEvent(scrollY, "change", (y) => setVisible(y > THRESHOLD));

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
          className="fixed right-5 bottom-20 z-40 flex h-10 w-10 items-center justify-center rounded-full border border-line-strong bg-canvas text-ink-secondary transition-colors hover:border-accent-interactive/40 hover:text-ink-primary md:bottom-8"
        >
          <KeyboardArrowUp aria-hidden="true" sx={{ fontSize: 20 }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
