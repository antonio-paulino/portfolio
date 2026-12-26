import Close from "@mui/icons-material/Close";
import Search from "@mui/icons-material/Search";
import type { ComponentPropsWithRef } from "react";

type CommandFieldProps = Omit<ComponentPropsWithRef<"input">, "className"> & {
  closeLabel: string;
  onClose: () => void;
};

/** The palette's search row. The way out follows the pointer: the Esc key, or a close button on touch. */
export function CommandField({ closeLabel, onClose, ...input }: CommandFieldProps) {
  return (
    <div className="flex items-center gap-3 border-b border-line px-4 md:px-5">
      <Search aria-hidden="true" sx={{ fontSize: 18, color: "var(--color-ink-secondary)" }} />
      <input
        id="command-search"
        name="command-search"
        {...input}
        className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink-primary outline-none placeholder:text-ink-secondary"
      />
      <kbd className="font-mono text-label text-ink-secondary pointer-coarse:hidden">esc</kbd>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="press -mr-3 hidden size-11 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary pointer-coarse:flex"
      >
        <Close aria-hidden="true" sx={{ fontSize: 20 }} />
      </button>
    </div>
  );
}
