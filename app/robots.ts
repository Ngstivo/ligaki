export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/account", "/bag", "/wishlist"],
    },
    sitemap: process.env.SITE_URL
      ? process.env.SITE_URL + "/sitemap.xml"
      : undefined,
  };
}
