"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import ProductForm from "@/components/admin/ProductForm";
import ImageUploader from "@/components/admin/ImageUploader";
import { ARTISAN_EASE } from "@/lib/motion-config";
import { formatPrice, formatStatusLabel, slugify } from "@/lib/utils";

export default function ProductsManager({
  initialProducts = [],
  initialCategories = [],
  currencySymbol = "₹",
}) {
  const [products, setProducts] = useState(initialProducts);
  const [categories, setCategories] = useState(initialCategories);
  const [editingProduct, setEditingProduct] = useState(null);
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Category quick-create state
  const [catName, setCatName] = useState("");
  const [catImageUrl, setCatImageUrl] = useState("");
  const [catSaving, setCatSaving] = useState(false);
  const [catError, setCatError] = useState("");

  const handleSavedProduct = (saved) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      if (exists) {
        return prev.map((p) => (p.id === saved.id ? saved : p));
      }
      return [saved, ...prev];
    });
    setEditingProduct(null);
    setCreatingProduct(false);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product permanently?")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCatSaving(true);
    setCatError("");

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: catName.trim(),
          slug: slugify(catName),
          imageUrl: catImageUrl,
          sortOrder: categories.length + 1,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCatError(data.error || "Failed to add category.");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setCatName("");
      setCatImageUrl("");
    } catch {
      setCatError("Network error.");
    } finally {
      setCatSaving(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div className="space-y-12">
      {/* Products Section */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-[26px] font-medium text-espresso">
              Catalog Pieces ({products.length})
            </h2>
            <p className="text-[14px] text-muted">
              Manage handmade pieces, pricing, availability, and studio photos.
            </p>
          </div>
          {!creatingProduct && !editingProduct && (
            <Button
              onClick={() => setCreatingProduct(true)}
              variant="primary"
              size="sm"
            >
              <Plus className="h-4 w-4" strokeWidth={1.5} />
              Add New Piece
            </Button>
          )}
        </div>

        <AnimatePresence>
          {(creatingProduct || editingProduct) && (
            <motion.div
              key={editingProduct ? editingProduct.id : "new-product"}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: ARTISAN_EASE }}
            >
              <ProductForm
                initialProduct={editingProduct}
                categories={categories}
                onSaved={handleSavedProduct}
                onCancel={() => {
                  setCreatingProduct(false);
                  setEditingProduct(null);
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {products.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-10 text-center text-[15px] text-muted">
            No products in Firestore yet. Click &ldquo;Add New Piece&rdquo; to
            create your first item.
          </div>
        ) : (
          <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
            <AnimatePresence initial={false}>
              {products.map((product) => (
                <motion.div
                  key={product.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2, ease: ARTISAN_EASE }}
                  className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-6"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand">
                      {product.images?.[0]?.url ? (
                        <Image
                          src={product.images[0].url}
                          alt={product.title}
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      ) : null}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-espresso">
                          {product.title}
                        </p>
                        <Badge tone={product.active ? "sage" : "sand"}>
                          {product.active
                            ? formatStatusLabel(product.status)
                            : "Hidden"}
                        </Badge>
                        {product.featured && (
                          <Badge tone="terracotta">Featured</Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-[13px] text-muted">
                        {formatPrice(product.price, currencySymbol)} ·{" "}
                        {product.categorySlug}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setCreatingProduct(false);
                        setEditingProduct(product);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3.5 py-1.5 text-[13px] font-medium text-espresso hover:bg-sand cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      aria-label={`Delete ${product.title}`}
                      className="rounded-full p-2 text-muted hover:bg-sand hover:text-terracotta-dark cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Categories Section */}
      <section className="space-y-5 rounded-2xl border border-line bg-surface p-6">
        <div>
          <h2 className="font-serif text-[24px] font-medium text-espresso">
            Collections / Categories ({categories.length})
          </h2>
          <p className="text-[14px] text-muted">
            Displayed as arch-top cards on the homepage and filter pills in the
            shop.
          </p>
        </div>

        <form
          onSubmit={handleCreateCategory}
          className="flex flex-wrap items-end gap-3 border-b border-line pb-5"
        >
          <div className="w-full sm:w-64">
            <Input
              id="cat-name"
              label="New Category Name"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="e.g., Table & Home"
            />
          </div>
          <ImageUploader
            folder="categories"
            label={catImageUrl ? "Photo Attached ✓" : "Category Photo"}
            onUploaded={(img) => setCatImageUrl(img.url)}
          />
          <Button
            type="submit"
            disabled={catSaving}
            variant="secondary"
            size="sm"
          >
            {catSaving ? "Adding..." : "Add Category"}
          </Button>
          {catError && (
            <p className="w-full text-[13px] text-terracotta-dark">{catError}</p>
          )}
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence initial={false}>
            {categories.map((cat) => (
              <motion.div
                key={cat.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.2, ease: ARTISAN_EASE }}
                className="flex items-center justify-between rounded-xl border border-line bg-cream px-4 py-3"
              >
                <div>
                  <p className="font-medium text-espresso">{cat.name}</p>
                  <p className="text-[12px] text-muted">{cat.slug}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  aria-label={`Delete ${cat.name}`}
                  className="rounded-full p-1.5 text-muted hover:bg-sand hover:text-terracotta-dark cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}
