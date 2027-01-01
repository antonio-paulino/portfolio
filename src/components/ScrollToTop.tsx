"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import KeyboardArrowUp from "@mui/icons-material/KeyboardArrowUp";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { followScroll, isFarDown, type ScrollIntent } from "@/lib/scroll-intent";

/** Screens where the button can sit beside the text. */
const MOUSE = "(width >= 48rem) and (pointer: fine)";

/**
 * Discreet "back to top" button, shown once the page has scrolled past 400px. On phones and
 * tablets it would cover the text being read, so there it only shows when the reader scrolls back
 * up, and goes away when they read on (`followScroll`). Sits above the dock.
 */
export function ScrollToTop() {
  const { scrollY } = useScroll();
  const reduceMotion = useReducedMotion();
  const [visible, setVisible] = useState(false);
  const intent = useRef<ScrollIntent>({ y: 0, run: 0, visible: false });
  const { backToTop } = useDictionary();

  useMotionValueEvent(scrollY, "change", (y) => {
    intent.current = followScroll(intent.current, y, document.documentElement.scrollHeight - window.innerHeight);
    setVisible(window.matchMedia(MOUSE).matches ? isFarDown(y) : intent.current.visible);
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
          className="glass fixed right-5 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-30 flex size-10 cursor-pointer items-center justify-center rounded-full text-ink-primary md:bottom-6"
        >
          <KeyboardArrowUp aria-hidden="true" sx={{ fontSize: 20 }} />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
