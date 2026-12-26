import { FocusSketch } from "@/components/diagrams/FocusSketch";
import { drawingPanel, frameBleed, frameCellHeading } from "@/components/ui/frame-styles";
import { TagList } from "@/components/ui/TagList";
import type { Profile } from "@/lib/profile";
import { cn } from "@/lib/utils";

type FocusListProps = {
  focus: Profile["about"]["focus"];
  technologies: Profile["about"]["technologies"];
};

/** As on the home grid: a rule between the cells of a row, transparent before the first, so the drawings match. */
const cellRules = "border-t border-line md:border-l md:max-lg:odd:border-l-transparent lg:first:border-l-transparent";

/** A row's first cell lines its text up with the frame's inner edge. */
const cellText = "md:max-lg:group-odd:pl-12 lg:group-first:pl-12";

/**
 * The focus areas as hairline cells (four a row, two from md, one on phones), each a line
 * drawing over its title and a description in plain words, above a strip with the languages
 * and tools in groups, on the same columns.
 */
export function FocusList({ focus, technologies }: FocusListProps) {
  return (
    <div className={cn("mt-9", frameBleed)}>
      <ul className="grid md:grid-cols-2 lg:grid-cols-4">
        {focus.map((item) => (
          <li key={item.title} className={cn("group", cellRules)}>
            <div className={cn("border-b border-line p-6 lg:p-7", drawingPanel)}>
              <FocusSketch drawing={item.drawing} />
            </div>
            <div className={cn("px-6 pt-6 pb-8", cellText)}>
              <h3 className={frameCellHeading}>{item.title}</h3>
              <p className="mt-2 max-w-120 text-row text-pretty text-ink-secondary">{item.description}</p>
            </div>
          </li>
        ))}
      </ul>
      {technologies.length > 0 && (
        <dl className="grid gap-y-7 border-t border-line py-8 md:grid-cols-2 lg:grid-cols-4">
          {technologies.map((group) => (
            <div key={group.title} className="px-6 md:max-lg:odd:pl-12 lg:first:pl-12">
              <dt className="font-mono text-xs text-ink-primary">{group.title}</dt>
              <dd className="mt-2.5">
                <TagList tags={group.items} />
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
