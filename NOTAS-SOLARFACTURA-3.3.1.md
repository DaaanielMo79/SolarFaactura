# SolarFactura 3.3.1 — Versión que compila (estado intermedio)

Motivo: la compilación de GitHub de la 3.3.0 falló en el código Kotlin nuevo (error de compilación en MainActivity.kt; el log completo no se revisó todavía).

## Incluye
- Todas las mejoras de JavaScript de la 3.2.x y 3.3.0: corrección de tasas asignables, alertas en todos los módulos, etiquetas limpias, control de variación de tasas en el código de la página (sin fuente de respaldo nativa).
- `app.css`, `app.js` y `vendor/qrcode.js` separados de `index.html`.
- Pruebas de humo con respaldo de ejemplo en el CI.

## Pospuesto (no está en esta versión)
- Respaldo automático diario con carpeta elegible (requiere código nativo).
- Botón de envío de PDF con diálogo de impresión (requiere código nativo).
- Fuente de respaldo para tasas (requiere código nativo).
- targetSdk/compileSdk 35: vuelve a 34 para no activar el diseño de borde a borde de Android 15 sin el código de márgenes.
