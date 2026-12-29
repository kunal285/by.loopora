import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getAdminStorage } from "@/lib/firebase-admin";
import { requireAdminApi, verifyAdminSession } from "@/lib/auth-server";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const runtime = "nodejs";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const ADMIN_FOLDERS = new Set(["products", "categories", "site"]);
const MAX_ADMIN_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PUBLIC_CUSTOM_BYTES = 4 * 1024 * 1024; // 4 MB

function getExtension(mimeType) {
  switch (mimeType) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/avif":
      return "avif";
    default:
      return "jpg";
  }
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "products").trim();

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const isPublicCustomUpload = folderRaw === "custom-requests";

    if (isPublicCustomUpload) {
      const ip = getClientIp(request);
      const { allowed } = checkRateLimit(`upload:${ip}`, {
        maxRequests: 10,
        windowMs: 60_000,
      });
      if (!allowed) {
        return NextResponse.json(
          { error: "Too many uploads. Please try again in a minute." },
          { status: 429 }
        );
      }
    } else if (ADMIN_FOLDERS.has(folderRaw)) {
      const { errorResponse } = await requireAdminApi();
      if (errorResponse) return errorResponse;
    } else {
      const admin = await verifyAdminSession();
      if (!admin) {
        return NextResponse.json(
          { error: "Invalid upload folder." },
          { status: 400 }
        );
      }
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported image format. Use JPG, PNG, WebP, or AVIF." },
        { status: 400 }
      );
    }

    const maxBytes = isPublicCustomUpload
      ? MAX_PUBLIC_CUSTOM_BYTES
      : MAX_ADMIN_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          error: `Image is too large. Maximum size is ${
            maxBytes / (1024 * 1024)
          } MB.`,
        },
        { status: 400 }
      );
    }

    const storage = getAdminStorage();
    if (!storage) {
      return NextResponse.json(
        { error: "Firebase Storage is not configured." },
        { status: 500 }
      );
    }

    const bucket = storage.bucket();
    const ext = getExtension(file.type);
    const filename = `${Date.now()}-${randomUUID()}.${ext}`;
    const objectPath = `${folderRaw}/${filename}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const downloadToken = randomUUID();

    const fileRef = bucket.file(objectPath);
    await fileRef.save(buffer, {
      metadata: {
        contentType: file.type,
        cacheControl: "public, max-age=31536000",
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
        },
      },
    });

    const encodedPath = encodeURIComponent(objectPath);
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media&token=${downloadToken}`;

    return NextResponse.json({ url, path: objectPath }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 }
    );
  }
}
