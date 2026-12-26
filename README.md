# LIGAKI

Independent fashion and home storefront in Next.js App Router. Prelaunch. The campaign photography and eight original vector concepts are creative direction only. No sample inventory is presented for sale.

## Local setup

Use Node 22.13+ and npm. Run `npm ci`, copy .env.example to .env.local, then `npm run dev`. For release run `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npm start` and in a second terminal `npm run smoke`. The cart test uses a stubbed Shopify response. A successful health check only means the process is up. Configuration flags do not probe provider connectivity.

## Appwrite

Use project 6b2fe5af0024f66e7930. Copy its regional API endpoint including /v1 into APPWRITE_ENDPOINT. For setup use an isolated APPWRITE_API_KEY with database, collection, attribute and index read/write access. Run `npm run setup` once and check that all indexes and attributes are available. Replace the setup key with a runtime key for document reads/writes, user creation and session creation. Never expose a server key to the browser. Restrict server actions with edge rate limits before public use, especially signup, login and anonymous submissions.

Appwrite Account owns identity, profile names and sessions. Server-only collections have no public permissions. The owner index represents a user ID for wishlists, product handle for reviews, Shopify order GID for fulfilment and hashed email for support/subscriptions. Server actions derive user IDs from secure session cookies. Assign the admin label and verify the operator's email in Appwrite Console to use /admin. Reviews require approval. Recent lists show up to 100 records. Loyalty and preferences are reserved for later work.

## Shopify

Set SHOPIFY_DOMAIN to the bare store.myshopify.com host, SHOPIFY_STOREFRONT_TOKEN to a public Storefront token with product and cart access, SHOPIFY_ADMIN_TOKEN to a server Admin token with order read access and appropriate protected customer data approval, and SHOPIFY_WEBHOOK_SECRET to the app signing secret. Verify API version 2026-07 for both APIs before launch. Use a dedicated sales channel. Only make reviewed Printify items available to it. Create collection handles men, women, kids, home-living, accessories, art-prints, gifts, sale, new-arrivals, essentials, urban-culture, worldwide, abstract, nature, typography, family, children and pets. Other handles are read dynamically. Product variants are currently limited to the first 100 and galleries to eight images. Market selection uses Shopify contextual pricing for DE, PL and US. Confirm actual currencies, VAT presentation, discounts and shipping profiles in Shopify. Checkout and order-status emails are Shopify hosted.

## Manufacturing

Set PRINTIFY_TOKEN and PRINTIFY_SHOP_ID for supplier access. Review blueprints, shop products and shipments from /admin. Use the supplier editor to prepare artwork, variants and mockups. Check print dimensions, rights, sample quality, children's safety, shipping and actual production costs. Enter current FX, fees, VAT and discounts in the planner. Target gross margins of 30–40% for Essential, 40–50% for Signature and 45–55% for Studio. Reject low margins before publishing. The planner is advisory. Configure discount limits separately in Shopify.

Register orders/paid at /api/shopify. Keep PRINTIFY_SUBMIT=false until end-to-end testing and manual launch review. Use one order writer only. Never enable custom submission alongside native order import. For a separate API shop set PRINTIFY_VARIANTS to JSON keyed by full Shopify variant GID with values containing product_id (string) and variant_id (number). Only map approved items with standard shipping. Use manual Printify production approval. A fresh Shopify read must show a paid, unfulfilled, uncancelled, non-test order. The order hash is an atomic Appwrite reservation and Printify external ID. Disabled, partially mapped or oversized orders stay in review. Inspect checking, submitting and reconcile states against Printify by external ID before any manual action. Replays never automatically retry reserved orders. Do not delete reservations. Operators must currently reconcile tracking and cancellations manually.

## Deployment and launch gates

Import main into Vercel with the Next.js preset. Use isolated preview accounts. Enter server variables in Vercel project settings and SITE_URL without a trailing slash. Check HTTPS, /api/health, sitemap and smoke tests against the deployed URL. No custom domain is assumed.

Before accepting orders complete live account, permissions, market, checkout, refund, fulfilment and tracking tests. Obtain merchant-specific legal terms, privacy, returns, contact details and tax review. Configure abuse protection and operational alerts. Complete provider synchronization, automated publishing and profit enforcement, shipment updates, recovery jobs, email delivery, loyalty, marketing consent and campaigns, translations, order history and financial reporting. Newsletter and support forms persist records only. No analytics or advertising scripts run by default.

## Identity

Use the spaced uppercase LIGAKI wordmark with the double-stem L icon at small sizes. Warm ivory #faf9f6, charcoal #191917 and clay #a53622. Arial or Helvetica with tight display spacing, neutral body text and tracked uppercase labels. Keep campaign photographs separate from accurate supplier product images.

