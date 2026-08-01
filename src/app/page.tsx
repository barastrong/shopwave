import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { formatIDR } from "@/lib/money";
import { AddToCartButton } from "@/components/add-to-cart-button";

export const dynamic = "force-dynamic";

export default async function CatalogPage() {
  const products = await prisma.product.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">Catalog</h1>
        <p className="mt-2 text-sm text-slate-600">
          Checkout runs through a mock payment gateway and streams the order status back live.
        </p>
      </section>

      {products.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          No products yet. Run <code className="font-mono">npm run db:seed</code> to load the demo
          catalog.
        </p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <div className="relative h-40 bg-slate-100">
                <Image src={product.imageUrl} alt={product.name} fill className="object-cover" />
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex-1">
                  <h2 className="font-medium text-slate-900">{product.name}</h2>
                  <p className="mt-1 text-sm text-slate-600">{product.description}</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-900">
                    {formatIDR(product.priceCents)}
                  </span>
                  <span className="text-slate-500">{product.stock} in stock</span>
                </div>
                <AddToCartButton
                  product={{
                    productId: product.id,
                    slug: product.slug,
                    name: product.name,
                    priceCents: product.priceCents,
                    imageUrl: product.imageUrl,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
