import { z } from "zod";

export const PRODUCT_STATUSES = [
  "ready-to-ship",
  "made-to-order",
  "sold-out",
];

export const PAYMENT_METHODS = ["RAZORPAY", "WHATSAPP_UPI", "WHATSAPP_COD", "WHATSAPP"];

export const PAYMENT_STATUSES = [
  "PENDING",
  "WHATSAPP_PENDING",
  "PAID",
  "COD_CONFIRMED",
  "FAILED",
  "CANCELLED",
];

export const FULFILLMENT_STATUSES = [
  "UNFULFILLED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export const ORDER_STATUSES = [
  "PENDING",
  "WHATSAPP_PENDING",
  "PAID",
  "COD_CONFIRMED",
  "FAILED",
  "CANCELLED",
  "pending",
  "confirmed",
  "crafting",
  "shipped",
  "delivered",
  "cancelled",
];

export const CUSTOM_ORDER_STATUSES = [
  "new",
  "quoted",
  "in-progress",
  "completed",
  "archived",
];

export const productImageSchema = z.object({
  url: z.string().url("Invalid image URL"),
  path: z.string().optional().default(""),
  alt: z.string().max(160).optional().default(""),
});

export const productSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  description: z.string().trim().min(10, "Description is too short").max(4000),
  price: z.coerce.number().finite().positive("Price must be greater than 0"),
  categorySlug: z.string().trim().min(1, "Category is required").max(100),
  status: z.enum(PRODUCT_STATUSES).default("ready-to-ship"),
  material: z.string().trim().max(160).optional().default(""),
  dimensions: z.string().trim().max(160).optional().default(""),
  careNotes: z.string().trim().max(600).optional().default(""),
  leadTimeDays: z.coerce.number().int().min(0).max(180).default(3),
  colorOptions: z.array(z.string().trim().min(1).max(60)).default([]),
  images: z.array(productImageSchema).default([]),
  featured: z.boolean().default(false),
  stock: z.coerce.number().int().min(0).max(10000).default(0),
  active: z.boolean().default(true),
});

export const productUpdateSchema = productSchema.partial();

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required").max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  imageUrl: z.string().url().or(z.literal("")).optional().default(""),
  imagePath: z.string().optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  active: z.boolean().default(true),
});

export const orderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  quantity: z.coerce.number().int().min(1).max(25),
  selectedColor: z.string().trim().max(80).optional().default(""),
});

export const createOrderSchema = z.object({
  items: z.array(orderItemInputSchema).min(1, "Your bag is empty").max(50),
  customer: z.object({
    name: z.string().trim().min(2, "Full name is required").max(120),
    email: z.string().trim().email("Valid email address is required").max(160),
    phone: z.string().trim().min(7, "Phone number is required").max(30),
    address: z.string().trim().min(5, "Shipping address is required").max(300),
    city: z.string().trim().min(2, "City is required").max(100),
    state: z.string().trim().min(2, "State is required").max(100),
    postalCode: z.string().trim().min(4, "Postal code is required").max(20),
    notes: z.string().trim().max(600).optional().default(""),
  }),
  orderChannel: z.enum(["website", "whatsapp", "instagram"]).default("website"),
  website: z.string().max(0).optional(), // Honeypot field
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const customOrderSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  contact: z
    .string()
    .trim()
    .min(3, "Email, phone, or Instagram handle is required")
    .max(160),
  productReferenceId: z.string().trim().max(120).optional().default(""),
  productTitle: z.string().trim().max(160).optional().default(""),
  preferredColors: z.string().trim().min(2, "Tell us your color palette").max(300),
  sizeOrNotes: z.string().trim().min(5, "Please share a few details").max(2000),
  budgetRange: z.string().trim().max(100).optional().default(""),
  targetDate: z.string().trim().max(60).optional().default(""),
  referenceImageUrls: z.array(z.string().url()).max(5).optional().default([]),
  website: z.string().max(0).optional(), // Honeypot field
});

export const updateCustomOrderStatusSchema = z.object({
  status: z.enum(CUSTOM_ORDER_STATUSES),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  website: z.string().max(0).optional(), // Honeypot field
});

const imageUrlOrPathSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || val.startsWith("/") || /^https?:\/\/.+/i.test(val),
    "Must be a valid URL or relative path starting with /"
  );

export const siteSettingsSchema = z.object({
  brandName: z.string().trim().min(1).max(60).default("loopora"),
  announcementText: z.string().trim().max(240).default(""),
  announcementEnabled: z.boolean().default(true),
  heroEyebrow: z.string().trim().max(120).default(""),
  heroHeadline: z.string().trim().max(200).default(""),
  heroSubtext: z.string().trim().max(500).default(""),
  heroImageUrl: imageUrlOrPathSchema.optional().default(""),
  storyTitle: z.string().trim().max(200).default(""),
  storyBody: z.string().trim().max(3000).default(""),
  storyImageUrl: imageUrlOrPathSchema.optional().default(""),
  whatsappNumber: z.string().trim().max(30).default(""),
  instagramHandle: z.string().trim().max(60).default("by.loopora"),
  currencyCode: z.string().trim().min(3).max(5).default("INR"),
  currencySymbol: z.string().trim().min(1).max(5).default("₹"),
  freeShippingThreshold: z.coerce.number().min(0).default(499),
  standardShippingFee: z.coerce.number().min(0).default(120),
  instagramGallery: z
    .array(
      z.object({
        imageUrl: imageUrlOrPathSchema.refine(
          (val) => val.length > 0,
          "Image URL is required"
        ),
        postUrl: z.string().url().or(z.literal("")).optional().default(""),
        caption: z.string().max(200).optional().default(""),
      })
    )
    .max(8)
    .default([]),
});

export function formatZodError(error) {
  if (!error || !Array.isArray(error.issues)) {
    return { message: "Invalid input", fields: {} };
  }
  const fields = {};
  for (const issue of error.issues) {
    const key = issue.path?.join(".") || "_root";
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return {
    message: error.issues[0]?.message || "Validation failed",
    fields,
  };
}
