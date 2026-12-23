# SolarFactura 1.2.0 — corrección de restauración

## Cambios
- La restauración acepta respaldos antiguos con datos en la raíz y respaldos con envoltorio `{ app, schemaVersion, exportedAt, data }`.
- Se valida que existan `biz`, `clients`, `items` y `docs` antes de modificar los datos locales.
- Los errores de lectura, cancelación y formato ahora muestran avisos visibles.
- El selector de restauración solicita archivos JSON y conserva el permiso de lectura durante la selección.
- `versionCode` actualizado a 3 y `versionName` a 1.2.0.

## Prueba realizada
Se ejecutó el manejador JavaScript de restauración con el archivo `solarfactura-respaldo-20261125-1059.json` proporcionado para esta incidencia. La prueba leyó correctamente 4 clientes, 23 artículos y 3 documentos. También se validó la sintaxis JavaScript y el XML del manifiesto Android.

## Compilar
Abrir la carpeta `SolarFactura-GH` en Android Studio, usar JDK 17 y Gradle 8.7, sincronizar y ejecutar **Build > Build Bundle(s) / APK(s) > Build APK(s)**. El APK debug se genera en `app/build/outputs/apk/debug/app-debug.apk`.

La compilación no se ejecutó en el entorno de preparación porque aquí no están instalados Android SDK ni Gradle. No instalar encima de una versión existente hasta comprobar que su firma coincide con `app/debug.keystore` de este proyecto.
