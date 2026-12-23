# SolarFactura 3.1.9 — Tasas históricas y restauración segura

- Congela la tasa de emisión por documento y evita que una actualización de El Toque o Mi tasa cambie equivalencias ya guardadas.
- Rechaza conversiones 1:1 USD/USD como tasa USD/CUP válida.
- Distingue tasas `confirmed`, `recovered` y `pending`.
- Recupera automáticamente solo cuando encuentra un registro del historial que coincide con la marca de tiempo del snapshot (margen máximo de 2 minutos y fecha compatible con el documento).
- Si no existe evidencia histórica, mantiene el total y las líneas originales y muestra «Equivalencia pendiente de recuperar».
- La restauración exacta o combinada migra las referencias de moneda y crea la copia previa ya prevista por el sistema.
- Los cobros mantienen su propia instantánea de conversión, separada de la tasa de emisión de la factura.
- Conserva `applicationId = com.solarfactura.app` y almacenamiento `sf2`.

## Respaldo revisado 2026-12-06

- F-0011: borrador USD; recupera 980 CUP/USD desde un registro El Toque con marca de tiempo coincidente. Importe original y líneas intactos.
- F-0009: factura pagada; no hay tasa verificable del 2026-11-28, por lo que queda pendiente sin conversión inventada.
- El archivo JSON original no se sobrescribe; se entrega una copia recuperada aparte.

La verificación JavaScript y las pruebas de regresión deben ejecutarse antes de compilar. No se declara APK compilada en este entorno.
