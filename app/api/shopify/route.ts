import { authorized, paid } from "../../../lib/orders";
import { hash, record } from "../../../lib/data";
export async function POST(req: Request) {
  const body = await req.text(),
    get = (name: string) => req.headers.get("x-shopify-" + name) || "";
  if (
    !authorized(
      body,
      get("hmac-sha256"),
      process.env.SHOPIFY_WEBHOOK_SECRET || "",
    ) ||
    get("shop-domain") !== process.env.SHOPIFY_DOMAIN
  )
    return new Response(null, { status: 401 });
  if (get("topic") !== "orders/paid")
    return new Response(null, { status: 400 });
  try {
    const id = JSON.parse(body).admin_graphql_api_id;
    if (!/^gid:\/\/shopify\/Order\/\d+$/.test(id))
      return new Response(null, { status: 400 });
    const status = await paid(id);
    await record("events", id, { status }, hash(get("webhook-id") || body));
    return Response.json({ status });
  } catch {
    console.error(JSON.stringify({ event: "paid_order_failed" }));
    return new Response(null, { status: 503 });
  }
}
