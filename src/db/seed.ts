import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "./index";
import { designs, products, users } from "./schema";

const MEN = [
  { name: "Pure white", hex: "#FFFFFF" },
  { name: "Black", hex: "#121212" },
  { name: "Navy blue", hex: "#1E2A4A" },
];
const WOMEN = [
  { name: "Pink", hex: "#F7B8CF" },
  { name: "Black", hex: "#121212" },
  { name: "Light blue", hex: "#BCD7F2" },
];
const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

async function main() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (email && password) {
    const existing = await db.query.users.findFirst({ where: eq(users.email, email.toLowerCase()) });
    if (!existing) {
      await db.insert(users).values({
        name: "Admin",
        email: email.toLowerCase(),
        passwordHash: await bcrypt.hash(password, 10),
        role: "admin",
      });
      console.log(`Created admin ${email}`);
    } else if (existing.role !== "admin") {
      await db.update(users).set({ role: "admin" }).where(eq(users.id, existing.id));
      console.log(`Promoted ${email} to admin`);
    }
  } else {
    console.warn("ADMIN_EMAIL / ADMIN_PASSWORD not set — skipping admin account");
  }

  const productCount = (await db.select({ id: products.id }).from(products).limit(1)).length;
  if (productCount === 0) {
    await db.insert(products).values([
      {
        slug: "classic-tee-250",
        name: "The Classic Tee",
        description: "A clean, structured tee in thick 250 GSM cotton. Sharp on its own, and a perfect canvas for a chest print.",
        section: "men",
        fit: "classic",
        fabric: "250 GSM heavyweight cotton",
        price: 79900,
        colors: MEN,
        sizes: SIZES,
        featured: true,
      },
      {
        slug: "oversized-tee-250",
        name: "The Oversized Tee",
        description: "Dropped shoulders, roomy body, heavyweight 250 GSM. Our favourite canvas for a big back print.",
        section: "men",
        fit: "oversized",
        fabric: "250 GSM heavyweight cotton",
        price: 99900,
        colors: MEN,
        sizes: SIZES,
        featured: true,
      },
      {
        slug: "crop-tee",
        name: "The Crop Tee",
        description: "Cropped, soft and easy. Made for high-waist everything.",
        section: "women",
        fit: "crop",
        fabric: "Soft combed cotton",
        price: 69900,
        colors: WOMEN,
        sizes: SIZES.slice(0, 5),
        featured: true,
      },
      {
        slug: "baby-tee",
        name: "The Baby Tee",
        description: "Fitted, light and cute. Add a small chest print or your own words.",
        section: "women",
        fit: "baby",
        fabric: "Soft combed cotton",
        price: 64900,
        colors: WOMEN,
        sizes: SIZES.slice(0, 5),
        featured: true,
      },
      {
        slug: "oversized-tee-women",
        name: "The Boxy Oversized Tee",
        description: "A relaxed, boxy fit cut for her — throw it on with everything.",
        section: "women",
        fit: "oversized",
        fabric: "Soft combed cotton",
        price: 89900,
        colors: WOMEN,
        sizes: SIZES.slice(0, 5),
      },
    ]);
    console.log("Seeded products");
  }

  const designCount = (await db.select({ id: designs.id }).from(designs).limit(1)).length;
  if (designCount === 0) {
    await db.insert(designs).values([
      { name: "just a dreamer", imageUrl: "/designs/just-a-dreamer.svg", placements: ["center-chest", "full-back", "full-front"], price: 14900 },
      { name: "just a vibe", imageUrl: "/designs/just-a-vibe.svg", placements: ["center-chest", "full-back"], price: 14900 },
      { name: "not a phase", imageUrl: "/designs/not-a-phase.svg", placements: ["full-back", "center-chest"], price: 19900 },
      { name: "soft LOUD", imageUrl: "/designs/soft-loud.svg", placements: ["center-chest", "full-front", "full-back"], price: 14900 },
      { name: "Mood club badge", imageUrl: "/designs/mood-club.svg", placements: ["left-chest", "upper-back", "center-chest"], price: 9900 },
      { name: "just a. mark", imageUrl: "/designs/just-a-mark.svg", placements: ["left-chest", "upper-back"], price: 4900 },
    ]);
    console.log("Seeded designs");
  }
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
