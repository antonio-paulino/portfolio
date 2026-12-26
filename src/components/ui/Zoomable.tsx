"use client";

import { useState, type ReactNode } from "react";
import { ExpandButton } from "@/components/ui/ExpandButton";
import { Lightbox } from "@/components/ui/Lightbox";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import { cn } from "@/lib/utils";

type ZoomableProps = {
  /** What is being expanded, for the button and dialog labels. Empty → the dictionary's "image". */
  label?: string;
  caption?: string;
  /** `span` keeps markdown images valid inside a <p>. */
  as?: "div" | "span";
  className?: string;
  children: ReactNode;
};

/** Wraps a framed visual with an expand button; the same content opens in the Lightbox. */
export function Zoomable({ label: givenLabel, caption, as: Tag = "div", className, children }: ZoomableProps) {
  const [open, setOpen] = useState(false);
  const { media } = useDictionary();
  const label = givenLabel || media.image;
  return (
    <Tag className={cn("group/zoom relative block", className)}>
      {children}
      <ExpandButton label={format(media.expand, { label })} onClick={() => setOpen(true)} />
      <Lightbox open={open} onClose={() => setOpen(false)} label={label} caption={caption}>
        {children}
      </Lightbox>
    </Tag>
  );
}
