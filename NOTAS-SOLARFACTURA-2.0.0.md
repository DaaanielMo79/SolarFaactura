# SolarFactura 2.0.0 — Renovación Premium

## Implementado
- Identidad visual empresarial azul marino, azul eléctrico y blanco.
- Cabecera dinámica con logo/nombre de empresa y sección activa.
- Navegación inferior optimizada para Android.
- Panel de control renovado con indicadores, accesos rápidos y actividad reciente.
- Directorio de clientes con búsqueda por nombre, teléfono, correo, identificación y dirección.
- Búsqueda de artículos ampliada a nombre, descripción, código y unidad.
- Formularios, tarjetas, controles, estados y documentos con estilo unificado.
- Se conservan facturas, presupuestos, catálogo, dimensionamiento solar, ganancias, firma, PDF/impresión, compartir y ajustes.
- Se conserva el almacenamiento local `sf2` y `applicationId` `com.solarfactura.app`.

## Respaldo
- Importación compatible con estructura envuelta en `data` y formato antiguo en raíz.
- Validación de empresa, clientes, artículos y documentos.
- Copia previa `sf2_pre_restore` antes de restaurar.
- Fusión por ID para conservar registros locales que no estén en el respaldo.
- Manejo de error si no hay espacio para escribir la restauración.

## Versión y precauciones
- applicationId: `com.solarfactura.app` (sin cambios).
- versionCode: 5; versionName: 2.0.0.
- El proyecto conserva el keystore debug incluido. Esto NO garantiza que actualice una instalación firmada con otra clave.
- Antes de instalar: compilar, comparar certificado de firma, probar actualización sin desinstalar y probar importación real.

## Fuera de alcance de esta compilación
- Descuento automático de existencias y movimientos de inventario.
- Sincronización multi-dispositivo en tiempo real.
- Publicación y verificación OAuth de Google Drive para usuarios generales.
Estas funciones requieren desarrollo y pruebas específicas; no se presentan como terminadas.
