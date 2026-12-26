import type { Dictionary } from "@/i18n";
import { active, box, filled, label, line, name } from "./strokes";

/** Shared pieces of `CodeRunnerDiagram`: arrow markers, nodes, edges and a RunServer. */
export type Labels = Dictionary["diagrams"]["codeRunner"];

type Rect = { x: number; y: number; w: number; h: number };

export function Markers({ id }: { id: string }) {
  return (
    <defs>
      {(["muted", "active"] as const).map((tone) => (
        <marker
          key={tone}
          id={`${id}-${tone}`}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="7"
          markerHeight="7"
          orient="auto"
        >
          <path d="M0 0L8 4L0 8z" className={tone === "active" ? "fill-accent-interactive" : "fill-ink-secondary"} />
        </marker>
      ))}
    </defs>
  );
}

export function Node({ x, y, w, h, title, sub }: Rect & { title: string; sub: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className={box} />
      <text x={x + 14} y={y + h / 2 - 3} fontSize="13" className={name}>
        {title}
      </text>
      <text x={x + 14} y={y + h / 2 + 16} fontSize="11" className={label}>
        {sub}
      </text>
    </g>
  );
}

/** `on` edges carry a program: blue, with a slow flow along them (code.css). */
export function Edge({ d, id, on = false }: { d: string; id: string; on?: boolean }) {
  return (
    <path
      d={d}
      markerEnd={`url(#${id}-${on ? "active" : "muted"})`}
      className={on ? `${active} diagram-flow` : line}
    />
  );
}

/** A RunServer and the container a program runs in. */
export function RunServer({ x, y, w, h, n, container }: Rect & { n: number; container: string }) {
  const inset = 12;
  const inner = 104;
  const cx = x + w - inset - inner / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className={box} />
      <text x={x + 16} y={y + h / 2 + 4.5} fontSize="13" className={name}>
        {`RunServer ${n}`}
      </text>
      <rect x={cx - inner / 2} y={y + inset} width={inner} height={h - inset * 2} rx={2} className={filled} />
      <text x={cx} y={y + h / 2 + 4} textAnchor="middle" fontSize="11" className={name}>
        {container}
      </text>
    </g>
  );
}
