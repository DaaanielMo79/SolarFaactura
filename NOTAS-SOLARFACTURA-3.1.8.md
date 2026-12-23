# SolarFactura 3.1.8 — Corrección de equivalencia USD/CUP

- Rechaza tasas USD/CUP iguales o inferiores a 1 para impedir conversiones falsas 1:1.
- Si una factura contiene una referencia congelada inválida, no la utiliza para calcular el equivalente.
- La consulta de El Toque examina candidatos numéricos y descarta falsos valores 1 CUP; no marca como válida una respuesta sin tasa USD/CUP superior a 1.
- Si no hay una tasa válida, la equivalencia no se muestra en lugar de imprimir un valor engañoso.
- Conserva el diseño, las monedas originales, el almacenamiento sf2 y la identidad Android existente.

La tasa es referencial. Debe actualizarse desde Finanzas → Centro de divisas y verificarse en un dispositivo con conexión.
