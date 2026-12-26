import type { ReactNode } from "react";
import type { Profile } from "@/lib/profile";
import { SketchMotion } from "./SketchMotion";
import { piece, point, wire } from "./sketch-parts";
import { box, faint, line } from "./strokes";

type Drawing = Profile["about"]["focus"][number]["drawing"];

/** A small line drawing of one of the "What I can do" areas on /about, in the manner of `ProjectSketch`. Decorative. */
export function FocusSketch({ drawing }: { drawing: Drawing }) {
  return (
    <SketchMotion>
      <svg viewBox="0 0 240 140" className="mx-auto block h-auto w-full max-w-68" aria-hidden="true">
        {drawings[drawing]}
      </svg>
    </SketchMotion>
  );
}

const drawings: Record<Drawing, ReactNode> = {
  // Code on the left, the interface it describes on the right.
  compose: (
    <>
      <rect x="20" y="26" width="86" height="88" rx="4" className={box} />
      <path d="M32 44h32M42 60h46M52 76h40M52 90h24" className={line} />
      <path d="M106 70H150M143 65l7 5-7 5" {...wire} />
      <rect x="156" y="18" width="70" height="104" rx="6" className={box} />
      <rect x="166" y="30" width="50" height="26" rx="2" {...piece(4)} />
      <path d="M166 70h50M166 80h34" className={faint} />
      <rect x="166" y="96" width="30" height="13" rx="6.5" {...piece(6)} />
    </>
  ),
  // One shared core under a desktop window and a phone.
  multiplatform: (
    <>
      <rect x="22" y="16" width="118" height="70" rx="4" className={box} />
      <path d="M22 30h118" className={faint} />
      <path d="M34 46h44M34 58h62" className={line} />
      <rect x="176" y="16" width="42" height="70" rx="7" className={box} />
      <path d="M186 34h22M186 46h14" className={line} />
      <path d="M120 108V98H81V86M120 98H197V86" {...wire} />
      <rect x="84" y="108" width="72" height="20" rx="3" {...piece(0)} />
      <circle cx="81" cy="86" r="3" {...point(6)} />
      <circle cx="197" cy="86" r="3" {...point(7)} />
    </>
  ),
  // A request comes in, the service handles it, the database keeps it.
  backend: (
    <>
      <path d="M18 70H76M160 70H190" {...wire} />
      <circle cx="18" cy="70" r="4" {...point(0)} />
      <rect x="32" y="63" width="22" height="14" rx="2" {...piece(2)} />
      <rect x="76" y="34" width="84" height="72" rx="4" className={box} />
      <path d="M76 58h84M76 82h84" className={faint} />
      <path d="M88 46h30M88 70h44M88 94h24" className={line} />
      <path d="M190 52v36a17 6 0 0 0 34 0V52" className={box} />
      <ellipse cx="207" cy="52" rx="17" ry="6" className={box} />
      <circle cx="207" cy="76" r="3" {...point(7)} />
    </>
  ),
  // A queue shared out between three workers.
  distributed: (
    <>
      <rect x="14" y="56" width="82" height="28" rx="4" className={box} />
      {[72, 46, 20].map((x, i) => (
        <rect key={x} x={x} y="62" width="18" height="16" rx="2" {...piece(i)} />
      ))}
      <path d="M96 70H166M132 70V28H166M132 70V112H166" {...wire} />
      <circle cx="132" cy="70" r="3.5" {...point(4)} />
      {[14, 56, 98].map((y, i) => (
        <g key={y}>
          <rect x="166" y={y} width="60" height="28" rx="4" className={box} />
          <path d={`M176 ${y + 14}h22`} className={line} />
          <circle cx="214" cy={y + 14} r="3" {...point(6 + i)} />
        </g>
      ))}
    </>
  ),
};
