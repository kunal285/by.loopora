"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { Input, Select, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ImageUploader from "@/components/admin/ImageUploader";
import { slugify } from "@/lib/utils";

const EMPTY_FORM = {
  title: "",
  slug: "",
  description: "",
  price: "",
  categorySlug: "",
  status: "ready-to-ship",
  material: "",
  dimensions: "",
  careNotes: "",
  leadTimeDays: 3,
  colorOptionsText: "",
  images: [],
  featured: false,
  stock: 1,
  active: true,
};

export default function ProductForm({
  initialProduct = null,
  categories = [],
  onSaved,
  onCancel,
}) {
  const [form, setForm] = useState(() => {
    if (!initialProduct) {
      return {
        ...EMPTY_FORM,
        categorySlug: categories[0]?.slug || "totes-pouches",
      };
    }
    return {
      title: initialProduct.title || "",
      slug: initialProduct.slug || "",
      description: initialProduct.description || "",
      price: initialProduct.price ?? "",
      categorySlug:
        initialProduct.categorySlug || categories[0]?.slug || "totes-pouches",
      status: initialProduct.status || "ready-to-ship",
      material: initialProduct.material || "",
      dimensions: initialProduct.dimensions || "",
      careNotes: initialProduct.careNotes || "",
      leadTimeDays: initialProduct.leadTimeDays ?? 3,
      colorOptionsText: Array.isArray(initialProduct.colorOptions)
        ? initialProduct.colorOptions.join(", ")
        : "",
      images: Array.isArray(initialProduct.images) ? initialProduct.images : [],
      featured: Boolean(initialProduct.featured),
      stock: initialProduct.stock ?? 0,
      active: initialProduct.active !== false,
    };
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleTitleChange = (e) => {
    const title = e.target.value;
    setForm((prev) => ({
      ...prev,
      title,
      slug: initialProduct ? prev.slug : slugify(title),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      title: form.title,
      slug: form.slug,
      description: form.description,
      price: Number(form.price),
      categorySlug: form.categorySlug,
      status: form.status,
      material: form.material,
      dimensions: form.dimensions,
      careNotes: form.careNotes,
      leadTimeDays: Number(form.leadTimeDays) || 0,
      colorOptions: form.colorOptionsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      images: form.images,
      featured: form.featured,
      stock: Number(form.stock) || 0,
      active: form.active,
    };

    try {
      const url = initialProduct
        ? `/api/products/${initialProduct.id}`
        : "/api/products";
      const method = initialProduct ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.details?.message || data?.error || "Failed to save product."
        );
        return;
      }
      onSaved?.(data.product);
    } catch {
      setError("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-line bg-surface p-6 space-y-5"
    >
      <div className="flex items-center justify-between border-b border-line pb-3">
        <h3 className="font-serif text-[22px] font-medium text-espresso">
          {initialProduct ? `Edit: ${initialProduct.title}` : "Add New Piece"}
        </h3>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-[13px] text-muted hover:text-espresso cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="prod-title"
          label="Title"
          required
          value={form.title}
          onChange={handleTitleChange}
          placeholder="Terracotta Market Tote"
        />
        <Input
          id="prod-slug"
          label="URL Slug"
          required
          value={form.slug}
          onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
          placeholder="terracotta-market-tote"
        />
      </div>

      <Textarea
        id="prod-desc"
        label="Description"
        required
        rows={3}
        value={form.description}
        onChange={(e) =>
          setForm((p) => ({ ...p, description: e.target.value }))
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          id="prod-price"
          label="Price"
          type="number"
          min="1"
          required
          value={form.price}
          onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
        />
        <Select
          id="prod-cat"
          label="Category"
          value={form.categorySlug}
          onChange={(e) =>
            setForm((p) => ({ ...p, categorySlug: e.target.value }))
          }
        >
          {categories.length === 0 ? (
            <option value={form.categorySlug || "general"}>
              {form.categorySlug || "general"}
            </option>
          ) : (
            categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))
          )}
        </Select>
        <Select
          id="prod-status"
          label="Availability"
          value={form.status}
          onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
        >
          <option value="ready-to-ship">Ready to Ship</option>
          <option value="made-to-order">Made to Order</option>
          <option value="sold-out">Sold Out</option>
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Input
          id="prod-material"
          label="Material"
          value={form.material}
          onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
          placeholder="100% Combed Cotton"
        />
        <Input
          id="prod-dim"
          label="Dimensions"
          value={form.dimensions}
          onChange={(e) =>
            setForm((p) => ({ ...p, dimensions: e.target.value }))
          }
          placeholder="36 cm × 32 cm"
        />
        <Input
          id="prod-lead"
          label="Lead Time (Days)"
          type="number"
          min="0"
          value={form.leadTimeDays}
          onChange={(e) =>
            setForm((p) => ({ ...p, leadTimeDays: e.target.value }))
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="prod-colors"
          label="Color Options (comma-separated)"
          value={form.colorOptionsText}
          onChange={(e) =>
            setForm((p) => ({ ...p, colorOptionsText: e.target.value }))
          }
          placeholder="Terracotta, Oatmeal, Dried Sage"
        />
        <Input
          id="prod-stock"
          label="Stock Count"
          type="number"
          min="0"
          value={form.stock}
          onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
        />
      </div>

      <Textarea
        id="prod-care"
        label="Care Notes"
        rows={2}
        value={form.careNotes}
        onChange={(e) => setForm((p) => ({ ...p, careNotes: e.target.value }))}
        placeholder="Gentle cold hand wash; dry flat."
      />

      {/* Images */}
      <div className="space-y-3">
        <label className="block text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
          Product Images
        </label>
        <div className="flex flex-wrap items-center gap-3">
          {form.images.map((img, idx) => (
            <div
              key={img.url + idx}
              className="relative h-24 w-20 overflow-hidden rounded-xl border border-line bg-sand"
            >
              <Image
                src={img.url}
                alt={img.alt || form.title || "Product"}
                fill
                sizes="80px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    images: p.images.filter((_, i) => i !== idx),
                  }))
                }
                aria-label="Remove image"
                className="absolute right-1 top-1 rounded-full bg-espresso/80 p-1 text-cream cursor-pointer"
              >
                <X className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>
          ))}
          <ImageUploader
            folder="products"
            label="Add Product Photo"
            onUploaded={(img) =>
              setForm((p) => ({
                ...p,
                images: [...p.images, { ...img, alt: p.title }],
              }))
            }
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-6 pt-1">
        <label className="inline-flex items-center gap-2 text-[14px] text-espresso cursor-pointer">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) =>
              setForm((p) => ({ ...p, featured: e.target.checked }))
            }
            className="h-4 w-4 accent-terracotta-dark"
          />
          Featured on Homepage
        </label>

        <label className="inline-flex items-center gap-2 text-[14px] text-espresso cursor-pointer">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) =>
              setForm((p) => ({ ...p, active: e.target.checked }))
            }
            className="h-4 w-4 accent-terracotta-dark"
          />
          Active (Visible in Storefront)
        </label>
      </div>

      {error && <p className="text-[14px] text-terracotta-dark">{error}</p>}

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving} variant="primary">
          {saving
            ? "Saving..."
            : initialProduct
            ? "Save Changes"
            : "Create Product"}
        </Button>
        {onCancel && (
          <Button type="button" onClick={onCancel} variant="secondary">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
