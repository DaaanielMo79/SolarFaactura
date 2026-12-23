const fs = require('fs');
const vm = require('vm');
const html = fs.readFileSync('app/src/main/assets/app.js', 'utf8');
const css = fs.readFileSync('app/src/main/assets/app.css', 'utf8');
function assert(ok, message) { if (!ok) throw new Error(message); }

// Profit calculation regression checks.
const profitStart = html.indexOf('const lnet=');
const profitEnd = html.indexOf('\nconst cn=', profitStart);
assert(profitStart >= 0 && profitEnd > profitStart, 'No se encontraron las funciones de rentabilidad');
const profitContext = { S: { items: [{ id: 'p1', c: 100 }] }, Number, Math };
vm.createContext(profitContext);
vm.runInContext(html.slice(profitStart, profitEnd), profitContext);
let doc = { disc: 0, iva: 0, lines: [{ i: 'p1', q: 3, p: 200, c: 150, costVerified: true }] };
let total = vm.runInContext(`tot(${JSON.stringify(doc)})`, profitContext);
assert(total.G === 150 && total.GValid, 'La ganancia bruta debe ser 150');
doc = { disc: 0, iva: 0, lines: [{ i: 'p1', q: 3, p: 200, c: 0 }] };
total = vm.runInContext(`tot(${JSON.stringify(doc)})`, profitContext);
assert(!total.GValid, 'Un costo no confirmado no debe mostrarse como ganancia fiable');
doc = { disc: 0, iva: 0, lines: [{ i: 'p1', q: 3, p: 200, c: 0, costVerified: true }] };
total = vm.runInContext(`tot(${JSON.stringify(doc)})`, profitContext);
assert(total.G === 600 && total.GValid, 'Un costo cero confirmado debe calcularse como cero');

// Backup exact/merge and validation checks.
const restoreStart = html.indexOf('function migrateInvoiceFxReferences(state)');
const restoreEnd = html.indexOf('\nfunction chooseRestoreMode', restoreStart);
assert(restoreStart >= 0 && restoreEnd > restoreStart, 'No se encontró la función de restauración');
let S = { biz: { name: 'Local' }, clients: [{ id: 'local-c' }], items: [{ id: 'local-i' }], docs: [{ id: 'local-d' }], projects: [], expenses: [], suppliers: [], movements: [], maintenance: [], payments: [], audit: [], fxHistory: [], n: { F: 8, P: 4 } };
const store = {};
const localStorage = { setItem(k, v) { store[k] = v; }, getItem(k) { return store[k] || null; } };
const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); };
const restoreContext = { S, localStorage, Date, Map, Set, JSON, Number, Array, Object, Error, Math, today };
vm.createContext(restoreContext);
vm.runInContext(html.slice(restoreStart, restoreEnd) + ';this.restoreBackup=restoreBackup;', restoreContext);
const backup = { biz: { name: 'Backup' }, clients: [{ id: 'c1' }], items: [{ id: 'i1' }], docs: [{ id: 'd1' }], purchases: [{ id: 'purchase-1', total: 99 }], priceHistory: [{ id: 'price-1' }], tools: [{ id: 'tool-1', name: 'Taladro' }], workOrders: [{ id: 'wo-1', title: 'Montaje' }], n: { F: 3, P: 2 } };
restoreContext.restoreBackup(backup, 'exact');
assert(restoreContext.S.docs.length === 1 && restoreContext.S.docs[0].id === 'd1', 'La restauración exacta no reemplazó los documentos');
assert(restoreContext.S.purchases[0].id === 'purchase-1' && restoreContext.S.tools[0].id === 'tool-1' && restoreContext.S.workOrders[0].id === 'wo-1', 'La restauración exacta debe conservar compras, herramientas y órdenes de trabajo');
restoreContext.S = { biz: { name: 'Local' }, clients: [{ id: 'local-c' }], items: [{ id: 'local-i' }], docs: [{ id: 'local-d' }], projects: [], expenses: [], suppliers: [], movements: [], maintenance: [], payments: [], audit: [], fxHistory: [], n: { F: 8, P: 4 } };
restoreContext.restoreBackup(backup, 'merge');
assert(restoreContext.S.docs.length === 2 && restoreContext.S.clients.length === 2, 'La combinación no conservó ambos conjuntos');
assert(restoreContext.S.purchases.length === 1 && restoreContext.S.priceHistory.length === 1 && restoreContext.S.tools.length === 1 && restoreContext.S.workOrders.length === 1, 'La combinación debe conservar compras, historial de precios, herramientas y órdenes de trabajo');
let rejected = false;
try { restoreContext.restoreBackup({ ...backup, docs: [{ id: 'dup' }, { id: 'dup' }] }, 'exact'); } catch (_) { rejected = true; }
assert(rejected, 'No se rechazaron identificadores duplicados');
assert(!!store.sf2_pre_restore, 'No se creó copia previa antes de restaurar');
// Inventory is deducted only when a fully-paid invoice transitions to paid.
const stockStart = html.indexOf('// Inventario por facturación:');
const stockEnd = html.indexOf('function changeDocStatus(value)', stockStart);
assert(stockStart >= 0 && stockEnd > stockStart, 'No se encontró el control de inventario por factura');
let stockSeq = 0;
const stockContext = {
 S: { items: [{ id: 'item-1', n: 'Panel', stock: 10, c: 50 }], movements: [] },
 uid: () => 'stock-' + (++stockSeq), today: () => '2026-12-04',
 auditEvent: () => {}, Date, Number, Math
};
vm.createContext(stockContext);
vm.runInContext(html.slice(stockStart, stockEnd) + ';this.applyInvoiceStock=applyInvoiceStock;this.reverseInvoiceStock=reverseInvoiceStock;', stockContext);
const paidInvoice = { id: 'inv-1', type: 'F', num: 'F-0001', status: 'Pagada', lines: [{ i: 'item-1', q: 3, c: 50 }] };
assert(stockContext.applyInvoiceStock(paidInvoice) === true, 'La factura pagada debe descontar inventario');
assert(stockContext.S.items[0].stock === 7, 'El inventario debe descontarse en la cantidad facturada');
assert(stockContext.applyInvoiceStock(paidInvoice) === false && stockContext.S.items[0].stock === 7, 'Reabrir una factura ya procesada no debe duplicar el descuento');
assert(stockContext.reverseInvoiceStock(paidInvoice) === true && stockContext.S.items[0].stock === 10, 'Reabrir una factura debe devolver las unidades');
assert(stockContext.reverseInvoiceStock(paidInvoice) === false && stockContext.S.items[0].stock === 10, 'La reversión tampoco debe duplicarse');
assert(stockContext.applyInvoiceStock(paidInvoice) === true && stockContext.S.items[0].stock === 7, 'Al volver a pagar debe crear un nuevo ciclo de descuento');
const importedPaid = { id: 'inv-import', type: 'F', num: 'H-1', status: 'Pagada', imported: true, lines: [{ i: 'item-1', q: 2 }] };
assert(stockContext.applyInvoiceStock(importedPaid) === false && stockContext.S.items[0].stock === 7, 'Las facturas históricas importadas no deben alterar existencias');

// Retail purchase stock receiving: stock purchases add once; project-assigned purchases do not enter general stock.
const purchaseStart = html.indexOf('function applyPurchaseInventory(purchase)');
const purchaseEnd = html.indexOf('\nfunction purchaseSave()', purchaseStart);
assert(purchaseStart >= 0 && purchaseEnd > purchaseStart, 'No se encontró la recepción de compras minoristas');
let purchaseSeq = 0;
const purchaseContext = {
 S: { items: [{ id: 'panel', n: 'Panel', stock: 2 }], movements: [] },
 uid: () => 'purchase-' + (++purchaseSeq), today: () => '2026-12-05', Date, Number
};
vm.createContext(purchaseContext);
vm.runInContext(html.slice(purchaseStart, purchaseEnd) + ';this.applyPurchaseInventory=applyPurchaseInventory;', purchaseContext);
const stockPurchase = { id: 'buy-stock', destination: 'stock', date: '2026-12-05', storeName: 'Tienda A', lines: [{ itemId: 'panel', qty: 4, unitCost: 100 }] };
assert(purchaseContext.applyPurchaseInventory(stockPurchase) === true, 'La compra destinada al almacén debe entrar al inventario');
assert(purchaseContext.S.items[0].stock === 6, 'La compra debe sumar las unidades recibidas');
assert(purchaseContext.applyPurchaseInventory(stockPurchase) === false && purchaseContext.S.items[0].stock === 6, 'La recepción de compra no debe duplicarse');
const projectPurchase = { id: 'buy-project', destination: 'project', projectId: 'proj-1', lines: [{ itemId: 'panel', qty: 3, unitCost: 90 }] };
assert(purchaseContext.applyPurchaseInventory(projectPurchase) === false && purchaseContext.S.items[0].stock === 6, 'La compra asignada directamente a un proyecto no debe aumentar el almacén general');

// Project financials keep currencies separate and combine retail purchases with project expenses.
const projectStart = html.indexOf('function projectFinancials(id)');
const projectEnd = html.indexOf('\nfunction projectForm(', projectStart);
assert(projectStart >= 0 && projectEnd > projectStart, 'No se encontró el cálculo financiero por proyecto');
const projectContext = {
 S: {
  purchases: [{ projectId: 'proj-1', currency: 'USD', total: 500 }],
  expenses: [{ projectId: 'proj-1', currency: 'USD', amount: 50 }, { projectId: 'proj-1', currency: 'CUP', amount: 1200 }],
  docs: [{ projectId: 'proj-1', type: 'F', status: 'Pagada', currencyCode: 'USD', disc: 0, iva: 0, lines: [{ q: 1, p: 900, c: 0, costVerified: true }] }, { projectId: 'proj-1', type: 'F', status: 'Borrador', currencyCode: 'USD', disc: 0, iva: 0, lines: [{ q: 1, p: 100, c: 0, costVerified: true }] }]
 },
 docCur: d => d.currencyCode || 'USD',
 tot: d => ({ T: d.lines.reduce((a,l)=>a+l.q*l.p,0) })
};
vm.createContext(projectContext);
vm.runInContext(html.slice(projectStart, projectEnd) + ';this.projectFinancials=projectFinancials;', projectContext);
const projectResult = projectContext.projectFinancials('proj-1');
assert(projectResult.costs.USD === 550 && projectResult.costs.CUP === 1200, 'Los costos del proyecto deben incluir compras y gastos, separados por moneda');
assert(projectResult.sales.USD === 900 && projectResult.profit.USD === 350, 'El resultado del proyecto debe excluir presupuestos en borrador y calcular ventas menos costos');

console.log('OK: rentabilidad, respaldos, inventario de facturas, compras minoristas idempotentes, destino de proyecto y rentabilidad por instalación.');


// Deleting a retail purchase must reverse stock once and clear its price-history entries.
const deleteStart = html.indexOf('function purchaseDelete(id)');
const deleteEnd = html.indexOf('\nfunction toolbox()', deleteStart);
assert(deleteStart >= 0 && deleteEnd > deleteStart, 'No se encontró la eliminación de compras');
const deleteContext = {
 S: {
  items: [{ id: 'panel', n: 'Panel', stock: 6 }],
  purchases: [{ id: 'buy-delete', storeName: 'Tienda A', currency: 'USD', total: 400, destination: 'stock', stockApplied: true, lines: [{ itemId: 'panel', qty: 4 }] }],
  movements: [{ id: 'm1', purchaseId: 'buy-delete', kind: 'Compra minorista', qty: 4 }],
  priceHistory: [{ id: 'h1', purchaseId: 'buy-delete', itemId: 'panel' }]
 },
 confirm: () => true, save: () => {}, render: () => {}, alert: () => {}, auditEvent: () => {}, Number
};
vm.createContext(deleteContext);
vm.runInContext(html.slice(deleteStart, deleteEnd) + ';this.purchaseDelete=purchaseDelete;', deleteContext);
deleteContext.purchaseDelete('buy-delete');
assert(deleteContext.S.items[0].stock === 2, 'Eliminar una compra recibida debe revertir las unidades del inventario');
assert(deleteContext.S.purchases.length === 0 && deleteContext.S.movements.length === 0 && deleteContext.S.priceHistory.length === 0, 'Eliminar una compra debe limpiar compra, movimientos e historial de precios');

// 3.1.0: deleting a paid invoice must reverse its stock movement.
const delInvoiceStart = html.indexOf('function del(){');
const delInvoiceEnd = html.indexOf('\nlet IMPORT_OCR', delInvoiceStart);
assert(delInvoiceStart >= 0 && delInvoiceEnd > delInvoiceStart, 'No se encontró la eliminación de facturas');
let delSeq = 0;
const invoiceDeleteContext = {
 S: { items: [{ id: 'panel', n: 'Panel', stock: 4 }], movements: [{ id: 'sale-1', itemId: 'panel', itemName: 'Panel', kind: 'Venta facturada', qty: -2, invoiceId: 'paid-1', cycleId: 'cycle-1' }], docs: [{ id: 'paid-1' }], payments: [{ id: 'payment-1', docId: 'paid-1' }] },
 D: { id: 'paid-1', num: 'F-0001', stockApplied: true, stockCycleId: 'cycle-1' },
 confirm: () => true, save: () => {}, render: () => {}, auditEvent: () => {},
 reverseInvoiceStock: null, uid: () => 'rev-' + (++delSeq), today: () => '2026-12-06', Date, Number
};
vm.createContext(invoiceDeleteContext);
vm.runInContext(html.slice(stockStart, stockEnd) + ';this.reverseInvoiceStock=reverseInvoiceStock;' + html.slice(delInvoiceStart, delInvoiceEnd) + ';this.del=del;', invoiceDeleteContext);
invoiceDeleteContext.del();
assert(invoiceDeleteContext.S.items[0].stock === 6, 'Eliminar una factura pagada debe devolver al stock las unidades descontadas');
assert(invoiceDeleteContext.S.docs.length === 0 && invoiceDeleteContext.S.payments.length === 0, 'Eliminar la factura debe retirar sus registros y cobros relacionados');
assert(invoiceDeleteContext.S.movements.some(m => m.kind === 'Reversión de venta'), 'La devolución de stock debe quedar trazada');

// 3.1.0: project financials include archived invoices and their archived payments.
const archivedProjectContext = {
 S: {
  purchases: [], expenses: [], docs: [], payments: [],
  periods: [{ docs: [{ id: 'old-invoice', projectId: 'proj-old', type: 'F', status: 'Pagada', currencyCode: 'USD', disc: 0, iva: 0, lines: [{ q: 1, p: 1200, c: 0, costVerified: true }] }], payments: [{ id: 'old-payment', docId: 'old-invoice', currency: 'USD', amount: 1200 }] }]
 },
 docCur: d => d.currencyCode || 'USD',
 tot: d => ({ T: d.lines.reduce((a,l)=>a+l.q*l.p,0) })
};
vm.createContext(archivedProjectContext);
vm.runInContext(html.slice(projectStart, projectEnd) + ';this.projectFinancials=projectFinancials;', archivedProjectContext);
const archivedProject = archivedProjectContext.projectFinancials('proj-old');
assert(archivedProject.sales.USD === 1200 && archivedProject.collected.USD === 1200, 'El proyecto debe conservar ventas y cobros de períodos archivados');

// 3.1.0: merge keeps local conflicting records unless the backup is demonstrably newer.
const mergeConflictContext = {
 S: { biz: { name: 'Local' }, clients: [{ id: 'same', name: 'Local actualizado', updatedAt: '2026-12-06T10:00:00Z' }], items: [], docs: [], projects: [], workOrders: [], expenses: [], suppliers: [], purchases: [], priceHistory: [], tools: [], movements: [], maintenance: [], payments: [], audit: [], fxHistory: [], periods: [], n: { F: 1, P: 1 } },
 localStorage: { data:{}, setItem(k,v){this.data[k]=v;}, getItem(k){return this.data[k]??null;} }, Date, Map, Set, JSON, Number, Array, Object, Error, Math,
 today: () => '2026-12-06'
};
vm.createContext(mergeConflictContext);
vm.runInContext(html.slice(restoreStart, restoreEnd) + ';this.restoreBackup=restoreBackup;', mergeConflictContext);
const conflictResult = mergeConflictContext.restoreBackup({ biz: { name: 'Backup' }, clients: [{ id: 'same', name: 'Copia antigua', updatedAt: '2026-12-05T10:00:00Z' }], items: [], docs: [], n: { F: 1, P: 1 } }, 'merge');
assert(mergeConflictContext.S.clients[0].name === 'Local actualizado' && conflictResult.conflicts.length === 1, 'La combinación debe conservar el registro local más reciente e informar el conflicto');
const newerResult = mergeConflictContext.restoreBackup({ biz: { name: 'Backup' }, clients: [{ id: 'same', name: 'Copia más nueva', updatedAt: '2026-12-07T10:00:00Z' }], items: [], docs: [], n: { F: 1, P: 1 } }, 'merge');
assert(mergeConflictContext.S.clients[0].name === 'Copia más nueva' && newerResult.conflicts.length === 0, 'Una copia demostrablemente más nueva debe actualizar el registro local');
console.log('OK 3.1.0: reversión de inventario al eliminar factura pagada, finanzas históricas de proyectos y combinación de respaldos con control de conflictos.');


// 3.1.0: work orders can be created and updated without losing their stable ID.
const woStart = html.indexOf('function workOrderSave(id)');
const woEnd = html.indexOf('\nfunction workOrderDelete', woStart);
assert(woStart >= 0 && woEnd > woStart, 'No se encontró el guardado de órdenes de trabajo');
const woEls = { woTitle: { value: 'Instalar inversor' }, woProject: { value: 'proj-1' }, woAssigned: { value: 'Técnico A' }, woDate: { value: '2026-12-08' }, woPriority: { value: 'Alta' }, woStatus: { value: 'Pendiente' }, woNotes: { value: 'Revisar protecciones' } };
const woContext = { S: { workOrders: [], projects: [{ id: 'proj-1', name: 'Casa A' }] }, $: id => woEls[id.replace('#','')], auditEvent(){}, save(){}, render(){}, document: { getElementById(){ return { remove(){} }; } }, Date };
vm.createContext(woContext);
vm.runInContext(html.slice(woStart, woEnd) + ';this.workOrderSave=workOrderSave;', woContext);
woContext.workOrderSave('wo-test');
assert(woContext.S.workOrders.length === 1 && woContext.S.workOrders[0].projectId === 'proj-1' && woContext.S.workOrders[0].priority === 'Alta', 'La orden debe guardar proyecto, prioridad y responsable');
woEls.woTitle.value = 'Instalar inversor y probar'; woEls.woStatus.value = 'Terminada';
woContext.workOrderSave('wo-test');
assert(woContext.S.workOrders.length === 1 && woContext.S.workOrders[0].title === 'Instalar inversor y probar' && woContext.S.workOrders[0].status === 'Terminada', 'Editar una orden debe actualizarla sin duplicarla');
console.log('OK 3.1.0: persistencia de órdenes de trabajo en respaldos y creación/edición sin duplicados.');

// 3.1.5: invoices show the opposite currency equivalent (USD or CUP) using the frozen selected rate.
const cupStart = html.indexOf('function invoiceCupInfo(doc,total)');
const cupEnd = html.indexOf('\nfunction invoiceTotalMarkup(doc,total)', cupStart);
assert(cupStart >= 0 && cupEnd > cupStart, 'No se encontró el cálculo del equivalente CUP');
const cupContext = {
  docCur: d => d.currencyCode || 'USD',
  fxRate: (code, source) => source === 'personal' ? 400 : 350,
  fxSourceLabel: source => source === 'personal' ? 'Mi tasa' : 'El Toque',
  fxSourceData: source => ({ updatedAt: source === 'personal' ? '2026-12-06' : '2026-12-05' }),
  S: { biz: { fxActiveSource: 'elToque' } }, Number, Date
};
vm.createContext(cupContext);
vm.runInContext(html.slice(cupStart, cupEnd) + ';this.invoiceCupInfo=invoiceCupInfo;', cupContext);
const frozenPersonal = cupContext.invoiceCupInfo({ currencyCode: 'USD', fxReference: { currency: 'USD', rateToCUP: 410, source: 'Mi tasa', date: '2026-12-01' } }, 10);
assert(frozenPersonal && frozenPersonal.value === 4100 && frozenPersonal.source === 'Mi tasa' && frozenPersonal.date === '2026-12-01', 'La factura debe conservar el valor, fuente y fecha de la tasa elegida al emitir');
const frozenElToque = cupContext.invoiceCupInfo({ currencyCode: 'USD', fxSnapshot: { from: 'USD', rateFrom: 365, source: 'El Toque', date: '2026-12-02' } }, 10);
assert(frozenElToque && frozenElToque.value === 3650 && frozenElToque.source === 'El Toque', 'La factura debe conservar la tasa de El Toque capturada');
const invalidOneToOne = cupContext.invoiceCupInfo({ currencyCode: 'USD', fxReference: { currency: 'USD', rateToCUP: 1, source: 'El Toque', date: '2026-12-02' } }, 10);
assert(invalidOneToOne === null, 'Una tasa histórica 1:1 inválida debe quedar pendiente y nunca sustituirse por la tasa actual');
const invalidCupRate = cupContext.invoiceCupInfo({ currencyCode: 'CUP', fxReference: { currency: 'CUP', usdToCUP: 1, source: 'El Toque' } }, 3500);
assert(invalidCupRate === null, 'Una factura CUP con tasa histórica 1:1 inválida debe quedar pendiente');
const cupToUsdPersonal = cupContext.invoiceCupInfo({ currencyCode: 'CUP', fxReference: { currency: 'CUP', rateToCUP: 1, usdToCUP: 400, source: 'Mi tasa', sourceKey: 'personal', date: '2026-12-03' } }, 12000);
assert(cupToUsdPersonal && cupToUsdPersonal.value === 30 && cupToUsdPersonal.target === 'USD' && cupToUsdPersonal.source === 'Mi tasa' && cupToUsdPersonal.rate === 400, 'Una factura CUP debe mostrar su equivalente USD con la tasa personal congelada');
const cupToUsdElToque = cupContext.invoiceCupInfo({ currencyCode: 'CUP', fxReference: { currency: 'CUP', usdToCUP: 365, source: 'El Toque', sourceKey: 'elToque', date: '2026-12-02' } }, 3650);
assert(cupToUsdElToque && cupToUsdElToque.value === 10 && cupToUsdElToque.source === 'El Toque', 'Una factura CUP debe respetar la tasa El Toque guardada');
assert(cupContext.invoiceCupInfo({ currencyCode: 'CUP', fxReference: { currency: 'CUP', usdToCUP: 0, status: 'pending' }, fxSourceKey: 'personal' }, 12000) === null, 'Las facturas antiguas sin tasa deben quedar pendientes y no usar tasas actuales');
assert(cupContext.invoiceCupInfo({ currencyCode: 'CUP', isNew: true }, 12000).value === 12000/350, 'Los borradores nuevos pueden previsualizar con la tasa activa antes de congelarla al guardar');
assert(/\.inv \.invoice-total-value\{[^}]*font-size:17px[^}]*font-weight:700[^}]*color:#263238/i.test(css), 'El total principal debe tener mayor jerarquía visual');
assert(/\.inv \.invoice-cup-value\{font-size:13px;color:#929997/i.test(css), 'El equivalente CUP debe permanecer pequeño y gris');
assert(html.includes('Equivalente en USD') && html.includes('cup.target') && !html.includes('Equivalente referencial') && !html.includes('invoice-fx-note-row'), 'La factura debe mostrar el equivalente USD sin textos referenciales ni datos técnicos');
assert(html.includes('Corregir tasa de cambio') && html.includes('Mi tasa') && html.includes('correctedAt'), 'La factura debe permitir corregir la tasa con Mi tasa y registrar la corrección');
console.log('OK 3.1.5: facturas USD muestran CUP y facturas CUP muestran USD, con tasa personal/El Toque congelada y presentación secundaria discreta.');

// 3.1.9: historical FX migration recovers only timestamp-matched records and never invents a rate.
const migrationStart = html.indexOf('function migrateInvoiceFxReferences(state)');
const migrationEnd = html.indexOf("let RESTORE_MODE='exact';", migrationStart);
assert(migrationStart >= 0 && migrationEnd > migrationStart, 'No se encontró la migración de tasas históricas');
const migrationContext = { Date, Number, Array, Math };
vm.createContext(migrationContext);
vm.runInContext(html.slice(migrationStart, migrationEnd) + ';this.migrateInvoiceFxReferences=migrateInvoiceFxReferences;', migrationContext);
const backupPath = '/mnt/data/solar_recovery/solarfactura-respaldo-20261206-2146.json';
if (!fs.existsSync(backupPath)) { console.log('OMITIDO: falta el respaldo real ' + backupPath + ' (las pruebas de F-0009/F-0011 requieren ese archivo).'); process.exit(0); }
const realBackup = JSON.parse(fs.readFileSync(backupPath,'utf8')).data;
const migratedBackup = JSON.parse(JSON.stringify(realBackup));
const migrationCount = migrationContext.migrateInvoiceFxReferences(migratedBackup);
const f9 = migratedBackup.docs.find(d=>d.num==='F-0009');
const f11 = migratedBackup.docs.find(d=>d.num==='F-0011');
assert(migrationCount >= 2, 'La migración debe revisar las facturas del respaldo');
assert(f11.fxReference.status==='recovered' && f11.fxReference.rateToCUP===980, 'F-0011 debe recuperar 980 CUP/USD desde el registro histórico coincidente');
assert(f11.originalTotal===3300.201 && f11.fxSnapshot.factor===1, 'La recuperación no debe alterar el importe original ni borrar el dato de conversión previo');
assert(f9.fxReference.status==='pending' && f9.fxReference.rateToCUP===0, 'F-0009 debe quedar pendiente porque no hay tasa fiable para su fecha de emisión');
assert(f9.lines.length===20 && f9.date==='2026-11-28' && f9.status==='Pagada', 'La migración no debe alterar líneas, fecha ni estado de F-0009');
const secondRun = migrationContext.migrateInvoiceFxReferences(migratedBackup);
assert(secondRun===0, 'La migración debe ser idempotente y no repetir cambios');
console.log('OK 3.1.9: recuperación histórica exacta de F-0011 y equivalencia pendiente segura en F-0009, sin modificar precios ni líneas.');
const recoveredCup = cupContext.invoiceCupInfo(f11, 3300.201);
assert(recoveredCup && Math.abs(recoveredCup.value - 3234196.98) < 0.01 && recoveredCup.status === 'recovered', 'La F-0011 debe mostrar el equivalente recuperado con etiqueta histórica');
assert(cupContext.invoiceCupInfo(f9, 3300.201) === null, 'La F-0009 no debe tomar la tasa actual para completar su equivalencia histórica');

// A same-currency snapshot is not a valid FX reference; a new invoice freezes the active valid rate instead.
const freezeStart = html.indexOf('function freezeInvoiceFxReference(doc)');
const freezeEnd = html.indexOf('\nfunction sv(p)', freezeStart);
const freezeContext = { docCur:d=>d.currencyCode||'USD', fxRate:(c,src)=>src==='personal'?400:980, fxSourceLabel:s=>s==='personal'?'Mi tarifa':'El Toque · TRMI', fxSourceData:s=>({updatedAt:'2026-12-07T00:59:06.647Z'}), S:{biz:{fxActiveSource:'elToque'}}, Date, Number };
vm.createContext(freezeContext);
vm.runInContext(html.slice(freezeStart,freezeEnd)+';this.freezeInvoiceFxReference=freezeInvoiceFxReference;',freezeContext);
const newDraft={currencyCode:'USD',fxSnapshot:{from:'USD',to:'USD',factor:1,rateFrom:1,rateTo:1,source:'El Toque · TRMI',sourceKey:'elToque'}};
freezeContext.freezeInvoiceFxReference(newDraft);
assert(newDraft.fxReference.rateToCUP===980 && newDraft.fxReference.status==='confirmed', 'Una conversión USD→USD 1:1 no debe congelarse; debe usar una tasa USD/CUP válida');
const frozenAgain=JSON.stringify(newDraft.fxReference);freezeContext.freezeInvoiceFxReference(newDraft);assert(JSON.stringify(newDraft.fxReference)===frozenAgain,'La tasa ya congelada no debe cambiar al guardar de nuevo');
console.log('OK 3.1.9: vista histórica y congelación de tasa correcta, sin fallback a cotizaciones actuales para documentos antiguos.');
const actualRestoreContext = { S:{biz:{name:'Local'},clients:[],items:[],docs:[],projects:[],expenses:[],suppliers:[],purchases:[],priceHistory:[],tools:[],movements:[],maintenance:[],payments:[],audit:[],fxHistory:[],periods:[],n:{F:1,P:1}}, localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]||null}}, Date, Map, Set, JSON, Number, Array, Object, Error, Math, today:()=> '2026-12-07' };
vm.createContext(actualRestoreContext);
vm.runInContext(html.slice(restoreStart,restoreEnd)+';this.restoreBackup=restoreBackup;',actualRestoreContext);
actualRestoreContext.restoreBackup(JSON.parse(fs.readFileSync('/mnt/data/solar_recovery/solarfactura-respaldo-20261206-2146.json','utf8')),'exact');
assert(actualRestoreContext.S.docs.find(d=>d.num==='F-0011').fxReference.status==='recovered','La restauración exacta debe aplicar la recuperación histórica a F-0011');
assert(actualRestoreContext.S.docs.find(d=>d.num==='F-0009').fxReference.status==='pending','La restauración exacta debe dejar F-0009 pendiente');
assert(actualRestoreContext.localStorage.sf2_pre_restore,'La restauración debe crear copia previa antes de aplicar la migración');
console.log('OK 3.1.9: restauración exacta del respaldo real, migración automática y copia previa verificada.');




// Categorized dashboard notifications: real incident count, project warranties and monthly expense ratio.
const noticeStart = html.indexOf('function homeNotificationsMarkup(low,workLate,overdueInvoices)');
const noticeEnd = html.indexOf('\nfunction currencyMapText', noticeStart);
assert(noticeStart >= 0 && noticeEnd > noticeStart, 'No se encontró el panel de notificaciones inteligentes');
const noticeContext = {
  APP_ISSUES: [], ALERTS_OPEN: false, window: {}, localStorage: { getItem: () => null },
  S: {
    biz: { minMargin: 15, curc: 'USD' },
    items: [
      { id: 'low-1', n: 'Panel solar', stock: 0, minStock: 2, p: 100, c: 95 },
      { id: 'margin-1', n: 'Cable FV', stock: 20, minStock: 2, p: 100, c: 90 }
    ],
    docs: [{type:'F',date:'2026-12-03',status:'Pagada',currencyCode:'USD',num:'F-001',due:'',lines:[]} ,{type:'P',date:'2026-11-01',status:'Enviado',num:'P-002',due:'2026-12-01'}],
    projects: [{name:'Instalación Norte',warrantyEnd:'2026-12-20'}],
    maintenance: [{title:'Inversor Cliente A',warrantyEnd:'2026-12-01'}],
    tools: [{name:'Taladro',nextReview:'2026-12-01',status:'Activo'}],
    workOrders: [{title:'Revisión técnica',scheduledDate:'2026-12-02',status:'Pendiente'}],
    expenses: [{date:'2026-12-04',currency:'USD',amount:60},{date:'2026-11-04',currency:'USD',amount:900}]
  },
  Number, Date, Math,
  isS: () => false, docFxMissing: () => false,
  fxSourceData: () => ({ updatedAt: new Date().toISOString() }),
  fxRate: () => 400,
  today: () => '2026-12-06',
  addD: (d,n) => n===30?'2027-01-05':d,
  docCur: d => d.currencyCode||'USD', tot: () => ({ T: 100 }),
  esc: x => String(x)
};
vm.createContext(noticeContext);
vm.runInContext(html.slice(noticeStart, noticeEnd) + ';this.homeNotificationsMarkup=homeNotificationsMarkup;', noticeContext);
const noticeHtml = noticeContext.homeNotificationsMarkup(1, 1, []);
assert(noticeHtml.includes('<details class="sf-alerts noprint sf-alerts-') && !/class="sf-alerts noprint sf-alerts-[^"]+" open/.test(noticeHtml), 'Las notificaciones deben iniciar ocultas');
assert(noticeHtml.includes('Inventario') && noticeHtml.includes('Rentabilidad') && noticeHtml.includes('Atención'), 'Las notificaciones deben agruparse por categorías');
assert(noticeHtml.includes('sf-alert-mark') && noticeHtml.includes('>Alertas</span>') && noticeHtml.includes('Ver detalles') && noticeHtml.includes('Panel solar') && noticeHtml.includes('Margen bajo'), 'El panel debe mostrar indicador, contador y alertas detalladas');
assert(noticeHtml.includes('Garantía de proyecto próxima a vencer: Instalación Norte'), 'Debe detectar garantías registradas en proyectos');
assert(noticeHtml.includes('Garantía de equipo vencida: Inversor Cliente A'), 'Debe distinguir garantías vencidas de las próximas');
assert(noticeHtml.includes('Gastos de 2026-12 en USD: 60.0%'), 'Debe comparar gastos e ingresos del mes actual en la misma moneda');
assert(!noticeHtml.includes('900.0%'), 'No debe mezclar gastos de meses anteriores en la comparación');
assert(noticeHtml.includes('Presupuesto P-002 vencido') && noticeHtml.includes('Revisión atrasada de herramienta') && noticeHtml.includes('Orden de trabajo atrasada'), 'Debe contar incidencias individualmente en Atención');
noticeContext.S.items = [];
noticeContext.S.projects = []; noticeContext.S.maintenance = []; noticeContext.S.tools = []; noticeContext.S.workOrders = []; noticeContext.S.docs = []; noticeContext.S.expenses = [];
assert(noticeContext.homeNotificationsMarkup(0, 0, []) === '', 'No debe mostrarse el panel cuando no hay notificaciones');
console.log('OK 3.1.7: contador por incidencia, garantías de proyectos/equipos, alertas de gastos mensuales por moneda y panel plegable.');
