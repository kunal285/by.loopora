"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Trash2 } from "lucide-react";
import { Input, Textarea } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import ImageUploader from "@/components/admin/ImageUploader";

export default function SettingsForm({ initialSettings }) {
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [newPostUrl, setNewPostUrl] = useState("");

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");

    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.details?.message || data?.error || "Save failed.");
        return;
      }
      setForm(data.settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8">
      {/* Announcement & Brand */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <h2 className="font-serif text-[22px] font-medium text-espresso">
          Announcement & Studio Links
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            id="set-brand"
            label="Brand Wordmark"
            value={form.brandName}
            onChange={(e) =>
              setForm((p) => ({ ...p, brandName: e.target.value }))
            }
          />
          <Input
            id="set-ig"
            label="Instagram Handle"
            value={form.instagramHandle}
            onChange={(e) =>
              setForm((p) => ({ ...p, instagramHandle: e.target.value }))
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            id="set-wa"
            label="WhatsApp Number (with country code)"
            value={form.whatsappNumber}
            onChange={(e) =>
              setForm((p) => ({ ...p, whatsappNumber: e.target.value }))
            }
            placeholder="919876543210"
          />
          <Input
            id="set-curr"
            label="Currency Symbol"
            value={form.currencySymbol}
            onChange={(e) =>
              setForm((p) => ({ ...p, currencySymbol: e.target.value }))
            }
          />
          <Input
            id="set-free"
            label="Free Shipping Threshold"
            type="number"
            value={form.freeShippingThreshold}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                freeShippingThreshold: Number(e.target.value) || 0,
              }))
            }
          />
        </div>
        <Input
          id="set-ann"
          label="Announcement Bar Text"
          value={form.announcementText}
          onChange={(e) =>
            setForm((p) => ({ ...p, announcementText: e.target.value }))
          }
        />
        <label className="inline-flex items-center gap-2 text-[14px] text-espresso cursor-pointer">
          <input
            type="checkbox"
            checked={Boolean(form.announcementEnabled)}
            onChange={(e) =>
              setForm((p) => ({ ...p, announcementEnabled: e.target.checked }))
            }
            className="h-4 w-4 accent-terracotta-dark"
          />
          Show Announcement Bar
        </label>
      </section>

      {/* Hero & Story */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <h2 className="font-serif text-[22px] font-medium text-espresso">
          Homepage Hero & Story
        </h2>
        <Input
          id="set-eyebrow"
          label="Hero Eyebrow"
          value={form.heroEyebrow}
          onChange={(e) =>
            setForm((p) => ({ ...p, heroEyebrow: e.target.value }))
          }
        />
        <Input
          id="set-headline"
          label="Hero Headline (wrap italic word in <em>...</em>)"
          value={form.heroHeadline}
          onChange={(e) =>
            setForm((p) => ({ ...p, heroHeadline: e.target.value }))
          }
        />
        <Textarea
          id="set-subtext"
          label="Hero Subtext"
          rows={2}
          value={form.heroSubtext}
          onChange={(e) =>
            setForm((p) => ({ ...p, heroSubtext: e.target.value }))
          }
        />

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 pt-2">
          <div className="space-y-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
              Hero Arch Photo
            </p>
            {form.heroImageUrl && (
              <div className="relative h-36 w-28 overflow-hidden rounded-t-full rounded-b-xl border border-line bg-sand">
                <Image
                  src={form.heroImageUrl}
                  alt="Hero preview"
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>
            )}
            <ImageUploader
              folder="site"
              label="Upload Hero Photo"
              onUploaded={(img) =>
                setForm((p) => ({ ...p, heroImageUrl: img.url }))
              }
            />
          </div>

          <div className="space-y-2">
            <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-muted">
              Behind the Craft Photo
            </p>
            {form.storyImageUrl && (
              <div className="relative h-36 w-48 overflow-hidden rounded-xl border border-line bg-sand">
                <Image
                  src={form.storyImageUrl}
                  alt="Story preview"
                  fill
                  sizes="192px"
                  className="object-cover"
                />
              </div>
            )}
            <ImageUploader
              folder="site"
              label="Upload Story Photo"
              onUploaded={(img) =>
                setForm((p) => ({ ...p, storyImageUrl: img.url }))
              }
            />
          </div>
        </div>

        <Input
          id="set-story-title"
          label="Story Band Headline"
          value={form.storyTitle}
          onChange={(e) =>
            setForm((p) => ({ ...p, storyTitle: e.target.value }))
          }
        />
        <Textarea
          id="set-story-body"
          label="Story Body Copy"
          rows={3}
          value={form.storyBody}
          onChange={(e) =>
            setForm((p) => ({ ...p, storyBody: e.target.value }))
          }
        />
      </section>

      {/* Instagram Gallery Tiles */}
      <section className="rounded-2xl border border-line bg-surface p-6 space-y-4">
        <h2 className="font-serif text-[22px] font-medium text-espresso">
          Instagram Gallery Strip (up to 6 tiles)
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
          {(form.instagramGallery || []).map((tile, idx) => (
            <div
              key={tile.imageUrl + idx}
              className="relative aspect-square overflow-hidden rounded-xl border border-line bg-sand"
            >
              <Image
                src={tile.imageUrl}
                alt="Instagram tile"
                fill
                sizes="120px"
                className="object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    instagramGallery: p.instagramGallery.filter(
                      (_, i) => i !== idx
                    ),
                  }))
                }
                aria-label="Remove Instagram tile"
                className="absolute right-1 top-1 rounded-full bg-espresso/85 p-1 text-cream cursor-pointer"
              >
                <Trash2 className="h-3 w-3" strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-72">
            <Input
              id="ig-post-url"
              label="Optional Post URL for Next Tile"
              value={newPostUrl}
              onChange={(e) => setNewPostUrl(e.target.value)}
              placeholder="https://instagram.com/p/..."
            />
          </div>
          <ImageUploader
            folder="site"
            label="Add Gallery Tile"
            onUploaded={(img) => {
              setForm((p) => ({
                ...p,
                instagramGallery: [
                  ...(p.instagramGallery || []),
                  { imageUrl: img.url, postUrl: newPostUrl.trim(), caption: "" },
                ].slice(0, 6),
              }));
              setNewPostUrl("");
            }}
          />
        </div>
      </section>

      {error && <p className="text-[14px] text-terracotta-dark">{error}</p>}

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={saving} variant="primary">
          {saving ? "Saving Settings..." : "Save Storefront Settings"}
        </Button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-[14px] font-medium text-sage-dark">
            <Check className="h-4 w-4" strokeWidth={1.5} />
            Saved
          </span>
        )}
      </div>
    </form>
  );
}
