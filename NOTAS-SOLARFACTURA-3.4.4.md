# SolarFactura 3.4.4 — Corrección de exportación PDF

## Cambio único
- La exportación PDF ahora recibe y renderiza exclusivamente el contenido del documento (`.inv`) en un WebView aislado.
- Se excluyen encabezado de la aplicación, alertas, controles, navegación y panel privado de rentabilidad.
- Se conserva el contenido del presupuesto o factura, incluidos logo, conceptos, importes, equivalencias, notas, datos de pago y firmas.
- Se mantiene el flujo nativo para guardar o compartir el PDF.

## Fuera de alcance
No se modificaron cálculos, datos, diseño general, identidad, notificaciones, respaldos, restauración ni sincronización.

## Verificación
Se ejecutaron comprobaciones estáticas y pruebas automatizadas del proyecto. No se realizó compilación Android ni prueba en dispositivo físico en esta entrega.
