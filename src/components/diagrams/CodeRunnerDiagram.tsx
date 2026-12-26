import { cn } from "@/lib/utils";
import { Edge, Markers, Node, RunServer, type Labels } from "./CodeRunnerParts";
import { label, line } from "./strokes";

/**
 * CodeRunner architecture: a client gets a RunServer from the ManagerServer and submits its
 * program there; the RunServers run it in containers and share the requests' state in Redis.
 * Two layouts of the same graph, picked by the width of the container (not the window),
 * so the labels stay legible on the home page, in the gallery and in the lightbox. The
 * path of a program is drawn in the interactive blue; everything else stays in neutrals.
 * Frameless: whoever shows it draws the border and the fill.
 */
export function CodeRunnerDiagram({ t, className }: { t: Labels; className?: string }) {
  return (
    <figure className={cn("w-full", className)}>
      <div className="@container w-full">
        <Horizontal t={t} />
        <Vertical t={t} />
      </div>
      <figcaption className="sr-only">{t.description}</figcaption>
    </figure>
  );
}

function Horizontal({ t }: { t: Labels }) {
  const id = "cr-h";
  return (
    <svg viewBox="0 0 880 291" className="hidden h-auto w-full @min-[44rem]:block" aria-hidden="true">
      <Markers id={id} />
      <Node x={0.5} y={164} w={118} h={68} title={t.client} sub={t.clientRole} />
      <Node x={330} y={0.5} w={270} h={56} title={t.manager} sub={t.managerRole} />
      <Node x={729.5} y={164} w={150} h={68} title="Redis" sub={t.redisRole} />
      {[1, 2, 3].map((n) => (
        <RunServer key={n} x={330} y={106 + (n - 1) * 64} w={270} h={56} n={n} container={t.container} />
      ))}

      <Edge id={id} d="M60 164V28H328" />
      <text x={194} y={18} textAnchor="middle" fontSize="11" className={label}>
        {t.getServer}
      </text>
      <Edge id={id} d="M465 106V59" />
      <text x={477} y={86} fontSize="11" className={label}>
        {t.register}
      </text>

      <Edge id={id} on d="M119 198H328" />
      <Edge id={id} on d="M119 198H290V134H328" />
      <Edge id={id} on d="M119 198H290V262H328" />
      <text x={204} y={188} textAnchor="middle" fontSize="11" className={label}>
        {t.submit}
      </text>
      <text x={204} y={216} textAnchor="middle" fontSize="11" className={label}>
        {t.result}
      </text>

      <Edge id={id} d="M600 198H727" />
      <path d="M600 134H660V262H600" className={line} />
      <text x={694} y={188} textAnchor="middle" fontSize="11" className={label}>
        {t.state}
      </text>
    </svg>
  );
}

/** The same edges as `Horizontal`: programs down the right side, the servers' state down the left. */
function Vertical({ t }: { t: Labels }) {
  const id = "cr-v";
  const x = 20;
  const w = 290;
  return (
    <svg viewBox="0 0 336 520" className="mx-auto h-auto w-full max-w-104 @min-[44rem]:hidden" aria-hidden="true">
      <Markers id={id} />
      <Node x={x} y={0.5} w={w} h={60} title={t.client} sub={t.clientRole} />
      <Edge id={id} d="M100 61V106" />
      <text x={112} y={88} fontSize="11" className={label}>
        {t.getServer}
      </text>
      <Node x={x} y={108} w={w} h={60} title={t.manager} sub={t.managerRole} />

      <Edge id={id} d="M100 232V170" />
      <text x={112} y={205} fontSize="11" className={label}>
        {t.register}
      </text>
      {[1, 2, 3].map((n) => (
        <RunServer key={n} x={x} y={232 + (n - 1) * 60} w={w} h={52} n={n} container={t.container} />
      ))}

      <Edge id={id} on d="M310 30H330V258H312" />
      <Edge id={id} on d="M310 30H330V318H312" />
      <Edge id={id} on d="M310 30H330V378H312" />
      <text x={320} y={195} textAnchor="end" fontSize="11" className={label}>
        {t.submit}
      </text>
      <text x={320} y={215} textAnchor="end" fontSize="11" className={label}>
        {t.result}
      </text>

      <path d="M20 258H4V378M20 318H4" className={line} />
      <Edge id={id} d="M20 378H4V486H18" />
      <text x={16} y={434} fontSize="11" className={label}>
        {t.state}
      </text>
      <Node x={x} y={456} w={w} h={60} title="Redis" sub={t.redisRole} />
    </svg>
  );
}
