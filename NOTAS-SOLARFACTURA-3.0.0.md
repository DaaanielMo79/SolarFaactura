# SolarFactura Premium 3.0.0 — Compras minoristas y control de instalaciones

## Enfoque de esta evolución
Esta versión se adapta al flujo de una empresa instaladora que compra equipos y materiales al por menor en diferentes tiendas. No introduce órdenes mayoristas ni cuentas por pagar como requisito.

## Cambios principales
- Nuevo módulo **Compras minoristas**: registra compras en tiendas previamente guardadas o en establecimientos escritos directamente al registrar la compra.
- Cada compra permite varios artículos, cantidades, costo unitario, moneda, fecha, referencia de recibo, notas y foto del recibo comprimida antes de guardarse.
- Cada compra se puede destinar al **almacén general** o asignar directamente a un **proyecto**. Solo las compras destinadas al almacén aumentan las existencias; las compras asignadas a un proyecto no inflan el inventario general.
- Las recepciones de compras al almacén son idempotentes y generan movimientos trazables. El descuento de ventas se mantiene exclusivamente al quedar una factura totalmente pagada.
- Historial de precios por producto, tienda, fecha y moneda; comparador de los últimos precios registrados por establecimiento.
- Los proyectos muestran costos de compras y gastos asignados, ventas facturadas y resultado estimado, manteniendo las monedas separadas.
- Las facturas y presupuestos pueden vincularse a un proyecto para alimentar su resumen financiero.
- Ficha de proyecto ampliada con números de serie de equipos, puesta en marcha y fecha de fin de garantía.
- Módulo de herramientas de la empresa: código, número de serie, estado, responsable, proyecto y próxima revisión.
- Garantías y mantenimiento ahora admiten modelo, proyecto relacionado y fecha de fin de garantía.
- Alertas de precio inferior al costo y de margen de catálogo inferior al umbral orientativo del 15% (cuando hay costo y precio registrados).
- Se amplía la validación y restauración de copias para conservar compras, historial de precios y herramientas.

## Reglas de cálculo y uso
- Las compras asignadas a proyectos se consideran costos del proyecto; no deben registrarse de nuevo como gasto para evitar duplicidad.
- Los totales de distintas monedas no se convierten ni se suman entre sí.
- El resultado del proyecto es estimado: ventas facturadas menos compras y gastos asociados registrados. No sustituye un cierre contable ni incorpora costos que no se hayan registrado.
- El historial de precios conserva la moneda de cada compra; no compara importes de monedas diferentes como si fueran equivalentes.
- Las imágenes de recibos se comprimen y se guardan dentro de los datos locales; conviene mantener respaldos frecuentes y vigilar el espacio disponible.

## Compatibilidad y validación
- Se conserva `applicationId`: `com.solarfactura.app`.
- Se conserva el almacenamiento local `sf2`; las nuevas colecciones son aditivas: `purchases`, `priceHistory` y `tools`.
- Se conserva la compatibilidad de restauración exacta y combinación con copias anteriores.
- `versionCode`: 30; `versionName`: 3.0.0.
- Validaciones automatizadas: sintaxis del frontend, cálculo de rentabilidad, restauración exacta/combinada, inventario al pagar y reversión, recepción de compras idempotente, compras asignadas a proyectos sin alterar stock general y rentabilidad de proyecto por moneda.
- La APK debe compilarse en GitHub Actions. No se considera compilada hasta que exista un artefacto APK verificable.
