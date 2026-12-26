import { parseCspReports } from "@/lib/csp-report";

/**
 * Receives CSP violation reports (`report-uri` / `report-to` in next.config.ts) and writes
 * one short line per violation to the server log (Vercel's runtime logs). Public and
 * unauthenticated by nature, so it only accepts small JSON bodies, logs bounded fields
 * and always answers 204 (no information back).
 */
const MAX_BYTES = 16 * 1024;
const accepted = ["application/csp-report", "application/reports+json", "application/json"];

export async function POST(request: Request) {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim() ?? "";
  const length = Number(request.headers.get("content-length") ?? 0);
  if (!accepted.includes(type) || length > MAX_BYTES) return new Response(null, { status: 204 });

  const raw = await request.text();
  if (raw.length > MAX_BYTES) return new Response(null, { status: 204 });

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 204 });
  }
  for (const v of parseCspReports(json)) {
    console.warn(`[csp] ${v.directive} blocked ${v.blocked || "(inline)"} on ${v.page || "?"}${v.source ? ` at ${v.source}` : ""}`);
  }
  return new Response(null, { status: 204 });
}
