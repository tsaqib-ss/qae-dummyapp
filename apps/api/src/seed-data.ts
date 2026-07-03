import bcrypt from 'bcryptjs';
import type { PrismaClient } from '@prisma/client';

export const DEMO_USER = {
  name: 'Demo User',
  email: 'demo@example.com',
  password: 'password123',
};

export const ADMIN_USER = {
  name: 'Admin',
  email: 'admin@example.com',
  password: 'password123',
};

const categories = [
  { name: 'Audio', slug: 'audio' },
  { name: 'Wearables', slug: 'wearables' },
  { name: 'Home', slug: 'home' },
  { name: 'Accessories', slug: 'accessories' },
];

type SeedProduct = {
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  stock: number;
  categorySlug: string;
};

const products: SeedProduct[] = [
  { name: 'Wireless Headphones', slug: 'wireless-headphones', description: 'Over-ear noise-cancelling headphones with 30h battery.', priceCents: 19900, stock: 25, categorySlug: 'audio' },
  { name: 'Studio Earbuds', slug: 'studio-earbuds', description: 'Compact earbuds with balanced sound and wireless charging.', priceCents: 12900, stock: 40, categorySlug: 'audio' },
  { name: 'Bluetooth Speaker', slug: 'bluetooth-speaker', description: 'Portable speaker with deep bass and IPX7 water resistance.', priceCents: 8900, stock: 30, categorySlug: 'audio' },
  { name: 'Turntable', slug: 'turntable', description: 'Belt-drive turntable with built-in preamp.', priceCents: 24900, stock: 10, categorySlug: 'audio' },
  { name: 'Smart Watch', slug: 'smart-watch', description: 'Fitness tracking, heart rate and always-on display.', priceCents: 22900, stock: 20, categorySlug: 'wearables' },
  { name: 'Fitness Band', slug: 'fitness-band', description: 'Lightweight activity band with sleep tracking.', priceCents: 5900, stock: 50, categorySlug: 'wearables' },
  { name: 'Smart Ring', slug: 'smart-ring', description: 'Discreet ring tracking sleep and recovery.', priceCents: 29900, stock: 12, categorySlug: 'wearables' },
  { name: 'VR Headset', slug: 'vr-headset', description: 'Standalone VR headset with 4K per-eye resolution.', priceCents: 39900, stock: 8, categorySlug: 'wearables' },
  { name: 'Desk Lamp', slug: 'desk-lamp', description: 'Minimalist LED lamp with adjustable warmth.', priceCents: 4900, stock: 60, categorySlug: 'home' },
  { name: 'Ceramic Mug', slug: 'ceramic-mug', description: 'Matte-finish stoneware mug, 350ml.', priceCents: 1900, stock: 100, categorySlug: 'home' },
  { name: 'Aroma Diffuser', slug: 'aroma-diffuser', description: 'Ultrasonic diffuser with ambient light.', priceCents: 3900, stock: 45, categorySlug: 'home' },
  { name: 'Wall Clock', slug: 'wall-clock', description: 'Silent sweep minimalist wall clock.', priceCents: 3400, stock: 35, categorySlug: 'home' },
  { name: 'Leather Wallet', slug: 'leather-wallet', description: 'Slim full-grain leather cardholder.', priceCents: 4500, stock: 70, categorySlug: 'accessories' },
  { name: 'Canvas Backpack', slug: 'canvas-backpack', description: 'Water-resistant 20L everyday backpack.', priceCents: 7900, stock: 30, categorySlug: 'accessories' },
  { name: 'Sunglasses', slug: 'sunglasses', description: 'Polarized UV400 acetate frames.', priceCents: 6900, stock: 40, categorySlug: 'accessories' },
  { name: 'USB-C Cable', slug: 'usb-c-cable', description: 'Braided 2m 100W charging cable.', priceCents: 1500, stock: 200, categorySlug: 'accessories' },
];

function imageFor(slug: string): string {
  // Deterministic placeholder image (stable per product), no network needed at build time.
  return `https://picsum.photos/seed/${slug}/600/600`;
}

/**
 * Wipe all data and re-insert the deterministic seed set.
 * Used by both `prisma/seed.ts` and the test-only `/test/seed` endpoint,
 * so local dev and E2E share identical Test Data.
 */
export async function seedDatabase(prisma: PrismaClient): Promise<void> {
  await resetDatabase(prisma);

  const demoHash = await bcrypt.hash(DEMO_USER.password, 10);
  await prisma.user.create({
    data: { name: DEMO_USER.name, email: DEMO_USER.email, passwordHash: demoHash, role: 'USER' },
  });

  const adminHash = await bcrypt.hash(ADMIN_USER.password, 10);
  await prisma.user.create({
    data: { name: ADMIN_USER.name, email: ADMIN_USER.email, passwordHash: adminHash, role: 'ADMIN' },
  });

  for (const c of categories) {
    await prisma.category.create({ data: c });
  }
  const cats = await prisma.category.findMany();
  const bySlug = new Map(cats.map((c) => [c.slug, c.id]));

  for (const p of products) {
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        description: p.description,
        priceCents: p.priceCents,
        stock: p.stock,
        imageUrl: imageFor(p.slug),
        categoryId: bySlug.get(p.categorySlug)!,
      },
    });
  }
}

/** Delete all rows in FK-safe order. */
export async function resetDatabase(prisma: PrismaClient): Promise<void> {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
}
