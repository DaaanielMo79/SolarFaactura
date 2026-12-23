# SolarFactura 3.3.2 — Funciones nativas restauradas

Corrige los dos errores de compilación de la 3.3.0 (log de GitHub): acceso a `signingInfo` y `signatures` sin `?.`. Ambos están resueltos en `info()`.

## Incluye
- Respaldo automático diario, con carpeta elegible (Archivos, Google Drive…), últimas 7 copias y aviso si tiene más de 3 días.
- Guardar / enviar PDF mediante el diálogo de impresión de Android («Guardar como PDF»).
- Fuente de respaldo para tasas (https) y control de variación de tasas.
- Tarjeta de fuente de respaldo solo visible cuando la app la soporta.

## Pendiente
- targetSdk/compileSdk se quedan en 34. Subirlo a 35 requiere revisar el diseño de borde a borde de Android 15.
- El PDF no se adjunta directamente; pasa por el diálogo de impresión.
