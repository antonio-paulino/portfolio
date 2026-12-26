import type { ReactNode } from "react";
import { SketchMotion } from "./SketchMotion";
import { bar, piece, point, wire } from "./sketch-parts";
import { box, faint, label, line } from "./strokes";

/**
 * A small line drawing of what a project does, for its cell on the home page
 * and its row on /projects. Decorative: the text beside it says the same. Keyed by slug; a project
 * without one gets an empty panel. Its blue parts (`sketch-parts`) draw themselves on hover (`SketchMotion`).
 */
export function ProjectSketch({ slug, intro }: { slug: string; /** Draws itself as the page opens (see `SketchMotion`). */ intro?: boolean }) {
  return (
    <SketchMotion intro={intro}>
      <svg viewBox="0 0 400 200" className="block h-auto w-full" aria-hidden="true">
        {sketches[slug]}
      </svg>
    </SketchMotion>
  );
}

const text = { fontSize: 11, className: label } as const;

/** The bars of a track, the first nine already played. */
const wave = [14, 26, 44, 30, 58, 76, 48, 88, 64, 40, 70, 96, 60, 34, 52, 78, 46, 24, 38, 18];
const played = 9;

const sketches: Record<string, ReactNode> = {
  // One manager, several servers with a container each, one shared state.
  coderunner: (
    <>
      <rect x="48" y="82" width="62" height="36" rx="4" className={box} />
      <path d="M60 96h30" className={line} />
      <path d="M60 106h38M288 48H314V152H288M288 100H326" className={faint} />
      <path d="M110 100H176M146 100V48H176M146 100V152H176" {...wire} />
      <circle cx="146" cy="100" r="4" {...point(0)} />
      {[30, 82, 134].map((y, i) => (
        <g key={y}>
          <rect x="176" y={y} width="112" height="36" rx="4" className={box} />
          <path d={`M188 ${y + 18}h32`} className={line} />
          <rect x="236" y={y + 9} width="40" height="18" rx="2" {...piece(i + 1)} />
        </g>
      ))}
      <ellipse cx="342" cy="114" rx="16" ry="6" className={box} />
      <path d="M326 86v28a16 6 0 0 0 32 0V86" className={box} />
      <ellipse cx="342" cy="86" rx="16" ry="6" className={box} />
    </>
  ),
  // Output arriving in chunks from the server, stdout and stderr apart.
  kotlinssh2: (
    <>
      <rect x="48" y="58" width="112" height="84" rx="4" className={box} />
      <path d="M62 80l7 6-7 6M76 93h14" className={line} />
      <path d="M62 110h70M62 124h48" className={faint} />
      <rect x="280" y="46" width="72" height="108" rx="4" className={box} />
      <path d="M280 82h72M280 118h72" className={faint} />
      {[64, 100, 136].map((y, i) => (
        <circle key={y} cx="294" cy={y} r="3" {...point(i)} />
      ))}
      <path d="M280 86H162" {...wire} />
      <path d="M280 114H162" strokeDasharray="3 5" className={line} />
      <rect x="180" y="79" width="22" height="14" rx="2" {...piece(5)} />
      <rect x="212" y="79" width="14" height="14" rx="2" {...piece(4)} />
      <rect x="236" y="79" width="28" height="14" rx="2" {...piece(3)} />
      <text x="221" y="66" textAnchor="middle" {...text}>stdout</text>
      <text x="221" y="135" textAnchor="middle" {...text}>stderr</text>
    </>
  ),
  // A track playing.
  dbotkt: (
    <>
      {wave.map((h, i) => (
        <rect key={i} x={52 + i * 15} y={92 - h / 2} width="8" height={h} rx="2" {...bar(i, i < played)} />
      ))}
      <path d="M52 164H345" className={faint} />
      <path d="M52 164H183" {...wire} />
      <circle cx="183" cy="164" r="4" {...point(4)} />
    </>
  ),
  // One message pushed to every client.
  "instant-messaging": (
    <>
      <path d="M52 72h92a5 5 0 0 1 5 5v36a5 5 0 0 1-5 5H76l-14 13v-13H52a5 5 0 0 1-5-5V77a5 5 0 0 1 5-5z" {...piece(0)} />
      <path d="M62 88h70M62 102h44" className={line} />
      <path d="M149 95H258M212 95V48H258M212 95V142H258" {...wire} />
      <circle cx="212" cy="95" r="4" {...point(2)} />
      {[30, 77, 124].map((y, i) => (
        <g key={y}>
          <rect x="258" y={y} width="94" height="36" rx="4" className={box} />
          <path d={`M272 ${y + 14}h52M272 ${y + 23}h34`} className={faint} />
          <circle cx="340" cy={y + 18} r="3" {...point(i + 4)} />
        </g>
      ))}
      <text x="212" y="180" textAnchor="middle" {...text}>server-sent events</text>
    </>
  ),
  // A queue of downloads, two of them running.
  mediagetter: (
    <>
      <rect x="72" y="34" width="256" height="132" rx="6" className={box} />
      <path d="M72 58h256" className={faint} />
      <circle cx="86" cy="46" r="3" className={faint} />
      <circle cx="98" cy="46" r="3" className={faint} />
      {[132, 76, 0].map((done, i) => (
        <g key={done}>
          <rect x="86" y={70 + i * 32} width="34" height="22" rx="2" {...(done ? piece(i) : { className: faint })} />
          <path d={`M132 ${76 + i * 32}h${72 - i * 12}`} className={line} />
          <path d={`M132 ${88 + i * 32}h182`} className={faint} />
          {done > 0 && <path d={`M132 ${88 + i * 32}h${done}`} {...wire} />}
          {done > 0 && <circle cx={132 + done} cy={88 + i * 32} r="3" {...point(i + 4)} />}
        </g>
      ))}
    </>
  ),
  // Indented keys turned into an object.
  yamlify: (
    <>
      <path d="M52 58h42M70 78h56M70 98h40M88 118h52M88 138h34" className={line} />
      <path d="M60 64v34M78 104v34" strokeDasharray="3 5" className={faint} />
      {[[60, 78], [60, 98], [78, 118], [78, 138]].map(([x, y], i) => (
        <circle key={y} cx={x} cy={y} r="2" {...point(i)} />
      ))}
      <path d="M160 98H224M217 93l7 5-7 5" {...wire} />
      <rect x="240" y="44" width="112" height="112" rx="4" className={box} />
      <path d="M240 72h112" {...wire} />
      <text x="254" y="63" {...text}>object</text>
      <path d="M254 90h34M254 108h26" className={line} />
      <path d="M300 90h38M300 108h28" className={faint} />
      <rect x="254" y="122" width="84" height="22" rx="2" {...piece(5)} />
    </>
  ),
  // The same page in two languages.
  portfolio: (
    <>
      <rect x="92" y="36" width="150" height="112" rx="4" className={box} />
      <path d="M92 58h150M108 94h84" className={faint} />
      <path d="M108 78h66" className={line} />
      <text x="104" y="51" {...text}>en</text>
      <rect x="158" y="58" width="150" height="112" rx="4" className={box} />
      <path d="M158 80h150" {...wire} />
      <text x="170" y="73" {...text}>pt</text>
      <path d="M174 102h72" className={line} />
      <path d="M174 118h112M174 130h96" className={faint} />
      <rect x="174" y="144" width="42" height="14" rx="7" {...piece(5)} />
    </>
  ),
};
