# SolarFactura Premium 2.7.2 — Gestión de períodos accesible

## Cambios
- Se crea un acceso destacado a Gestión de períodos en la pantalla principal de Ventas.
- Se elimina el botón de nuevo período de la pantalla de listado de facturas para evitar saturación.
- El historial permite abrir documentos archivados en modo de solo lectura e imprimir/exportar cada factura o presupuesto a PDF.
- Se impide archivar dos veces el mismo identificador de período y reutilizar nombres de períodos archivados.
- Se verifica la escritura de la copia previa y del nuevo estado antes de confirmar el cambio de período. Si falla, se intenta restaurar el almacenamiento anterior y se cancela la operación.
- Se conserva el esquema de datos `sf2`, la numeración independiente F/P, los cobros archivados y los catálogos maestros.

## Estado de validación
- Se revisó la estructura del proyecto y se validó la integridad del paquete ZIP.
- Se realizará comprobación de sintaxis JavaScript y revisión de cambios antes de compilar.
- La compilación Android y las pruebas en dispositivo quedan pendientes de autorización del usuario; no se ejecutan en esta entrega porque el usuario pidió ser notificado antes de compilar.
