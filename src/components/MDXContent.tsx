import type { ComponentProps, ComponentType, ReactNode } from "react";
import { LocaleLink as Link } from "@/i18n/LocaleLink";
import * as runtime from "react/jsx-runtime";

export type MDXComponents = Record<string, ComponentType<never>>;
type MDXModule = { default: (props: { components?: MDXComponents }) => ReactNode };

/** Evaluates the function-body output that Velite's `s.mdx()` produces at build time. */
function evaluate(code: string): MDXModule["default"] {
  const mod = new Function(code)({ ...runtime }) as MDXModule;
  return mod.default;
}

function Anchor({ href = "", ...props }: ComponentProps<"a">) {
  if (href.startsWith("/") || href.startsWith("#")) {
    return <Link href={href} {...props} />;
  }
  return <a href={href} target="_blank" rel="noreferrer" {...props} />;
}

const defaultComponents = { a: Anchor } as MDXComponents;

export function MDXContent({ code, components }: { code: string; components?: MDXComponents }) {
  const render = evaluate(code);
  return render({ components: { ...defaultComponents, ...components } });
}
