# SolarFactura 3.1.4 · Presentación profesional del equivalente en CUP

- El importe principal conserva mayor jerarquía visual, con tipografía más legible y oscura.
- El equivalente referencial en CUP permanece debajo, en tamaño menor y gris discreto.
- Las facturas denominadas en CUP no repiten el mismo importe como una conversión redundante.
- Para facturas en otras monedas se conserva la referencia de tasa guardada en la factura (`fxReference` o `fxSnapshot`), incluida su fuente y fecha.
- Se mantiene el comportamiento de pantalla y PDF/impresión mediante las mismas clases de factura.
- No se modifican `applicationId`, `sf2`, estructura de datos ni el sistema Google Drive.
