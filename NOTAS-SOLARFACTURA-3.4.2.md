# SolarFactura 3.4.2 — Correo debajo del teléfono

## Cambio aplicado
- Se recupera el correo de contacto del creador: ymbrioso@gmail.com.
- Se coloca inmediatamente debajo del número +53 52433312, en una segunda fila de la misma columna.
- Ambos contactos usan el mismo estilo visual: icono discreto, borde fino, fondo blanco y esquinas redondeadas.
- El correo abre la aplicación de correo mediante `mailto:`; el teléfono conserva su enlace `tel:`.
- Se mantiene el resto de la tarjeta de identidad no editable y el rediseño minimalista de alertas.

## Compatibilidad
- No se modifican datos comerciales, facturas, proyectos, clientes ni almacenamiento.
- No se modifican respaldos, restauración ni sincronización.
- Se conserva `applicationId`, firma y configuración Gradle.

## Verificación
- `node --check app/src/main/assets/app.js`
- `python3 tools/check_frontend.py`
- `node tools/test_smoke.js`
- `node tools/test_fx_320.js`
- `node tools/test_regressions.js`
- `node tools/test_storage_recovery.js`
- `node tools/test_ops_ui.js`
- Comprobación adicional: el enlace de correo queda debajo del teléfono dentro de la tarjeta de identidad.
- Todas las pruebas anteriores finalizaron correctamente.
- No se ha compilado APK ni probado en dispositivo físico.
