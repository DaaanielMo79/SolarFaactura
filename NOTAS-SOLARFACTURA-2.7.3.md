# SolarFactura Premium 2.7.3 — Inventario al pagar facturas

## Cambios
- Las existencias se descuentan automáticamente únicamente cuando una factura queda totalmente pagada. Crear, guardar, enviar o aceptar una factura no modifica el inventario.
- Se descuenta solo la cantidad de líneas vinculadas a productos del catálogo. Los servicios y las líneas libres no afectan existencias.
- El movimiento queda registrado como `Venta facturada`, asociado al identificador de la factura y a un ciclo de inventario para evitar descuentos duplicados.
- Si se reabre una factura pagada mediante «Marcar no pagada», se registra una reversión y se devuelven las unidades al inventario. Si vuelve a pagarse, se genera un nuevo ciclo.
- Las facturas históricas importadas quedan excluidas del descuento automático para no alterar existencias actuales por ventas anteriores.
- Si la cantidad facturada supera las existencias disponibles, la factura puede quedar pagada y el inventario reflejará el faltante con saldo negativo; queda registrado en auditoría para no impedir registrar un cobro ya recibido.
- Se conserva el esquema local `sf2`, el `applicationId` y la compatibilidad de copias de seguridad.

## Validaciones ejecutadas
- `tools/check_frontend.py`: correcto.
- `node --check` sobre JavaScript extraído: correcto.
- `tools/test_regressions.js`: correcto; incluye descuento al pagar, protección contra doble descuento, reversión al reabrir, nuevo descuento al volver a pagar y exclusión de facturas importadas.
- La compilación Android debe ejecutarse en GitHub Actions; no se declara APK compilada hasta que exista un artefacto de build real.
