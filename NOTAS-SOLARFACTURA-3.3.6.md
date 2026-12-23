# SolarFactura 3.3.6 — Equivalencia limpia y corrección de tasas

- La factura muestra únicamente el importe equivalente en la moneda alterna, en estilo secundario gris. Se eliminan textos «referencial», fuente, factor y fecha de la salida impresa.
- En la vista de cada factura se incorpora «Corregir tasa de cambio». Permite elegir El Toque, Mi tasa guardada en Centro de Finanzas o introducir una tasa manual.
- La corrección actualiza solo la referencia usada para calcular el equivalente; no modifica precios, cantidades, total original, pagos ni historial de cobros.
- Las notificaciones quedan más compactas y discretas, manteniendo el desplegable y todas sus alertas.
- Se conserva applicationId, almacenamiento, respaldos, Google Drive y flujo de PDF.

Validar con pruebas JS y compilación GitHub Actions; revisar visualmente PDF e instalación sobre versión anterior.
