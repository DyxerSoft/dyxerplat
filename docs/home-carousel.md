# Carrusel de inicio

Menú independiente: **Carrusel** (`/carousel`, grupo `(platform)`).

- Carga/edición de imágenes JPG, PNG o WebP (máx. 1,5 MB por archivo y 3 MB de archivos nuevos por publicación). El tamaño de referencia es 1150 × 790 px; la vista usa contain para no recortar la captura.
- Selector de producto existente opcional. El título, descripción y enlace se obtienen del catálogo activo; sin producto (o si se desactiva) no se muestra el enlace «Conocer producto». No hay URLs arbitrarias.
- Vista previa, reordenamiento, visibilidad y eliminación. Guardar y publicar aplica los cambios en conjunto, con control de revisión para evitar sobrescrituras concurrentes.
- Carrusel automático cada cinco segundos; flechas, indicadores y teclado (sin botón de pausa). Se detiene al pasar el cursor, tener foco, minimizar la pestaña o preferir movimiento reducido. Una sola diapositiva no gira; sin diapositivas visibles se oculta el carrusel.
- Primer contenido predeterminado: PIGIM, DyxerSales comercio electrónico y DyxerSales inmobiliaria (recursos reales existentes en el repositorio).
- Solo la imagen visible se monta, con dimensiones reservadas para evitar saltos de layout; la portada obtiene el contenido del servidor, sin otra petición inicial desde el navegador.
- Persiste en un registro versionado separado (`home-carousel`) de la tabla de contenido institucional existente. Las nuevas imágenes se guardan como medios en la misma transacción de publicación. Los permisos de lectura y gestión (`carousel:read`, `carousel:manage`) se asignan inicialmente a ADMIN y SUPER_ADMIN mediante la migración. El menú permanece visible para los usuarios autenticados de Platform; el API comprueba los permisos actuales en la base de datos y no depende de los permisos antiguos del JWT. Los permisos institucionales correspondientes también autorizan el acceso al carrusel: consulta y gestión según el permiso asignado. Sin permisos, se muestra un mensaje de acceso restringido.

## QA

1. Aplicar `yarn db:deploy` en una base de prueba. Verificar también una sesión emitida antes de la asignación de permisos de Carrusel.
2. Comprobar navegación, reproducción automática, pausa al interactuar, indicadores y teclado en escritorio y móvil, además de preferencia de movimiento reducido.
3. En el menú Carrusel, subir una imagen, conservarla sin enlace, publicar y validar que aparezca sin CTA. Seleccionar un producto activo, publicar y comprobar que la CTA abra su ficha. Reordenar, ocultar y eliminar diapositivas.
4. Validar archivos de tipo/tamaño inválido, revisiones concurrentes, acceso no autorizado, producto inexistente y carrusel vacío.
5. Confirmar que la edición de Carrusel no modifica las otras secciones institucionales.
