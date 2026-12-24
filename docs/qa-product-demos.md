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
