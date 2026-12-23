# SolarFactura 3.4.1 — Notificaciones más minimalistas

## Cambios aplicados
- Se simplificó la cabecera de notificaciones: ahora muestra «Alertas», un indicador visual y el número de avisos.
- Se conserva la indicación de importancia mediante niveles visuales: rojo para correcciones necesarias, ámbar para atención/inventario y azul para avisos informativos.
- Se redujeron espacios, tamaños y peso visual de la lista desplegada; las acciones siguen disponibles.
- Se mantiene el desplegado/plegado y se conserva el estado abierto durante la sesión.

## Alcance y protección
- Cambio visual; no se modificó la generación ni las condiciones de ninguna alerta.
- No se modificaron las funciones ni opciones de respaldo, restauración o sincronización.
- No se alteraron facturas, clientes, proyectos, compras, tasas ni datos guardados.

## Pruebas
- `node --check app/src/main/assets/app.js`
- `python3 tools/check_frontend.py`
- Pruebas de humo, regresiones, divisas, operaciones y recuperación histórica.

No se ejecutó compilación Android ni prueba en dispositivo físico.
