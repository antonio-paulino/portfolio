/**
 * CSP violation reports, as browsers send them to `/api/csp-report`. Pure: parses the
 * two formats into short, bounded records for the server log. Anyone can POST to the
 * endpoint, so nothing here is trusted: every field is a capped string.
 */

export type CspViolation = {
  directive: string;
  blocked: string;
  /** The page's path only (no query: it could carry personal data). */
  page: string;
  source: string;
};

const MAX_FIELD = 200;
const MAX_REPORTS = 10;

const text = (value: unknown) => (typeof value === "string" ? value.slice(0, MAX_FIELD) : "");

const pathOf = (url: unknown) => {
  try {
    return new URL(text(url)).pathname;
  } catch {
    return "";
  }
};

/** One report body, in either naming (`report-uri` uses kebab-case, the Reporting API camelCase). */
function toViolation(body: Record<string, unknown>): CspViolation {
  const line = body["line-number"] ?? body.lineNumber;
  const source = text(body["source-file"] ?? body.sourceFile);
  return {
    directive: text(body["effective-directive"] ?? body.effectiveDirective ?? body["violated-directive"]),
    blocked: text(body["blocked-uri"] ?? body.blockedURL),
    page: pathOf(body["document-uri"] ?? body.documentURL),
    source: source && typeof line === "number" ? `${source}:${line}` : source,
  };
}

/**
 * The violations in a request body: `{ "csp-report": {…} }` from `report-uri`, or an array
 * of `{ type: "csp-violation", body: {…} }` from the Reporting API. Anything else: none.
 */
export function parseCspReports(json: unknown): CspViolation[] {
  if (Array.isArray(json)) {
    return json
      .slice(0, MAX_REPORTS)
      .filter((report) => report?.type === "csp-violation" && report.body && typeof report.body === "object")
      .map((report) => toViolation(report.body));
  }
  if (json && typeof json === "object" && "csp-report" in json) {
    const body = (json as Record<string, unknown>)["csp-report"];
    if (body && typeof body === "object") return [toViolation(body as Record<string, unknown>)];
  }
  return [];
}
