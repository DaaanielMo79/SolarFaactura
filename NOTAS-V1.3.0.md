# SolarFactura 1.3.0 — transición Premium y respaldo seguro

## Cambios en esta iteración
- Paleta visual inicial Premium empresarial en azul marino, blanco y azul eléctrico.
- Tarjetas y navegación con acabado más sobrio y consistente.
- Exportación JSON con envoltorio versionado (`app`, `schemaVersion`, `exportedAt`, `data`).
- Restauración común para respaldos con datos en raíz y respaldos con envoltorio `data`.
- Validación de empresa, clientes, artículos y documentos antes de importar.
- Copia previa de los datos locales en `sf2_pre_restore` antes de escribir el estado restaurado.
- Se conservan los registros locales no presentes en el respaldo y se combinan registros por ID.
- `versionCode = 4`, `versionName = 1.3.0`.

## Verificaciones realizadas
- Sintaxis JavaScript validada con Node.js.
- XML de `AndroidManifest.xml` válido.
- Se probó la función de restauración con el respaldo `solarfactura-respaldo-20261125-1059.json`: 4 clientes, 23 artículos y 3 documentos reconocidos; se conservó un registro local de prueba y se creó copia previa.

## Pendiente antes de instalar
- No se ejecutó compilación Android en este entorno: no hay Android SDK ni Gradle instalados.
- Comprobar que la firma del APK nuevo coincide con la de la aplicación instalada antes de actualizar encima.
- La renovación integral y los módulos completos de SolarFactura 2.0 siguen pendientes; consultar `PLAN-EVOLUCION-SOLARFACTURA-2.0.md`.
