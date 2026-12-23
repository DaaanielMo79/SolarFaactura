# SolarFactura 3.3.4 — Corrección de generación PDF

- Corrige el fallo Kotlin de `LayoutResultCallback` y `WriteResultCallback`: ya no se intenta instanciar callbacks internos de `PrintDocumentAdapter`.
- El PDF se renderiza directamente desde el contenido visible del WebView mediante `PdfDocument`, en páginas A4.
- Se conserva la acción **Guardar / enviar PDF**, que abre el selector nativo para guardar o compartir el archivo.
- No se vuelve a mostrar el diálogo de impresión desde esa acción.
- Se conserva `applicationId = com.solarfactura.app`, almacenamiento local y proveedor `FileProvider`.
- `versionCode = 48`; `versionName = 3.3.4`.

**Validación pendiente:** ejecutar el workflow de GitHub Actions y probar en un dispositivo Android la generación de facturas y presupuestos de varias páginas, así como el guardado y el envío del PDF. Esta entrega es el código fuente ZIP, no un APK compilado.
