# SolarFactura 3.0.1

## Compras minoristas: correcciones y proveedores
- Se añadió la acción **Eliminar compra** en cada registro del historial.
- Antes de eliminar, se solicita confirmación y se explica el efecto sobre existencias o costos del proyecto.
- Si la compra había aumentado el inventario, se revierten las cantidades correspondientes. Si esas unidades ya se consumieron, el saldo puede quedar negativo para conservar la trazabilidad de la corrección.
- Se eliminan los movimientos de inventario y las entradas del comparador de precios vinculados a esa compra.
- La eliminación queda anotada en la auditoría.
- En el formulario de compras se añadió **Registrar tienda**, que abre el registro de proveedores sin abandonar la compra en curso. Al guardar, la nueva tienda queda seleccionada automáticamente.
- Se mantiene el directorio general de **Tiendas y proveedores**, con nombre, tipo, teléfono, correo, dirección y notas.

## Compatibilidad
- Se conserva `applicationId`: `com.solarfactura.app`.
- Se conserva el almacenamiento local `sf2` y la estructura de respaldo existente; no se requiere migración de datos.
- Versión Android: 3.0.1 (versionCode 31).

## Validación
- `tools/check_frontend.py`
- `node --check` del JavaScript extraído
- `tools/test_regressions.js`, incluyendo reversión de stock e higiene del historial al eliminar compras.
- La compilación Android debe ejecutarse mediante GitHub Actions; este entorno no dispone de Gradle Wrapper completo.
