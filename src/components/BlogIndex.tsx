"use client";

import { useState } from "react";
import { PostList, type PostListItem } from "@/components/PostList";
import { TopicFilter } from "@/components/TopicFilter";
import { frameInset } from "@/components/ui/frame-styles";
import { useDictionary, useLocale } from "@/i18n/DictionaryProvider";
import { topicsByUse } from "@/lib/topics";
import { cn } from "@/lib/utils";

/** The post rows under a light client-side topic filter (keeps /blog fully static). */
export function BlogIndex({ items }: { items: readonly PostListItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const { blog } = useDictionary();
  const locale = useLocale();
  const visible = active ? items.filter((item) => item.tags.includes(active)) : items;

  return (
    <div className="divide-y divide-line border-b border-line">
      <TopicFilter topics={topicsByUse(items)} active={active} onChange={setActive} />
      {visible.length > 0 ? (
        <PostList items={visible} locale={locale} t={blog} />
      ) : (
        <p className={cn("py-10 text-ink-secondary", frameInset)}>{blog.noPostsForTag}</p>
      )}
    </div>
  );
}
