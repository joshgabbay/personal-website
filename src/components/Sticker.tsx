"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { makePeelable } from "./peel";

// Little stickers for the home page. Visitors can peel one off, carry it around and
// stick it down anywhere (see peel.ts). A sticker is part of the line it is written
// in, so it moves along when lines are added or removed above it.
//
// Images live in public/stickers: 192x192 PNGs with the white paper edge baked in.
type Name =
  | "abercrombie"
  | "boring-stuff"
  | "coyote"
  | "good-story"
  | "lifeguard"
  | "rocket"
  | "sublease-iv"
  | "swimmer"
  | "ucsb";

export default function Sticker({
  name,
  at,
  size = 40,
  tilt = 0,
}: {
  name: Name;
  /** Over the bullet, or over the end of the line. */
  at: "start" | "end";
  /** Width and height in px. */
  size?: number;
  /** Degrees of rotation. */
  tilt?: number;
}) {
  const box = useRef<HTMLSpanElement>(null);
  const src = `/stickers/${name}.png`;

  useEffect(() => makePeelable(box.current!, tilt), [tilt]);

  const vars = {
    "--size": `${size}px`,
    "--tilt": `${tilt}deg`,
    "--art": `url(${src})`,
  } as CSSProperties;

  return (
    <span className={`sticker sticker-${at}`} style={vars} aria-hidden="true">
      <span className="sticker-ghost" />
      <span className="sticker-box" ref={box}>
        <span className="sticker-front">
          <Image src={src} alt="" width={size} height={size} draggable={false} unoptimized />
        </span>
        <span className="sticker-flap">
          <span className="sticker-back">
            <span />
          </span>
        </span>
      </span>
    </span>
  );
}
