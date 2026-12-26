/**
 * Fills `{name}` placeholders in a dictionary string: `format("{n} min read", { n: 3 })`.
 * Unknown placeholders are left as they are, so a typo shows up on the page. Client-safe.
 */
export function format(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}
