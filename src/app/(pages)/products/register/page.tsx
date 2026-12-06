import type { Metadata } from "next";
import Link from "next/link";

import { ProductRegistrationForm } from "@/components/club/product-registration-form";
import { Card } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Register product",
};

export default function RegisterProductPage() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-12">
      <div className="flex flex-col gap-2">
        <Link
          href="/products"
          className="self-start text-sm font-medium hover:underline"
        >
          Back to products
        </Link>
        <h1 className="text-3xl font-semibold tracking-tight">
          Register product
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Add a product to your club. Scan its barcode to find it quickly later.
        </p>
      </div>
      <Card>
        <ProductRegistrationForm />
      </Card>
    </div>
  );
}
