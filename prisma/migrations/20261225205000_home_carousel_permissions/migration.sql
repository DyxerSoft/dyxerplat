-- Carousel uses its own versioned record and permissions, independently of website content.
INSERT INTO "permissions" ("id","code","module","description")
VALUES (gen_random_uuid(),'carousel:read','carousel','Consultar carrusel de inicio'),
       (gen_random_uuid(),'carousel:manage','carousel','Editar y publicar carrusel de inicio')
ON CONFLICT ("code") DO NOTHING;

INSERT INTO "role_permissions" ("role_id","permission_id")
SELECT r."id", p."id" FROM "roles" r CROSS JOIN "permissions" p
WHERE r."code" IN ('SUPER_ADMIN','ADMIN') AND r."is_deleted"=false
AND p."code" IN ('carousel:read','carousel:manage')
ON CONFLICT ("role_id","permission_id") DO NOTHING;
