import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { submit } from "../actions";
import { account, list, configured } from "../../lib/data";
import { product, products, cart, money, ready } from "../../lib/shop";
import Image from "next/image";
import Admin from "../admin-panel";
type Props = {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<Record<string, string>>;
};
const info: Record<string, string> = {
  about:
    "LIGAKI is a design studio for everyday clothing and objects. Our first collection pairs quiet typography with oversized shapes, drawing its colours from sunlit stone and the city sky.",
  faq: "How do I choose a size? Check the measurements in the individual product description. How do I follow an order? Use the private order link in your Shopify confirmation email.",
  shipping:
    "Available destinations and shipping charges are confirmed at checkout. For returns or a damaged delivery, contact us with your order number. Our full returns policy is pending publication.",
  privacy:
    "We use essential cookies for your bag, market and login. Account and support data are stored with Appwrite. Shopify handles checkout. Our full privacy notice is pending publication.",
  terms:
    "The store is preparing to open. Final merchant details and purchase terms are pending publication.",
  track:
    "Open the order status link in your Shopify confirmation email for delivery updates. If you have lost it, contact us with your order number.",
};
const names: Record<string, string> = {
  faq: "FAQ",
  "home-living": "Home & Living",
  "art-prints": "Art & Prints",
  bag: "Shopping bag",
  track: "Track an order",
  shipping: "Shipping & returns",
  all: "All collections",
  studio: "Design studio",
};
function title(s: string) {
  return (
    names[s] || s.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())
  );
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  return {
    title: title(slug.at(-1)!),
    robots: {
      index: !["bag", "admin", "account", "wishlist", "search"].includes(
        slug[0],
      ),
    },
  };
}
function Op({
  name,
  label,
  handle,
}: {
  name: string;
  label: string;
  handle?: string;
}) {
  return (
    <form action={submit}>
      <input type="hidden" name="handle" value={handle} />
      <button className="cta" name="op" value={name}>
        {label}
      </button>
    </form>
  );
}
export default async function Page({ params, searchParams }: Props) {
  const { slug } = await params,
    q = await searchParams,
    [s, h] = slug;
  if (
    slug.length > (s === "product" ? 2 : 1) ||
    !slug.every((x) => /^[a-z0-9-]+$/.test(x))
  )
    notFound();
  const jar = await cookies(),
    sid = jar.get("sid")?.value,
    country = jar.get("country")?.value || "DE";
  const u =
    configured && sid
      ? await account(sid)
          .get()
          .catch(() => null)
      : null;
  const messages: Record<string, string> = {
    saved: "Thank you. Your details have been saved.",
    pending: "Your review is awaiting approval.",
    market:
      "Please finish shopping or clear your bag before switching markets.",
    error:
      "We could not complete your request. Check your details and try again.",
  };
  function show(content: React.ReactNode, heading = title(s)) {
    return (
      <main className="page">
        <small>LIGAKI / {country}</small>
        <h1>{heading}</h1>
        {messages[q.status] && <p role="status">{messages[q.status]}</p>}
        {content}
      </main>
    );
  }
  if (Object.hasOwn(info, s))
    return show(
      <>
        <p>{info[s]}</p>
        <Link href="/contact">Contact us</Link>
      </>,
    );
  if (s === "studio")
    return show(
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {[
          "Essentials",
          "Urban Culture",
          "Worldwide",
          "Abstract",
          "Nature",
          "Typography",
          "Family",
          "Children",
        ].map((name, i) => (
          <Link key={name} href={"/" + name.toLowerCase().replace(" ", "-")}>
            <Image
              unoptimized
              width={800}
              height={800}
              alt={name + " print concept"}
              src={"/design-" + i + ".svg"}
            />
            {name}
          </Link>
        ))}
      </div>,
    );
  if (s === "admin") {
    if (!u?.labels.includes("admin") || !u.emailVerification) notFound();
    return show(<Admin query={q} />);
  }
  if (s === "wishlist" && u) {
    const saved = await list("wishlist", u.$id);
    return show(
      saved.length ? (
        saved.map((x) => (
          <article key={x.id}>
            <Link href={"/product/" + x.value.handle}>
              {title(x.value.handle)}
            </Link>
            <Op name="remove" label="Remove" handle={x.value.handle} />
          </article>
        ))
      ) : (
        <Link href="/all">Find your first favourite</Link>
      ),
    );
  }
  if (s === "account" && u)
    return show(
      <>
        <p>{u.email}</p>
        <form action={submit}>
          <input name="name" aria-label="Name" defaultValue={u.name} required />
          <button name="op" className="cta" value="profile">
            Save name
          </button>
        </form>
        <Link href="/wishlist">Wishlist</Link> ·{" "}
        <Link href="/track">Track an order</Link>
        <Op name="logout" label="Sign out" />
      </>,
    );
  if (
    [
      "account",
      "wishlist",
      "login",
      "register",
      "newsletter",
      "contact",
    ].includes(s)
  ) {
    const auth = !["newsletter", "contact"].includes(s),
      reg = s === "register";
    return show(
      configured ? (
        <>
          <form action={submit}>
            {reg && <input name="name" placeholder="Name" required />}
            <input name="email" placeholder="Email" type="email" required />
            {auth && (
              <input
                name="password"
                type="password"
                minLength={8}
                required
                placeholder="Password"
              />
            )}
            {s === "contact" && (
              <textarea
                required
                name="message"
                minLength={5}
                placeholder="How can we help?"
              />
            )}
            {s === "newsletter" && (
              <label>
                <input type="checkbox" required /> I agree to receive LIGAKI
                marketing emails.
              </label>
            )}
            <button
              name="op"
              value={auth && !reg ? "login" : s}
              className="cta"
            >
              {auth
                ? reg
                  ? "Create account"
                  : "Sign in"
                : s === "contact"
                  ? "Send request"
                  : "Subscribe"}
            </button>
          </form>
          {auth && (
            <Link href={reg ? "/login" : "/register"}>
              {reg ? "Sign in" : "Create account"}
            </Link>
          )}
        </>
      ) : (
        <p>
          {auth ? "Member access" : title(s)} is currently unavailable. Please
          check back soon.
        </p>
      ),
    );
  }
  if (s === "bag") {
    const id = jar.get("cart")?.value,
      b = ready && id ? await cart(id) : null;
    return show(
      <>
        {b?.totalQuantity ? (
          <>
            {b.lines.nodes.map((x) => (
              <article key={x.id}>
                {x.merchandise.product.title} · {x.merchandise.title} ·{" "}
                {money(x.cost.totalAmount)}
                <form action={submit}>
                  <input type="hidden" name="line" value={x.id} />
                  <input
                    aria-label="Quantity (zero removes)"
                    type="number"
                    min="0"
                    max="99"
                    name="quantity"
                    defaultValue={x.quantity}
                  />
                  <button name="op" value="bag">
                    Update
                  </button>
                </form>
              </article>
            ))}
            <form action={submit}>
              <input required name="code" placeholder="Discount code" />
              <button name="op" value="bag">
                Apply
              </button>
            </form>
            <p>
              Subtotal {money(b.cost.subtotalAmount)} · Final price and shipping
              confirmed at checkout
            </p>
            <a href={b.checkoutUrl} className="cta">
              Checkout with Shopify ↗
            </a>
          </>
        ) : (
          <Link href="/all">Your bag is empty. Explore collections →</Link>
        )}
        {id && <Op name="clear" label="Clear bag" />}
      </>,
    );
  }
  if (s === "product" && h && ready) {
    const p = await product(h, country);
    if (!p) notFound();
    const reviews = configured ? await list("reviews", h) : [];
    return show(
      <div className="grid md:grid-cols-2 gap-10">
        <div>
          {p.images.nodes.map((i) => (
            <Image
              unoptimized
              width={800}
              height={800}
              key={i.url}
              loading="lazy"
              src={i.url}
              alt={i.altText || p.title}
            />
          ))}
        </div>
        <div>
          <p className="whitespace-pre-line">{p.description}</p>
          <form action={submit}>
            <select
              name="variant"
              required
              defaultValue=""
              aria-label="Choose variant"
            >
              <option disabled value="">
                Choose an option
              </option>
              {p.variants.nodes.map((v) => (
                <option disabled={!v.availableForSale} key={v.id} value={v.id}>
                  {v.title} · {money(v.price)}
                  {!v.availableForSale && " · Sold out"}
                </option>
              ))}
            </select>
            <button className="cta" name="op" value="bag">
              Add to bag
            </button>
          </form>
          {configured && <Op name="save" label="Save to wishlist" handle={h} />}
          <Link href="/shipping">Shipping & returns</Link>
          {reviews
            .filter((x) => x.value.approved)
            .map((x) => (
              <p key={x.id}>
                {x.value.rating}/5 · {x.value.text}
              </p>
            ))}
          {u && (
            <form action={submit}>
              <input type="hidden" name="handle" value={h} />
              <input
                required
                name="rating"
                aria-label="Stars"
                type="number"
                min="1"
                max="5"
              />
              <textarea required name="message" placeholder="Write a review" />
              <button name="op" value="review">
                Submit review
              </button>
            </form>
          )}
        </div>
      </div>,
      p.title,
    );
  }
  const search = s === "search";
  const data = ready
    ? await products(
        search ? "all" : s,
        country,
        q.after,
        search ? q.q : undefined,
      )
    : null;
  const rows =
    data?.nodes.filter(
      (p) =>
        (search ||
          !q.q ||
          [p.title, p.productType, p.description]
            .join(" ")
            .toLowerCase()
            .includes(q.q.toLowerCase())) &&
        (!q.available || p.variants.nodes.some((v) => v.availableForSale)),
    ) || [];
  return show(
    <>
      {(ready || search) && (
        <form>
          <input name="q" placeholder="Search products" defaultValue={q.q} />
          <label>
            <input
              name="available"
              type="checkbox"
              defaultChecked={!!q.available}
            />{" "}
            In stock
          </label>
          <button className="cta">Search</button>
        </form>
      )}
      {!rows.length && (
        <>
          <p>
            {ready
              ? "No matching pieces on this page."
              : "Our first collection is in preparation. Explore the artwork behind the pieces."}
          </p>
          <Link href="/studio">Visit the design studio →</Link>
        </>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
        {rows.map((p) => (
          <Link key={p.handle} href={"/product/" + p.handle}>
            {p.images.nodes[0] && (
              <Image
                unoptimized
                width={800}
                height={800}
                loading="lazy"
                src={p.images.nodes[0].url}
                alt={p.title}
              />
            )}
            {p.title}
            <br />
            {p.variants.nodes[0] && money(p.variants.nodes[0].price)}
          </Link>
        ))}
      </div>
      {data?.pageInfo.hasNextPage && (
        <Link
          href={
            "?" + new URLSearchParams({ ...q, after: data.pageInfo.endCursor })
          }
        >
          Next page →
        </Link>
      )}
    </>,
  );
}
