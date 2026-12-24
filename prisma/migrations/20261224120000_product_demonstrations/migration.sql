ALTER TABLE "catalog_products"
  ADD COLUMN "youtube_enabled" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "youtube_url" TEXT,
  ADD COLUMN "demo_title" TEXT NOT NULL DEFAULT 'Recorrido del producto',
  ADD COLUMN "demo_gif_media_id" UUID,
  ADD COLUMN "demo_preset" TEXT,
  ADD COLUMN "demo_secondary_title" TEXT,
  ADD COLUMN "demo_secondary_gif_media_id" UUID,
  ADD COLUMN "demo_secondary_preset" TEXT;

-- Preserve existing descriptions, plans and availability; initialize only new fields.
UPDATE "catalog_products" SET "demo_preset" = "slug"
WHERE "slug" IN ('dyxercrm','dyxersales','dyxerflow','dyxeranalytics','pigim','bespaerp');
UPDATE "catalog_products"
SET "demo_title" = 'Comercio electrónico', "demo_secondary_title" = 'Inmobiliaria',
    "demo_secondary_preset" = 'dyxersales-inmobiliaria'
WHERE "slug" = 'dyxersales';

-- Two products featured in the approved mockup. Do not overwrite existing records.
INSERT INTO "catalog_products" ("id","name","slug","short_description","description","status","is_active","sort_order","updated_at","demo_preset")
VALUES
(gen_random_uuid(),'DyxerSignature','dyxersignature','Gestiona documentos, contratos, versiones y evidencias de integridad.','Administra el ciclo de vida de documentos y contratos con trazabilidad de versiones y evidencias.','Próximamente',true,8,CURRENT_TIMESTAMP,NULL),
(gen_random_uuid(),'Bespa ERP','bespaerp','Centraliza gestión comercial, inventario, compras y finanzas.','Plataforma ERP para integrar procesos empresariales y visibilidad operativa.','Próximamente',true,9,CURRENT_TIMESTAMP,'bespaerp')
ON CONFLICT ("slug") DO NOTHING;

-- Existing mockup uses a provisional YouTube CTA. Managers may switch it off;
-- newly created products remain unchecked until enabled explicitly.
UPDATE "catalog_products" SET "youtube_enabled" = true
WHERE "slug" IN ('dyxercrm','dyxersales','dyxerfinance','dyxerflow','dyxeranalytics','pigim','bespa','dyxersignature','bespaerp');
