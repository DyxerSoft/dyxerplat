import { Prisma } from "@prisma/client";
import { prisma } from "@/server/prisma";
import { AppError } from "@/server/common/AppError";
import {
  carouselContentSchema, carouselDefaults, carouselMimeTypes, MAX_CAROUSEL_BATCH_BYTES,
  publicCarousel, type CarouselDraftSlide,
  type CarouselRecord, type CarouselSlide,
} from "@/lib/carousel/content";

import { decodeCarouselImage } from "./carousel-image";

const key = "home-carousel";

export async function getCarousel(): Promise<CarouselRecord> {
  const record = await prisma.institutionalContent.findUnique({ where: { key } });
  if (!record) return { ...carouselDefaults, revision: 0, updatedAt: null };
  return { ...carouselContentSchema.parse(record.content), revision: record.revision, updatedAt: record.updatedAt.toISOString() };
}

export async function getPublicCarousel() {
  return publicCarousel(await getCarousel());
}

export async function saveCarousel(slides: CarouselDraftSlide[], revision: number, actorId: string): Promise<CarouselRecord> {
  const uploads = new Map<string, Buffer>();
  let total = 0;
  for (const slide of slides) {
    if (!slide.upload) continue;
    const decoded = decodeCarouselImage(slide.upload);
    total += decoded.length;
    uploads.set(slide.id, decoded);
  }
  if (total > MAX_CAROUSEL_BATCH_BYTES) {
    throw new AppError("Las imágenes nuevas superan 3 MB en total. Publica en grupos más pequeños.", 422, "CAROUSEL_BATCH_TOO_LARGE");
  }

  try {
    await prisma.$transaction(async tx => {
      const current = await tx.institutionalContent.findUnique({ where: { key }, select: { revision: true } });
      if ((current?.revision ?? 0) !== revision) {
        throw new AppError("El carrusel fue actualizado por otro usuario. Recarga antes de publicar.", 409, "CAROUSEL_CONFLICT");
      }

      const productSlugs = [...new Set(slides.flatMap(slide => slide.productSlug ? [slide.productSlug] : []))];
      if (productSlugs.length) {
        const products = await tx.catalogProduct.findMany({ where: { slug: { in: productSlugs } }, select: { slug: true } });
        if (products.length !== productSlugs.length) throw new AppError("Uno de los productos seleccionados ya no existe. Quita o cambia su enlace.", 422, "CAROUSEL_PRODUCT_NOT_FOUND");
      }
      const mediaIds = [...new Set(slides.flatMap(slide => !slide.upload && slide.image?.type === "media" ? [slide.image.mediaId] : []))];
      if (mediaIds.length) {
        const existing = await tx.mediaFile.findMany({ where: { id: { in: mediaIds }, isDeleted: false, mimeType: { in: [...carouselMimeTypes] } }, select: { id: true } });
        if (existing.length !== mediaIds.length) throw new AppError("Una imagen guardada ya no está disponible. Reemplázala antes de publicar.", 422, "CAROUSEL_IMAGE_NOT_FOUND");
      }

      const published: CarouselSlide[] = [];
      for (const slide of slides) {
        let image = slide.image;
        const bytes = uploads.get(slide.id);
        if (slide.upload && bytes) {
          const media = await tx.mediaFile.create({
            data: { fileName: slide.upload.fileName, mimeType: slide.upload.mimeType, size: bytes.length, data: new Uint8Array(bytes), createdById: actorId },
            select: { id: true },
          });
          image = { type: "media", mediaId: media.id };
        }
        if (!image) throw new AppError("Cada diapositiva necesita una imagen.", 422, "CAROUSEL_IMAGE_REQUIRED");
        published.push({ id: slide.id, image, productSlug: slide.productSlug, enabled: slide.enabled });
      }
      const data = { content: { slides: published } as Prisma.InputJsonValue, updatedById: actorId };
      if (revision === 0) {
        await tx.institutionalContent.create({ data: { key, ...data, revision: 1 } });
      } else {
        const updated = await tx.institutionalContent.updateMany({ where: { key, revision }, data: { ...data, revision: { increment: 1 } } });
        if (updated.count !== 1) throw new AppError("El carrusel fue actualizado por otro usuario. Recarga antes de publicar.", 409, "CAROUSEL_CONFLICT");
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("El carrusel fue actualizado por otro usuario. Recarga antes de publicar.", 409, "CAROUSEL_CONFLICT");
    }
    throw error;
  }
  return getCarousel();
}
