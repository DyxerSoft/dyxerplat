// Destructive migration-regression fixture. Run exclusively against a disposable localhost QA DB.
import assert from "node:assert/strict";
import { PERMISSIONS, ROLE_CODES } from "@dyxerplat/shared";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { prisma } from "../src/server/prisma";

const database = new URL(process.env.DATABASE_URL ?? "postgresql://invalid");
assert.ok(database.hostname === "127.0.0.1" && database.pathname.endsWith("_qa"), "Use only a disposable localhost database ending in _qa");
assert.ok(process.env.JWT_SECRET, "Set a QA JWT_SECRET");

const { GET: permissions } = await import("../src/app/api/v1/roles/permissions/route");
const { GET: me } = await import("../src/app/api/v1/auth/me/route");
const { GET: carousel, PUT: publish } = await import("../src/app/api/v1/carousel/route");
const { PUT: editRole } = await import("../src/app/api/v1/roles/[roleId]/route");
const { POST: login } = await import("../src/app/api/v1/auth/login/route");
const allCodes = Object.values(PERMISSIONS);
const missingCodes = [PERMISSIONS.CAROUSEL_READ, PERMISSIONS.CAROUSEL_MANAGE, PERMISSIONS.INSTITUTIONAL_READ, PERMISSIONS.INSTITUTIONAL_MANAGE];
const password = "LocalPermissionQa123!";
const userIds: string[] = [];
const token = (id: string, roles: string[] = [], grants: string[] = []) =>
  jwt.sign({ sub: id, roles, permissions: grants }, process.env.JWT_SECRET!, { expiresIn: "1h" });
const req = (path: string, auth: string, method = "GET", body?: unknown) => new Request("http://localhost/api/v1" + path, {
  method, headers: { Authorization: "Bearer " + auth, "Content-Type": "application/json" },
  ...(body === undefined ? {} : { body: JSON.stringify(body) })
});

try {
  const [admin, superAdmin, regular] = await Promise.all(
    [ROLE_CODES.ADMIN, ROLE_CODES.SUPER_ADMIN, ROLE_CODES.USER].map(code => prisma.role.findUniqueOrThrow({ where: { code } }))
  );
  const hash = await argon2.hash(password);
  for (const role of [admin, superAdmin, regular]) {
    const user = await prisma.user.create({
      data: {
        email: `rbac-qa-${role.code.toLowerCase()}-${Date.now()}@example.com`,
        firstName: "Permission", lastName: "QA", passwordHash: hash, mustChangePassword: false,
        userRoles: { create: { roleId: role.id } }
      }
    });
    userIds.push(user.id);
  }
  // Mimic a legacy installation where the database never received the carousel/content permissions.
  await prisma.permission.deleteMany({ where: { code: { in: missingCodes } } });
  await prisma.rolePermission.deleteMany({ where: { roleId: { in: [admin.id, superAdmin.id] }, permission: { code: PERMISSIONS.ROLES_MANAGE } } });
  const initialRegularGrants = await prisma.rolePermission.findMany({ where: { roleId: regular.id }, orderBy: { permissionId: "asc" } });
  const adminToken = token(userIds[0]); // Session issued before any permissions were synchronized.
  const superToken = token(userIds[1]);
  const ordinaryToken = token(userIds[2], ["ADMIN"], [PERMISSIONS.ROLES_MANAGE, PERMISSIONS.CAROUSEL_MANAGE]);

  assert.equal((await permissions(req("/roles/permissions", ordinaryToken))).status, 403);
  assert.equal((await carousel(req("/carousel", ordinaryToken))).status, 403);
  assert.equal(await prisma.permission.count({ where: { code: { in: missingCodes } } }), 0);
  console.log("PASS non-admin never receives access from stale JWT claims");

  const results = await Promise.all([permissions(req("/roles/permissions", adminToken)), me(req("/auth/me", superToken))]);
  assert.equal(results[0].status, 200);
  assert.equal(results[1].status, 200);
  const catalog = (await results[0].json()).data as Array<{ code: string; module: string }>;
  for (const code of allCodes) assert.ok(catalog.some(p => p.code === code), code);
  assert.equal(catalog.filter(p => p.module === "carousel").length, 2);
  const superUser = (await results[1].json()).data;
  for (const code of allCodes) assert.ok(superUser.permissions.includes(code), code);
  const adminUser = (await (await me(req("/auth/me", adminToken))).json()).data;
  for (const code of allCodes) assert.ok(adminUser.permissions.includes(code), code);
  console.log("PASS registry automatically restores all known permissions for ADMIN and SUPER_ADMIN, including old sessions");

  for (const roleId of [admin.id, superAdmin.id]) {
    const assigned = await prisma.rolePermission.findMany({ where: { roleId }, include: { permission: true } });
    assert.equal(assigned.length, catalog.length);
    for (const code of allCodes) assert.ok(assigned.some(p => p.permission.code === code));
  }
  assert.deepEqual(await prisma.rolePermission.findMany({ where: { roleId: regular.id }, orderBy: { permissionId: "asc" } }), initialRegularGrants);
  const latest = await carousel(req("/carousel", adminToken));
  assert.equal(latest.status, 200);
  const record = (await latest.json()).data;
  assert.equal(record.canManage, true);
  console.log("PASS administrator can administer carousel and ordinary role assignments remain unchanged");

  const change = async (permissionCodes: string[]) => editRole(req("/roles/" + regular.id, adminToken, "PUT", { permissionCodes }), { params: Promise.resolve({ roleId: regular.id }) });
  const noClaims = token(userIds[2]);
  assert.equal((await change([PERMISSIONS.CAROUSEL_READ])).status, 200);
  const read = await carousel(req("/carousel", noClaims));
  assert.equal(read.status, 200);
  assert.equal((await read.json()).data.canManage, false);
  assert.equal((await publish(req("/carousel", noClaims, "PUT", { slides: record.slides, revision: record.revision }))).status, 403);
  assert.equal((await change([PERMISSIONS.CAROUSEL_MANAGE])).status, 200);
  assert.equal((await publish(req("/carousel", noClaims, "PUT", { slides: record.slides, revision: record.revision }))).status, 200);
  assert.equal((await change([])).status, 200);
  assert.equal((await carousel(req("/carousel", ordinaryToken))).status, 403);
  assert.equal((await permissions(req("/roles/permissions", ordinaryToken))).status, 403);
  console.log("PASS role assignment and revocation affect existing sessions immediately; read-only cannot publish");

  const user = await prisma.user.findUniqueOrThrow({ where: { id: userIds[0] } });
  const logged = await login(req("/auth/login", "", "POST", { email: user.email, password }));
  assert.equal(logged.status, 200);
  const loginUser = (await logged.json()).data.user;
  for (const code of allCodes) assert.ok(loginUser.permissions.includes(code), code);
  const count = await prisma.permission.count();
  await permissions(req("/roles/permissions", adminToken));
  assert.equal(await prisma.permission.count(), count);
  assert.equal(await prisma.rolePermission.count({ where: { roleId: admin.id } }), count);
  console.log("PASS new login and repeated reconciliation remain complete and idempotent");
} finally {
  await prisma.user.deleteMany({ where: { id: { in: userIds } } });
  await prisma.$disconnect();
}
