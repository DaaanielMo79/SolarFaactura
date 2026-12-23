# SolarFactura 3.1.0 · Evolución integral en cuatro etapas

## Etapa 1 · Integridad y protección de datos
- Al eliminar una factura que ya descontó inventario, se revierte el movimiento de existencias y se registra el movimiento compensatorio.
- Al guardar una factura existente que tenía un descuento de inventario, se revierte el ciclo anterior y se aplica de nuevo según las líneas y el estado actualizados. Esto evita dejar cantidades antiguas al editar una factura pagada.
- La reversión admite también facturas antiguas con marca `stockApplied` y movimientos asociados sin identificador de ciclo.
- Los proyectos con compras, gastos, facturas, órdenes o garantías vinculadas ya no se pueden eliminar accidentalmente; se conserva su historial y se recomienda cambiar su estado.
- La combinación de respaldos ya no sobrescribe silenciosamente un registro local con una copia más antigua. Solo acepta la versión remota si tiene una marca temporal demostrablemente más reciente; informa los conflictos conservados localmente.

## Etapa 2 · Finanzas, compras y proveedores
- La rentabilidad por proyecto incorpora facturas y cobros de períodos archivados, además del período activo.
- La ficha resumida del proyecto separa importes facturados y cobrados y conserva los resultados por moneda.
- Los informes de rentabilidad permiten consultar el conjunto histórico al seleccionar «Todo», incluyendo documentos y cobros archivados.
- Los costos adicionales de una compra minorista se distribuyen proporcionalmente entre sus líneas para registrar un costo unitario puesto en almacén más realista en el historial de precios.
- El directorio de tiendas y proveedores muestra cantidad de compras, última fecha y totales separados por moneda.
- Los gastos se pueden editar y eliminar dejando constancia de la corrección en auditoría.

## Etapa 3 · Operación y posventa
- Nuevo módulo de órdenes de trabajo con proyecto, tarea, técnico responsable, fecha, prioridad, estado y notas de resultado.
- Las órdenes se conservan en respaldos exactos y combinados.
- El registro de garantías y servicios permite editar y eliminar registros con auditoría.

## Etapa 4 · Panel y experiencia de uso
- El panel principal muestra órdenes activas y alerta de órdenes atrasadas.
- Se añade acceso rápido a órdenes de trabajo.
- Las existencias en cero o negativas ahora también se consideran alertas de inventario bajo.
- Se conserva la navegación por los espacios de trabajo existentes.

## Compatibilidad
- `applicationId`: `com.solarfactura.app` (sin cambios).
- Almacenamiento local: `sf2` (sin cambios).
- `versionCode`: 32; `versionName`: 3.1.0.
- Se mantienen las estructuras existentes y se añade la colección `workOrders` de forma aditiva.

## Límites conocidos de esta entrega
- Las órdenes de trabajo son un registro operativo local; no incluyen todavía sincronización multiusuario en tiempo real, firma de técnicos ni adjuntos fotográficos propios.
- La rentabilidad por proyecto sigue siendo estimada y no equivale a contabilidad formal; las monedas se mantienen separadas.
- La asignación/reserva de stock a proyectos y las devoluciones a tiendas todavía requieren una fase posterior.
- Esta entrega está preparada para compilarse por GitHub Actions. No se ha generado una APK en este paso.
