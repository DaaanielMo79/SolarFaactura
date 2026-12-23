# SolarFactura 3.3.9 — Seguimiento de proyectos y órdenes

## Cambios aplicados
- Proyectos solares: indicadores de proyectos en curso, en instalación/pruebas y entregados.
- Búsqueda instantánea de proyectos por nombre, cliente, ubicación, potencia o estado.
- Filtro por estado y contador de resultados; no modifica ni elimina registros.
- Órdenes de trabajo: indicadores de activas, atrasadas, prioridad alta/urgente y terminadas.
- Orden de visualización que prioriza órdenes atrasadas, luego abiertas, prioridad y fecha programada.
- Marcado visible de órdenes atrasadas. Una orden terminada o cancelada nunca se marca como atrasada.

## Compatibilidad y límites
- Se mantienen los campos y estructuras existentes de proyectos y órdenes; no hay migración de datos.
- Se mantienen facturas, compras, gastos, inventario, garantías, historial y asociaciones existentes.
- No se modifican respaldos, restauración, Google Drive ni sincronización.
- No se modifican `applicationId`, firma ni configuración Gradle.

## Pruebas
- `node --check app/src/main/assets/app.js`
- `python3 tools/check_frontend.py`
- `node tools/test_ops_ui.js` — filtros, contador, atrasos y prioridades.
- `node tools/test_smoke.js`
- `node tools/test_fx_320.js`
- `node tools/test_regressions.js` — incluye respaldo histórico real.
- `node tools/test_storage_recovery.js`

No se ejecutó compilación Android ni prueba en dispositivo físico.
