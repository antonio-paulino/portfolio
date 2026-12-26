"use client";

import { useEffect } from "react";
import { pillButton, StatusPage } from "@/components/ui/StatusPage";
import { TextLink } from "@/components/ui/TextLink";
import { useDictionary } from "@/i18n/DictionaryProvider";
import { format } from "@/i18n/format";

/**
 * Error boundary for every route under the root layout (the top bar and footer stay).
 * In production, server errors arrive with a generic message and a `digest` that
 * matches the server logs — the message itself is never shown here.
 */
export default function RouteError({ error, retry }: { error: unknown; retry: () => void }) {
  const { status } = useDictionary();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : undefined;
  const reference = digest ? ` ${format(status.error.reference, { digest })}` : "";

  return (
    <StatusPage
      code={status.error.code}
      title={status.error.title}
      description={`${status.error.description}${reference}`}
      actions={
        <>
          <button type="button" onClick={() => retry()} className={pillButton}>
            {status.error.retry}
          </button>
          <TextLink href="/" variant="pill" arrow="back">
            {status.home}
          </TextLink>
        </>
      }
    />
  );
}
