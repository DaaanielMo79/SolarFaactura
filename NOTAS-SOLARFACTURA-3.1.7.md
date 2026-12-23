# SolarFactura 3.1.7 — Notificaciones inteligentes revisadas

- Conserva el panel plegable debajo del bloque de moneda local, cerrado por defecto.
- El contador suma incidencias individuales, no solo mensajes agrupados.
- Las categorías se muestran cuando contienen alertas: Inventario, Rentabilidad y Atención.
- Añade vencimientos de garantía registrados directamente en proyectos, además de garantías de equipos/mantenimiento; distingue vencidas y próximas a vencer.
- Los avisos de gastos comparan el total del mes calendario actual contra los ingresos de facturas del mismo mes y moneda. Se muestra el porcentaje real y no se mezclan meses ni monedas.
- Mantiene el resto de módulos, almacenamiento `sf2` y `applicationId` `com.solarfactura.app`.

## Validación

Pruebas de sintaxis y regresión incluidas en `tools/test_regressions.js`. La APK requiere ejecución del workflow de GitHub Actions; no se considera compilada hasta que ese workflow produzca el artefacto.
