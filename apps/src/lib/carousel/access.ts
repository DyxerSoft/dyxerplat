import { PERMISSIONS } from "@dyxerplat/shared";

/** Preserve the existing website-content permissions while adding dedicated carousel roles. */
export function getCarouselAccess(permissions: readonly string[]) {
  const canManage = permissions.includes(PERMISSIONS.CAROUSEL_MANAGE) ||
    permissions.includes(PERMISSIONS.INSTITUTIONAL_MANAGE);
  const canRead = canManage ||
    permissions.includes(PERMISSIONS.CAROUSEL_READ) ||
    permissions.includes(PERMISSIONS.INSTITUTIONAL_READ);
  return { canRead, canManage };
}
