# SolarFactura 3.4.11 — Corrige «Type android.print.PdfPrinter is defined multiple times»

- Causa: en el repositorio convivían `PdfPrinter.kt` (3.4.7 a 3.4.9) y `PdfPrinter.java` (3.4.10). Subir archivos por la web de GitHub no borra los viejos, y Gradle compilaba la clase dos veces.
- Solución: `PdfPrinter.java` es la única implementación y `PdfPrinter.kt` queda sin código (comentario y `package`). Al subir este ZIP, el archivo viejo se reemplaza por el vacío y no hay duplicado.
- Opcional: borrar `app/src/main/java/android/print/PdfPrinter.kt` del repositorio; no es necesario.
- Una prueba nueva impide que `PdfPrinter.kt` vuelva a tener código.
- Resto igual que 3.4.10. Versión 3.4.11 (versionCode 58).
