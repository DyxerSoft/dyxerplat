import { PERMISSIONS } from "@dyxerplat/shared";
import { requirePermission } from "@/server/auth";
import { handleRoute, jsonSuccess, parseRequest } from "@/server/http";
import { saveCarouselSchema } from "@/lib/carousel/content";
import { getCarousel, saveCarousel } from "@/server/modules/carousel/carousel.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handleRoute(async () => {
    await requirePermission(request, PERMISSIONS.CAROUSEL_READ);
    return jsonSuccess("Carrusel obtenido.", await getCarousel());
  });
}

export async function PUT(request: Request) {
  return handleRoute(async () => {
    const actor = await requirePermission(request, PERMISSIONS.CAROUSEL_MANAGE);
    const parsed = await parseRequest(saveCarouselSchema, request);
    return jsonSuccess("Carrusel publicado.", await saveCarousel(parsed.body.slides, parsed.body.revision, actor.userId));
  });
}
