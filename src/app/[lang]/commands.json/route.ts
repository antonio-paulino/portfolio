import { isLocale, locales } from "@/i18n";
import { getCommands } from "@/lib/commands";

/**
 * The ⌘K command list as JSON, one file per language, prerendered at build time. The
 * palette fetches it the first time it opens (lib/command-source.ts), so the list is not
 * serialized into every page's RSC payload. Route handlers get no root params, so the
 * language comes from `params`.
 */
export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: RouteContext<"/[lang]/commands.json">) {
  const { lang: locale } = await params;
  if (!isLocale(locale)) return new Response("Not found", { status: 404 });
  return Response.json(getCommands(locale));
}
