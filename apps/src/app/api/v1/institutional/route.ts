import { PERMISSIONS } from "@dyxerplat/shared";
import { requirePermission } from "@/server/auth";
import { handleRoute,jsonSuccess,parseRequest } from "@/server/http";
import { saveInstitutionalSchema } from "@/lib/institutional/content";
import { getInstitutional,saveInstitutional } from "@/server/modules/institutional/institutional.service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){
  return handleRoute(async()=>{await requirePermission(request,PERMISSIONS.INSTITUTIONAL_READ);return jsonSuccess("Contenido institucional obtenido.",await getInstitutional())});
}
export async function PUT(request:Request){
  return handleRoute(async()=>{const actor=await requirePermission(request,PERMISSIONS.INSTITUTIONAL_MANAGE);const parsed=await parseRequest(saveInstitutionalSchema,request);return jsonSuccess("Contenido publicado correctamente.",await saveInstitutional(parsed.body.content,parsed.body.revision,actor.userId))});
}
