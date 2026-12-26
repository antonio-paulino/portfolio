"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Close from "@mui/icons-material/Close";
import ZoomIn from "@mui/icons-material/ZoomIn";
import ZoomOut from "@mui/icons-material/ZoomOut";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { OVERLAY_EXIT_MS } from "@/lib/motion";
import { cn } from "@/lib/utils";

type LightboxProps = {
  open: boolean;
  onClose: () => void;
  /** Accessible name of the dialog. */
  label: string;
  caption?: string;
  children: ReactNode;
};

/**
 * Full-screen viewer for images and diagrams. A native modal <dialog> (focus trap,
 * Esc, inert page) rendered in a portal, so it is valid even inside a <p>.
 * Closes on Esc or a click on the backdrop; toggles 1× / 1.5× zoom.
 */
export function Lightbox({ open, onClose, label, caption, children }: LightboxProps) {
  // Stays mounted for the exit fade after `open` turns false (styles/motion.css, `.overlay`).
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open || !mounted) return;
    const timer = setTimeout(() => setMounted(false), OVERLAY_EXIT_MS);
    return () => clearTimeout(timer);
  }, [open, mounted]);

  if (!mounted) return null;
  return createPortal(
    <LightboxDialog open={open} onClose={onClose} label={label} caption={caption}>
      {children}
    </LightboxDialog>,
    document.body,
  );
}

function LightboxDialog({ open, onClose, label, caption, children }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoomed, setZoomed] = useState(false);
  const { media } = useDictionary();

  useEffect(() => {
    const dialog = ref.current;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden"; // the page behind a modal dialog would still scroll
    dialog?.showModal();
    return () => {
      dialog?.close();
      root.style.overflow = previousOverflow;
    };
  }, []);

  // Closing starts the CSS exit; the parent unmounts the dialog once it has run.
  useEffect(() => {
    if (!open) ref.current?.close();
  }, [open]);

  function onBackdropClick(event: MouseEvent<HTMLDialogElement>) {
    // Clicks on the content land on children; only the dialog box itself is "outside".
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={onBackdropClick}
      className="overlay m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-4 text-ink-primary backdrop:bg-canvas/90 sm:p-8"
    >
      <div className="pointer-events-none flex h-full flex-col items-center justify-center gap-3">
        <div className="pointer-events-auto flex w-full max-w-6xl justify-end gap-1.5">
          <ToolbarButton label={zoomed ? media.zoomOut : media.zoomIn} onClick={() => setZoomed(!zoomed)}>
            {zoomed ? <ZoomOut aria-hidden="true" sx={{ fontSize: 18 }} /> : <ZoomIn aria-hidden="true" sx={{ fontSize: 18 }} />}
          </ToolbarButton>
          <ToolbarButton label={media.close} onClick={onClose}>
            <Close aria-hidden="true" sx={{ fontSize: 18 }} />
          </ToolbarButton>
        </div>

        <div className="pointer-events-auto max-h-[80dvh] w-full max-w-6xl overflow-auto overscroll-contain rounded-xl border border-line-strong bg-surface">
          {/* Mermaid sets an inline max-width on its SVG; lift it so the zoom can enlarge it. */}
          <div
            className={cn(
              "p-4 transition-[width] duration-200 motion-reduce:transition-none sm:p-6 [&_svg]:w-full [&_svg]:max-w-none!",
              zoomed ? "w-[150%]" : "w-full",
            )}
          >
            {children}
          </div>
        </div>

        {caption && <p className="pointer-events-auto font-mono text-xs text-ink-secondary">{caption}</p>}
      </div>
    </dialog>
  );
}

function ToolbarButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="press flex h-8 w-8 items-center justify-center rounded-full border border-line-strong bg-canvas text-ink-secondary transition-colors hover:border-accent-interactive/40 hover:text-ink-primary"
    >
      {children}
    </button>
  );
}
