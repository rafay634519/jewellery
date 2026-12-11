import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required").max(80),
  slug: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional().nullable(),
  imageUrl: z.string().url().optional().or(z.literal("")).nullable(),
  requiresSizes: z.boolean().default(false),
  sizeLabel: z.string().min(1).max(40).default("Size"),
  sizeOptionsHint: z.string().max(120).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
  seoTitle: z.string().max(120).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable(),
});

export const productImageInputSchema = z.object({
  url: z.string().min(1, "Image URL is required"),
  altText: z.string().max(160).optional().nullable(),
  sortOrder: z.number().int().default(0),
});

export const productSizeInputSchema = z.object({
  sizeValue: z.string().min(1).max(20),
  stockQuantity: z.number().int().min(0).nullable().optional(),
  sortOrder: z.number().int().default(0),
});

export const productSchema = z.object({
  name: z.string().min(2, "Product name is required").max(160),
  slug: z.string().min(2).max(180).optional(),
  description: z.string().min(5, "Description is required"),
  price: z.coerce.number().int().min(1, "Price in PKR must be positive"),
  salePrice: z.coerce.number().int().min(0).nullable().optional(),
  sku: z.string().min(2, "SKU is required").max(60),
  weightGrams: z.coerce.number().min(0).nullable().optional(),
  weightTola: z.coerce.number().min(0).nullable().optional(),
  purity: z.string().max(60).optional().nullable(),
  stockQuantity: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(3),
  isAvailable: z.boolean().default(true),
  isNewArrival: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  categoryId: z.string().min(1, "Category is required"),
  seoTitle: z.string().max(120).optional().nullable(),
  seoDescription: z.string().max(220).optional().nullable(),
  images: z.array(productImageInputSchema).default([]),
  sizes: z.array(productSizeInputSchema).default([]),
});

export const couponSchema = z.object({
  code: z.string().min(2).max(32),
  description: z.string().max(200).optional().nullable(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.coerce.number().int().min(1),
  minOrderAmount: z.coerce.number().int().min(0).default(0),
  maxDiscountAmount: z.coerce.number().int().min(0).nullable().optional(),
  usageLimit: z.coerce.number().int().min(1).nullable().optional(),
  expiresAt: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
});

export const checkoutSchema = z.object({
  customerName: z.string().min(2, "Full name is required").max(100),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z
    .string()
    .min(10, "Valid Pakistani phone number is required")
    .max(20),
  province: z.string().min(2, "Province is required"),
  city: z.string().min(2, "City is required").max(80),
  streetAddress: z.string().min(5, "Street address is required").max(300),
  postalCode: z.string().max(20).optional().nullable(),
  orderNotes: z.string().max(500).optional().nullable(),
  couponCode: z.string().max(32).optional().nullable(),
  paymentMethod: z.enum([
    "COD",
    "BANK_TRANSFER",
    "EASYPAISA",
    "JAZZCASH",
    "CARD_PAYFAST",
    "CARD_STRIPE",
  ]),
  paymentReference: z.string().max(120).optional().nullable(),
  paymentProofUrl: z.string().url().optional().or(z.literal("")).nullable(),
  paymentProofNotes: z.string().max(300).optional().nullable(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        sizeValue: z.string().max(20).optional().nullable(),
        quantity: z.coerce.number().int().min(1).max(50),
      })
    )
    .min(1, "Your bag is empty"),
});
