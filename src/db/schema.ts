import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  serial,
  index,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import type { Placement, Side } from "@/lib/garments";

export const roleEnum = pgEnum("role", ["customer", "admin"]);
export const sectionEnum = pgEnum("section", ["men", "women"]);
export const fitEnum = pgEnum("fit", ["classic", "oversized", "crop", "baby"]);
export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "printing",
  "shipped",
  "delivered",
  "cancelled",
]);
export const paymentMethodEnum = pgEnum("payment_method", ["razorpay", "cod"]);

export type ColorOption = { name: string; hex: string };
export type PrintChoice = {
  designId?: string | null;
  designName?: string | null;
  imageUrl?: string | null;
  placement: Placement;
  text?: string | null;
};
export type Address = {
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
};

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("customer"),
  phone: text("phone"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const products = pgTable(
  "products",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    section: sectionEnum("section").notNull(),
    fit: fitEnum("fit").notNull(),
    fabric: text("fabric").notNull().default(""),
    /** price in paise */
    price: integer("price").notNull(),
    compareAtPrice: integer("compare_at_price"),
    colors: jsonb("colors").$type<ColorOption[]>().notNull().default([]),
    sizes: jsonb("sizes").$type<string[]>().notNull().default([]),
    images: jsonb("images").$type<string[]>().notNull().default([]),
    customizable: boolean("customizable").notNull().default(true),
    featured: boolean("featured").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("products_section_idx").on(t.section)],
);

export const designs = pgTable("designs", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  imageUrl: text("image_url").notNull(),
  /** suggested placements, best first */
  placements: jsonb("placements").$type<Placement[]>().notNull().default([]),
  /** extra price in paise when this design is printed */
  price: integer("price").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    number: serial("number").notNull(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    email: text("email").notNull(),
    status: orderStatusEnum("status").notNull().default("pending"),
    paymentMethod: paymentMethodEnum("payment_method").notNull(),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    subtotal: integer("subtotal").notNull(),
    shipping: integer("shipping").notNull(),
    total: integer("total").notNull(),
    address: jsonb("address").$type<Address>().notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("orders_user_idx").on(t.userId), index("orders_rzp_idx").on(t.razorpayOrderId)],
);

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: uuid("product_id").references(() => products.id, { onDelete: "set null" }),
  productName: text("product_name").notNull(),
  fit: fitEnum("fit").notNull(),
  colorName: text("color_name").notNull(),
  colorHex: text("color_hex").notNull(),
  size: text("size").notNull(),
  qty: integer("qty").notNull(),
  /** unit price in paise including print add-ons */
  unitPrice: integer("unit_price").notNull(),
  front: jsonb("front").$type<PrintChoice | null>(),
  back: jsonb("back").$type<PrintChoice | null>(),
});

export const ordersRelations = relations(orders, ({ many, one }) => ({
  items: many(orderItems),
  user: one(users, { fields: [orders.userId], references: [users.id] }),
}));
export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
}));

export type Product = typeof products.$inferSelect;
export type Design = typeof designs.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type User = typeof users.$inferSelect;
export type { Placement, Side };
