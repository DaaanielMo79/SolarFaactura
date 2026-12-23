# SolarFactura 3.1.5 · Equivalencia bidireccional USD/CUP en facturas

- Las facturas emitidas en USD (y otras monedas distintas de CUP) muestran su equivalente referencial en CUP debajo del total principal.
- Las facturas emitidas en CUP muestran ahora el equivalente referencial en USD, debajo del total principal.
- El importe original sigue destacado; la equivalencia usa tipografía menor y gris discreto, tanto en pantalla como en PDF/impresión.
- Se conserva la tasa seleccionada al emitir: El Toque o Mi tasa. En facturas CUP se guarda la referencia USD/CUP para calcular el equivalente USD sin depender de cambios posteriores.
- Los documentos históricos sin la nueva tasa guardada usan como compatibilidad la fuente de tasa registrada o la tasa activa disponible.
- No se modifican `applicationId`, almacenamiento `sf2`, datos históricos ni la integración de Google Drive.

## Validaciones

- Sintaxis JavaScript de los bloques inline.
- Pruebas de regresión generales.
- Pruebas de USD→CUP con tasa congelada.
- Pruebas de CUP→USD con Mi tasa y El Toque congelados.
- Verificación de integridad del ZIP.

La APK debe compilarse mediante GitHub Actions y probarse en un dispositivo Android antes de distribuirla.
