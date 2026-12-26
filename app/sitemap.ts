import { wardrobe as designs } from "../lib/wardrobe";
import { products, ready } from "../lib/shop";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  const base = process.env.SITE_URL;
  if (!base) return [];
  const paths = [
    "",
    "men",
    "women",
    "kids",
    "accessories",
    "home-living",
    "art-prints",
    "gifts",
    "sale",
    "new-arrivals",
    "studio",
    "kigali-edit",
    "hoodies",
    "trousers",
    "jackets",
    "polos",
    "about",
    "faq",
  ];
  paths.push(...designs.map((d) => "design/" + d.slug), "pets", "seasonal");
  if (ready) {
    let cursor: string | undefined;
    do {
      const page = await products("all", "DE", cursor);
      paths.push(...page.nodes.map((p) => "product/" + p.handle));
      cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : undefined;
    } while (cursor && paths.length < 49000);
  }
  return paths.map((path) => ({ url: base + "/" + path }));
}
