"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendMessage, type ContactState } from "@/app/[lang]/about/actions";
import { textLinkStyles } from "@/components/ui/TextLink";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { contactLimits, type ContactField } from "@/lib/contact";
import { cn } from "@/lib/utils";
import { Turnstile } from "./Turnstile";

type Labels = Dictionary["contactForm"];

/** Public key, inlined at build. Without it the form shows no Cloudflare check. */
const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const field =
  "w-full rounded-lg border border-line bg-surface/60 px-3 py-2.5 text-base text-ink-primary transition-colors focus-visible:border-accent-interactive/60 aria-invalid:border-ink-secondary motion-reduce:transition-none";
const label = "mb-1.5 block text-sm text-ink-secondary";

/**
 * Contact form → Server Action → email (see actions.ts). Works without JavaScript; with
 * it, the result appears in place. Labels come as props, so they are only in this page.
 */
export function ContactForm({ t }: { t: Labels }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendMessage, { status: "idle" });
  const startedAt = useRef<HTMLInputElement>(null);

  // Stamped once hydrated: a submit faster than a person can type is treated as a bot.
  useEffect(() => {
    if (startedAt.current) startedAt.current.value = String(Date.now());
  }, []);

  if (state.status === "sent") {
    return (
      <p role="status" className="mt-8 text-base text-ink-primary">
        {t.sent}
      </p>
    );
  }

  const values = "values" in state ? state.values : undefined;
  const errors: ContactField[] = state.status === "invalid" ? state.errors : [];
  const invalid = (name: ContactField) => errors.includes(name);
  const error = (name: ContactField) =>
    invalid(name) ? (
      <p id={`contact-${name}-error`} className="mt-1.5 text-sm text-ink-primary">
        {t.invalid[name]}
      </p>
    ) : null;
  const describedBy = (name: ContactField, hint?: string) =>
    [hint, invalid(name) ? `contact-${name}-error` : undefined].filter(Boolean).join(" ") || undefined;

  return (
    <form action={action} className="relative mt-10 space-y-5">
      <p className="text-base text-ink-secondary">{t.intro}</p>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={label}>{t.name}</label>
          <input id="contact-name" name="name" required maxLength={contactLimits.name} autoComplete="name"
            defaultValue={values?.name} aria-invalid={invalid("name") || undefined} aria-describedby={describedBy("name")}
            className={field} />
          {error("name")}
        </div>
        <div>
          <label htmlFor="contact-email" className={label}>{t.email}</label>
          <input id="contact-email" name="email" type="email" required maxLength={contactLimits.email} autoComplete="email"
            defaultValue={values?.email} aria-invalid={invalid("email") || undefined}
            aria-describedby={describedBy("email", "contact-email-hint")} className={field} />
          <p id="contact-email-hint" className="mt-1.5 text-sm text-ink-secondary">{t.emailHint}</p>
          {error("email")}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className={label}>{t.message}</label>
        <textarea id="contact-message" name="message" required rows={6} minLength={contactLimits.minMessage}
          maxLength={contactLimits.message} defaultValue={values?.message} aria-invalid={invalid("message") || undefined}
          aria-describedby={describedBy("message")} className={cn(field, "resize-y")} />
        {error("message")}
      </div>

      {/* Honeypot: off-screen and skipped by keyboard and screen readers; bots fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">{t.honeypot}</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input ref={startedAt} type="hidden" name="startedAt" />

      {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} label={t.challengeLabel} resetOn={state} />}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={cn(textLinkStyles.solid, "disabled:opacity-60")}>
          {pending ? t.sending : t.send}
        </button>
        <p role="status" className="text-sm text-ink-secondary">
          {state.status === "limited" || state.status === "failed" || state.status === "challenge" ? t[state.status] : ""}
        </p>
      </div>
    </form>
  );
}
