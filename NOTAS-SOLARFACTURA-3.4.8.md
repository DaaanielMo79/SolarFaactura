# SolarFactura 3.4.8 — PDF y JPG en hoja carta

## Cambios
- El PDF se genera en hoja carta (8,5 x 11 in) tanto con el motor de impresión (método principal) como con el plan B (612 x 792 pt).
- El documento exportado mide 816 px de ancho (carta a 96 ppp) con márgenes laterales de 56 px y 10 mm arriba y abajo en cada página.
- Se conserva la estructura de la factura: encabezado, cliente, conceptos, totales, notas, datos de pago, QR y firmas.
- Los bloques de la factura (totales, notas, pago, QR, firmas) no se parten entre páginas y los títulos no quedan solos al final de una hoja; las filas de conceptos tampoco se cortan.
- Los JPG salen en carta, uno por página, generados desde el PDF final.
- Se mantiene el control anti-blanco y el envío directo a WhatsApp de 3.4.7.
- Versión 3.4.8 (versionCode 55). `applicationId`, firma y almacenamiento sin cambios.

## Verificación
- Pruebas JS y estáticas ejecutadas. No se compiló Android ni se probó en teléfono: compilar con GitHub Actions y revisar una factura corta, una de varias páginas y una con logo grande.
- En el plan B (poco probable) los bloques se cortan por altura de página, sin respetar saltos de bloque.
