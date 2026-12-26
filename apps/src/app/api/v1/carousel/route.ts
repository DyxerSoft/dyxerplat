import { authenticate } from "@/server/auth";
import { getCurrentUser } from "@/server/modules/auth/auth.service";
import { AppError } from "@/server/common/AppError";
import { handleRoute, jsonSuccess, parseRequest } from "@/server/http";
import { getCarouselAccess } from "@/lib/carousel/access";
import { saveCarouselSchema } from "@/lib/carousel/content";
import { getCarousel, saveCarousel } from "@/server/modules/carousel/carousel.service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function authorize(request: Request, manage = false) {
  const session = await authenticate(request);
  // The JWT may have been issued before carousel permissions were introduced.
  // Read live permissions instead of trusting stale role claims for this module.
  const currentUser = await getCurrentUser(session.userId);
  const access = getCarouselAccess(currentUser.permissions);
  if (manage ? !access.canManage : !access.canRead) {
    throw new AppError(manage
      ? "Tu usuario no tiene permiso para publicar el carrusel."
      : "Tu usuario no tiene permiso para consultar el carrusel. Solicita acceso desde Roles.", 403, "FORBIDDEN");
  }
  return { userId: session.userId, ...access };
}

export async function GET(request: Request) {
  return handleRoute(async () => {
    const actor = await authorize(request);
    return jsonSuccess("Carrusel obtenido.", { ...await getCarousel(), canManage: actor.canManage });
  });
}

export async function PUT(request: Request) {
  return handleRoute(async () => {
    const actor = await authorize(request, true);
    const parsed = await parseRequest(saveCarouselSchema, request);
    const record = await saveCarousel(parsed.body.slides, parsed.body.revision, actor.userId);
    return jsonSuccess("Carrusel publicado.", { ...record, canManage: true });
  });
}
