import assert from "node:assert/strict";
const base = process.argv[2] || "http://127.0.0.1:3183";
const details = new Set();
for (const path of [
  "all",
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
  const links = [...html.matchAll(/href="(\/design\/[a-z0-9-]+)"/g)].map(
    (m) => m[1],
  );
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
  assert.ok(html.includes("/branded/" + id + ".svg"), path);
}
console.log(details.size, "details verified");
