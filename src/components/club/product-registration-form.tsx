"use client";

import { useState, type SubmitEvent } from "react";

import { registerProduct } from "@/app/(pages)/products/actions";
import { BarcodeScanButton } from "@/components/club/barcode-scan-button";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import {
  PRODUCT_BARCODE_MAX_LENGTH,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_SKU_MAX_LENGTH,
  type ProductRegistrationResult,
} from "@/schemas/product-registration";

export function ProductRegistrationForm() {
  const [result, setResult] = useState<ProductRegistrationResult | null>(null);
  const [pending, setPending] = useState(false);
  const [barcode, setBarcode] = useState("");
  const fieldErrors = result && !result.success ? result.fieldErrors : undefined;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    setResult(null);
    setPending(true);

    try {
      const registration = await registerProduct(formData);
      setResult(registration);
      if (registration.success) {
        form.reset();
        setBarcode("");
      }
    } catch (error) {
      console.error("Product registration request failed.", error);
      setResult({
        success: false,
        message: "Unable to register the product right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label="Register a product"
      aria-busy={pending}
      className="flex flex-col gap-5"
    >
      <fieldset disabled={pending} className="flex flex-col gap-5">
        <TextField
          label="Product name"
          name="name"
          autoComplete="off"
          maxLength={PRODUCT_NAME_MAX_LENGTH}
          error={fieldErrors?.name?.[0]}
          required
        />
        <TextField
          label="SKU"
          name="sku"
          autoComplete="off"
          maxLength={PRODUCT_SKU_MAX_LENGTH}
          error={fieldErrors?.sku?.[0]}
          required
        />
        <div className="flex flex-col gap-3">
          <TextField
            label="Barcode (optional)"
            name="barcode"
            autoComplete="off"
            inputMode="numeric"
            maxLength={PRODUCT_BARCODE_MAX_LENGTH}
            value={barcode}
            onChange={(event) => setBarcode(event.currentTarget.value)}
            error={fieldErrors?.barcode?.[0]}
          />
          <BarcodeScanButton onDetected={setBarcode} disabled={pending} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField
            label="Quantity"
            name="quantity"
            inputMode="numeric"
            defaultValue="0"
            error={fieldErrors?.quantity?.[0]}
            required
          />
          <TextField
            label="Price"
            name="price"
            inputMode="decimal"
            placeholder="0.00"
            error={fieldErrors?.price?.[0]}
            required
          />
          <TextField
            label="Retail price"
            name="retailPrice"
            inputMode="decimal"
            placeholder="0.00"
            error={fieldErrors?.retailPrice?.[0]}
            required
          />
        </div>
      </fieldset>
      {result ? (
        result.success ? (
          <p role="status" className="text-sm text-green-700 dark:text-green-400">
            {result.name} was registered.
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.message}
          </p>
        )
      ) : null}
      <Button type="submit" disabled={pending} className="self-start">
        {pending ? "Registering..." : "Register product"}
      </Button>
    </form>
  );
}
