import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Spinner({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className={cn("size-4 motion-safe:animate-spin", className)} {...props}>
      <path d="M21 12a9 9 0 1 1-6.2-8.56" />
    </svg>
  );
}
