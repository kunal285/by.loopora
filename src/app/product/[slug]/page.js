import { notFound } from "next/navigation";
import ProductDetailClient from "@/components/shop/ProductDetailClient";
import {
  getActiveProducts,
  getProductBySlug,
  getSiteSettings,
} from "@/lib/storefront-data";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return { title: "Piece Not Found" };
  }

  return {
    title: product.title,
    description: product.description?.slice(0, 155),
    openGraph: {
      title: `${product.title} · by.loopora`,
      description: product.description?.slice(0, 155),
      images: product.images?.[0]?.url ? [product.images[0].url] : [],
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

  const relatedProducts = allProducts.filter((p) => p.slug !== product.slug);

  return (
    <ProductDetailClient
      product={product}
      settings={settings}
      relatedProducts={relatedProducts}
    />
  );
}
