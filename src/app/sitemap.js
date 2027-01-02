import { getActiveProducts } from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "http://localhost:3000";
  return raw.startsWith("http") ? raw : `https://${raw}`;
}

export default async function sitemap() {
  const baseUrl = getSiteUrl().replace(/\/+$/, "");

  const staticRoutes = ["", "/shop", "/custom", "/story", "/checkout"].map(
    (route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: route === "" ? 1.0 : 0.8,
    })
  );

  const products = await getActiveProducts();
  const productRoutes = products.map((product) => ({
    url: `${baseUrl}/product/${product.slug}`,
    lastModified: product.updatedAt ? new Date(product.updatedAt) : new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...productRoutes];
}
