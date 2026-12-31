import Close from "@mui/icons-material/Close";
import Search from "@mui/icons-material/Search";
import type { ComponentPropsWithRef } from "react";
import { Kbd } from "@/components/coss/kbd";

type CommandFieldProps = Omit<ComponentPropsWithRef<"input">, "className"> & {
  closeLabel: string;
  onClose: () => void;
};

/** The phone window's search row. The way out follows the pointer: the Esc key, or a close button on touch. */
export function CommandField({ closeLabel, onClose, ...input }: CommandFieldProps) {
  return (
    <div className="flex items-center gap-3 px-4">
      <Search aria-hidden="true" sx={{ fontSize: 18, color: "var(--color-ink-secondary)" }} />
      <input
        id="command-search"
        name="command-search"
        {...input}
        className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink-primary outline-none placeholder:text-ink-secondary"
      />
      <Kbd className="h-6 px-1.5 pointer-coarse:hidden">Esc</Kbd>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="press -mr-2.5 hidden size-10 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:text-ink-primary pointer-coarse:flex"
      >
        <Close aria-hidden="true" sx={{ fontSize: 20 }} />
      </button>
    </div>
  );
}
