import { z } from "zod";

export { CAROUSEL_INTERVAL_MS } from "./constants";
export const MAX_CAROUSEL_SLIDES = 12;
export const MAX_CAROUSEL_IMAGE_BYTES = 1536 * 1024;
export const MAX_CAROUSEL_BATCH_BYTES = 3 * 1024 * 1024;
export const carouselMimeTypes = ["image/jpeg", "image/png", "image/webp"] as const;
export const carouselPresets = ["pigim", "dyxersales", "dyxersales-inmobiliaria", "dyxercrm", "dyxerflow", "dyxeranalytics", "bespaerp"] as const;
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);

export const carouselImageSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("preset"), preset: z.enum(carouselPresets) }).strict(),
  z.object({ type: z.literal("media"), mediaId: z.string().uuid() }).strict(),
]);

export const carouselImageUploadSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  mimeType: z.enum(carouselMimeTypes),
  dataBase64: z.string().min(4).max(Math.ceil(MAX_CAROUSEL_IMAGE_BYTES / 3) * 4),
}).strict();

export const carouselSlideSchema = z.object({
  id: slug,
  image: carouselImageSchema,
  productSlug: z.string().min(2).max(255).regex(/^[a-z0-9-]+$/).nullable(),
  enabled: z.boolean(),
}).strict();

const draftSlideSchema = carouselSlideSchema.extend({
  image: carouselImageSchema.nullable(),
  upload: carouselImageUploadSchema.optional(),
}).superRefine((slide, ctx) => {
  if (!slide.image && !slide.upload) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["image"], message: "Selecciona una imagen para cada diapositiva." });
  }
});

function uniqueIds(slides: { id: string }[], ctx: z.RefinementCtx) {
  if (new Set(slides.map(slide => slide.id)).size !== slides.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Las diapositivas deben tener identificadores únicos." });
  }
}

export const carouselContentSchema = z.object({
  slides: z.array(carouselSlideSchema).max(MAX_CAROUSEL_SLIDES).superRefine(uniqueIds),
}).strict();

export const saveCarouselSchema = z.object({
  body: z.object({
    revision: z.number().int().min(0),
    slides: z.array(draftSlideSchema).max(MAX_CAROUSEL_SLIDES).superRefine(uniqueIds),
  }).strict(),
});

export type CarouselSlide = z.infer<typeof carouselSlideSchema>;
export type CarouselDraftSlide = z.infer<typeof draftSlideSchema>;
export type CarouselImageUpload = z.infer<typeof carouselImageUploadSchema>;
export type CarouselContent = z.infer<typeof carouselContentSchema>;
export type CarouselRecord = CarouselContent & { revision: number; updatedAt: string | null };
export type CarouselAdminRecord = CarouselRecord & { canManage: boolean };
export type PublicCarouselSlide = { id: string; imageUrl: string; productSlug: string | null };

export const carouselDefaults: CarouselContent = {
  slides: [
    { id: "pigim", image: { type: "preset", preset: "pigim" }, productSlug: "pigim", enabled: true },
    { id: "dyxersales-ecommerce", image: { type: "preset", preset: "dyxersales" }, productSlug: "dyxersales", enabled: true },
    { id: "dyxersales-inmobiliaria", image: { type: "preset", preset: "dyxersales-inmobiliaria" }, productSlug: "dyxersales", enabled: true },
  ],
};

export function carouselImageUrl(image: CarouselSlide["image"]) {
  return image.type === "preset" ? `/demos/${image.preset}-poster.webp` : `/api/v1/media/${image.mediaId}`;
}

export function publicCarousel(content: CarouselContent): PublicCarouselSlide[] {
  return content.slides.filter(slide => slide.enabled).map(slide => ({
    id: slide.id,
    imageUrl: carouselImageUrl(slide.image),
    productSlug: slide.productSlug,
  }));
}
