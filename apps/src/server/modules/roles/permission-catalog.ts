import { PERMISSIONS, ROLE_CODES } from "@dyxerplat/shared";
import { prisma } from "@/server/prisma";

const administratorCodes = [ROLE_CODES.ADMIN, ROLE_CODES.SUPER_ADMIN];
const permissionDefinitions = Object.values(PERMISSIONS).map((code) => {
  const [module, action] = code.split(":");
  return { code, module, description: `${module}.${action}` };
});

type RoleGrant = {
  role: { code: string; permissions: Array<{ permission: { code: string } }> };
};

export function needsAdministratorPermissionSync(userRoles: readonly RoleGrant[]) {
  return userRoles.some(({ role }) => {
    if (!administratorCodes.some((code) => code === role.code)) return false;
    const assigned = new Set(role.permissions.map(({ permission }) => permission.code));
    return permissionDefinitions.some(({ code }) => !assigned.has(code));
  });
}

async function reconcilePermissionCatalog() {
  let permissions = await prisma.permission.findMany({ select: { id: true, code: true } });
  const existing = new Set(permissions.map(({ code }) => code));
  const missing = permissionDefinitions.filter(({ code }) => !existing.has(code));

  // Data migrations and seeds may not have been run on an existing installation.
  // Only add missing records: never overwrite permission descriptions or custom grants.
  if (missing.length) {
    await prisma.permission.createMany({ data: missing, skipDuplicates: true });
    permissions = await prisma.permission.findMany({ select: { id: true, code: true } });
  }

  const administrators = await prisma.role.findMany({
    where: { code: { in: administratorCodes }, isDeleted: false },
    select: { id: true, permissions: { select: { permissionId: true } } }
  });
  const missingGrants = administrators.flatMap((role) => {
    const assigned = new Set(role.permissions.map(({ permissionId }) => permissionId));
    return permissions
      .filter(({ id }) => !assigned.has(id))
      .map(({ id }) => ({ roleId: role.id, permissionId: id }));
  });

  if (missingGrants.length) {
    await prisma.rolePermission.createMany({ data: missingGrants, skipDuplicates: true });
  }
}

// Coalesce concurrent requests; retry on the next request if reconciliation fails.
let pending: Promise<void> | undefined;

export function ensurePermissionCatalog(): Promise<void> {
  if (!pending) {
    pending = reconcilePermissionCatalog().finally(() => { pending = undefined; });
  }
  return pending;
}
