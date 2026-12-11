import { z } from "zod";
import { ALL_PLACEMENTS, type Placement } from "./garments";

const placement = z.enum(ALL_PLACEMENTS as [Placement, ...Placement[]]);

export const printChoiceSchema = z
  .object({
    designId: z.string().uuid().nullish(),
    placement,
    text: z.string().trim().max(24).nullish(),
  })
  .refine((v) => v.designId || v.text, { message: "Pick a design or add text" });

export const cartLineSchema = z.object({
  productId: z.string().uuid(),
  colorName: z.string().min(1),
  size: z.string().min(1),
  qty: z.number().int().min(1).max(20),
  front: printChoiceSchema.nullish(),
  back: printChoiceSchema.nullish(),
});
export type CartLineInput = z.infer<typeof cartLineSchema>;

export const addressSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, "Enter a valid phone number"),
  line1: z.string().trim().min(4).max(160),
  line2: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(2).max(60),
  state: z.string().trim().min(2).max(60),
  pincode: z.string().trim().regex(/^[0-9]{6}$/, "Enter a 6-digit PIN code"),
});

export const checkoutSchema = z.object({
  items: z.array(cartLineSchema).min(1).max(30),
  address: addressSchema,
  paymentMethod: z.enum(["razorpay", "cod"]),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8, "Use at least 8 characters").max(100),
});
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

const color = z.object({ name: z.string().trim().min(1).max(30), hex: z.string().regex(/^#[0-9a-fA-F]{6}$/) });

export const productSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
  description: z.string().trim().max(2000).default(""),
  section: z.enum(["men", "women"]),
  fit: z.enum(["classic", "oversized", "crop", "baby"]),
  fabric: z.string().trim().max(80).default(""),
  price: z.number().int().min(100),
  compareAtPrice: z.number().int().min(0).nullish(),
  colors: z.array(color).min(1).max(12),
  sizes: z.array(z.string().trim().min(1).max(6)).min(1).max(10),
  images: z.array(z.string().min(1)).max(8).default([]),
  customizable: z.boolean().default(true),
  featured: z.boolean().default(false),
  active: z.boolean().default(true),
});

export const designSchema = z.object({
  name: z.string().trim().min(2).max(60),
  imageUrl: z.string().min(1),
  placements: z.array(placement).min(1),
  price: z.number().int().min(0),
  active: z.boolean().default(true),
});

export const orderStatusSchema = z.object({
  status: z.enum(["pending", "paid", "printing", "shipped", "delivered", "cancelled"]),
});
