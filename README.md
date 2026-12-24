# dyxerplat

Plataforma Dyxerplat para landing publica, blog y CRM interno de DyxerSoft.

## Stack

- Yarn workspaces.
- Next.js (App Router) en `apps` con Route Handlers en `/api/v1`.
- PostgreSQL local con Docker.
- Prisma schema y seed en `prisma`.

## Desarrollo local

Prerequisitos: Node.js, Corepack y Docker Desktop en ejecucion.

1. Instalar dependencias y crear el archivo de entorno:

```powershell
corepack yarn install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Si `DATABASE_URL` apunta a `localhost:5433` y Prisma no logra conectarse, cambia `localhost` por `127.0.0.1` en esa variable.

2. Levantar PostgreSQL:

```bash
corepack yarn docker:up
```

3. Aplicar migraciones y cargar los datos iniciales:

```bash
corepack yarn db:migrate
corepack yarn db:seed
```

4. Levantar la app (front + API en un solo proceso):

```bash
corepack yarn dev
```

## URLs locales

- App: `http://localhost:3000`
- API: `http://localhost:3000/api/v1`
- Healthcheck: `http://localhost:3000/api/v1/health`

## Deploy en Vercel

1. Importar el monorepo en Vercel.
2. Root Directory: deja la **raiz** del repo (Vercel usa `vercel.json`).
3. Variables de entorno:
   - `DATABASE_URL` (Neon/Supabase/Vercel Postgres con pooling)
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN` (opcional)
   - `APP_URL` (URL publica del proyecto, ej. `https://tu-app.vercel.app`)
   - `NEXT_PUBLIC_API_BASE_URL=/api/v1`
   - `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ENABLED=false` y `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ID=` (activa el pixel solo después de configurar el ID en Ads Manager)
   - `NEXT_PUBLIC_METRICOOL_PIXEL_ENABLED=true` (el pixel de Metricool solo se carga después del consentimiento)
   - `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_ENABLED=false` y `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN=` (el beacon de Cloudflare solo se carga después del consentimiento)
4. Ejecutar migraciones contra la DB remota antes del primer deploy (`prisma migrate deploy`).

## Super admin local

- Email: `admin@dyxerplat.local`
- Password: `Cambiar123!`

La contrasena se guarda hasheada en base de datos por el seed. En produccion debe reemplazarse por variables de entorno seguras.

## Medición de anuncios y consentimiento

La medición se limita a la web pública (`/`, `/products/**` y `/blog/**`). En la primera visita se pide consentimiento; aceptar carga ChatGPT Ads, Metricool y Cloudflare Web Analytics en las páginas públicas, y rechazar evita nuevas cargas. La elección se puede cambiar desde “Preferencias de medición” en el footer.

ChatGPT Ads usa las variables públicas `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ENABLED` y `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ID`. Si el flag no vale `true` o no hay Pixel ID, el SDK queda apagado. La clave `OPENAI_ADS_API_KEY` nunca va al navegador. La integración emite `page_viewed`, `custom/demo_clicked`, `custom/whatsapp_clicked` y `lead_created` solo tras la respuesta exitosa del backend. No hay flujo de reservas, así que no se emite `appointment_scheduled`.

UTM y `oppref` permitidos se conservan durante la navegación pública en `sessionStorage`, se reponen en la URL si una navegación SPA los quitó y se guardan en `leads.attribution` al enviar el formulario. El producto que originó una solicitud se conserva en `serviceInterest`; las fichas de producto también incluyen su slug en `demo_clicked`. Ningún dato de los campos del formulario se añade al payload de eventos.

La fuente **Dyxersoft Web** (`client_type: web`) ya existe en Ads Manager con Pixel ID `GhXPHytXz28qbRuL8Ezk2i`; el SDK del navegador no necesita `OPENAI_ADS_API_KEY`. Antes de activar el Pixel, desactivar **automatic advanced matching** para evitar que detecte y envíe identificadores con hash. Configurar `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ENABLED=true` y `NEXT_PUBLIC_CHATGPT_ADS_PIXEL_ID` con el Pixel ID en Vercel.

Para validar eventos reales sin mezclar métricas, usa una sesión de prueba de Pixel en Ads Manager; los tests locales usan mocks y no contactan OpenAI ni Metricool.

Cloudflare Web Analytics usa el sitio existente `dyxersoft.com` y el snippet oficial con `NEXT_PUBLIC_CLOUDFLARE_WEB_ANALYTICS_TOKEN`. Obtén el token de **Manage site** en Cloudflare Web Analytics; el token es público y se añade al HTML del navegador. El beacon solo se inserta tras aceptar medición y Cloudflare reconoce navegaciones SPA automáticamente. Si se agrega CSP, permitir `https://static.cloudflareinsights.com` en `script-src` y `https://cloudflareinsights.com` en `connect-src` para este sitio no proxied.

### Rediseño público y demostraciones por producto

En **Catálogo → Productos y planes**, cada ficha incluye «Demostración del producto»:
- Mostrar botón de YouTube: casilla independiente. Activada sin URL, muestra un botón provisional con aviso; desactivada, no hay botón rojo. Solo se admiten enlaces HTTPS de YouTube.
- GIF principal y segundo recorrido opcional, hasta 1 MB cada uno. Ver vista previa, reemplazar o quitar, y guardar la ficha. Suprimir un GIF conserva el producto y presenta un mensaje para solicitar una demo. En DyxerSales se mantienen las dos vistas Comercio electrónico e Inmobiliaria.
- La migración inicializa los recorridos de la propuesta para los productos existentes (sin sobrescribir descripciones ni planes). Los logos y colores de la marca están en `apps/public/brand` y `apps/src/lib/products/identity.ts`; el logo que se cargue desde la plataforma tiene prioridad.
- Los GIF se obtienen de capturas de los repositorios funcionales en un entorno local con datos de demostración. PIGIM: `feat/desing-system` (7d9a2b187bb1393552ca3499ce4f74c1942fc35b). DyxerSales inmobiliaria: `inmobiliaria/requirements` (26471ee569ef0382fc5f2b8cff1a7dad2deacc00). No representan transacciones reales ni nuevos entornos productivos.
- Los GIF iniciales no se descargan hasta que el usuario pulsa Reproducir; el póster WebP y dimensiones fijas mejoran el tiempo de carga y reducen desplazamientos del contenido.

Validación local (base aislada, no producción):
```sh
yarn db:generate
yarn db:deploy
yarn typecheck
cd apps
node --import tsx --test test/*.test.mjs
# Opcional: sembrar admin local con yarn db:seed; configurar SUPER_ADMIN_EMAIL,
# SUPER_ADMIN_PASSWORD, JWT_SECRET y DATABASE_URL local cuyo nombre termine en "qa"
node --import tsx test/productDemonstrations.integration.mts
```

La integración valida la migración, persistencia de GIF subido, activar/desactivar YouTube, quitar GIF, visibilidad y eliminación de un producto de prueba. Los planes, PDF, contacto y medición siguen usando las rutas originales.
