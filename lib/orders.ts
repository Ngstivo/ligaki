import { createHmac, timingSafeEqual } from "node:crypto";
import { graph } from "./shop";
import { hash, record } from "./data";
import { supplier } from "./print";
import { z } from "zod";
export function authorized(body: string, signature: string, secret: string) {
  if (!secret) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  const actual = Buffer.from(signature, "base64");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
export function eligible(o: {
  cancelledAt: string | null;
  test: boolean;
  displayFinancialStatus: string;
  displayFulfillmentStatus: string;
}) {
  return (
    o.cancelledAt === null &&
    o.test === false &&
    o.displayFinancialStatus === "PAID" &&
    o.displayFulfillmentStatus === "UNFULFILLED"
  );
}
export async function paid(id: string) {
  const { order: o } = await graph(
    "query($id:ID!){order(id:$id){id test cancelledAt displayFinancialStatus displayFulfillmentStatus email shippingAddress{firstName lastName address1 address2 city provinceCode countryCodeV2 zip phone} lineItems(first:100){pageInfo{hasNextPage} nodes{variant{id} quantity requiresShipping}}}}",
    { id },
    true,
  );
  if (!o || o.id !== id || !eligible(o)) return "ineligible";
  const key = hash(id);
  const save = (state: string, details?: unknown) =>
    record("fulfilment", id, { state, details }, key, true);
  const mapping = z
    .record(
      z.string(),
      z.object({
        product_id: z.string().min(1),
        variant_id: z.number().int().positive(),
      }),
    )
    .parse(JSON.parse(process.env.PRINTIFY_VARIANTS || "{}"));
  const a = o.shippingAddress;
  const items = o.lineItems.nodes.map(
    (x: {
      variant?: { id: string };
      quantity: number;
      requiresShipping: boolean;
    }) => {
      const m = x.variant && mapping[x.variant.id];
      return m && x.requiresShipping ? { ...m, quantity: x.quantity } : null;
    },
  );
  if (!(await record("fulfilment", id, { state: "checking" }, key)))
    return "duplicate";
  if (
    process.env.PRINTIFY_SUBMIT !== "true" ||
    !a?.address1 ||
    !o.email ||
    o.lineItems.pageInfo.hasNextPage ||
    !items.length ||
    items.includes(null)
  ) {
    await save("manual review");
    return "review";
  }
  await save("submitting");
  try {
    const result = await supplier("orders.json", {
      external_id: key,
      line_items: items,
      shipping_method: 1,
      send_shipping_notification: false,
      address_to: {
        first_name: a.firstName,
        last_name: a.lastName,
        email: o.email,
        phone: a.phone,
        country: a.countryCodeV2,
        region: a.provinceCode,
        address1: a.address1,
        address2: a.address2,
        city: a.city,
        zip: a.zip,
      },
    });
    if (!result.id) throw Error();
    await save("submitted", result.id);
    return "submitted";
  } catch {
    await save("reconcile before retry");
    return "review";
  }
}
