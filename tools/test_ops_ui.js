const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('app/src/main/assets/app.js','utf8');
function assert(v,m){if(!v)throw new Error(m)}
const a=src.indexOf('function projects(){'),b=src.indexOf('\nfunction projectRow(',a);
assert(a>=0&&b>a,'No se encontró el módulo de proyectos');
const w=src.indexOf('function workorders(){'),we=src.indexOf('\nfunction workOrderForm(',w);
assert(w>=0&&we>w,'No se encontró el módulo de órdenes');
const nodes={projectSearch:{value:'norte'},projectStatusFilter:{value:''},projectRows:{innerHTML:''},projectResultCount:{textContent:''}};
const S={projects:[{id:'1',name:'Instalación Norte',cid:'c1',location:'Habana',status:'En instalación',power:'5'},{id:'2',name:'Proyecto Sur',cid:'c2',location:'Matanzas',status:'Entregado',power:'3'}],workOrders:[{id:'old',title:'Revisión',projectId:'1',assignedTo:'Ana',scheduledDate:'2026-12-01',status:'Pendiente',priority:'Normal'},{id:'urgent',title:'Montaje urgente',projectId:'1',scheduledDate:'2026-12-15',status:'Pendiente',priority:'Urgente'},{id:'done',title:'Entrega',scheduledDate:'2026-12-02',status:'Terminada',priority:'Alta'}]};
const ctx={S,Number,Date,Math,Set,Array,Object,JSON,today:()=> '2026-12-11',esc:x=>String(x??''),cl:id=>({name:id==='c1'?'Cliente Uno':'Cliente Dos'}),projectRow:x=>`<article>${x.name}</article>`,$:sel=>nodes[sel.replace('#','')]||null};
vm.createContext(ctx);vm.runInContext(src.slice(a,b)+'\n'+src.slice(w,we)+';this.projectListFilter=projectListFilter;this.projects=projects;this.workorders=workorders;',ctx);
const listing=ctx.projects();assert(listing.includes('En curso')&&listing.includes('projectSearch')&&listing.includes('Todos los estados'),'La lista debe incluir indicadores y filtros');
ctx.projectListFilter();assert(nodes.projectRows.innerHTML.includes('Instalación Norte')&&!nodes.projectRows.innerHTML.includes('Proyecto Sur'),'La búsqueda debe filtrar por nombre');assert(nodes.projectResultCount.textContent==='1 proyecto(s)','El contador debe actualizarse');
nodes.projectSearch.value='';nodes.projectStatusFilter.value='Entregado';ctx.projectListFilter();assert(nodes.projectRows.innerHTML.includes('Proyecto Sur')&&!nodes.projectRows.innerHTML.includes('Instalación Norte'),'El filtro de estado debe funcionar');
const orders=ctx.workorders();assert(orders.includes('Atrasadas')&&orders.includes('Prioridad alta / urgente'),'El panel debe resumir atrasos y prioridades');assert(orders.indexOf('Revisión')<orders.indexOf('Montaje urgente'),'Las órdenes atrasadas deben aparecer primero');assert(orders.includes('Atrasada'),'Debe marcar la orden vencida');assert(orders.indexOf('Montaje urgente')<orders.indexOf('Entrega'),'Las órdenes abiertas deben preceder a las terminadas');
console.log('OK 3.3.9: filtros de proyectos, contador, alertas de órdenes atrasadas y orden por prioridad/fecha.');
