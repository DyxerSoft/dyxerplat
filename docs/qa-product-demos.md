# QA — Catálogo público y demostraciones
Entorno: desarrollo local con PostgreSQL desechable y datos ficticios. No se probó sobre producción.

## Flujos visuales comprobados en el navegador
- Seleccionar DyxerSales desde la portada: identidad marrón y captura correspondiente.
- Abrir ficha y cambiar de Comercio electrónico a Inmobiliaria; reproducir/detener el GIF, comprobar que apunta al archivo animado y restablece la carátula.
- YouTube provisional: muestra un aviso sin abrir enlaces externos.
- PIGIM: ficha verde y controles del recorrido.
- Catálogo: filtrar Operaciones, buscar PIGIM, búsqueda sin resultados, recuperar Todos.
- Contacto desde DyxerSales: formulario con producto preseleccionado; campos requeridos; envío local con datos ficticios, confirmación y limpieza del formulario.
- Se corrigió un desbordamiento horizontal de la portada y contraste del logotipo corporativo detectados visualmente.

## Automatización y persistencia
- `yarn typecheck`: correcto.
- `node --import tsx --test test/*.test.mjs` (desde apps): 15 pruebas, 15 aprobadas.
- Prisma: 11 migraciones aplicadas en una base local desechable. Prueba CRUD comprobó persistencia de archivos, retiro de GIF, casilla de YouTube, visibilidad y eliminación; prueba de integración aprobada en `apps/test/productDemonstrations.integration.mts`: login local, protección 401, validaciones 422, GET de GIF, actualización, casilla, visibilidad 404 y eliminación.

## Límites
- Repetir la regresión visual en dispositivos móviles reales y navegadores adicionales antes de integrar a master.
- No se publican enlaces YouTube oficiales sin que se configuren en el administrador.
- No se cargan GIF en productos que todavía no disponen de un recorrido validado; se muestra el mensaje de solicitud de demo.
- No se midieron Core Web Vitals en producción. La carga de los GIF es bajo demanda y se reservan dimensiones en las imágenes.

## Ajuste de fidelidad visual al mockup

- Catálogo y ecosistema de inicio: tarjetas de selección de tres columnas, logo oficial, estado, título de beneficio y panel de producto con la paleta correspondiente.
- Ficha: encabezado de marca con poster estático, tarjetas descriptivas de capacidades, flujo, bloque independiente de demostración y CTA final. Se conservan planes, descargas PDF y capacidades adicionales.
- Los títulos de beneficio y textos de presentación residen en `presentation.ts`. El catálogo administrado sigue controlando nombre, descripción, estado, orden, visibilidad, logotipo, GIF y YouTube. Los recorridos configurados no se reemplazan automáticamente.
- Las capturas son posters de los GIF existentes; si no hay poster se presenta una vista conceptual explícitamente identificada y el GIF (si existe) se reproduce solo al solicitarlo.
- Ejecutar `cd apps && node --import tsx --test test/*.test.mjs` para la regresión de 17 pruebas, y desde la raíz `corepack yarn typecheck` / `corepack yarn build`.
