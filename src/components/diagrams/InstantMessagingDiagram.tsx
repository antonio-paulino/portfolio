import type { Dictionary } from "@/i18n";
import { cn } from "@/lib/utils";
import { Edge, Markers, Node } from "./CodeRunnerParts";
import { label } from "./strokes";

type Labels = Dictionary["diagrams"]["instantMessaging"];

/**
 * Instant Messaging and Chimp: the web and Android clients send to the same API and get every
 * new message back on an open stream (in the interactive blue); Chimp also keeps a copy to
 * read offline. Two layouts of the same graph, as in `CodeRunnerDiagram`.
 */
export function InstantMessagingDiagram({ t, className }: { t: Labels; className?: string }) {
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
  const id = "im-h";
  return (
    <svg viewBox="0 0 880 297" className="hidden h-auto w-full @min-[44rem]:block" aria-hidden="true">
      <Markers id={id} />
      <Node x={0.5} y={0.5} w={230} h={64} title={t.web} sub="React" />
      <Node x={0.5} y={120} w={230} h={64} title="Chimp" sub="Android · Jetpack Compose" />
      <Node x={400} y={0.5} w={200} h={184} title="API" sub="Kotlin · Spring Boot" />
      <Node x={709.5} y={60} w={170} h={64} title="PostgreSQL" sub={t.databaseRole} />
      <Node x={400} y={232} w={200} h={64} title="Firestore" sub={t.copyRole} />

      {[0, 120].map((y) => (
        <g key={y}>
          <Edge id={id} d={`M231 ${y + 20}H398`} />
          <text x={315} y={y + 12} textAnchor="middle" fontSize="11" className={label}>
            {t.send}
          </text>
          <Edge id={id} on d={`M400 ${y + 46}H233`} />
          <text x={315} y={y + 64} textAnchor="middle" fontSize="11" className={label}>
            {t.events}
          </text>
        </g>
      ))}

      <Edge id={id} d="M600 92H707" />
      <text x={654} y={84} textAnchor="middle" fontSize="11" className={label}>
        {t.store}
      </text>
      <Edge id={id} d="M115 184V264H398" />
      <text x={256} y={256} textAnchor="middle" fontSize="11" className={label}>
        {t.copy}
      </text>
    </svg>
  );
}

/** The same edges as `Horizontal`: clients on top, the API in the middle, what each keeps below. */
function Vertical({ t }: { t: Labels }) {
  const id = "im-v";
  return (
    <svg viewBox="0 0 336 361" className="mx-auto h-auto w-full max-w-104 @min-[44rem]:hidden" aria-hidden="true">
      <Markers id={id} />
      <Node x={0.5} y={0.5} w={150} h={60} title={t.web} sub="React" />
      <Node x={185.5} y={0.5} w={150} h={60} title="Chimp" sub="Android" />
      <Node x={0.5} y={150} w={300} h={60} title="API" sub="Kotlin · Spring Boot" />
      <Node x={0.5} y={300} w={150} h={60} title="PostgreSQL" sub={t.databaseRole} />
      <Node x={185.5} y={300} w={150} h={60} title="Firestore" sub={t.copyRole} />

      {[24, 204].map((x) => (
        <g key={x}>
          <Edge id={id} d={`M${x} 61V148`} />
          <text x={x + 7} y={92} fontSize="11" className={label}>
            {t.send}
          </text>
          <Edge id={id} on d={`M${x + 64} 150V63`} />
          <text x={x + 71} y={126} fontSize="11" className={label}>
            SSE
          </text>
        </g>
      ))}

      <Edge id={id} d="M75 210V298" />
      <text x={85} y={258} fontSize="11" className={label}>
        {t.store}
      </text>
      <Edge id={id} d="M320 61V298" />
      <text x={310} y={258} textAnchor="end" fontSize="11" className={label}>
        {t.copy}
      </text>
    </svg>
  );
}
