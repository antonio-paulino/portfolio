/** Every tag once, the most used first, then by name: the order of the blog's topic filter. */
export function topicsByUse(items: readonly { tags: readonly string[] }[]): string[] {
  const uses = new Map<string, number>();
  for (const tag of items.flatMap((item) => item.tags)) uses.set(tag, (uses.get(tag) ?? 0) + 1);
  return [...uses].sort(([a, usesA], [b, usesB]) => usesB - usesA || a.localeCompare(b)).map(([tag]) => tag);
}
