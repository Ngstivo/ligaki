import { manage } from "./manage";
import { list } from "../lib/data";
import { print, supplier } from "../lib/print";
import { quote } from "../lib/pricing";
import { graph } from "../lib/shop";
export default async function Admin({
  query: q,
}: {
  query: Record<string, string>;
}) {
  const fields = [
    "production",
    "shipping",
    "other",
    "vat",
    "fee",
    "margin",
    "discount",
    "fx",
  ];
  let result;
  if (q.production) {
    try {
      const n = fields.map((k) => Number(q[k]));
      result = quote(n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7]);
    } catch {
      result = null;
    }
  }
  const view = q.view || "fulfilment";
  const views = [
    "fulfilment",
    "events",
    "support",
    "newsletter",
    "reviews",
    "catalog",
    "products",
    "orders",
    "shipments",
  ];
  let rows: unknown[] = [];
  if (view === "catalog") rows = await print("catalog/blueprints.json");
  else if (view === "products" || view === "shipments")
    rows = (
      await supplier(
        (view === "products" ? "products" : "orders") +
          ".json?page=" +
          (Number(q.page) || 1),
      )
    ).data;
  else if (view === "orders")
    rows = (
      await graph(
        "{orders(first:30,sortKey:CREATED_AT,reverse:true){nodes{name displayFinancialStatus displayFulfillmentStatus currentTotalPriceSet{shopMoney{amount currencyCode}}}}}",
        {},
        true,
      )
    ).orders.nodes;
  else if (views.includes(view)) rows = await list(view);
  return (
    <>
      <h2>Price planner</h2>
      <p>
        Enter rates as fractions. Production and subsidised shipping use
        supplier currency. FX converts these to retail currency. Other costs use
        retail currency.
      </p>
      <form>
        {fields.map((k) => (
          <label key={k}>
            {k}
            <br />
            <input
              type="number"
              step="any"
              min="0"
              required
              name={k}
              defaultValue={q[k]}
            />
          </label>
        ))}
        <button className="cta">Calculate</button>
      </form>
      {result
        ? Object.entries(result).map(([k, v]) => (
            <p key={k}>
              {k} {v.toFixed(3)}
            </p>
          ))
        : result === null
          ? "Manual review required"
          : null}
      <h2>Operations</h2>
      <div className="flex flex-wrap gap-4">
        {views.map((x) => (
          <a key={x} href={"?view=" + x}>
            {x}
          </a>
        ))}
      </div>
      <h2>{view}</h2>
      {!rows.length && "No records"}
      {rows.map((r, i) => (
        <details key={i}>
          <summary className="cursor-pointer py-3">
            {String((r as { title?: string }).title || "Record " + (i + 1))}
          </summary>
          <pre className="overflow-auto">{JSON.stringify(r, null, 2)}</pre>
          {view === "reviews" && (
            <form action={manage}>
              <input type="hidden" name="id" value={(r as { id: string }).id} />
              <button name="action" value="approve">
                Approve
              </button>
              <button name="action" value="reject">
                Delete
              </button>
            </form>
          )}
        </details>
      ))}
      {["products", "shipments"].includes(view) && rows.length > 0 && (
        <a href={"?view=" + view + "&page=" + ((Number(q.page) || 1) + 1)}>
          Next →
        </a>
      )}
    </>
  );
}
