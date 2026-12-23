# SolarFactura 3.2.0 — Tasas asignables y notificaciones en todos los módulos

## Problema corregido
Las facturas guardadas sin una tasa válida quedaban en estado `pending` y nunca se recalculaban, aunque después se actualizara El Toque o Mi tarifa. Tampoco había forma de asignarles una tasa. Resultado: no se mostraba la conversión a moneda nacional (CUP).

## Cambios
- **Asignar tasa**: botón en la factura y en las notificaciones. Opciones: El Toque, Mi tarifa o tasa escrita a mano. Se guarda como `manual` y es inmutable.
- **Asignar tasa a todas**: acción masiva (misma moneda, con aviso de que usa una sola tasa).
- Una factura pendiente **de hoy** se resuelve sola al guardarla de nuevo si ya hay tasa válida. Las antiguas nunca se rellenan solas (no se inventan tasas).
- Facturas **CUP marcadas como pagadas** ya no pierden la referencia USD.
- Marcar como pagada sin tasa disponible ya no guarda una tasa 0 ni borra una referencia válida previa.
- La fila «Equivalencia pendiente» aparece siempre que falte la tasa (antes podía no aparecer) y solo en pantalla, no en el PDF/impresión del cliente.
- Aviso al guardar una factura sin tasa válida.

## Notificaciones importantes (todos los módulos)
- El panel desplegable ahora aparece en **todas** las secciones, no solo en Inicio, y recuerda si lo dejaste abierto o cerrado. No se imprime.
- Nuevo grupo **Correcciones necesarias** con botón de acción en cada aviso (Asignar tasa, Centro de divisas, Abrir…).
- Los errores internos de la app y los fallos de actualización de El Toque aparecen ahí, con botón para ir a corregirlos o descartarlos.
- Para que otro módulo agregue un aviso: `reportIssue(id, módulo, texto, etiquetaBoton, "codigoJs")`.

## Verificación
- `node tools/test_fx_320.js` (nuevo, sin dependencias externas): pasa.
- JavaScript verificado con `node --check`.
- `tools/test_regressions.js` omite las pruebas de F-0009/F-0011 si falta el respaldo real.
- No se compiló la APK ni se probó en un teléfono.
- La consulta a El Toque raspa su página web (`MainActivity.fetchElToqueRates`); si ese sitio cambia, falla. Por eso ahora se puede escribir la tasa a mano.
