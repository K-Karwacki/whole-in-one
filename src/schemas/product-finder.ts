import { z } from "zod";

// Server Actions accept 1 MB by default; this leaves room for multipart overhead.
export const PHOTO_MAX_BYTES = 800_000;
export const PHOTO_MAX_DIMENSION = 1024;
export const PHOTO_TYPE = "image/jpeg";

export const embeddingResponseSchema = z.object({
  model: z.object({
    name: z.string(),
    embedding_dimension: z.number().int().positive(),
  }),
  embedding: z.array(z.number()).min(1),
});

export type ProductEmbedding = {
  model: string;
  dimension: number;
  embedding: number[];
};

export type ProductFinderResult =
  | { success: true; model: string; dimension: number }
  | { success: false; message: string };
