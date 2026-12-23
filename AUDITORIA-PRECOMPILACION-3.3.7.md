# SolarFactura 3.3.7 — auditoría previa a compilación

## Alcance de esta entrega

Esta entrega parte de 3.3.6 y aplica una protección crítica: si el JSON principal `sf2` no puede leerse o está corrupto, SolarFactura ya no continúa silenciosamente con datos de demostración ni permite guardar/sincronizar ese estado vacío encima de la información anterior. Muestra una advertencia y dirige a la restauración. Los guardados normales verifican que el contenido escrito pueda leerse de vuelta. Una restauración solo libera el bloqueo después de persistir y verificar el estado restaurado.

Se conserva el esquema de datos, `applicationId`, firma actual, almacenamiento `sf2`, estructura de facturas, clientes, artículos y respaldos anteriores.

## Inventario de módulos revisados

| Módulo | Estado observado en 3.3.6 | Acción / verificación |
|---|---|---|
| Inicio y navegación | Presente; cinco áreas principales | Revisión estática |
| Facturas y presupuestos | Presente; estados, pagos, PDF, importación | Pruebas JS existentes |
| Monedas y tasas | Historial, tasa congelada y corrección de equivalencia | Prueba `test_fx_320.js` |
| Clientes y catálogo | Presente | Regresión general |
| Compras minoristas | Proveedores, recibos, destino y reversión de inventario | Regresión general |
| Inventario | Movimientos y recepción idempotente | Regresión general |
| Proyectos | Expediente y cálculo financiero por moneda | Regresión general |
| Órdenes de trabajo | Alta/edición y vínculo con proyectos | Regresión general |
| Garantías y mantenimiento | Módulo presente | Revisión estática; falta prueba de interfaz en dispositivo |
| Gastos y rentabilidad | Módulo presente y costos por proyecto | Regresión general; falta validar casos de uso reales |
| Períodos | Archivo de documentos/cobros y reinicio de numeración | Revisión de código; requiere prueba en dispositivo |
| OCR / importación | PDF e imagen, con revisión antes de guardar | Revisión estática; falta probar archivos reales variados |
| PDF / impresión | WebView print adapter | Requiere validación visual en Android |
| Respaldos locales | Exportar, importar, copia previa y auto backup | Regresiones; añadido bloqueo por corrupción local |
| Google Drive | Un archivo privado por cuenta en `appDataFolder` | Revisión estática; sincronización multi-dispositivo aún no resuelve conflictos de escritura concurrente |
| Firma y distribución | Release usa actualmente la firma debug incluida | No cambiar en esta entrega para preservar actualización directa; requiere plan de firma de producción |

## Pruebas ejecutadas

- `node --check app/src/main/assets/app.js` — OK.
- `python3 tools/check_frontend.py` — OK.
- `node --check /tmp/solarfactura-inline.js` — OK.
- `node tools/test_storage_recovery.js` — OK.
- `node tools/test_smoke.js` — OK.
- `node tools/test_fx_320.js` — OK.
- `node tools/test_regressions.js` — OK, incluidas las subpruebas F-0009/F-0011 con el respaldo real del usuario: restauración exacta, migración, copia previa verificada y preservación de importes y tasas históricas.

## Pendiente antes de declarar la versión completa

1. Prueba de actualización/restauración con el respaldo real de usuario — COMPLETADA en pruebas automatizadas; falta repetir en Android físico.
2. Prueba de instalación y uso en Android físico.
3. Pruebas de sincronización concurrente en dos dispositivos; la implementación actual usa un único archivo Drive y puede sufrir sobrescrituras si ambos dispositivos escriben casi simultáneamente.
4. Revisión y prueba visual de PDF, firma, OCR y paginación.
5. Definir firma de producción y estrategia de actualización antes de distribuir a terceros.
6. Completar las ampliaciones funcionales de las seis etapas en entregas verificables. No se declaran implementadas en esta versión las funciones nuevas que todavía no existen.

## Compilación

No se ejecutó compilación Android en esta revisión, por indicación de auditar antes de compilar. El workflow de GitHub Actions instala Gradle 8.7 y ejecuta las pruebas antes de `assembleDebug`.
