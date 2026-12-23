# SolarFactura 3.4.7 — PDF en blanco corregido + envío directo a WhatsApp

## Causa del PDF en blanco (3.4.4 a 3.4.6)
- El WebView de exportación se creaba `INVISIBLE` y con 1 px de alto; Chromium no pinta un WebView invisible, así que `view.draw(canvas)` copiaba páginas vacías.
- Las pruebas solo comprobaban texto del código; ninguna renderizaba el PDF, por eso nunca detectaron el problema.

## Cambios
- Motor principal: el motor de impresión de Android (`PdfPrinter`, paquete `android.print`) genera un PDF vectorial A4 con paginación real. WebView `VISIBLE` fuera de pantalla.
- Plan B automático: dibujo en `PdfDocument` con el WebView a la altura completa del contenido.
- Control anti-blanco: antes de compartir se renderiza el PDF y se comprueba que tenga contenido; si sale vacío no se comparte y se muestra un aviso.
- Documento exportado: tema claro forzado, `@page` A4 con márgenes por página y colores de impresión exactos.
- WhatsApp directo: si el cliente de la factura tiene teléfono válido, aparecen «WhatsApp · PDF» y «WhatsApp · JPG», que abren su chat con el archivo adjunto (WhatsApp o WhatsApp Business). Números de 8 cifras reciben prefijo 53. Si WhatsApp no está instalado se abre el selector normal. «Guardar PDF/JPG» se conserva.
- `<queries>` en el manifest para detectar WhatsApp en Android 11+.
- Versión 3.4.7 (versionCode 54). `applicationId`, firma y almacenamiento sin cambios.

## Verificación
- Pruebas JS y estáticas ejecutadas (OK). No se compiló Android ni se probó en teléfono: compilar con GitHub Actions y validar visualmente una factura (PDF, JPG y WhatsApp).
