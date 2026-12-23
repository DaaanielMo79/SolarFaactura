# SolarFactura 3.4.6

## Exportación de documentos
- Se habilita la exportación PDF y JPG únicamente para facturas.
- La exportación está disponible para facturas pagadas, pendientes e históricas, incluidas las facturas de períodos archivados que se abren en modo de solo lectura.
- Los presupuestos no muestran controles de exportación y el bridge nativo rechaza documentos cuyo encabezado sea PRESUPUESTO.
- El JPG se genera a partir del PDF final mediante PdfRenderer: se crea un archivo JPG independiente por cada página, con calidad JPEG 94 y resolución 2.5x.
- Se conserva el contenido comercial de la factura. Antes de exportar se eliminan controles de interfaz, elementos marcados noprint, controles de formulario y bloques privados de rentabilidad.
- PDF y JPG se entregan mediante el selector nativo de Android para guardar o compartir.

## Compatibilidad y protección de datos
- Se conserva applicationId, configuración de firma, almacenamiento, respaldos y sincronización.
- Se actualizan versionCode a 53 y versionName a 3.4.6; VERSION.txt y el nombre del artefacto GitHub Actions quedan sincronizados.
- Se amplía la suite estática de exportación para comprobar la exclusividad de facturas, limpieza de datos privados, generación de JPG por página y coherencia de versión.

## Verificación
- Pruebas JavaScript y pruebas automatizadas del repositorio ejecutadas localmente.
- La compilación Android y la validación visual de PDF/JPG en un dispositivo requieren GitHub Actions o un entorno Android/Gradle; no se declaran como verificadas localmente.
