# SolarFactura 3.3.7

- Protección ante datos locales ilegibles: se bloquean guardados y sincronización automática para evitar sobrescribir información con el estado inicial vacío.
- Aviso visible que dirige al módulo de respaldos y restauración.
- Guardado local con verificación de lectura posterior.
- Restauración verificada antes de liberar el bloqueo de recuperación.
- Se conserva compatibilidad estructural con el esquema `sf2`, la firma actual y los respaldos anteriores.
- Auditoría previa a compilación: `AUDITORIA-PRECOMPILACION-3.3.7.md`.
- Compilación Android pendiente; no se declara APK compilada.
