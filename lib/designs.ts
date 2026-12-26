export const surfaces = [
  "Oversized tee",
  "Classic crewneck",
  "Kids’ tee",
  "Linen cushion",
  "Canvas tote",
  "Framed print",
  "Coffee mug",
  "Notebook",
  "Clay cap",
  "Pet bandana",
];
export const categories: Record<string, string> = {
  all: "All designs",
  "kigali-edit": "Kigali Edit",
  hoodies: "Hoodies",
  trousers: "Trousers",
  jackets: "Jackets",
  polos: "Polos",
  men: "Men",
  women: "Women",
  kids: "Kids",
  "home-living": "Home & Living",
  accessories: "Accessories",
  "art-prints": "Art & Prints",
  gifts: "Gifts",
  pets: "Pets",
  seasonal: "Seasonal",
};
export const collections: Record<string, string> = {
  essentials: "Essentials",
  "urban-culture": "Urban Culture",
  worldwide: "Worldwide",
  abstract: "Abstract",
  nature: "Nature",
  typography: "Typography",
  family: "Family",
  children: "Children",
};
export const prints = [
  [
    "ember",
    "Fired Earth",
    "A rising stack of charcoal and clay chevrons, inspired by the bold relief lines of Rwandan imigongo.",
    "women men essentials abstract",
    0,
    5,
    4,
  ],
  [
    "echo",
    "Hillside Echo",
    "Three fine ivory diamonds sit over the heart. A quiet variation on the angular rhythm of imigongo.",
    "men women essentials",
    1,
    8,
  ],
  [
    "gorilla",
    "Forest Friend",
    "A little mountain gorilla peeks out from beneath two leaves. A playful portrait for the youngest explorers.",
    "kids children family pets",
    2,
    3,
    7,
    9,
  ],
  [
    "spokes",
    "Woven Sun",
    "The radial rhythm of Rwandan basket weaving becomes a wheel of ochre, ink and leaf green.",
    "abstract family",
    3,
    4,
    5,
  ],
  [
    "coffee",
    "Cherry Season",
    "A branch of ripe coffee cherries bends under its own weight, a nod to Rwanda’s coffee growers.",
    "women nature seasonal",
    4,
    0,
    6,
    7,
  ],
  [
    "kivu",
    "Kivu at Dusk",
    "A vermilion sun disappears behind overlapping shores. Six blue strokes carry its reflection across Lake Kivu.",
    "men women worldwide nature seasonal",
    5,
    0,
    7,
    6,
  ],
  [
    "agaseke",
    "A Gift Inside",
    "An angular portrait of an agaseke basket. The peaked lid and striped body turn the act of giving into a small still life.",
    "family abstract",
    6,
    4,
    5,
  ],
  [
    "kigali",
    "Kigali Rising",
    "Hand-drawn block letters balance between the morning sun and the stepped contours of the city.",
    "men women urban-culture worldwide typography",
    7,
    0,
    4,
  ],
  [
    "ridge",
    "Two Slopes",
    "Two sets of opposing ridges trade colours at the centre, borrowing the graphic contrast of imigongo.",
    "men women abstract urban-culture",
    8,
    3,
    0,
  ],
  [
    "terraces",
    "Thousand Hills",
    "Curved bands of forest and tea green follow the slopes of Rwanda’s cultivated hillsides.",
    "women nature essentials",
    0,
    5,
    3,
  ],
  [
    "crane",
    "Golden Crown",
    "A fan of ochre feathers frames a grey crowned crane in profile, with a bright red accent beneath the beak.",
    "kids children nature pets",
    2,
    5,
    4,
    9,
  ],
  [
    "weave",
    "Four Corners",
    "Four right angles turn towards the same centre. The pattern takes its cue from the meeting of woven strands.",
    "men abstract essentials",
    3,
    7,
    0,
  ],
  [
    "sunrise",
    "Good Morning",
    "A smiling sun with alternating rays in marigold and clay for bright mornings together.",
    "kids family children seasonal",
    2,
    6,
    3,
  ],
  [
    "virunga",
    "Northern Peaks",
    "Three peaks cut into a clear sky. A small gold sun marks the start of a walk in the Virunga mountains.",
    "men worldwide nature",
    0,
    4,
    5,
  ],
  [
    "drum",
    "First Beat",
    "A pair of sticks meets a laced drum. Repeating lines carry the movement of Rwandan drumming across the print.",
    "kids children urban-culture",
    2,
    7,
    5,
  ],
  [
    "kin",
    "Together",
    "Three figures in different colours share one shape. A family portrait reduced to the simplest possible forms.",
    "kids family children",
    3,
    2,
    6,
  ],
] as const;
export const designs = prints
  .flatMap(([id, name, story, tags, ...items]) =>
    items.map((item, index) => {
      const surface = Number(item);
      const groups = tags
        .split(" ")
        .filter(
          (t) =>
            !["men", "women", "kids", "pets"].includes(t) ||
            ((t === "men" || t === "women") && [0, 1, 8].includes(surface)) ||
            (t === "kids" && surface === 2) ||
            (t === "pets" && surface === 9),
        );
      if ([3, 6].includes(surface)) groups.push("home-living");
      if ([4, 8].includes(surface)) groups.push("accessories");
      if ([5, 7].includes(surface)) groups.push("art-prints");
      if ([6, 7].includes(surface) || id === "agaseke") groups.push("gifts");
      if (index === 0) groups.push("new-arrivals");
      return {
        id,
        name,
        story,
        surface,
        kind: surfaces[surface],
        groups,
        index,
        slug: id + "-" + surface,
      };
    }),
  )
  .sort((a, b) => a.index - b.index);
export type Design = {
  id: string;
  name: string;
  story: string;
  surface: number;
  kind: string;
  groups: string[];
  index: number;
  slug: string;
};
