import Image from "next/image";
import type { CSSProperties } from "react";

// Little stickers for the home page. They lie flat, and a corner peels back on hover.
// Images live in public/stickers: 192x192 PNGs with the white paper edge baked in.
//
// peel: which top corner curls, picked so it never hides the important part.
// edge: how far in from the box edge (in %) the artwork starts, measured toward
// that corner, so every sticker curls by the same amount.
const STICKERS = {
  "boring-stuff": { peel: "right", edge: 2 },
  "good-story": { peel: "right", edge: 17 },
  ucsb: { peel: "right", edge: 11 },
  abercrombie: { peel: "right", edge: 2 },
  swimmer: { peel: "right", edge: 23 },
  rocket: { peel: "left", edge: 9 },
};

export default function Sticker({
  name,
  at,
  size = 40,
  tilt = 0,
}: {
  name: keyof typeof STICKERS;
  /** Over the bullet, or over the end of the line. */
  at: "start" | "end";
  /** Width and height in px. */
  size?: number;
  /** Degrees of rotation. */
  tilt?: number;
}) {
  const src = `/stickers/${name}.png`;
  const vars = {
    "--size": `${size}px`,
    "--tilt": `${tilt}deg`,
    "--turn": STICKERS[name].peel === "left" ? "-35deg" : "35deg",
    "--edge": `${STICKERS[name].edge}%`,
    "--art": `url(${src})`,
  } as CSSProperties;

  return (
    <span className={`sticker sticker-${at}`} style={vars} aria-hidden="true">
      <span className="sticker-box">
        <span className="sticker-front">
          <Image src={src} alt="" width={size} height={size} unoptimized />
        </span>
        <span className="sticker-back">
          <span />
        </span>
      </span>
    </span>
  );
}
