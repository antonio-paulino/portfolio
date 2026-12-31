/** The surface of what floats over the page: the navigation pill, the dock and the tools beside it. */
export const floating =
  "flex items-center rounded-full border border-line bg-surface/80 shadow-[0_10px_30px_-14px_rgb(0_0_0/0.55)] backdrop-blur-md [:root[data-theme=light]_&]:shadow-[0_10px_30px_-16px_rgb(18_48_92/0.35)]";

/** One of the dock's five equal tabs: the icon over its name. */
export const dockTab =
  "press relative flex h-13 w-full cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full text-label font-medium max-[22rem]:text-[0.625rem]";

/** A round icon button inside the tools' pill. */
export const toolButton =
  "press flex size-8 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:bg-ink-secondary/10 hover:text-ink-primary";
