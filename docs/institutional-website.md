# Sitio público: paridad con el mockup aprobado

Rama: `feat/dyxersoft-ui-ux-product-demos`.

El diseño de referencia es https://dyxersoft-ux-mockup.lord-hist.chatgpt.site/.
- Inicio, catálogo, fichas, blog, navegación, tema y formulario comercial usan el lenguaje visual del mockup.
- El formulario comercial se abre en contexto y guarda una solicitud real en Leads. Nombre, empresa, correo y teléfono son obligatorios; cargo, asunto y mensaje opcionales. El producto o servicio se preselecciona desde la llamada a la acción.
- Los productos activos, planes, GIF y video de YouTube mantienen su administración existente. Los medios de demostración son opcionales.
- El blog usa únicamente publicaciones en estado publicado; muestra estados de carga, error y vacío, sin sugerencias inventadas.
- `/institutional-content` permite editar, ordenar, mostrar/ocultar y publicar las secciones Soluciones, Servicios, Cómo trabajamos y Experiencias. Se pueden seleccionar imágenes institucionales existentes y productos de destino. Guardar publica de inmediato y la revisión protege contra sobreescritura concurrente.
- La migración crea la tabla independiente y concede a ADMIN y SUPER_ADMIN los permisos `institutional:read` y `institutional:manage`. Los demás roles requieren asignación explícita. Volver a iniciar sesión después de cambios de permisos.

## Verificación antes de producción
1. Ejecutar `yarn db:generate`, `yarn db:deploy` en una base de pruebas y `yarn typecheck`.
2. Ejecutar `yarn workspace @dyxerplat/web test` y `yarn build`.
3. En escritorio y móvil, visitar inicio, filtrar productos, abrir una ficha, cambiar variante de DyxerSales, reproducir/pausar GIF si existe, consultar planes y validar el tema. Verificar que una demostración sin GIF muestre el mensaje de disponibilidad y que YouTube no aparezca cuando está desactivado.
4. Abrir contacto desde el menú, producto, plan, servicio y blog; comprobar interés precargado, rechazo sin email/teléfono, envío sin asunto/mensaje, registro en Contacto, confirmación solo después de una respuesta exitosa, cierre por teclado.
5. Ingresar como administrador, modificar una sección, ordenar, ocultar/publicar y refrescar la web pública. Confirmar que un usuario sin permiso no pueda guardar; probar una revisión concurrente.
6. Verificar blog sin publicaciones, con una publicada y con borradores. Validar los enlaces a detalle, navegación y estado vacío.
