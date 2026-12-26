"use client";

import { useEffect, useRef } from "react";
import { useResolvedTheme } from "@/components/theme/useTheme";

type TurnstileApi = {
  render: (element: HTMLElement, options: Record<string, unknown>) => string;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
let loading: Promise<TurnstileApi> | null = null;

/** Adds Cloudflare's script once per page load; a failed load is forgotten so a later mount retries. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")));
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("turnstile script failed"));
    };
    document.head.append(script);
  });
  return loading;
}

/**
 * Cloudflare Turnstile widget (explicit render). Nothing is fetched from Cloudflare until
 * the form is about a screen away. The widget writes its token into a hidden
 * `cf-turnstile-response` input inside this element, so it is posted with the form.
 * `resetOn` changes after every attempt (the form's action state): tokens are single-use,
 * so the widget asks for a new one.
 */
export function Turnstile({ siteKey, label, resetOn }: { siteKey: string; label: string; resetOn: unknown }) {
  const ref = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const theme = useResolvedTheme();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        loadTurnstile()
          .then((api) => {
            if (cancelled) return;
            widget.current = api.render(element, { sitekey: siteKey, theme, size: "flexible", language: "auto" });
          })
          .catch(() => {});
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey, theme]);

  useEffect(() => {
    if (widget.current) window.turnstile?.reset(widget.current);
  }, [resetOn]);

  // Reserve the widget's height (65px) so the button does not jump when it appears.
  return <div ref={ref} role="group" aria-label={label} className="min-h-[65px]" />;
}
