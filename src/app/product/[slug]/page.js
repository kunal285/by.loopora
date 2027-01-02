import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import {
  getActiveProducts,
  getProductBySlug,
  getSiteSettings,
} from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    "https://by-loopora.vercel.app";
  return (raw.startsWith("http") ? raw : `https://${raw}`).replace(/\/+$/, "");
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Piece Not Found" };
  }

  const baseUrl = getSiteUrl();
  const canonicalUrl = `${baseUrl}/product/${product.slug}`;
  const description = product.description?.slice(0, 155) || "Small-batch handmade crochet bloom from by.loopora.";
  const imageUrl = product.images?.[0]?.url
    ? product.images[0].url.startsWith("http")
      ? product.images[0].url
      : `${baseUrl}${product.images[0].url}`
    : `${baseUrl}/brand/logo-social.jpg`;

  return {
    title: product.title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      title: `${product.title} · by.loopora`,
      description,
      images: [{ url: imageUrl, alt: product.images?.[0]?.alt || product.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.title} · by.loopora`,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const [product, settings, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getSiteSettings(),
    getActiveProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const baseUrl = getSiteUrl();
  const productUrl = `${baseUrl}/product/${product.slug}`;
  const imageList = (product.images || [])
    .map((img) => img?.url)
    .filter(Boolean)
    .map((url) => (url.startsWith("http") ? url : `${baseUrl}${url}`));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description || "",
    image: imageList.length > 0 ? imageList : undefined,
    brand: {
      "@type": "Brand",
      name: "by.loopora",
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: settings?.currencyCode || "INR",
      price: Number(product.price) || 0,
      availability:
        product.status === "sold-out"
          ? "https://schema.org/OutOfStock"
          : "https://schema.org/InStock",
    },
  };

  const relatedProducts = allProducts.filter((p) => p.slug !== product.slug);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <ProductDetailClient
        product={product}
        settings={settings}
        relatedProducts={relatedProducts}
        productUrl={productUrl}
      />
    </>
  );
}
