import { authenticate } from "@/server/auth";
import { handleRoute, jsonSuccess } from "@/server/http";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleRoute(async () => {
    const auth = await authenticate(request);
    return jsonSuccess("Sesion activa.", auth.user);
  });
}
