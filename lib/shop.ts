export const env = process.env;
export const ready = !!(env.SHOPIFY_DOMAIN && env.SHOPIFY_STOREFRONT_TOKEN);
export async function graph(
  query: string,
  variables: Record<string, unknown> = {},
  admin = false,
) {
  const token = admin ? env.SHOPIFY_ADMIN_TOKEN : env.SHOPIFY_STOREFRONT_TOKEN;
  if (!token || !env.SHOPIFY_DOMAIN?.match(/^[\w-]+\.myshopify\.com$/))
    throw Error("Shop unavailable");
  const r = await fetch(
    "https://" +
      env.SHOPIFY_DOMAIN +
      (admin ? "/admin" : "") +
      "/api/2026-07/graphql.json",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [admin
          ? "X-Shopify-Access-Token"
          : "X-Shopify-Storefront-Access-Token"]: token,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    },
  );
  const result = await r.json();
  if (!r.ok || result.errors) throw Error("Shopify request failed");
  return result.data;
}
type Money = { amount: string; currencyCode: string };
export type Product = {
  handle: string;
  title: string;
  description: string;
  productType: string;
  images: { nodes: { url: string; altText: string }[] };
  variants: {
    nodes: {
      id: string;
      title: string;
      availableForSale: boolean;
      price: Money;
    }[];
  };
};
export function money(m: Money) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: m.currencyCode,
  }).format(Number(m.amount));
}
const fields =
  "handle title description productType images(first:8){nodes{url altText}} variants(first:100){nodes{id title availableForSale price{amount currencyCode}}}";
export async function products(
  collection: string,
  country: string,
  after?: string,
  term?: string,
): Promise<{
  nodes: Product[];
  pageInfo: { hasNextPage: boolean; endCursor: string };
}> {
  const page =
    "(first:24,after:$after){nodes{" +
    fields +
    "} pageInfo{hasNextPage endCursor}}";
  const all = collection === "all";
  if (term && all)
    return (
      await graph(
        "query($country:CountryCode!,$after:String,$term:String!) @inContext(country:$country){products" +
          page.replace("(first:", "(query:$term,first:") +
          "}",
        { country, after, term: term.slice(0, 200) },
      )
    ).products;
  const data = await graph(
    "query($country:CountryCode!,$after:String" +
      (all ? "" : ",$handle:String!") +
      ") @inContext(country:$country){" +
      (all
        ? "products" + page
        : "collection(handle:$handle){products" + page + "}") +
      "}",
    { country, after, ...(all ? {} : { handle: collection }) },
  );
  return (
    (all ? data : data.collection)?.products ?? { nodes: [], pageInfo: {} }
  );
}
export async function product(
  handle: string,
  country: string,
): Promise<Product | null> {
  return (
    await graph(
      "query($handle:String!,$country:CountryCode!) @inContext(country:$country){product(handle:$handle){" +
        fields +
        "}}",
      { handle, country },
    )
  ).product;
}
export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money };
  lines: {
    nodes: {
      id: string;
      quantity: number;
      merchandise: { title: string; product: { title: string } };
      cost: { totalAmount: Money };
    }[];
  };
};
const cartFields =
  "id checkoutUrl totalQuantity cost{subtotalAmount{amount currencyCode}} lines(first:100){nodes{id quantity merchandise{... on ProductVariant{title product{title}}} cost{totalAmount{amount currencyCode}}}}";
export async function cart(id: string): Promise<Cart | null> {
  return (
    await graph("query($id:ID!){cart(id:$id){" + cartFields + "}}", { id })
  ).cart;
}
export async function change(
  id: string | undefined,
  variant: string,
  line: string,
  quantity: number,
  country: string,
  code: string,
) {
  const operation = !id
    ? "cartCreate"
    : code
      ? "cartDiscountCodesUpdate"
      : variant
        ? "cartLinesAdd"
        : "cartLinesUpdate";
  const args = !id
    ? "$input:CartInput!"
    : code
      ? "$id:ID!,$input:[String!]!"
      : "$id:ID!,$input:[" +
        (variant ? "CartLineInput" : "CartLineUpdateInput") +
        "!]!";
  const params = !id
    ? "input:$input"
    : code
      ? "cartId:$id,discountCodes:$input"
      : "cartId:$id,lines:$input";
  const lines = [
    variant ? { merchandiseId: variant, quantity } : { id: line, quantity },
  ];
  const input = !id
    ? { lines, buyerIdentity: { countryCode: country } }
    : code
      ? [code]
      : lines;
  const result = (
    await graph(
      "mutation(" +
        args +
        "){" +
        operation +
        "(" +
        params +
        "){cart{" +
        cartFields +
        " discountCodes{applicable}} userErrors{message}}}",
      { id, input },
    )
  )[operation];
  if (
    result.userErrors.length ||
    !result.cart ||
    (result.cart.discountCodes.some(
      (d: { applicable: boolean }) => !d.applicable,
    ) &&
      code)
  )
    throw Error("Cart change declined");
  return result.cart as Cart;
}
