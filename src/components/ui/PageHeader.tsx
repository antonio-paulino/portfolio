import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { frameGridWide, frameInset } from "./frame-styles";

/** Page titles share the hero's setting; the size depends on the page. */
export const displayHeading = "font-semibold tracking-[-0.045em] text-balance text-ink-primary";

/** The larger text beside a page title and in an article's band. */
export const leadText = "text-[1.0625rem] leading-relaxed text-pretty text-ink-secondary md:text-[1.1875rem]";

type PageHeaderProps = {
  title: string;
  /** The intro. */
  children?: ReactNode;
  /** Under the intro: languages, buttons. */
  extra?: ReactNode;
};

/** Top of a page, inside its `Frame`: a large title on the narrow track, the intro on the wide one. */
export function PageHeader({ title, children, extra }: PageHeaderProps) {
  return (
    <header className={cn("pt-16 pb-10 md:pt-44 md:pb-16 lg:items-end", frameGridWide, frameInset)}>
      <h1 className={cn("text-[min(2.75rem,11vw)] leading-[1.02] md:text-[clamp(2.75rem,6vw,5.25rem)]", displayHeading)}>{title}</h1>
      <div>
        <p className={cn("max-w-144", leadText)}>{children}</p>
        {extra}
      </div>
    </header>
  );
}
