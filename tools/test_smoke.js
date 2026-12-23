// Prueba de humo: el respaldo de ejemplo debe cargarse y calcular el equivalente CUP con sus funciones reales.
const fs = require('fs'), vm = require('vm'), assert = require('assert');
const src = fs.readFileSync(__dirname + '/../app/src/main/assets/app.js', 'utf8');
const backup = JSON.parse(fs.readFileSync(__dirname + '/fixtures/respaldo-ejemplo.json', 'utf8'));
assert.strictEqual(backup.app, 'SolarFactura');
assert.ok(Array.isArray(backup.data.docs) && backup.data.docs.length > 0, 'el respaldo debe tener facturas');
function grab(name) {
  const i = src.indexOf('function ' + name + '(');
  assert.ok(i >= 0, 'falta ' + name);
  const rest = src.slice(i + 8);
  const m = rest.search(/\n(function |const |let |window\.|\/\*)/);
  return src.slice(i, i + 8 + (m < 0 ? rest.length : m));
}
const names = ['fxSourceKey', 'fxSourceData', 'fxRates', 'fxRate', 'fxSourceLabel', 'invoiceCupInfo'];
const ctx = { S: backup.data, Number, Math, String, Array, Object, JSON, console, Date, today: () => '2026-01-01' };
ctx.docCur = d => d.currencyCode || 'USD';
vm.createContext(ctx);
vm.runInContext(names.map(grab).join('\n') + '\nthis.invoiceCupInfo=invoiceCupInfo;', ctx);
const info = ctx.invoiceCupInfo(backup.data.docs[0], 100);
assert.ok(info && Math.round(info.value) === 40000, 'el equivalente CUP del ejemplo debe ser 40000, fue ' + JSON.stringify(info));
console.log('OK prueba de humo: respaldo de ejemplo cargado y equivalente calculado.');
