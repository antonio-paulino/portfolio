"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Zoomable } from "@/components/ui/Zoomable";
import { useResolvedTheme } from "@/components/theme/useTheme";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";
import type { Theme } from "@/lib/theme";

type MermaidModule = typeof import("mermaid").default;

let mermaidPromise: Promise<MermaidModule> | null = null;

/** Loads Mermaid on demand (it's large); it is configured before each render. */
const loadMermaid = () => (mermaidPromise ??= import("mermaid").then(({ default: mermaid }) => mermaid));

/** Mermaid needs real colours, so they are read from the CSS tokens of the theme in use. */
function configure(mermaid: MermaidModule, theme: Theme) {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => css.getPropertyValue(`--color-${name}`).trim();
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    fontFamily: "var(--font-mono), monospace",
    themeVariables: {
      darkMode: theme === "dark",
      background: token("surface"),
      primaryColor: token("canvas"),
      primaryBorderColor: token("accent-primary"),
      primaryTextColor: token("ink-primary"),
      secondaryColor: token("surface"),
      lineColor: token("accent-interactive"),
      fontFamily: "var(--font-mono), monospace",
      fontSize: "13px",
      // Subgraphs and edge labels stay on the same quiet surfaces.
      clusterBkg: token("surface"),
      clusterBorder: token("line-strong"),
      edgeLabelBackground: token("surface"),
      tertiaryColor: token("surface"),
    },
  });
  return mermaid;
}

type State = { status: "loading" } | { status: "ready"; svg: string } | { status: "error"; message: string };

/**
 * Renders a Mermaid chart client-side. Mermaid is only downloaded once the diagram
 * comes within ~one screen of the viewport, so readers who never scroll that far
 * never pay for it. Until it's ready, the raw source is shown (also the no-JS fallback).
 * It is drawn again in the new colours when the theme changes.
 */
export function MermaidDiagram({ chart }: { chart: string }) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const placeholderRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<State>({ status: "loading" });
  const { media } = useDictionary();
  const theme = useResolvedTheme();

  useEffect(() => {
    const element = placeholderRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    loadMermaid()
      .then((mermaid) => configure(mermaid, theme).render(id, chart.trim()))
      .then(({ svg }) => {
        if (!cancelled) setState({ status: "ready", svg });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({ status: "error", message: error instanceof Error ? error.message : String(error) });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [visible, id, chart, theme]);

  if (state.status === "ready") {
    return (
      <Zoomable label={media.diagram} className="not-prose my-8 rounded-xl border border-line-strong bg-surface">
        <div className="overflow-x-auto p-6 sm:p-8">
          <div
            role="img"
            aria-label={media.diagram}
            // Mermaid sets width=100% + an inline max-width (natural size). Below sm we
            // keep a readable minimum width and let the frame scroll horizontally.
            className="w-full [&_svg]:mx-auto [&_svg]:h-auto [&_svg]:min-w-[34rem] sm:[&_svg]:min-w-0"
            // Mermaid output, rendered with securityLevel "strict".
            dangerouslySetInnerHTML={{ __html: state.svg }}
          />
        </div>
      </Zoomable>
    );
  }

  return (
    <figure ref={placeholderRef} className="not-prose my-8 overflow-x-auto rounded-xl border border-line-strong bg-surface p-6 sm:p-8">
      {/* Raw source while Mermaid loads, if it fails, and without JS. */}
      <pre className="font-mono text-xs leading-relaxed whitespace-pre text-ink-secondary">{chart.trim()}</pre>
      {state.status === "error" && (
        <figcaption className="mt-3 font-mono text-xs text-ink-secondary">
          {format(media.diagramError, { message: state.message })}
        </figcaption>
      )}
    </figure>
  );
}
