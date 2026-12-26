-- New CMS is independent of existing catalogue, leads and blog records.
CREATE TABLE "institutional_content" (
  "key" TEXT NOT NULL,
  "content" JSONB NOT NULL,
  "revision" INTEGER NOT NULL DEFAULT 1,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_by_id" UUID,
  CONSTRAINT "institutional_content_pkey" PRIMARY KEY ("key")
);
INSERT INTO "permissions" ("id","code","module","description")
VALUES (gen_random_uuid(),'institutional:read','institutional','Consultar contenido institucional'),
       (gen_random_uuid(),'institutional:manage','institutional','Editar y publicar contenido institucional')
ON CONFLICT ("code") DO NOTHING;
INSERT INTO "role_permissions" ("role_id","permission_id")
SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."code" IN ('SUPER_ADMIN','ADMIN') AND r."is_deleted"=false
AND p."code" IN ('institutional:read','institutional:manage')
ON CONFLICT ("role_id","permission_id") DO NOTHING;
