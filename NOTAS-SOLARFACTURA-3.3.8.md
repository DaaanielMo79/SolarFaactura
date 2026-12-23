# SolarFactura 3.3.8 — avance de las seis etapas (sin tocar respaldos ni sincronización)

## Alcance aplicado en esta iteración

- Se amplía el análisis de Finanzas para mostrar el resultado estimado después de gastos operativos, separado por moneda.
- Se añade desglose de gastos por categoría y moneda dentro de Rentabilidad.
- El cálculo usa únicamente la ganancia bruta de facturas con costos confirmados y resta gastos operativos del período seleccionado.
- No mezcla USD, CUP, MLC o EUR; tampoco descuenta compras/materiales por segunda vez, porque los costos de proveedor ya se contabilizan en la rentabilidad de facturas.
- No altera importes, líneas, cobros, tasas congeladas ni documentos históricos.

## Etapas y módulos existentes revisados

1. Protección de datos local: bloqueo ante JSON ilegible y guardado verificado se mantienen. No se modifica exportación, restauración ni sincronización.
2. Finanzas: se añade resultado estimado tras gastos operativos y desglose por categoría. Ganancia bruta y dinero cobrado siguen separados.
3. Operaciones: proyectos, compras minoristas, inventario, órdenes de trabajo, garantías y mantenimiento permanecen integrados.
4. Interfaz: se conserva navegación de cinco áreas y notificaciones plegables/minimalistas.
5. Documentos: se conservan facturas, presupuestos, PDF e importación OCR; no se cambia el formato histórico.
6. Distribución: se conserva applicationId y firma existente. No se cambia el flujo Google/Drive ni la configuración de compilación.

## Verificaciones

- `node --check app/src/main/assets/app.js` — OK.
- `python3 tools/check_frontend.py` — OK.
- `node tools/test_storage_recovery.js` — OK.
- `node tools/test_smoke.js` — OK.
- `node tools/test_fx_320.js` — OK.
- `node tools/test_regressions.js` — OK, incluido el respaldo histórico real usado en la revisión anterior.

## Pendiente

Esta versión es un avance funcional incremental, no certifica que todas las ampliaciones posibles de las seis etapas estén terminadas. Falta prueba visual y funcional en Android físico, revisión real de PDF/OCR con documentos variados y pruebas de distribución/actualización. Respaldos y sincronización quedan expresamente reservados para el último momento, según indicación del usuario. No se ejecutó compilación Android.
