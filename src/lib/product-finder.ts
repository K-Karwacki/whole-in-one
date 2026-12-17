import "server-only";

import { getAiEnv } from "@/lib/env";
import { requireMember } from "@/server/auth/session";
import {
  embeddingResponseSchema,
  PHOTO_MAX_BYTES,
  PHOTO_TYPE,
  type ProductEmbedding,
} from "@/schemas/product-finder";

const REQUEST_TIMEOUT_MS = 20_000;

export class ProductFinderError extends Error {
  constructor(readonly code: "NOT_CONFIGURED" | "INVALID_PHOTO" | "FAILED") {
    super(code);
    this.name = "ProductFinderError";
  }
}

export async function embedProductPhoto(
  photo: File,
): Promise<ProductEmbedding> {
  await requireMember();

  if (
    photo.type !== PHOTO_TYPE ||
    photo.size === 0 ||
    photo.size > PHOTO_MAX_BYTES
  ) {
    throw new ProductFinderError("INVALID_PHOTO");
  }

  const env = getAiEnv();
  if (!env) {
    throw new ProductFinderError("NOT_CONFIGURED");
  }

  try {
    const body = new FormData();
    body.set("file", photo, photo.name || "product.jpg");

    const response = await fetch(
      `${env.AI_BASE_URL.replace(/\/+$/, "")}/embed`,
      {
        method: "POST",
        body,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Embedding service responded with status ${response.status}.`,
      );
    }


    const { model, embedding } = embeddingResponseSchema.parse(
      await response.json(),
    );

    return {
      model: model.name,
      dimension: model.embedding_dimension,
      embedding,
    };
  } catch (error) {
    console.error("Product photo embedding failed.", {
      name: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : undefined,
    });
    throw new ProductFinderError("FAILED");
  }
}
