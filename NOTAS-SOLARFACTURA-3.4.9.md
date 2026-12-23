# SolarFactura 3.4.9 — Menú flotante tipo cristal y selector de clientes

## Cambios
- Menú inferior: barra flotante en forma de píldora con efecto cristal (desenfoque y transparencia), iconos de línea (Inicio, Ventas, Proyectos, Finanzas, Sistema) y pestaña activa resaltada en azul claro con el icono y el texto del color de la marca.
- El contenido de la app tiene más espacio inferior para que la barra no tape botones ni totales.
- Selector de clientes: ahora es una tarjeta con inicial, nombre y teléfono. Al tocarla se abre una hoja desde abajo con buscador por nombre/teléfono y marca ✓ en el cliente elegido. Se usa en facturas, proyectos y mantenimiento («Sin asignar» donde aplica). El botón Atrás de Android cierra la hoja.
- Sin cambios en datos, respaldos, firma ni PDF/WhatsApp. Versión 3.4.9 (versionCode 56).

## Verificación
- Pruebas JS/estáticas ejecutadas y lógica del selector probada con un DOM mínimo. No se compiló Android ni se vio en pantalla: revisar en el teléfono el aspecto del menú (con modo claro) y el selector.
