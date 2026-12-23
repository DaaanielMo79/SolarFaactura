# SolarFactura 3.3.0 — Respaldos, PDF, fuentes de tasa y mantenimiento

## Nuevo
- **Respaldo automático diario**: una copia por día (se actualiza al cambiar datos, con espera de 1 min) y se conservan las últimas 7. Elige una carpeta (Archivos, Google Drive…) para que sobreviva a desinstalar la app. Si la carpeta deja de estar disponible, se guarda en la memoria de la app y avisa en «Correcciones necesarias».
- **Aviso de respaldo**: si hace más de 3 días de la última copia, aparece en el panel de notificaciones con botón «Respaldar ahora».
- **Guardar / enviar PDF**: abre el diálogo de impresión de Android con «Guardar como PDF», para luego compartirlo por WhatsApp desde Archivos. No adjunta el PDF directamente (ver limitaciones).
- **Fuente de respaldo de tasas**: si El Toque no responde, la app prueba una dirección https que tú configures (JSON o texto «1 USD = X CUP»).
- **Control de variación**: una tasa que cambie más de 35 % frente a la anterior no se acepta automáticamente, para evitar lecturas erróneas.

## Mantenimiento
- Android 15: `targetSdk` y `compileSdk` 35, con márgenes para las barras del sistema.
- Firma de release: usa la misma firma de depuración del repositorio, así cada versión se instala encima sin perder datos.
- `index.html` dividido en `app.css`, `app.js` y `vendor/qrcode.js`. El comportamiento no cambia; la lógica sigue en un solo archivo `app.js`.
- Pruebas: nueva prueba de humo con respaldo de ejemplo anonimizado (`tools/fixtures/`). El CI ejecuta todas las pruebas.

## Limitaciones honestas
- El PDF no se adjunta automáticamente: pasa por el diálogo de impresión.
- No compilé el APK ni probé el código Kotlin en un teléfono o emulador; aquí no hay Gradle. Revisa el primer build de GitHub Actions.
- La firma usa la clave de depuración, cuya contraseña («android») está en el repositorio. Para publicar en Google Play, crea una clave privada de release y guárdala fuera del repositorio.
- No dividí la lógica en varios módulos: las funciones se llaman desde atributos `onclick` y comparten variables globales, así que separarlas requiere una refactorización mayor, aparte.
