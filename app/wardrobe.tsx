"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, ZoomIn, X } from "lucide-react";
import type { Design } from "../lib/designs";
import {
  tones,
  artwork,
  colours,
  initialTone,
  apparel,
  wardrobe,
} from "../lib/wardrobe";
const positions = [
  [50, 48, 51],
  [62, 34, 23],
  [50, 51, 38],
  [50, 50, 59],
  [50, 65, 49],
  [50, 49, 57],
  [44, 51, 32],
  [51, 50, 45],
  [50, 39, 32],
  [50, 44, 28],
  [50, 36, 39],
  [60, 21, 12],
  [62, 35, 15],
  [62, 33, 15],
  [60, 20, 12],
  [63, 36, 15],
];
// Each studio sheet has three colours across. Measure the vertical bounds per row to keep full hems and collars visible.
const frames: Record<number, [string, number, number]> = {
  0: ["cotton", 0, 418],
  1: ["cotton", 418, 836],
  2: ["cotton", 836, 1254],
  10: ["relief", 0, 402],
  11: ["relief", 402, 847],
  12: ["relief", 847, 1254],
  13: ["line", 0, 378],
  14: ["line", 378, 842],
  15: ["line", 842, 1254],
};
export function Mock({
  d,
  tone = initialTone(d),
}: {
  d: Design;
  tone?: string;
}) {
  const i = d.surface,
    frame = frames[i],
    col = colours(i).indexOf(tone);
  const [x, y, w] =
    i >= 10 && d.id === "kivu"
      ? [50, 36, 33]
      : d.id === "ruri"
        ? [62, 34, 16]
        : positions[i];
  const bg = frame
    ? {
        backgroundImage: "url(/" + frame[0] + ".png)",
        backgroundPosition:
          col * 50 +
          "% " +
          (frame[1] / (1254 - frame[2] + frame[1])) * 100 +
          "%",
        backgroundSize: "300% " + (1254 / (frame[2] - frame[1])) * 100 + "%",
      }
    : {
        backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
      };
  return (
    <div className={"proof " + (i === 9 ? "bandana" : "")} style={bg}>
      <Image
        unoptimized
        width={450}
        height={450}
        src={artwork(d, tone)}
        alt={d.name + " · LIGAKI " + d.kind + " " + tone}
        style={{
          width: w + "%",
          left: x + "%",
          top: y + "%",
          mixBlendMode: i >= 10 || d.id === "echo" ? "normal" : "multiply",
        }}
      />
    </div>
  );
}
function Swatches({
  d,
  tone,
  choose,
}: {
  d: Design;
  tone: string;
  choose: (c: string) => void;
}) {
  if (!tone) return null;
  return (
    <div className="tones" role="group" aria-label={d.name + " colour"}>
      {colours(d.surface).map((c) => (
        <button
          type="button"
          key={c}
          title={c}
          aria-label={c}
          aria-pressed={tone === c}
          onClick={() => choose(c)}
        >
          <i style={{ backgroundColor: tones[c] }} />
        </button>
      ))}
      <span aria-live="polite">{tone}</span>
    </div>
  );
}
function Card({ d, colour }: { d: Design; colour?: string }) {
  const [tone, choose] = useState(initialTone(d, colour));
  return (
    <div className="piece">
      <Link
        href={
          "/design/" + d.slug + (tone ? "?colour=" + tone.toLowerCase() : "")
        }
      >
        <Mock d={d} tone={tone} />
        <strong>
          {d.name} <ArrowUpRight />
        </strong>
        <span>{d.kind}</span>
      </Link>
      <Swatches d={d} tone={tone} choose={choose} />
    </div>
  );
}
export function Grid({ items, colour }: { items: Design[]; colour?: string }) {
  return (
    <div className="designs">
      {items.map((d) => (
        <Card key={d.slug + colour} d={d} colour={colour} />
      ))}
    </div>
  );
}
export function ProductView({ d, colour }: { d: Design; colour?: string }) {
  const [tone, setTone] = useState(initialTone(d, colour));
  function choose(c: string) {
    setTone(c);
    const url = new URL(location.href);
    url.searchParams.set("colour", c.toLowerCase());
    history.replaceState(null, "", url);
  }
  const capsule = d.surface >= 10;
  const related = capsule
    ? apparel.filter(
        (x) => x.slug !== d.slug && colours(x.surface) === colours(d.surface),
      )
    : wardrobe.filter(
        (x) => x.id === d.id && x.surface < 10 && x.slug !== d.slug,
      );
  return (
    <main className="gallery">
      <Link href={capsule ? "/kigali-edit" : "/studio"}>
        ← {capsule ? "The Kigali Edit" : "Design studio"}
      </Link>
      <section className="detail">
        <button
          type="button"
          className="inspect"
          aria-label="Enlarge preview"
          onClick={() => document.querySelector("dialog")?.showModal()}
        >
          <Mock d={d} tone={tone} />
          <ZoomIn />
        </button>
        <div>
          <small>
            {capsule ? "Collection 02" : "Rwanda collection"} · {d.kind}
          </small>
          <h1>{d.name}</h1>
          <Swatches d={d} tone={tone} choose={choose} />
          <p>{d.story}</p>
          <p className="notice">
            Design preview · Colours and construction are subject to sampling.
          </p>
          <div className="flex items-center gap-5">
            <Image
              className={
                "swatch " + (artwork(d, tone).includes("ivory") ? "echo" : d.id)
              }
              unoptimized
              src={artwork(d, tone)}
              alt={"LIGAKI " + d.name}
              width={110}
              height={110}
            />
            <a href={artwork(d, tone)} target="_blank" rel="noopener">
              View full artwork ↗
            </a>
          </div>
        </div>
      </section>
      <dialog aria-label={d.name + " enlarged preview"}>
        <form method="dialog">
          <button aria-label="Close preview">
            <X />
          </button>
        </form>
        <Mock d={d} tone={tone} />
        <Swatches d={d} tone={tone} choose={choose} />
      </dialog>
      <h2>{capsule ? "Complete the look" : "More from this print"}</h2>
      <Grid items={related} colour={tone} />
    </main>
  );
}
