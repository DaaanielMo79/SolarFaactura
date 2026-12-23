# SolarFactura 2.0 — propuesta de evolución

## Dirección visual
- Identidad Premium empresarial: azul marino, blanco y azul eléctrico.
- Jerarquía visual clara, tarjetas limpias, controles cómodos y navegación adaptable.
- Mantener contraste, legibilidad y compatibilidad con pantallas Android pequeñas.

## Principio de continuidad
- Conservar `applicationId`: `com.solarfactura.app`.
- Mantener los datos actuales y la compatibilidad con copias JSON anteriores.
- No publicar una actualización hasta verificar firma, actualización sobre instalación existente y restauración.
- Mantener una copia de seguridad previa a toda restauración.

## Módulos previstos
1. **Inicio:** resumen de ventas, documentos pendientes, actividad reciente y accesos rápidos.
2. **Clientes:** ficha completa, historial de documentos, saldos y búsqueda.
3. **Inventario:** código/SKU, costo, precio, existencias, movimientos y alertas de stock.
4. **Documentos:** presupuestos, facturas, conversión de presupuesto, estados y numeración configurable.
5. **Rentabilidad:** costo y utilidad por documento, con información interna que no aparece en el PDF del cliente.
6. **PDF:** plantilla profesional con logo, datos fiscales, firma, términos, garantía y datos de pago.
7. **Estadísticas:** ventas, cobros, utilidad y comparativas por período.
8. **Respaldo:** exportación, importación validada, recuperación previa, diagnóstico y Drive por cuenta individual.
9. **Preferencias:** moneda, impuestos, identidad comercial, tema y configuración por instalación.

## Secuencia y criterios de aceptación
- **Fase A — integridad:** probar importación de respaldo antiguo (datos en raíz) y nuevo (objeto `data`), verificar cantidades y conservar datos locales.
- **Fase B — interfaz:** renovar todas las pantallas y navegación sin alterar el modelo de datos.
- **Fase C — operaciones:** completar inventario, clientes, facturación y rentabilidad; validar cálculos con casos reales.
- **Fase D — documentos y Drive:** revisar PDF, compartir y autorización de Drive separada por usuario.
- **Fase E — publicación:** probar actualización sin desinstalar, firma, APK, reinstalación y restauración en un dispositivo de prueba.

## Alcance de este paquete
Este paquete es una iteración de transición 1.3.0: aplica la paleta Premium inicial, endurece la restauración y documenta la hoja de ruta. No declara implementados todavía todos los módulos previstos para 2.0.
