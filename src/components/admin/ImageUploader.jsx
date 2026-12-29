"use client";

import { useState } from "react";
import { ImagePlus } from "lucide-react";

export default function ImageUploader({
  folder = "products",
  onUploaded,
  label = "Upload Image",
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }
      onUploaded?.({ url: data.url, path: data.path, alt: "" });
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-line bg-cream px-4 py-2 text-[13px] font-medium text-espresso transition-colors hover:bg-sand">
        <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
        <span>{uploading ? "Uploading..." : label}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          disabled={uploading}
          onChange={handleChange}
          className="hidden"
        />
      </label>
      {error && <p className="text-[12px] text-terracotta-dark">{error}</p>}
    </div>
  );
}
