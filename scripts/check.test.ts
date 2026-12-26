import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { quote } from "../lib/pricing";
import { authorized, eligible } from "../lib/orders";
import { change } from "../lib/shop";
test("discounted price covers VAT, FX and fees", () => {
  const r = quote(12, 3, 1, 0.23, 0.03, 0.35, 0.15, 1.1);
  assert.ok(r.margin >= 0.35);
  assert.equal(r.profit, r.net - 17.5 - r.price * 0.85 * 0.03);
  assert.throws(() => quote(2, 2, 1, 0.2, 0.3, 0.9));
});
test("tampering invalidates webhook", () => {
  const sig = createHmac("sha256", "secret").update("body").digest("base64");
  assert.ok(authorized("body", sig, "secret"));
  assert.ok(!authorized("changed", sig, "secret"));
  assert.ok(!authorized("body", "", ""));
});
test("payment gate", () => {
  const order = {
    cancelledAt: null,
    test: false,
    displayFinancialStatus: "PAID",
    displayFulfillmentStatus: "UNFULFILLED",
  };
  assert.ok(eligible(order));
  for (const update of [
    { test: true },
    { cancelledAt: "today" },
    { displayFinancialStatus: "REFUNDED" },
    { displayFulfillmentStatus: "FULFILLED" },
  ])
    assert.ok(!eligible({ ...order, ...update }));
});
test("Shopify cart uses buyer market and returns hosted checkout", async (t) => {
  process.env.SHOPIFY_DOMAIN = "test.myshopify.com";
  process.env.SHOPIFY_STOREFRONT_TOKEN = "test";
  t.mock.method(
    globalThis,
    "fetch",
    async (_: string, options: RequestInit) => {
      const { variables } = JSON.parse(String(options.body));
      assert.equal(variables.input.buyerIdentity.countryCode, "PL");
      assert.equal(variables.input.lines[0].quantity, 2);
      return Response.json({
        data: {
          cartCreate: {
            userErrors: [],
            cart: {
              discountCodes: [],
              checkoutUrl: "https://example.com/checkout",
            },
          },
        },
      });
    },
  );
  assert.equal(
    (await change(undefined, "variant", "", 2, "PL", "")).checkoutUrl,
    "https://example.com/checkout",
  );
});
