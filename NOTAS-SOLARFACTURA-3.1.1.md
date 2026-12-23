# SolarFactura 3.1.1 · Simplificación de opciones

## Objetivo
Reducir la cantidad de acciones visibles en las pantallas de inicio y Proyectos y operaciones sin retirar módulos ni cambiar el flujo de trabajo existente.

## Cambios
- En Inicio quedan como accesos directos principales Factura y Presupuesto; Proyecto, Gasto y Orden pasan a «Más accesos».
- Los indicadores secundarios del panel se agrupan en «Ver más indicadores».
- En Proyectos y operaciones se priorizan Proyectos, Inventario, Compras minoristas y Órdenes de trabajo.
- Productos y servicios, Tiendas y proveedores, Herramientas, Garantías y mantenimiento y Dimensionamiento quedan agrupados en «Más herramientas y catálogos».
- Los grupos se abren bajo demanda y conservan el acceso a todas las funciones.
- No se cambia el modelo de datos, el almacenamiento `sf2`, el identificador `com.solarfactura.app` ni la lógica de negocio.

## Compatibilidad
- `applicationId`: `com.solarfactura.app` (sin cambios).
- Almacenamiento local: `sf2` (sin cambios).
- `versionCode`: 33; `versionName`: 3.1.1.
- Actualización aditiva de interfaz.

## Validación
La entrega requiere validación automática del JavaScript y pruebas de regresión del proyecto. No se considera APK compilada hasta que GitHub Actions produzca el artefacto.
