import type { ComponentProps } from "react";

/** Markdown tables scroll sideways on narrow screens instead of spilling out of the reading column. */
export function MdxTable(props: ComponentProps<"table">) {
  return (
    <div className="my-8 overflow-x-auto">
      <table {...props} className="my-0" />
    </div>
  );
}
