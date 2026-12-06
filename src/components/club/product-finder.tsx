"use client";

import { useRef, useState, type ChangeEvent } from "react";

import { findProduct } from "@/app/(pages)/products/actions";
import { Button } from "@/components/ui/button";
import {
  PHOTO_MAX_BYTES,
  PHOTO_MAX_DIMENSION,
  PHOTO_TYPE,
  type ProductFinderResult,
} from "@/schemas/product-finder";

// Shrinking in the browser keeps the upload and the embedding request small.
async function shrinkPhoto(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(
    1,
    PHOTO_MAX_DIMENSION / Math.max(bitmap.width, bitmap.height),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const photo = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, PHOTO_TYPE, 0.8),
  );
  if (!photo || photo.size > PHOTO_MAX_BYTES) {
    throw new Error("The photo could not be prepared for upload.");
  }

  return photo;
}

export function ProductFinder() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [result, setResult] = useState<ProductFinderResult | null>(null);
  const [pending, setPending] = useState(false);

  async function handlePhoto(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Lets the same photo be chosen again.
    input.value = "";
    if (!file || pending) return;

    setResult(null);
    setPending(true);

    try {
      const formData = new FormData();
      formData.set("photo", await shrinkPhoto(file), "product.jpg");
      setResult(await findProduct(formData));
    } catch (error) {
      console.error("Product lookup request failed.", error);
      setResult({
        success: false,
        message: "Unable to look up that photo right now. Please try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <div aria-busy={pending} className="flex flex-col gap-5">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handlePhoto}
      />
      <Button
        className="self-start"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
      >
        {pending ? "Processing..." : "Take a photo"}
      </Button>
      {result ? (
        result.success ? (
          <p role="status" className="text-sm text-zinc-500 dark:text-zinc-400">
            Photo embedded with {result.model} ({result.dimension} dimensions).
          </p>
        ) : (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {result.message}
          </p>
        )
      ) : null}
    </div>
  );
}
