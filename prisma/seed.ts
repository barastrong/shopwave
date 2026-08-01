import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const products = [
  {
    slug: "aurora-headphones",
    name: "Aurora Wireless Headphones",
    description: "Active noise cancelling over-ear headphones with 40h battery life.",
    priceCents: 1899000,
    imageUrl: "/products/headphones.svg",
    stock: 24,
  },
  {
    slug: "nimbus-keyboard",
    name: "Nimbus Mechanical Keyboard",
    description: "75% hot-swappable keyboard with gasket mount and PBT keycaps.",
    priceCents: 1250000,
    imageUrl: "/products/keyboard.svg",
    stock: 40,
  },
  {
    slug: "lumen-desk-lamp",
    name: "Lumen Smart Desk Lamp",
    description: "Adaptive brightness desk lamp with USB-C charging and presets.",
    priceCents: 549000,
    imageUrl: "/products/lamp.svg",
    stock: 60,
  },
  {
    slug: "vertex-mouse",
    name: "Vertex Ergonomic Mouse",
    description: "Vertical ergonomic mouse with silent switches and 8 000 DPI sensor.",
    priceCents: 429000,
    imageUrl: "/products/mouse.svg",
    stock: 75,
  },
  {
    slug: "atlas-backpack",
    name: "Atlas Commuter Backpack",
    description: "Water resistant 22L backpack with padded 16 inch laptop sleeve.",
    priceCents: 899000,
    imageUrl: "/products/backpack.svg",
    stock: 18,
  },
  {
    slug: "pulse-smartwatch",
    name: "Pulse Fitness Smartwatch",
    description: "AMOLED smartwatch with GPS, SpO2 and 14 day battery life.",
    priceCents: 2150000,
    imageUrl: "/products/watch.svg",
    stock: 12,
  },
];

async function main() {
  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: product,
      create: product,
    });
  }
  console.log(`Seeded ${products.length} products`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
