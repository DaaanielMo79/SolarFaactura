# SolarFactura Premium 2.7.1 — Nuevo período de facturación

- Se añade la acción Nuevo período de facturación en Ventas > Facturas.
- Antes de iniciar, el usuario elige el nombre del período y confirma el archivo.
- Facturas, presupuestos y cobros asociados se archivan juntos; se limpian solamente las listas activas de documentos y cobros.
- La numeración vuelve a F-0001 y P-0001.
- Clientes, productos, servicios, proveedores, gastos, proyectos, configuración e historial de auditoría se conservan.
- Se añade Historial de períodos con resumen y consulta de documentos archivados.
- Los períodos archivados se incluyen en exportaciones y restauraciones JSON.
- Se crea una copia previa local antes de cambiar el período.

## Precauciones
- La función no elimina ni modifica facturas archivadas.
- No se ha probado la compilación APK ni la restauración en un dispositivo Android en este entorno.
- Se recomienda exportar un respaldo externo antes de iniciar el primer período.
