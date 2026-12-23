# SolarFactura 3.4.0 — Identidad visual Be Safe, be Happy

## Cambios aplicados
- Se sustituye el logotipo anterior por el nuevo emblema suministrado por el usuario en la tarjeta Acerca de SolarFactura.
- Se actualiza el icono de la aplicación Android en todas las densidades y el recurso foreground adaptativo.
- Se rediseña la tarjeta de identidad con jerarquía visual, composición compacta y acabado azul premium.
- Se elimina el correo electrónico y su botón; se conserva el teléfono y los textos de autoría/equipo.

## Compatibilidad y alcance
- No se modifican datos comerciales, facturas, proyectos, clientes ni almacenamiento.
- No se modifican respaldos, restauración ni sincronización.
- Se conserva applicationId, firma y configuración Gradle.

## Verificaciones
- `node --check app/src/main/assets/app.js`
- `python3 tools/check_frontend.py`
- `node tools/test_ops_ui.js`
- `node tools/test_smoke.js`
- `node tools/test_fx_320.js`
- `node tools/test_regressions.js` — incluye restauración histórica real.
- `node tools/test_storage_recovery.js`
- Todas las pruebas anteriores finalizaron correctamente.
- No se ha compilado APK ni probado en dispositivo físico.
