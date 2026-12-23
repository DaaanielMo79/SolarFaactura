# SolarFactura Premium 2.7.0 — Rentabilidad detallada

## Factura: control interno minimalista
- El bloque privado muestra únicamente venta neta, costo total del proveedor y ganancia bruta.
- Permanece fuera del documento/PDF del cliente mediante la clase `noprint`.
- Si faltan costos verificados, la ganancia aparece como pendiente y la factura no se incorpora al total de rentabilidad.

## Finanzas → Ganancias
- Análisis de facturas emitidas, separado de cobros recibidos.
- Filtros: mes actual, trimestre actual, año actual e historial completo.
- Desglose por moneda sin sumar ni convertir monedas diferentes con tasas actuales.
- Rentabilidad por producto, cliente y factura.
- Detalle expandible por factura: venta neta, costo de proveedor, ganancia bruta, margen y estado.
- Listado de facturas cuyos costos necesitan verificación.
- Se excluyen presupuestos, borradores, facturas importadas sin validar y documentos excluidos de rentabilidad.

## Criterios de cálculo
- Venta neta = subtotal de líneas menos descuentos de líneas y descuento global; no incluye impuestos.
- Costo proveedor = cantidad × costo unitario histórico guardado en cada línea.
- Ganancia bruta = venta neta − costo proveedor.
- Margen = ganancia bruta / venta neta × 100.
- Los gastos operativos, impuestos, comisiones y costos indirectos no se descuentan de la ganancia bruta.
- El dinero cobrado se presenta en un apartado independiente y no se etiqueta como ganancia.

## Compatibilidad y validación
- No se modifica el esquema de datos ni el formato de respaldo.
- No se cambia el comportamiento de impresión de la factura para el cliente.
- Requiere ejecutar pruebas Android y compilación de APK antes de distribución.
