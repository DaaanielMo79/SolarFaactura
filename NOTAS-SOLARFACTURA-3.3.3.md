# SolarFactura 3.3.3 — PDF directo y conexión Google simplificada

## Cambios
- Eliminado el botón duplicado «Imprimir / PDF» de la vista de documentos.
- «Guardar / enviar PDF» genera un PDF desde el documento visible mediante WebView PrintDocumentAdapter y abre el selector Android para compartir/guardar como archivo PDF, sin abrir el diálogo de impresión.
- Se incorpora FileProvider con acceso limitado a los PDF temporales de caché.
- Se conserva la integración Google Identity existente: el usuario solo elige su cuenta y concede permiso; no necesita configurar Google Cloud.
- Se incrementa versionCode a 47 y versionName a 3.3.3.
- Se conserva applicationId com.solarfactura.app, almacenamiento sf2 y el keystore debug incluido para mantener la misma firma de las compilaciones de este proyecto.

## Requisito externo para Google Drive
La autorización no puede activarse únicamente modificando el ZIP. El propietario/desarrollador debe configurar una sola vez Google Cloud: habilitar Drive API, configurar pantalla OAuth/usuarios de prueba y registrar cliente Android con paquete `com.solarfactura.app` y SHA-1 del certificado de firma. El proyecto incluye diagnóstico de paquete y SHA-1 en Android. La cuenta de cada usuario se selecciona en el flujo oficial de Google y sus archivos quedan en `drive.appdata`.

SHA-1 del keystore incluido (verificable con el workflow): se imprime durante cada compilación en GitHub Actions. No distribuir ni cambiar el keystore entre versiones.

## Verificación
Pruebas JavaScript y regresión ejecutadas en el entorno de preparación. La compilación Android requiere GitHub Actions; el PDF debe validarse en un dispositivo Android después de compilar. La conexión Google requiere terminar la configuración del proyecto Cloud y probar con una cuenta real.
