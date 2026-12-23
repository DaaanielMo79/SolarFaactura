# SolarFactura 3.1.2

## Corrección de conversión de presupuesto a factura
- Se corrigió el alcance de la variable que identifica la fuente de tasas. Antes se declaraba dentro de una condición y luego se utilizaba fuera de ella al crear la factura; esto provocaba un error JavaScript y dejaba abierto el selector de moneda.
- La conversión en la misma moneda utiliza un factor 1 y no necesita consultar tasas.
- Las conversiones entre monedas validan que ambas tasas sean mayores que cero antes de modificar el presupuesto o crear la factura.
- Si falta una tasa, se conserva el presupuesto y se informa la ruta Finanzas → Centro de divisas.

## Ubicación de tasas
- Se eliminó el acceso a Centro de divisas de Ajustes.
- La gestión de El Toque y Mi tasa permanece en Finanzas → Centro de divisas.
- Desde el selector de moneda, el acceso auxiliar dirige directamente a Finanzas.

## Compatibilidad
- Se conserva `applicationId` `com.solarfactura.app` y el almacenamiento `sf2`.
- No se modifican las estructuras de clientes, documentos ni las tasas almacenadas.
