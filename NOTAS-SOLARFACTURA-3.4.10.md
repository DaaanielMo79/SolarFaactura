# SolarFactura 3.4.10 — PdfPrinter en Java

- `PdfPrinter` (puente al motor de impresión de Android) se reescribe en Java en lugar de Kotlin, para evitar cualquier problema de compilación con la visibilidad de paquete y la firma de los métodos sobrescritos.
- Resto igual que 3.4.9 (hoja carta, anti-blanco, WhatsApp directo, menú flotante y selector de clientes). Versión 3.4.10 (versionCode 57).
- Verificación: pruebas JS/estáticas. No se pudo compilar Android aquí; si GitHub Actions vuelve a fallar, hace falta el texto del error del paso «Compilar APK».
