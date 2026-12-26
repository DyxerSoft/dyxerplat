import { z } from "zod";
import { DEMO_PRESETS, isYouTubeUrl, MAX_GIF_SIZE } from "@/lib/products/demonstrations";

const gifUpload = z.object({
  fileName: z.string().min(1).max(255),
  mimeType: z.literal("image/gif"),
  dataBase64: z.string().min(8).max(Math.ceil(MAX_GIF_SIZE / 3) * 4 + 32)
});
const demoPreset = z.enum(DEMO_PRESETS).nullable().optional();


const planSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  benefits: z.array(z.string().min(1)).default([]),
  price: z.number().nonnegative(),
  currency: z.string().min(1).default("Bs"),
  additionalInfo: z.string().nullable().optional(),
  cardColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#272064"),
  pdfMediaId: z.string().uuid().nullable().optional(),
  pdfUpload: z.object({ fileName: z.string().min(1), mimeType: z.literal("application/pdf"), dataBase64: z.string().min(1) }).nullable().optional(),
  isActive: z.boolean().default(true)
});

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
    shortDescription: z.string().min(5),
    description: z.string().min(5),
    additionalInfo: z.string().nullable().optional(),
    logoMediaId: z.string().uuid().nullable().optional(),
    logoUpload: z.object({
      fileName: z.string().min(1),
      mimeType: z.enum(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]),
      dataBase64: z.string().min(1)
    }).nullable().optional(),
    youtubeEnabled: z.boolean().optional(),
    youtubeUrl: z.string().trim().max(1000).refine(isYouTubeUrl, "Introduce un enlace HTTPS válido de YouTube.").nullable().optional(),
    demoTitle: z.string().trim().min(1).max(100).optional(),
    demoGifMediaId: z.string().uuid().nullable().optional(),
    demoPreset,
    demoGifUpload: gifUpload.nullable().optional(),
    demoSecondaryTitle: z.string().trim().min(1).max(100).nullable().optional(),
    demoSecondaryGifMediaId: z.string().uuid().nullable().optional(),
    demoSecondaryPreset: demoPreset,
    demoSecondaryGifUpload: gifUpload.nullable().optional(),
    status: z.enum(["En beta", "Próximamente", "Disponible"]).default("Disponible"),
    isActive: z.boolean().default(true),
    plans: z.array(planSchema).default([])
  })
});
export const updateProductSchema = z.object({
  params: z.object({ productId: z.string().uuid() }),
  body: createProductSchema.shape.body
});
export const productParamsSchema = z.object({ params: z.object({ productId: z.string().uuid() }) });
export const publicProductSlugSchema = z.object({ params: z.object({ slug: z.string().min(1) }) });
export type ProductInput = z.infer<typeof createProductSchema>["body"];
