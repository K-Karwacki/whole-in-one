
"use client";

import { useState, type SubmitEvent } from "react";

import { lookupProductByBarcode } from "@/app/(pages)/products/actions";

import { BarcodeScanButton } from "@/components/club/barcode-scan-button";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";

import {
  PRODUCT_BARCODE_MAX_LENGTH,
  type BarcodeLookupResult,
} from "@/schemas/product-registration";
import Link from "next/link";

export function BarcodeProductLookup() {
  const [barcode, setBarcode] = useState("");
  const [result, setResult] =
      useState<BarcodeLookupResult | null>(null);
  const [pending, setPending] = useState(false);

  async function lookUp(value: string) {
    if (pending) return;

    setBarcode(value);
    setResult(null);
    setPending(true);

    try {
      setResult(await lookupProductByBarcode(value));
    } catch (error) {
      console.error("Barcode lookup request failed.", error);

      setResult({
        success: false,
        message:
            "Unable to look up that barcode right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  function handleSubmit(
      event: SubmitEvent<HTMLFormElement>,
  ) {
    event.preventDefault();
    void lookUp(barcode);
  }

  const product = result?.success
      ? result.product
      : null;

  return (
      <div
          aria-busy={pending}
          className="flex flex-col gap-5"
      >
        <form
            onSubmit={handleSubmit}
            aria-label="Find a product variant by barcode"
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <TextField
                label="Barcode"
                name="barcode"
                autoComplete="off"
                inputMode="numeric"
                maxLength={PRODUCT_BARCODE_MAX_LENGTH}
                value={barcode}
                onChange={(event) =>
                    setBarcode(event.currentTarget.value)
                }
                disabled={pending}
                required
            />
          </div>

          <Button type="submit" disabled={pending}>
            {pending ? "Searching..." : "Find"}
          </Button>
        </form>

        <BarcodeScanButton
            onDetected={lookUp}
            disabled={pending}
        />

        {result ? (
            !result.success ? (
                <p
                    role="alert"
                    className="text-sm text-red-600 dark:text-red-400"
                >
                  {result.message}
                </p>
            ) : !product ? (
                <p
                    role="status"
                    className="text-sm text-zinc-500 dark:text-zinc-400"
                >
                  No active product variant has this barcode.
                </p>
            ) : (
                <dl
                    role="status"
                    className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]"
                >
                  {(
                      [
                        ["Product name", product.name],
                        ["Brand", product.brand ?? "-"],
                        ["Category", product.categoryName],
                        ["Size", product.size ?? "-"],
                        ["Colour", product.colour ?? "-"],
                        ["SKU", product.sku],
                        ["Barcode", product.barcode],
                        ["Quantity", String(product.quantity)],
                        [
                          "Minimum quantity",
                          String(product.minimumQuantity),
                        ],
                        ["Shelf location", product.shelfLocation],
                      ] as const
                  ).map(([label, value]) => (
                      <div key={label} className="contents">
                        <dt className="text-zinc-500 dark:text-zinc-400">
                          {label}
                        </dt>

                        <dd className="font-medium">
                          {value}
                        </dd>
                      </div>
                  ))}
                </dl>
            )
        ) : null}
        {product && (
            <Link
                href={`/products/${product.productId}?variantId=${product.id}#adjust-stock`}
                className="self-start text-sm font-medium text-blue-700 hover:underline dark:text-blue-400"
            >
              View product and adjust stock
            </Link>
        )}
      </div>
  );
}
