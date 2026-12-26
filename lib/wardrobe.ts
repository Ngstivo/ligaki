import { designs, type Design } from "./designs";
export const tones: Record<string, string> = {
  Oxblood: "#591722",
  Onyx: "#242223",
  Bone: "#e6d8c5",
  Pine: "#1c3329",
  Camel: "#bb9269",
  Midnight: "#1c2539",
  Ivory: "#eee5d8",
  Heather: "#b4b1ae",
  Sage: "#aab299",
  Butter: "#fbe09b",
  Sky: "#a3c8eb",
  Rose: "#efb7c3",
};
const relief = ["Onyx", "Bone", "Oxblood"],
  line = ["Pine", "Camel", "Midnight"];
export function colours(i: number) {
  if (i >= 13) return line;
  if (i >= 10) return relief;
  return (
    [
      ["Ivory", "Heather", "Sage"],
      ["Pine", "Onyx", "Midnight"],
      ["Butter", "Sky", "Rose"],
    ][i] || []
  );
}
export const apparel: Design[] = [
  [
    "muhazi",
    "Muhazi",
    "Signature hoodie",
    10,
    "hoodies",
    "A generous hood and dropped shoulders frame the LIGAKI signature. The diamond relief at each wrist picks up the rhythm of imigongo lines.",
  ],
  [
    "isonga",
    "Isonga",
    "Chevron track jacket",
    13,
    "jackets",
    "Two ivory bands fold around the sleeves and meet at the zip. The high collar keeps the silhouette sharp.",
  ],
  [
    "nuru",
    "Nuru",
    "Straight-leg trousers",
    11,
    "trousers",
    "A long, relaxed line from waistband to hem. The side bands carry the same diamond rhythm as the Muhazi hoodie.",
  ],
  [
    "kora",
    "Kora",
    "Quilted bomber jacket",
    12,
    "jackets",
    "A short ribbed waist and diamond-quilted sleeves give the jacket its shape. A twin-peak insignia sits over the heart.",
  ],
  [
    "gisozi",
    "Gisozi",
    "Wide-leg cargo trousers",
    14,
    "trousers",
    "A clean pleated front opens into generous legs. Low side pockets and gathered hems balance the cropped line of the Isonga jacket.",
  ],
  [
    "nyanza",
    "Nyanza",
    "Border knit polo",
    15,
    "polos",
    "A continuous row of diamonds runs around the hem. A fine double stripe at the collar and cuffs echoes the geometry at a smaller scale.",
  ],
  [
    "kivu",
    "Kivu Club",
    "Horizon hoodie",
    10,
    "hoodies",
    "A setting sun and a series of fine horizontal lines evoke the shores of Lake Kivu. The broad chest print sits above the pouch pocket.",
  ],
  [
    "ruri",
    "Ruri",
    "Crest hoodie",
    10,
    "hoodies",
    "Two nested peaks form a small crest on the chest. The rest of the front stays open, letting the sculpted hood and patterned cuffs stand out.",
  ],
].map(([id, name, kind, surface, group, story], index) => ({
  id: String(id),
  name: String(name),
  kind: String(kind),
  surface: Number(surface),
  story: String(story),
  slug: String(id) + "-" + surface,
  index: index + 1,
  groups: [
    "men",
    "women",
    "new-arrivals",
    "kigali-edit",
    String(group),
    "seasonal",
  ],
}));
export const wardrobe = [...apparel, ...designs];
export function initialTone(d: Design, tone?: string) {
  const options = colours(d.surface);
  return (
    options.find((c) => c.toLowerCase() === tone?.toLowerCase()) ||
    options[
      (
        { muhazi: 2, kora: 1, gisozi: 2, nyanza: 1, kivu: 1 } as Record<
          string,
          number
        >
      )[d.surface >= 10 ? d.id : ""] || 0
    ] ||
    ""
  );
}
export function artwork(d: Design, tone: string) {
  if (d.surface < 10) return "/branded/" + d.id + ".svg";
  const ink = tone === "Bone" || tone === "Camel" ? "ink" : "ivory";
  const motif = ["kora", "ruri", "nyanza"].includes(d.id)
    ? "crest"
    : d.id === "kivu"
      ? "horizon"
      : "ligaki";
  return "/" + motif + "-" + ink + ".svg";
}
