import { handleRoute,jsonSuccess } from "@/server/http";
import { getPublicInstitutional } from "@/server/modules/institutional/institutional.service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){return handleRoute(async()=>jsonSuccess("Contenido publicado.",await getPublicInstitutional()))}
