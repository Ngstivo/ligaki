import assert from "node:assert/strict";
const base = process.argv[2] || "http://127.0.0.1:3183";
const details = new Set();
for (const path of [
  "all",
  "kigali-edit",
  "hoodies",
  "trousers",
  "jackets",
  "polos",
  "studio",
  "women",
  "men",
  "kids",
  "home-living",
  "accessories",
  "art-prints",
  "gifts",
  "sale",
  "new-arrivals",
  "pets",
  "seasonal",
  "nature",
  "typography",
  "abstract",
  "essentials",
  "urban-culture",
  "worldwide",
  "family",
  "children",
  "search?q=kivu",
]) {
  const response = await fetch(base + "/" + path);
  const html = await response.text();
  const links = [
    ...html.matchAll(/href="(\/design\/[a-z0-9-]+)(?:\?colour=[a-z]+)?"/g),
  ].map((m) => m[1]);
  assert.equal(response.status, 200, path);
  assert.ok(links.length, path);
  console.log(path, links.length);
  links.forEach((l) => details.add(l));
}
for (const path of details) {
  const page = await fetch(base + path);
  assert.equal(page.status, 200, path);
  const html = await page.text();
  assert.match(html, /View full artwork/, path);
  const id = path.split("/").pop().split("-")[0];
  if (Number(path.split("-").pop()) >= 10) {
    assert.match(html, /\/(ligaki|crest|horizon)-(ivory|ink)\.svg/);
    assert.match(html, /Complete the look/);
  } else assert.ok(html.includes("/branded/" + id + ".svg"), path);
}
console.log(details.size, "details verified");
for (const [slug, options] of Object.entries({
  "muhazi-10": ["Onyx", "Bone", "Oxblood"],
  "isonga-13": ["Pine", "Camel", "Midnight"],
  "nuru-11": ["Onyx", "Bone", "Oxblood"],
  "kora-12": ["Onyx", "Bone", "Oxblood"],
  "gisozi-14": ["Pine", "Camel", "Midnight"],
  "nyanza-15": ["Pine", "Camel", "Midnight"],
  "kivu-10": ["Onyx", "Bone", "Oxblood"],
  "ruri-10": ["Onyx", "Bone", "Oxblood"],
  "gorilla-2": ["Butter", "Sky", "Rose"],
  "ember-0": ["Ivory", "Heather", "Sage"],
  "echo-1": ["Pine", "Onyx", "Midnight"],
})) {
  const seen = new Set();
  for (const option of options) {
    const page = await fetch(
      base + "/design/" + slug + "?colour=" + option.toLowerCase(),
    );
    const markup = (await page.text()).split("</section>")[0];
    assert.ok(
      markup.includes('aria-label="' + option + '" aria-pressed="true"'),
      slug + " " + option,
    );
    seen.add(markup.match(/background-position:([^;"]+)/)?.[1]);
  }
  assert.equal(seen.size, 3, slug);
}
console.log("33 colour selections verified");
