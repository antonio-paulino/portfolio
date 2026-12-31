"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { MobileSearch } from "@/components/command/mobile/MobileSearch";
import { OPEN_COMMAND_PALETTE } from "@/lib/command-events";

const CommandMenu = lazy(() => import("@/components/command/CommandMenu"));

type Shown = "phone" | "desktop";

/**
 * The ⌘K / Ctrl+K search's switch, mounted once in the root layout: the shortcut and the search
 * buttons (a window event) open it. There are two windows over the same list: the phone's, and
 * from md up the coss one, only downloaded the first time (or when its button is hovered). That
 * one stays mounted after closing, so it can ease out.
 */
export function CommandPalette() {
  const [open, setOpen] = useState(false);
  // Which window the last opening asked for.
  const [shown, setShown] = useState<Shown>();

  useEffect(() => {
    const pick = () => setShown(window.matchMedia("(width >= 48rem)").matches ? "desktop" : "phone");
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        pick();
        setOpen((current) => !current);
      }
    }
    function onOpen() {
      pick();
      setOpen(true);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_COMMAND_PALETTE, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_COMMAND_PALETTE, onOpen);
    };
  }, []);

  return (
    <>
      <MobileSearch open={open && shown === "phone"} onClose={() => setOpen(false)} />
      {shown === "desktop" && (
        <Suspense fallback={null}>
          <CommandMenu open={open} onOpenChange={setOpen} />
        </Suspense>
      )}
    </>
  );
}
