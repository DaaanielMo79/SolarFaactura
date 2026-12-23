# SolarFactura Premium 3.1.2

Aplicación Android de facturación y gestión para empresas instaladoras fotovoltaicas. Esta versión evoluciona las áreas de protección de datos, finanzas, compras minoristas, proyectos, órdenes de trabajo y panel operativo sin cambiar el identificador Android ni el almacenamiento local.

## Correcciones 3.1.2
- Corregido el bloqueo al convertir un presupuesto en factura: se mantiene disponible el origen de tasas durante toda la operación, también cuando la factura conserva la moneda original.
- La conversión en la misma moneda registra un factor neutro y no exige tasas innecesarias.
- El acceso a la configuración de tasas queda en Finanzas → Centro de divisas; se retira de Ajustes.
- Los avisos de tasas faltantes indican la ruta correcta dentro de Finanzas.

## Base funcional 3.1.0
- Reversión de inventario al eliminar o modificar facturas que ya habían descontado existencias.
- Rentabilidad por proyecto con facturas y cobros de períodos archivados, separados por moneda.
- Combinación de respaldos con protección de conflictos: una copia antigua no sustituye silenciosamente un registro local más reciente.
- Costos adicionales de compras minoristas distribuidos proporcionalmente en el historial de costo unitario.
- Directorio de proveedores con historial de compras y totales por moneda.
- Edición de gastos y auditoría de correcciones.
- Órdenes de trabajo con proyecto, técnico, fecha, prioridad y estado.
- Edición y eliminación auditada de registros de garantías y servicios.
- Panel con órdenes atrasadas y alertas de inventario en cero o negativo.

## Compilar con GitHub Actions
1. Sube el contenido de esta carpeta a la raíz del repositorio de GitHub (`.github/`, `app/`, `gradle/`, `tools/`, `build.gradle.kts` y `settings.gradle.kts`).
2. Abre **Actions** y ejecuta **SolarFactura 3.1.2 · Build APK** con **Run workflow**, o sube los cambios a `main`.
3. Descarga el artefacto `SolarFactura-apk` cuando el trabajo termine correctamente.

El flujo comprueba la sintaxis del frontend y ejecuta pruebas de regresión antes de compilar una APK `debug`. Esta no es una APK `release` firmada para distribución pública.

## Compatibilidad y respaldo
- Se conserva `applicationId`: `com.solarfactura.app`.
- Se conserva el almacenamiento local `sf2`; no desinstales la versión anterior para actualizar.
- Aunque tengas una copia de seguridad externa, consérvala intacta hasta verificar que la nueva versión funciona correctamente.
- La colección nueva `workOrders` se inicializa de forma compatible con instalaciones anteriores y se incluye en restauración exacta y combinación.
- Los importes de monedas diferentes se mantienen separados. Los resultados de proyectos son estimaciones de gestión, no un cierre contable.

## Límites conocidos
- Las órdenes de trabajo todavía no tienen colaboración multiusuario en tiempo real ni adjuntos propios.
- Todavía no hay reservas automáticas de stock para proyectos ni flujo formal de devoluciones a tiendas.
- La importación OCR requiere revisión humana de los datos extraídos.
