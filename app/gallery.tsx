import Link from "next/link";
import { notFound } from "next/navigation";
import { categories, collections } from "../lib/designs";
import { wardrobe, colours } from "../lib/wardrobe";
import { Grid, ProductView } from "./wardrobe";
export function Detail({ slug, colour }: { slug?: string; colour?: string }) {
  const d = wardrobe.find((x) => x.slug === slug);
  if (!d) notFound();
  return <ProductView key={slug + String(colour)} d={d} colour={colour} />;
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
  const items = wardrobe.filter((d) =>
    studio
      ? d.index === 0
      : sale
        ? d.groups.includes("essentials")
        : search
          ? [d.name, d.story, d.kind, ...colours(d.surface), ...d.groups]
              .join(" ")
              .toLowerCase()
              .includes(term.toLowerCase())
          : group === "all" || d.groups.includes(group),
  );
  return (
    <main className="gallery">
      <small>LIGAKI &nbsp; / &nbsp; Rwanda</small>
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
            placeholder="Try hoodie, pine or Kivu"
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
