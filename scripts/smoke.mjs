import assert from "node:assert/strict";
const base = process.argv[2] || "http://localhost:3000";
for (const route of [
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
  "all",
  "bag",
  "wishlist",
  "account",
  "login",
  "register",
  "faq",
  "shipping",
  "about",
  "privacy",
  "terms",
  "contact",
  "track",
  "newsletter",
  "search",
  "api/health",
  "admin",
]) {
  const r = await fetch(base + "/" + route);
  assert.equal(r.status, route === "admin" ? 404 : 200, route);
  assert.ok(!(await r.text()).includes("We couldn’t load this page"), route);
  console.log(route || "home", r.status);
}
assert.equal(
  (await fetch(base + "/api/shopify", { method: "POST", body: "{}" })).status,
  401,
);
