import jwt from "jsonwebtoken";
import { getCurrentUser } from "@/server/modules/auth/auth.service";
import { env } from "@/server/env";
import { AppError } from "@/server/common/AppError";

export type AuthContext = {
  userId: string;
  email: string;
  roles: string[];
  permissions: string[];
  user: Awaited<ReturnType<typeof getCurrentUser>>;
};

export async function authenticate(request: Request): Promise<AuthContext> {
  const authorization = request.headers.get("authorization");

  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError("Debes iniciar sesion para continuar.", 401, "UNAUTHENTICATED");
  }

  const token = authorization.replace("Bearer ", "").trim();

  let userId: string;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (typeof payload !== "object" || typeof payload.sub !== "string" || !payload.sub) {
      throw new Error("Invalid token subject");
    }
    userId = payload.sub;
  } catch {
    throw new AppError("Tu sesion expiro o no es valida.", 401, "INVALID_TOKEN");
  }

  // The token authenticates identity; current database grants authorize requests.
  // This makes new permissions and revocations effective even with an older JWT.
  const user = await getCurrentUser(userId);
  return {
    userId: user.id,
    email: user.email,
    roles: user.roles,
    permissions: user.permissions,
    user
  };
}

export async function requirePermission(request: Request, permission: string): Promise<AuthContext> {
  const auth = await authenticate(request);

  if (!auth.permissions.includes(permission)) {
    throw new AppError("No tienes permiso para realizar esta accion.", 403, "FORBIDDEN");
  }

  return auth;
}
