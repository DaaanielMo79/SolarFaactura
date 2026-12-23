const fs = require('fs');
const vm = require('vm');
const assert = (v, m) => { if (!v) throw new Error(m); };
const src = fs.readFileSync('app/src/main/assets/app.js', 'utf8');
assert(src.includes('STORAGE_RECOVERY_REQUIRED=true'), 'Un JSON local ilegible debe activar el bloqueo de recuperación');
assert(src.includes('if(STORAGE_RECOVERY_REQUIRED)'), 'El guardado debe respetar el bloqueo de recuperación');
assert(src.includes("STORAGE_RECOVERY_REQUIRED=false;STORAGE_LOAD_ERROR='';qa=0"), 'Una restauración verificada debe liberar el bloqueo');
assert(src.includes('Protección de datos activada'), 'La interfaz debe explicar el bloqueo y ofrecer restauración');

const start = src.indexOf('let qa=0;const save=');
const end = src.indexOf('\nconst auditEvent=', start);
assert(start >= 0 && end > start, 'No se encontró la función save');
const snippet = src.slice(start, end) + '\nthis.save=save;';
let writes = 0, syncs = 0;
const ctx = {
  STORAGE_RECOVERY_REQUIRED: true, qa: 0, stm: null, abt: null, S: { docs: [] },
  localStorage: { setItem(){ writes++; }, getItem(){ return null; } },
  window: { Android: { sync(){ syncs++; } } }, Android: { sync(){ syncs++; } },
  sy: () => true, clearTimeout(){}, setTimeout(fn){ return 1; }, autoBackupRun(){}, alert(){},
};
vm.createContext(ctx); vm.runInContext(snippet, ctx);
assert(ctx.save() === false && writes === 0 && syncs === 0, 'Con datos locales corruptos no se debe guardar ni sincronizar el estado vacío');
ctx.STORAGE_RECOVERY_REQUIRED = false;
ctx.localStorage = { value: null, setItem(k,v){ this.value=v; writes++; }, getItem(){ return this.value; } };
assert(ctx.save() === true && writes === 1, 'Con almacenamiento válido debe guardarse y verificarse el estado');
console.log('OK: bloqueo ante datos locales ilegibles, protección contra sobrescritura y guardado verificado.');
