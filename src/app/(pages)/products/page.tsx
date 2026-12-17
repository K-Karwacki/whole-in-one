import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { BarcodeProductLookup } from "@/components/club/barcode-product-lookup";
import { ProductFinder } from "@/components/club/product-finder";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getProductsForMember } from "@/server/db/products";

export const metadata: Metadata = {
  title: "Products",
};

export default function ProductsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <Suspense
        fallback={
          <p role="status" className="text-sm text-zinc-500">
            Loading products...
          </p>
        }
      >
        <Products />
      </Suspense>
    </div>
  );
}

async function Products() {
  const { club, products } = await getProductsForMember();

  return (
    <>
      <div className="flex flex-col gap-2">
        <Link
          href="/dashboard"
          className="self-start text-sm font-medium hover:underline"
        >
          Back to dashboard
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-semibold tracking-tight">Products</h1>
          <Link href="/products/register" className={buttonClassName()}>
            Register product
          </Link>
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Products of {club.name}.
        </p>
      </div>
      <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold tracking-tight">
            Find by barcode
          </h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Scan or type a barcode to find the product in your club.
          </p>
        </div>
        <BarcodeProductLookup />
      </Card>
      {/* <Card className="flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold tracking-tight">Find product</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Take a photo of a product to look up its details.
          </p>
        </div>
        <ProductFinder />
      </Card> */}
      {products.length === 0 ? (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">No products yet.</p>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table aria-label="Products" className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/[.08] text-zinc-500 dark:border-white/[.145] dark:text-zinc-400">
                <th scope="col" className="px-6 py-3 font-medium">Name</th>
                <th scope="col" className="px-6 py-3 font-medium">SKU</th>
                <th scope="col" className="px-6 py-3 font-medium">Barcode</th>
                <th scope="col" className="px-6 py-3 font-medium">Quantity</th>
                <th scope="col" className="px-6 py-3 font-medium">Price</th>
                <th scope="col" className="px-6 py-3 font-medium">Retail price</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]"
                >
                  <td className="px-6 py-3 font-medium">{product.name}</td>
                  <td className="px-6 py-3">{product.sku}</td>
                  <td className="px-6 py-3">{product.barcode ?? "-"}</td>
                  <td className="px-6 py-3">{product.quantity}</td>
                  <td className="px-6 py-3">{product.price.toFixed(2)}</td>
                  <td className="px-6 py-3">{product.retailPrice.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
