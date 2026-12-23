# SolarFactura 3.3.5 — Equivalente de moneda discreto en factura

- Se conserva el total principal en la moneda original con mayor jerarquía visual.
- El equivalente en CUP (o USD cuando la factura está emitida en CUP) aparece debajo, en tamaño menor y gris.
- Se añade una línea secundaria discreta con el factor aplicado, la fuente elegida (El Toque o Mi tasa) y la fecha/hora registrada en la referencia de la factura.
- La línea usa exclusivamente la referencia histórica guardada en el documento; no consulta una tasa nueva para modificar facturas anteriores.
- Se conserva el mismo marcado dentro de la vista imprimible/PDF.
- Se mantiene `applicationId = com.solarfactura.app`, almacenamiento `sf2`, Google Drive y el flujo PDF de 3.3.4.

**Validación:** `node --check` y pruebas de conversión, regresión y respaldo. La compilación Android y la revisión visual del PDF deben ejecutarse con GitHub Actions y probarse en un dispositivo.
- Al marcar una factura como pagada, la tasa de cobro seleccionada se guarda en `paidFxReference` y no reemplaza la tasa de emisión (`fxReference`). Así el equivalente impreso permanece estable aunque el usuario elija otra referencia para el cobro.
