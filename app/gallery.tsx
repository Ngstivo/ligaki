import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { categories, collections, designs, Design } from "../lib/designs";
const positions = [
  [50, 48, 51],
  [50, 44, 37],
  [50, 51, 38],
  [50, 50, 59],
  [50, 65, 49],
  [50, 49, 57],
  [44, 51, 32],
  [51, 50, 45],
  [50, 39, 32],
  [50, 44, 32],
];
export function Mock({ d }: { d: Design }) {
  const i = d.surface,
    [x, y, w] = i === 1 && d.id === "echo" ? [62, 34, 23] : positions[i];
  return (
    <div
      className={i === 9 ? "proof bandana" : "proof"}
      style={{
        backgroundPosition: (i % 3) * 50 + "% " + Math.floor(i / 3) * 50 + "%",
      }}
    >
      <Image
        unoptimized
        width={450}
        height={450}
        src={"/branded/" + d.id + ".svg"}
        alt={"LIGAKI " + d.name + " on " + d.kind}
        style={{
          width: w + "%",
          left: x + "%",
          top: y + "%",
          mixBlendMode: d.id === "echo" ? "normal" : "multiply",
        }}
      />
    </div>
  );
}
export function Grid({ items }: { items: Design[] }) {
  return (
    <div className="designs">
      {items.map((d) => (
        <Link key={d.slug} href={"/design/" + d.slug}>
          <Mock d={d} />
          <strong>
            {d.name} <ArrowUpRight />
          </strong>
          <span>{d.kind}</span>
        </Link>
      ))}
    </div>
  );
}
export function Detail({ slug }: { slug?: string }) {
  const d = designs.find((x) => x.slug === slug);
  if (!d) notFound();
  return (
    <main className="gallery">
      <Link href="/studio">← Design studio</Link>
      <section className="detail">
        <Mock d={d} />
        <div>
          <small>Rwanda collection · {d.kind}</small>
          <h1>{d.name}</h1>
          <p>{d.story}</p>
          <p>
            Design preview only. Final materials, colours and placement will be
            confirmed after sampling.
          </p>
          <div className="flex items-center gap-5">
            <Image
              className={"swatch " + d.id}
              unoptimized
              src={"/branded/" + d.id + ".svg"}
              alt={"LIGAKI " + d.name}
              width={110}
              height={110}
            />
            <a
              href={"/branded/" + d.id + ".svg"}
              target="_blank"
              rel="noopener"
            >
              View full artwork ↗
            </a>
          </div>
        </div>
      </section>
      <h2>More from this print</h2>
      <Grid items={designs.filter((x) => x.id === d.id && x.slug !== slug)} />
    </main>
  );
}
export function Gallery({
  group,
  term = "",
}: {
  group: string;
  term?: string;
}) {
  const studio = group === "studio",
    sale = group === "sale",
    search = group === "search";
  const title = (
    {
      studio: "Design studio",
      search: "Search designs",
      sale: "Sale",
      "new-arrivals": "New arrivals",
      ...categories,
      ...collections,
    } as Record<string, string>
  )[group];
  if (!title) notFound();
  const items = designs.filter((d) =>
    studio
      ? d.index === 0
      : sale
        ? d.groups.includes("essentials")
        : search
          ? [d.name, d.story, d.kind, ...d.groups]
              .join(" ")
              .toLowerCase()
              .includes(term.toLowerCase())
          : group === "all" || d.groups.includes(group),
  );
  return (
    <main className="gallery">
      <small>Collection 01 &nbsp; / &nbsp; Rwanda</small>
      <h1>{title}</h1>
      {studio && (
        <p>
          From the relief lines of imigongo to the silhouette of an agaseke
          basket, sixteen original prints explore the craft, landscapes and
          everyday life of Rwanda.
        </p>
      )}
      {sale && (
        <p>
          There are no discounts yet. Preview the Essentials collection below.
        </p>
      )}

      {search && (
        <form>
          <input
            type="search"
            placeholder="Try Kivu, coffee or tote"
            aria-label="Search designs"
            name="q"
            defaultValue={term}
          />
          <button className="cta">Search</button>
        </form>
      )}
      <div className="filters">
        {Object.entries(
          studio || Object.hasOwn(collections, group)
            ? { studio: "All prints", ...collections }
            : categories,
        ).map(([k, v]) => (
          <Link
            aria-current={group === k ? "page" : undefined}
            href={"/" + k}
            key={k}
          >
            {v}
          </Link>
        ))}
      </div>
      <div className="caption">
        {items.length} {studio ? "prints" : "previews"} · Coming soon
      </div>
      {items.length ? (
        <Grid items={items} />
      ) : (
        <Link href="/all">No matches. Browse all designs →</Link>
      )}
    </main>
  );
}
