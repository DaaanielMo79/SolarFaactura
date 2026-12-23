// SolarFactura 3.2.0 — pruebas de conversión de tasas (sin dependencias externas)
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(__dirname+'/../app/src/main/assets/app.js','utf8');
function grab(name){const i=html.indexOf('function '+name+'(');assert(i>=0,'falta '+name);const rest=html.slice(i+8);const m=rest.search(/\n(function |const |let |window\.|\/\*)/);return html.slice(i,i+8+(m<0?rest.length:m))}
const names=['fxSourceKey','fxSourceData','fxRates','fxRate','fxSourceLabel','docCur','moneyCUP','invoiceCupInfo','freezeInvoiceFxReference','confirmDocPaidSource','docFxMissing','fxApplyToDoc','fxRateOptions','invoiceTotalMarkup'];
const ctx={console,Date,Number,Math,Object,Array,String,JSON,
 S:{biz:{fxActiveSource:'elToque',fxSources:{elToque:{rates:{CUP:1,USD:400},updatedAt:'2026-12-07T10:00:00Z'}}},docs:[]},
 document:{getElementById:()=>({remove(){}})},D:null,today:()=>'2026-12-07',esc:x=>String(x),money:x=>String(x),moneyD:x=>String(x),applyInvoiceStock(){},auditEvent(){},save(){},render(){},
 tot:d=>({T:d.total||100}),paymentPanel(){return ''}};
ctx.docCur=d=>d.currencyCode||'USD';
vm.createContext(ctx);
vm.runInContext(names.filter(n=>n!=='docCur').map(grab).join('\n')+'\nthis.api={fxRate,invoiceCupInfo,freezeInvoiceFxReference,confirmDocPaidSource,docFxMissing,fxApplyToDoc,invoiceTotalMarkup,setD:(d)=>{D=d},getD:()=>D,setSrc:(k,r)=>{S.biz.fxSources[k]={rates:r,updatedAt:"2026-12-07T10:00:00Z"}}};',ctx);
const A=ctx.api;
// 1) factura USD con tasa disponible: se congela y muestra CUP
let d={id:'a',type:'F',currencyCode:'USD',date:'2026-12-07',status:'Borrador',total:100};
A.freezeInvoiceFxReference(d);assert(d.fxReference.status==='confirmed'&&d.fxReference.rateToCUP===400);
assert(A.invoiceCupInfo(d,100).value===40000,'USD→CUP');
// 2) sin tasa: queda pendiente, el panel la detecta y NO queda bloqueada si es de hoy
ctx.S.biz.fxSources.elToque={rates:{CUP:1},updatedAt:''};
let p={id:'b',type:'F',currencyCode:'USD',date:'2026-12-07',status:'Borrador',total:100};
A.freezeInvoiceFxReference(p);assert(p.fxReference.status==='pending'&&A.docFxMissing(p));
A.setSrc('elToque',{CUP:1,USD:410});A.freezeInvoiceFxReference(p);
assert(p.fxReference.status==='confirmed'&&p.fxReference.rateToCUP===410,'pendiente de hoy se resuelve al guardar con tasa válida');
// 3) factura antigua pendiente: no se inventa tasa, pero se puede asignar a mano
A.setSrc('elToque',{CUP:1});
let o={id:'c',type:'F',currencyCode:'USD',date:'2026-11-28',status:'Pagada',total:100};
A.freezeInvoiceFxReference(o);A.setSrc('elToque',{CUP:1,USD:420});A.freezeInvoiceFxReference(o);
assert(o.fxReference.status==='pending'&&A.docFxMissing(o),'las antiguas no se rellenan solas');
ctx.S.docs=[o];assert(ctx.S.docs.filter(A.docFxMissing).length===1);
A.fxApplyToDoc(o,{key:'manual',label:'Tasa manual',rate:395,date:''});
assert(!A.docFxMissing(o)&&A.invoiceCupInfo(o,100).value===39500,'asignación manual');
A.freezeInvoiceFxReference(o);assert(o.fxReference.status==='manual'&&o.fxReference.rateToCUP===395,'la manual es inmutable');
// 4) factura CUP pagada conserva la referencia USD
let c={id:'e',type:'F',currencyCode:'CUP',date:'2026-12-07',status:'Borrador',total:40000};
A.freezeInvoiceFxReference(c);A.setD(c);A.confirmDocPaidSource('elToque');
assert(c.status==='Pagada'&&c.fxReference.usdToCUP===420&&A.invoiceCupInfo(c,40000).target==='USD','CUP pagada mantiene equivalente USD');
// 5) pagar sin tasa disponible no destruye una referencia válida previa
let u={id:'f',type:'F',currencyCode:'USD',date:'2026-12-07',status:'Borrador',total:100};
A.freezeInvoiceFxReference(u);A.setSrc('personal',{CUP:1});A.setD(u);A.confirmDocPaidSource('personal');
assert(u.fxReference.rateToCUP===420&&u.fxReference.status==='confirmed','conserva la tasa previa válida');
// 3.3.5: elegir otra tasa al marcar pagada no altera el equivalente congelado al emitir.
A.setSrc('personal',{CUP:1,USD:450});let frozen={id:'frozen',type:'F',currencyCode:'USD',date:'2026-12-07',status:'Borrador',total:100};A.freezeInvoiceFxReference(frozen);A.setD(frozen);A.confirmDocPaidSource('personal');assert(frozen.fxReference.rateToCUP===420&&frozen.fxReference.sourceKey==='elToque','el cobro no debe cambiar la tasa histórica de emisión');assert(frozen.paidFxReference.rate===450&&frozen.paidFxReference.sourceKey==='personal','la tasa elegida al cobrar se guarda por separado');
// 6) nunca silencioso en pantalla
const mk=A.invoiceTotalMarkup({id:'g',type:'F',currencyCode:'USD'},100);
assert(/Asignar tasa/.test(mk)&&/noprint/.test(mk),'aviso con botón, solo en pantalla');
console.log('OK 3.2.0: conversión, asignación manual, reintento del día, CUP pagada y pagos sin tasa.');
// 3.3.5: el equivalente secundario identifica la tasa histórica congelada.
const m2=A.invoiceTotalMarkup(d,100);
assert(/invoice-cup-value/.test(m2)&&/40000/.test(m2)&&!/invoice-fx-note/.test(m2)&&!/1 USD = 400 CUP/.test(m2)&&!/El Toque/.test(m2),'la factura debe mostrar solo el equivalente, sin datos técnicos de tasa');
console.log('OK 3.3.6: equivalente limpio sin tasa ni fuente impresas.');
// 3.2.2: la etiqueta no menciona «tasa histórica recuperada»
const rec={id:'r',type:'F',currencyCode:'USD',status:'Pagada',fxReference:{status:'recovered',currency:'USD',rateToCUP:980,source:'El Toque · TRMI'}};
assert(!/recuperada/.test(A.invoiceCupInfo(rec,100).label),'etiqueta limpia en tasas recuperadas');
console.log('OK 3.2.2: etiqueta sin «tasa histórica recuperada».');
