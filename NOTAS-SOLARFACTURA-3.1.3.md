# SolarFactura 3.1.3 · Google Drive y sincronización

- Se traslada la gestión de respaldo/sincronización desde Configuración a Finanzas → Sincronización y respaldos.
- Se incorpora una pantalla dedicada para autorizar la cuenta Google, sincronizar ahora, activar/desactivar sincronización automática y restaurar desde Drive.
- Se solicita el permiso de correo de Google para mostrar la cuenta autorizada; el correo se conserva en preferencias privadas de Android.
- La sincronización directa usa el espacio privado `appDataFolder` de la cuenta autorizada.
- Se mantiene el respaldo manual/local y la restauración exacta o combinada.
- Se conserva `applicationId = com.solarfactura.app` y el almacenamiento local `sf2`.

## Requisito externo antes de distribuir
El propietario debe configurar en Google Cloud el cliente OAuth Android con el paquete `com.solarfactura.app` y el SHA-1 de la firma de cada variante APK. La pantalla de autorización depende de esa configuración y de la publicación/estado de consentimiento OAuth.
