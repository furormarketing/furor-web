"use strict";
/* =========================================================
   Furor · Dirección (sub-app privada del administrador)
   Se descarga solo cuando el admin entra a #direccion.
   La base de datos rechaza estas tablas para cualquier otro usuario.
   ========================================================= */
(function(){
const FT = ["fin_cuentas","fin_cobros","fin_gastos","fin_equipo","fin_campanas","fin_visitas","fin_notas","fin_sims"];
const D = { loaded:false, loading:false, tab:"resumen", sub:"mes", mes:today().slice(0,7), anual:false,
  fin_cuentas:[], fin_cobros:[], fin_gastos:[], fin_equipo:[], fin_campanas:[], fin_visitas:[], fin_notas:[], fin_sims:[], q:"", nv:{cuenta:"",n:1} };
const CAT_G = ["Publicidad","Software","IA","Producción","Marketing","Oficina","Impuestos","Otros"];
const CONC_E = ["Sueldo","Comisión","Pago por trabajo","Adelanto","Bono","Retiro"];
const MES_L = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const money = n => (Number(n)||0).toLocaleString("es-AR",{style:"currency",currency:"ARS",maximumFractionDigits:0});
const moneyK = n => { n=Number(n)||0; return Math.abs(n)>=1e6 ? "$"+(n/1e6).toLocaleString("es-AR",{maximumFractionDigits:2})+" M" : Math.abs(n)>=1e3 ? "$"+Math.round(n/1e3)+" mil" : money(n); };
const ym = d => String(d).slice(0,7);
const mesLabel = m => { const [y,mm]=m.split("-").map(Number); return MES_L[mm-1]+" "+y; };
const addMes = (m,k) => { let [y,mm]=m.split("-").map(Number); mm+=k; while(mm<1){mm+=12;y--;} while(mm>12){mm-=12;y++;} return y+"-"+pad(mm); };
const cuenta = id => D.fin_cuentas.find(c=>c.id===id);
const incluidos = c => D.fin_cuentas.filter(x=>x.cobro_con===c.id && x.activo);
const packTotal = c => Number(c.pack) + incluidos(c).reduce((a,x)=>a+Number(x.pack),0);
const incluyeTxt = c => { const inc=incluidos(c); return inc.length ? "incluye "+inc.map(x=>x.negocio).join(", ") : ""; };
const num = v => Number(String(v).replace(/[^\d.,-]/g,"").replace(/\./g,"").replace(",","."))||0;

async function cargar(){
  if(D.loading) return; D.loading=true;
  const res = await Promise.all(FT.map(t=>sb.from(t).select("*")));
  res.forEach((r,i)=>{ if(r.error){ console.error(FT[i], r.error); } else D[FT[i]]=r.data||[]; });
  D.fin_cuentas.sort((a,b)=>a.negocio.localeCompare(b.negocio));
  D.loaded=true; D.loading=false;
  const ch=sb.channel("furor-dir");
  FT.filter(t=>t!=="fin_sims").forEach(t=>ch.on("postgres_changes",{event:"*",schema:"public",table:t},p=>{
    const arr=D[t];
    if(p.eventType==="DELETE"){ D[t]=arr.filter(r=>r.id!==p.old.id); }
    else { const i=arr.findIndex(r=>r.id===p.new.id); if(i>=0) arr[i]=p.new; else arr.push(p.new); }
    renderSoon();
  }));
  ch.subscribe();
  render();
}

/* Todo cliente cargado en Clientes existe también acá (cobros, visitas, registro).
   Si lo das de baja o lo reactivás en Clientes, se refleja solo. */
const _syncHecho=new Set();
const normN = x => String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
function syncCuentas(){
  (S.clientes||[]).forEach(c=>{
    if(!c.id || String(c.id).startsWith("tmp") || _syncHecho.has(c.id+c.estado)) return;
    _syncHecho.add(c.id+c.estado);
    let cu=D.fin_cuentas.find(x=>x.cliente_id===c.id);
    if(!cu){ // ¿ya estaba cargado en Dirección con el mismo nombre pero sin vincular? Lo vinculo en vez de duplicarlo.
      const nn=normN(c.nombre), mismo=D.fin_cuentas.find(x=>!x.cliente_id && normN(x.negocio)===nn);
      if(mismo){ const upd={cliente_id:c.id}; if(c.estado!=="Baja"&&c.estado!=="En pausa") upd.activo=true; Object.assign(mismo,upd); sb.from("fin_cuentas").update(upd).eq("id",mismo.id).then(()=>{}); renderSoon(); return; }
    }
    if(!cu){
      const row={cliente_id:c.id,negocio:c.nombre,titular:c.contacto||c.nombre,sede:c.sede||"Tucumán",alta:c.inicio||String(c.creado||today()).slice(0,10),activo:c.estado!=="Baja",pack:0,responsable:"MC"};
      sb.from("fin_cuentas").insert(row).select().single().then(({data})=>{ if(data && !D.fin_cuentas.some(x=>x.id===data.id)){ D.fin_cuentas.push(data); renderSoon(); } });
      return;
    }
    const upd={};
    if(c.estado==="Baja" && cu.activo) upd.activo=false; // baja: dejó de ser cliente
    if(c.estado!=="Baja" && !cu.activo) upd.activo=true; // activo, onboarding o en pausa: sigue siendo cliente
    if(Object.keys(upd).length){ Object.assign(cu,upd); sb.from("fin_cuentas").update(upd).eq("id",cu.id).then(()=>{}); }
  });
}

/* ---------- cálculos ---------- */
function totalesMes(m){
  const cob=D.fin_cobros.filter(c=>ym(c.fecha)===m);
  const cobrado=cob.filter(c=>c.estado!=="Pendiente").reduce((a,c)=>a+Number(c.monto),0);
  const pendientes=cob.filter(c=>c.estado==="Pendiente").reduce((a,c)=>a+Number(c.monto),0);
  const gastos=D.fin_gastos.filter(g=>ym(g.fecha)===m).reduce((a,g)=>a+Number(g.monto),0);
  const eq=D.fin_equipo.filter(e=>ym(e.fecha)===m);
  const equipo=eq.filter(e=>e.concepto!=="Retiro").reduce((a,e)=>a+Number(e.monto),0);
  const retiro=eq.filter(e=>e.concepto==="Retiro").reduce((a,e)=>a+Number(e.monto),0);
  return {cobrado,pendientes,gastos,equipo,retiro,resultado:cobrado-gastos-equipo};
}
function ultimoMonto(cid){ const c=D.fin_cobros.filter(x=>x.cuenta_id===cid&&x.estado!=="Parcial").sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)))[0]; return c?Number(c.monto):null; }
function inicioCuenta(c){
  // desde cuándo cobra: fecha de alta o, si no hay, el primer cobro registrado
  if(c.alta) return String(c.alta).slice(0,7);
  const f=D.fin_cobros.filter(x=>x.cuenta_id===c.id).map(x=>String(x.fecha)).sort()[0];
  return f?f.slice(0,7):"0000-00";
}
// En pausa: sigue siendo cliente, pero mientras esté en pausa no se le cobra.
const enPausa = cu => !!(cu && cu.cliente_id && (S.clientes||[]).find(x=>x.id===cu.cliente_id)?.estado==="En pausa");
function porCobrar(m){
  // Meses pasados: solo lo que figura como pendiente en el registro (como la planilla).
  // Mes actual y siguientes: además, los clientes activos que ya estaban dados de alta y todavía no pagaron.
  const out=[], actual=today().slice(0,7);
  if(m>=actual) D.fin_cuentas.filter(c=>c.activo && !c.cobro_con && !enPausa(c) && inicioCuenta(c)<=m).forEach(c=>{
    const cob=D.fin_cobros.filter(x=>x.cuenta_id===c.id&&ym(x.fecha)===m);
    if(cob.some(x=>x.estado!=="Pendiente"||x.no_cobra)) return;
    const pend=cob.find(x=>x.estado==="Pendiente");
    const dia=Math.min(c.alta?parseYmd(c.alta).getDate():(c.dia_cobro||1), 28); // mismo día en que pagó por primera vez
    out.push({cuenta:c, cobro:pend||null, fecha:pend?pend.fecha:`${m}-${pad(dia)}`, monto:pend?Number(pend.monto):(ultimoMonto(c.id)??packTotal(c))});
  });
  D.fin_cobros.filter(x=>ym(x.fecha)===m&&x.estado==="Pendiente"&&!x.no_cobra&&!out.some(o=>o.cobro&&o.cobro.id===x.id)).forEach(x=>out.push({cuenta:cuenta(x.cuenta_id)||{negocio:x.titular,titular:x.titular},cobro:x,fecha:x.fecha,monto:Number(x.monto)}));
  return out.sort((a,b)=>a.fecha.localeCompare(b.fecha));
}
const mrr = () => D.fin_cuentas.filter(c=>c.activo && !c.cobro_con).reduce((a,c)=>a+(ultimoMonto(c.id)??packTotal(c)),0);

/* ---------- vista principal ---------- */
function vista(){
  if(!isAdmin()) return `<div class="card">${emptyMsg("Esta sección es privada.","alert")}</div>`;
  if(!D.loaded){ cargar(); return `<div class="card">${emptyMsg("Cargando Dirección…","clock")}</div>`; }
  // Clientes Furor se carga a mano: no se sincroniza con Clientes ni con Prospectos.
  const tabs=[["resumen","Resumen"],["cobros","Cobros"],["visitas","Visitas"],["gastos","Gastos"],["equipo","Equipo"],["comercial","Comercial"],["mensajes","Mensajes"],["simulador","Simulador"]];
  const body={resumen:vResumen,cobros:vCobros,gastos:vGastos,equipo:vEquipo,comercial:vComercial,mensajes:vMensajes,visitas:vVisitas,simulador:vSimulador}[D.tab]();
  return `<div class="dir">
    <div class="dir-head"><div><div class="eyebrow">${icon("lock")} Privado · solo vos</div><h1>Dirección</h1></div>
      ${D.tab==="mensajes"?"":`<div class="mes-sel"><button class="btn" onclick="DIR.mes(-1)" aria-label="Mes anterior">‹</button><b>${mesLabel(D.mes)}</b><button class="btn" onclick="DIR.mes(1)" aria-label="Mes siguiente">›</button></div>`}</div>
    <div class="tabs dir-tabs">${tabs.map(([k,l])=>`<button class="${D.tab===k?"on":""}" onclick="DIR.tab('${k}')">${l}</button>`).join("")}</div>
    ${body}</div>`;
}

/* ---------- Resumen ---------- */
function vResumen(){
  const m=D.mes, t=totalesMes(m), prev=totalesMes(addMes(m,-1)), pc=porCobrar(m);
  // Por cobrar = lo mismo que ves en Cobros: los cobros del mes que no están pagados (lo que resta)
  const totPC=D.fin_cobros.filter(x=>ym(x.fecha)===m&&x.estado!=="Pagado"&&!x.no_cobra).reduce((a,x)=>a+restaDe(x),0);
  const hoy=today(), semana=addDays(hoy,7);
  const venc=pc.filter(x=>x.fecha<hoy), prox=pc.filter(x=>x.fecha>=hoy&&x.fecha<=semana);
  const margen=t.cobrado?Math.round(t.resultado/t.cobrado*100):0;
  // Mes en curso: se compara contra el mes anterior hasta el mismo día (si no, el día 1 siempre da -100%).
  const enCurso=m===hoy.slice(0,7), diaHoy=hoy.slice(8,10), pm=addMes(m,-1);
  const prevCob=enCurso ? D.fin_cobros.filter(c=>ym(c.fecha)===pm&&c.estado!=="Pendiente"&&String(c.fecha).slice(8,10)<=diaHoy).reduce((a,c)=>a+Number(c.monto),0) : prev.cobrado;
  const delta=(a,b)=>(b&&(a||!enCurso))?`<span class="delta ${a>=b?"up":"down"}">${a>=b?"▲":"▼"} ${Math.abs(Math.round((a-b)/b*100))}% ${enCurso?"vs mismo día del mes anterior":"vs mes anterior"}</span>`:"";
  const activas=D.fin_cuentas.filter(c=>c.activo);
  return `
  <div class="kpis dir-kpis">
    <div class="kpi big ok"><div class="l">Cobrado</div><div class="v">${money(t.cobrado)}</div></div>
    <div class="kpi big warn"><div class="l">${m<today().slice(0,7)?"Quedó sin cobrar":"Por cobrar"}</div><div class="v">${money(totPC)}</div></div>
    <div class="kpi big gas"><div class="l">Gastos + equipo</div><div class="v">${money(t.gastos+t.equipo)}</div><div class="s">Operativos ${moneyK(t.gastos)} · Equipo ${moneyK(t.equipo)}</div></div>
    <div class="kpi big ${t.resultado>=0?"res":"bad"}"><div class="l">Sueldo Marcelo</div><div class="v">${money(t.resultado)}</div><div class="s">${t.retiro?`Retiraste ${moneyK(t.retiro)} · queda en caja ${moneyK(t.resultado-t.retiro)}`:`Lo que queda después de gastos y equipo · margen ${margen}%`}</div></div>
  </div>
  ${calPagos(m)}
  <div class="rs-grid">
    <div class="rs-col">
      <section class="card rs-cobrar rs-o2">${cardH("Deudas de meses anteriores", `<button class="btn sm ghost" onclick="DIR.formDeuda()">${icon("plus")}Agregar deuda</button>`)}${bloqueDeudas()}</section>
    </div>
    <div class="rs-col">
      <section class="card rs-o3">${cardH("Últimos 12 meses", `<span class="legend"><span><span class="sede-dot" style="--sc:var(--ok)"></span>Cobrado</span><span><span class="sede-dot" style="--sc:var(--danger)"></span>Gastos + equipo</span></span>`)}${grafico(m)}</section>
      <section class="card rs-o4">${cardH("Gastos del mes", `<a href="#direccion" onclick="DIR.tab('gastos');return false;">Gastos →</a>`)}${listaGastos(m)}</section>
    </div>
  </div>`;
}

/* ---------- Mini calendario de pagos (cobros de clientes, gastos, sueldos) ---------- */
function itemsPagos(m){
  const ord={cob:0,gas:1,eq:2,nota:3};
  return (D.fin_notas||[]).filter(x=>ym(x.fecha)===m).map(x=>({t:PAG_T[x.tipo]?x.tipo:"nota",f:x.fecha,n:x.texto||"Sin título",id:x.id}))
    .sort((a,b)=>(ord[a.t]-ord[b.t])||a.n.localeCompare(b.n));
}
// fines de semana: sábado pasa al viernes, domingo al lunes (si el lunes es del mismo mes)
function diaHabil(f,m){ const d=parseYmd(f), w=d.getDay(); if(w===6) return addDays(f,-1); if(w===0){ const l=addDays(f,1); return ym(l)===m?l:addDays(f,-2); } return f; }
const PAG_T={cob:"Cobro cliente",gas:"Pago / gasto",eq:"Sueldo",nota:"Nota"};
function chipPago(it,i){
  return `<button type="button" class="cpg ${it.t}" draggable="true" ondragstart="DIR._drag(event,${i})" onclick="DIR.abrirPago(${i})" title="${esc(it.n)} · arrastralo para cambiar de día"><span>${esc(it.n)}</span></button>`;
}
function calPagos(m){
  const items=itemsPagos(m); D._pagos=items;
  const porDia={}; items.forEach((it,i)=>{ const k=diaHabil(it.f,m); (porDia[k]=porDia[k]||[]).push(i); });
  const [y,mm]=m.split("-").map(Number), first=`${m}-01`, last=new Date(y,mm,0).getDate();
  let d=first; while(parseYmd(d).getDay()!==1) d=addDays(d,-1);
  const hoy=today(), semanas=[];
  while(d<=`${m}-${pad(last)}`){ semanas.push([0,1,2,3,4].map(i=>addDays(d,i))); d=addDays(d,7); }
  const head=cardH(`Mi calendario · ${MES_L[mm-1].toLowerCase()}`,`<div class="cpg-hr"><span class="cpg-leg"><span class="cob">Cobro cliente</span><span class="gas">Pago / gasto</span><span class="eq">Sueldo</span><span class="nota">Nota</span></span><button class="btn sm pri" onclick="DIR.agregarCal()">${icon("plus")}Agregar</button></div>`);
  if(S.mobile&&!S.tab){
    // en el celular: lista por día; los días ya pasados solo si quedó algo sin hacer
    const dias=Object.keys(porDia).sort();
    return `<section class="card cpg-card">${head}<div class="cpg-mlist">${dias.map(k=>`<div class="cpg-md ${k===hoy?"hoy":""}"><div class="cpg-mdh">${DIAS_L[parseYmd(k).getDay()]} ${parseYmd(k).getDate()}${k===hoy?" · hoy":""}</div>${porDia[k].map(i=>chipPago(items[i],i)).join("")}</div>`).join("")||emptyMsg("Nada agendado este mes. Tocá “Agregar”.","cal")}</div></section>`;
  }
  return `<section class="card cpg-card">${head}
    <div class="cpg-cal"><div class="cpg-wk cpg-hd">${["Lun","Mar","Mié","Jue","Vie"].map(x=>`<div>${x}</div>`).join("")}</div>
    ${semanas.map(w=>`<div class="cpg-wk">${w.map(x=>{ const fuera=ym(x)!==m, l=porDia[x]||[], MAX=4;
      return `<div class="cpg-d ${fuera?"fuera":""} ${x===hoy?"hoy":""}" ${fuera?"":`ondragover="event.preventDefault();this.classList.add('drop')" ondragleave="this.classList.remove('drop')" ondrop="DIR._drop(event,'${x}')"`}><div class="cpg-n">${fuera?"":`<span>${parseYmd(x).getDate()}</span><button type="button" class="cpg-add" onclick="DIR.agregarCal('${x}')" title="Agregar en este día" aria-label="Agregar en este día">+</button>`}</div>${fuera?"":l.slice(0,MAX).map(i=>chipPago(items[i],i)).join("")+(l.length>MAX?`<button type="button" class="cpg-mas" onclick="DIR.diaPagos('${x}')">+${l.length-MAX} más</button>`:"")}</div>`; }).join("")}</div>`).join("")}
    </div></section>`;
}


/* Cobro pendiente desde el calendario: guardar monto/fecha, marcar cobrado o quitarlo del mes */
async function cobroPend(i,acc){
  const it=(D._pagos||[])[i]; if(!it) return;
  const x=it.x, c=x.cuenta, monto=parseMonto(v("cpgM"))||x.monto, fecha=v("cpgF")||x.fecha;
  if(acc==="cobrado"){ closeModal(); if(x.cobro){ await sb.from("fin_cobros").update({monto,fecha}).eq("id",x.cobro.id); Object.assign(x.cobro,{monto,fecha}); } return cobrar(c.id||"",x.cobro?x.cobro.id:"",monto); }
  const cambio = acc==="quitar" ? {no_cobra:true} : {monto,fecha};
  let ok;
  if(x.cobro){ ok=await run(sb.from("fin_cobros").update(cambio).eq("id",x.cobro.id)); if(ok) Object.assign(D.fin_cobros.find(y=>y.id===x.cobro.id)||{},cambio); }
  else { const row=Object.assign({cuenta_id:c.id,titular:c.titular||c.negocio,fecha,monto,estado:"Pendiente",medio:"",obs:""},cambio);
    const { data, error } = await sb.from("fin_cobros").insert(row).select().single(); ok=!error; if(error) toast("No se pudo guardar: "+error.message); else if(data&&!D.fin_cobros.some(y=>y.id===data.id)) D.fin_cobros.push(data); }
  if(ok){ closeModal(); render(); toast(acc==="quitar"?c.negocio+" no se cobra este mes":"Cobro actualizado"); }
}
let _dragI=null;
function _drag(e,i){ _dragI=i; try{ e.dataTransfer.setData("text/plain",String(i)); e.dataTransfer.effectAllowed="move"; }catch(_){} }
function _drop(e,fecha){ e.preventDefault(); e.currentTarget.classList.remove("drop"); const i=_dragI; _dragI=null; if(i!=null) moverPago(i,fecha); }
async function moverPago(i,fecha){
  const it=(D._pagos||[])[i]; if(!it||!fecha||it.f===fecha) return;
  const r=D.fin_notas.find(x=>x.id===it.id); if(!r) return; const prev=r.fecha; r.fecha=fecha; render();
  const { error } = await sb.from("fin_notas").update({fecha}).eq("id",it.id);
  if(error){ r.fecha=prev; render(); toast("No se pudo mover."); }
}
function agregarCal(fecha){ formNota(null, fecha||(today().slice(0,7)===D.mes?today():D.mes+"-01")); }
function _agregar(t,f){
  const el=document.getElementById("acF"); if(el&&el.value) f=el.value;
  closeModal(); D._fpre=f;
  if(t==="nota") return formNota(null,f);
  if(t==="cob") return formCobro();
  if(t==="gas") return formGasto();
  return formPago();
}
function formNota(id,fecha){
  const n=id?(D.fin_notas.find(x=>x.id===id)||{}):{fecha:fecha||today(),texto:"",tipo:"cob"};
  const tipo=PAG_T[n.tipo]?n.tipo:"nota";
  openModal(`<h2>${id?"Editar":"Agendar"}</h2><form class="form" onsubmit="DIR.saveNota(event,'${id||""}')">
    <div class="f full"><div class="cpg-tsel" role="group" aria-label="Tipo">${Object.entries(PAG_T).map(([k,l])=>`<button type="button" class="cpg-tb ${k} ${k===tipo?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');document.getElementById('noTipo').value='${k}'">${l}</button>`).join("")}</div><input type="hidden" id="noTipo" value="${tipo}"></div>
    <label class="f full" for="noT">Qué es<input type="text" id="noT" required value="${esc(n.texto)}" placeholder="Ej: Pago Miki Delivery, Sueldo Anabella, Claude…"></label>
    <label class="f full" for="noF">Fecha<input type="date" id="noF" required value="${esc(n.fecha)}"></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_notas','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
  if(!S.mobile && !S.tab && !id) setTimeout(()=>{ const i=document.getElementById("noT"); if(i) i.focus(); });
}

async function saveNota(e,id){
  e.preventDefault();
  const data={texto:v("noT").trim(),fecha:v("noF"),tipo:v("noTipo")||"nota"};
  if(id){ const r=D.fin_notas.find(x=>x.id===id); const prev=r?{...r}:null; if(r) Object.assign(r,data); closeModal(); render();
    const { error } = await sb.from("fin_notas").update(data).eq("id",id); if(error){ if(r&&prev) Object.assign(r,prev); render(); toast("No se pudo guardar."); } return; }
  const { data:row, error } = await sb.from("fin_notas").insert(data).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(row && !D.fin_notas.some(x=>x.id===row.id)) D.fin_notas.push(row);
  closeModal(); render(); toast("Agendado");
}
const DIAS_L=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function diaPagos(k){
  const items=D._pagos||[], m=D.mes, l=items.map((it,i)=>[it,i]).filter(([it])=>diaHabil(it.f,m)===k);
  openModal(`<h2>${DIAS_L[parseYmd(k).getDay()]} ${parseYmd(k).getDate()}</h2><div class="cpg-dlist">${l.map(([it,i])=>chipPago(it,i)).join("")}</div><div class="actions pz-act"><div></div><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
function abrirPago(i){ const it=(D._pagos||[])[i]; if(it) formNota(it.id); }
/* ---------- Deudas de meses anteriores ---------- */
// Lo que quedó sin pagar antes de este mes (pendientes y lo que resta de los parciales), agrupado por cliente.
function restaDe(x){
  if(x.estado==="Pendiente") return Number(x.monto)||0;
  const m=String(x.obs||"").match(/resta \$\s?([\d.]+)/i); if(m) return Number(m[1].replace(/\./g,""))||0;
  const c=cuenta(x.cuenta_id); return c&&Number(c.pack)>Number(x.monto)?Number(c.pack)-Number(x.monto):0;
}
function deudas(){
  const mesAct=today().slice(0,7), by={};
  D.fin_cobros.filter(x=>(x.estado==="Pendiente"||x.estado==="Parcial")&&!x.no_cobra&&ym(x.fecha)<mesAct).forEach(x=>{
    const r=restaDe(x); if(r<=0) return;
    const k=x.cuenta_id||("t:"+(x.titular||"?")); const c=cuenta(x.cuenta_id);
    (by[k]=by[k]||{nombre:c?c.negocio:(x.titular||"Cliente"),cid:x.cuenta_id,items:[],total:0}).items.push({x,r}); by[k].total+=r;
  });
  return Object.values(by).map(g=>(g.items.sort((a,b)=>String(a.x.fecha).localeCompare(String(b.x.fecha))),g)).sort((a,b)=>b.total-a.total);
}
function bloqueDeudas(){
  const ds=deudas(), tot=ds.reduce((a,g)=>a+g.total,0); D._deu=ds;
  if(!ds.length) return `<div class="rs-ok">${icon("ok")}Nadie debe meses anteriores</div>`;
  return `<div class="dtot"><span>Total adeudado · ${ds.length} cliente${ds.length>1?"s":""}</span><b>${money(tot)}</b></div>
  <div class="dlist">${(D.deuAll?ds:ds.slice(0,5)).map((g,gi)=>`<div class="drow"><div class="dn">${esc(g.nombre)}</div>
    <div class="dm">${g.items.map(({x,r})=>`<button type="button" class="dchip" onclick="DIR.deudaAcc('${x.id}')" title="Cobrado o ya no se cobra">${MES_C[Number(String(x.fecha).slice(5,7))-1]} ${money(r)}${x.estado==="Parcial"?" · resta":""}</button>`).join("")}</div>
    <div class="dt"><b>${money(g.total)}</b><button class="btn sm" onclick="DIR.aviso(${gi})" title="Generar aviso de deuda">${icon("file")}Generar aviso</button></div></div>`).join("")}</div>${ds.length>5?`<button class="linkbtn rs-more" onclick="DIR._deuAll()">${D.deuAll?"Ver menos":`Ver los ${ds.length} clientes`}</button>`:""}
`;
}
function deudaAcc(id){
  const x=D.fin_cobros.find(c=>c.id===id); if(!x) return; const c=cuenta(x.cuenta_id), r=restaDe(x);
  openModal(`<h2>${esc(c?c.negocio:x.titular||"Deuda")}</h2>
  <form class="form" onsubmit="DIR._deudaMonto(event,'${id}')">
    <label class="f" for="dmMes">Mes<input type="month" id="dmMes" value="${esc(ym(x.fecha))}"></label>
    <label class="f" for="dmMon">Monto que debe<input ${MONTO_IN} id="dmMon" value="${montoVal(r)}"></label>
    <div class="actions"><div><button type="button" class="btn" onclick="DIR._deuda('${id}','nocobra')">Ya no se cobra</button></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn">Guardar monto</button><button type="button" class="btn pri" onclick="DIR._deuda('${id}','cobrado')">${icon("ok")}Cobrado</button></div></div>
  </form>`);
  if(!S.mobile&&!S.tab) setTimeout(()=>{ const i=document.getElementById("dmMon"); if(i){ i.focus(); i.select(); } },50);
}
async function _deuda(id,acc){
  const x=D.fin_cobros.find(c=>c.id===id); if(!x) return;
  const cambio = acc==="cobrado" ? {estado:"Pagado", monto:(x.estado==="Parcial"?Number(x.monto)+restaDe(x):Number(x.monto)), obs:(x.obs?x.obs+" · ":"")+"saldado "+fmtDate(today())} : {no_cobra:true};
  if(await run(sb.from("fin_cobros").update(cambio).eq("id",id), acc==="cobrado"?"Marcado como cobrado":"Sacado de deudas")){ Object.assign(x,cambio); closeModal(); render(); }
}
async function _deudaMonto(e,id){
  e.preventDefault();
  const x=D.fin_cobros.find(c=>c.id===id); if(!x) return;
  const monto=parseMonto(v("dmMon")), mes=v("dmMes")||ym(x.fecha);
  if(!(monto>0)){ toast("Escribí el monto"); return; }
  const fecha = ym(x.fecha)===mes ? x.fecha : mes+"-01";
  // pendiente: el monto es lo que debe; parcial: se guarda cuánto resta en la observación
  const cambio = x.estado==="Parcial"
    ? {fecha, obs:`Pagó ${money(x.monto)} · resta ${money(monto)}`}
    : {fecha, monto};
  if(await run(sb.from("fin_cobros").update(cambio).eq("id",id),"Monto actualizado")){ Object.assign(x,cambio); closeModal(); render(); }
}
function formDeuda(){
  const cs=D.fin_cuentas.slice().sort((a,b)=>a.negocio.localeCompare(b.negocio));
  openModal(`<h2>Agregar deuda</h2><form class="form" onsubmit="DIR.saveDeuda(event)">
    <label class="f full" for="deC">Cliente<select id="deC" onchange="document.getElementById('deOtroW').style.display=this.value==='otro'?'':'none'"><option value="">Elegí…</option>${cs.map(c=>`<option value="${c.id}">${esc(c.negocio)}</option>`).join("")}<option value="otro">Otro (escribir)…</option></select></label>
    <label class="f full" id="deOtroW" style="display:none" for="deO">Nombre del cliente<input type="text" id="deO"></label>
    <label class="f" for="deM">Mes que debe<input type="month" id="deM" required value="${addMes(today().slice(0,7),-1)}"></label>
    <label class="f" for="deMo">Monto<input ${MONTO_IN} id="deMo" required></label>
    <div class="actions"><div></div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Agregar</button></div></div></form>`);
}
async function saveDeuda(e){
  e.preventDefault();
  const cid=v("deC"), c=cid&&cid!=="otro"?cuenta(cid):null, titular=c?c.titular||c.negocio:v("deO").trim();
  if(!c&&!titular){ toast("Elegí o escribí el cliente"); return; }
  const row={cuenta_id:c?c.id:null,titular,fecha:v("deM")+"-01",monto:parseMonto(v("deMo")),estado:"Pendiente"};
  const { data, error } = await sb.from("fin_cobros").insert(row).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(!D.fin_cobros.some(x=>x.id===data.id)) D.fin_cobros.push(data); closeModal(); render(); toast("Deuda agregada");
}
function filaCobrar(x){
  const c=x.cuenta, late=x.fecha<today();
  return `<div class="rc-row"><div class="rc-d ${late?"late":""}"><b>${parseYmd(x.fecha).getDate()}</b><span>${MES_C[parseYmd(x.fecha).getMonth()]}</span></div>
    <div class="rc-m"><b>${esc(c.negocio)}</b><span>${late?"Vencido":"Vence pronto"}${c.titular&&c.titular!==c.negocio?" · "+esc(c.titular):""}</span></div>
    <div class="rc-v">${money(x.monto)}</div>
    <button class="btn sm wa ic" onclick="DIR.recordar('${c.id||""}','${x.fecha}',${x.monto})" title="Recordar pago por WhatsApp" aria-label="Recordar por WhatsApp">${icon("wa")}</button>
    <button class="btn sm pri ic" onclick="DIR.cobrar('${c.id||""}','${x.cobro?x.cobro.id:""}',${x.monto})" title="Marcar cobrado" aria-label="Marcar cobrado">${icon("ok")}</button></div>`;
}
function grafico(m){
  const meses=[...Array(12)].map((_,i)=>addMes(m,i-11));
  const data=meses.map(x=>{ const t=totalesMes(x); return {m:x, a:t.cobrado, b:t.gastos+t.equipo}; });
  const max=Math.max(1,...data.map(d=>Math.max(d.a,d.b)));
  const W=640,H=230,pl=44,pb=26,bw=(W-pl)/12;
  const y=v=>H-pb-(v/max)*(H-pb-10);
  const ticks=[0,.25,.5,.75,1].map(k=>max*k);
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cobrado contra egresos por mes">
    ${ticks.map(v=>`<line x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${pl-6}" y="${y(v)+4}" class="ax" text-anchor="end">${v>=1e6?(v/1e6).toFixed(1)+"M":Math.round(v/1e3)+"k"}</text>`).join("")}
    ${data.map((d,i)=>{ const x=pl+i*bw+bw*.14, w=bw*.34; return `<g><title>${mesLabel(d.m)}: cobrado ${money(d.a)} · egresos ${money(d.b)}</title>
      <rect x="${x}" y="${y(d.a)}" width="${w}" height="${Math.max(0,H-pb-y(d.a))}" rx="3" class="ba ${d.m===m?"cur":""}"/>
      <rect x="${x+w+2}" y="${y(d.b)}" width="${w}" height="${Math.max(0,H-pb-y(d.b))}" rx="3" class="bb"/>
      <text x="${pl+i*bw+bw/2}" y="${H-8}" class="ax ${d.m===m?"cur":""}" text-anchor="middle">${MES_C[Number(d.m.slice(5))-1]}</text></g>`; }).join("")}
  </svg>`;
}
function ventasSede(m){
  // mismos números que Comercial (automáticos desde Prospectos cuando corresponde) + lo cobrado del mes por sede
  const rows=SEDES3.map(sd=>{
    const c=efectiva(sd,m)||{};
    const altas=D.fin_cuentas.filter(x=>x.alta&&ym(x.alta)===m&&(x.sede||"Tucumán")===sd);
    const cobrado=D.fin_cobros.filter(x=>ym(x.fecha)===m&&x.estado!=="Pendiente"&&((cuenta(x.cuenta_id)||{}).sede||"Tucumán")===sd).reduce((a,x)=>a+Number(x.monto),0);
    const prospectos=Number(c.prospectos)||0, nuevos=Number(c.clientes_nuevos)||0;
    return {sd,prospectos,nuevos,ingresos:Number(c.ingresos)||altas.reduce((a,x)=>a+Number(x.pack||0),0),cobrado};
  });
  const tot=rows.reduce((a,r)=>({prospectos:a.prospectos+r.prospectos,nuevos:a.nuevos+r.nuevos,ingresos:a.ingresos+r.ingresos,cobrado:a.cobrado+r.cobrado}),{prospectos:0,nuevos:0,ingresos:0,cobrado:0});
  const card=(n,r)=>sedeCard(n,[["Prospectos",r.prospectos||"—"],["Clientes nuevos",r.nuevos||0,true],["Conversión",r.prospectos?Math.round(r.nuevos/r.prospectos*1000)/10+"%":"—"],["Ingresos nuevos",r.ingresos?money(r.ingresos):"—"],["Cobrado del mes",r.cobrado?money(r.cobrado):"—",true]]);
  return `<div class="sede-cards rows zocalo vsede">${rows.map(r=>card(r.sd,r)).join("")}${card("Total",tot)}</div>`;
}
function sedeCard(nombre, mets, extra){
  return `<div class="sede-card" style="--sc:${nombre==="Total"?"var(--ink-2)":sedeColor(nombre)}"><div class="sc-h"><span class="sede-dot" style="--sc:${nombre==="Total"?"var(--ink-2)":sedeColor(nombre)}"></span><b>${esc(nombre)}</b>${extra||""}</div>
    <div class="sc-m">${mets.map(([l,v,strong])=>`<div><span>${l}</span>${strong?`<b>${v}</b>`:`<em>${v}</em>`}</div>`).join("")}</div></div>`;
}
function gastosPorCat(m){
  const by={};
  D.fin_gastos.filter(x=>ym(x.fecha)===m).forEach(x=>by[x.categoria||"Otros"]=(by[x.categoria||"Otros"]||0)+Number(x.monto));
  const eq=D.fin_equipo.filter(x=>ym(x.fecha)===m&&x.concepto!=="Retiro").reduce((a,x)=>a+Number(x.monto),0);
  if(eq) by["Equipo"]=(by["Equipo"]||0)+eq;
  return by;
}
function listaGastos(m){
  const gs=D.fin_gastos.filter(x=>ym(x.fecha)===m).sort((a,b)=>(a.pagado!==false)-(b.pagado!==false)||Number(b.monto)-Number(a.monto));
  const eq=D.fin_equipo.filter(x=>ym(x.fecha)===m&&x.concepto!=="Retiro").reduce((a,x)=>a+Number(x.monto),0);
  if(!gs.length&&!eq) return emptyMsg("Sin gastos cargados este mes.","file");
  const fila=(n,mo,pend)=>`<div class="rg-row"><span>${esc(n)}${pend?` <i class="rg-pend">Pendiente</i>`:""}</span><b>${money(mo)}</b></div>`;
  return `<div class="rg-list">${gs.slice(0,6).map(g=>fila(g.concepto||"Gasto",g.monto,g.pagado===false)).join("")}${gs.length>6?`<div class="s" style="padding:4px 0">y ${gs.length-6} más</div>`:""}${eq?fila("Equipo (sueldos y pagos)",eq,false):""}</div>`;
}
function barrasCat(m){
  const by=gastosPorCat(m), prev=gastosPorCat(addMes(m,-1));
  const arr=Object.entries(by).sort((a,b)=>b[1]-a[1]), tot=arr.reduce((a,x)=>a+x[1],0), totPrev=Object.values(prev).reduce((a,x)=>a+x,0);
  if(!arr.length) return emptyMsg("Sin gastos cargados este mes.","file");
  const dlt=(a,b)=>{ if(!b) return `<span class="gd nuevo">nuevo</span>`; const p=Math.round((a-b)/b*100); return p===0?`<span class="gd">=</span>`:`<span class="gd ${p>0?"sube":"baja"}">${p>0?"▲":"▼"} ${Math.abs(p)}%</span>`; };
  const mp=MES_L[Number(addMes(m,-1).slice(5))-1].toLowerCase();
  return `<div class="gtot"><div><small>Total gastado</small><b>${money(tot)}</b></div><div><small>vs ${mp}</small>${totPrev?dlt(tot,totPrev):"<b>—</b>"}</div><div><small>Categorías</small><b>${arr.length}</b></div></div>
  <div class="hbars g2b">${arr.map(([k,v])=>`<div class="hb2"><div class="hb2-t"><span>${esc(k)}</span><b>${money(v)}</b></div><div class="hb2-b"><i style="width:${Math.max(2,v/tot*100)}%"></i></div><div class="hb2-s"><span>${Math.round(v/tot*100)}% del total</span>${dlt(v,prev[k]||0)}</div></div>`).join("")}</div>`;
}

/* ---------- Cobros ---------- */
function vCobros(){
  const seg=`<div class="seg"><button class="${D.sub==="mes"?"on":""}" onclick="DIR.sub('mes')">Cobros del mes</button><button class="${D.sub==="cuentas"?"on":""}" onclick="DIR.sub('cuentas')">Clientes Furor</button></div>`;
  if(D.sub==="cuentas") return vCuentas(seg);
  const m=D.mes, list=D.fin_cobros.filter(c=>ym(c.fecha)===m).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
  const t=totalesMes(m), pc=porCobrar(m), sinGen=pc.filter(x=>!x.cobro).length;
  return `<div class="toolbar">${seg}<span style="flex:1"></span>
    ${sinGen?`<button class="btn" onclick="DIR.generar()">${icon("plus")}Generar ${sinGen} cobro${sinGen>1?"s":""} pendiente${sinGen>1?"s":""}</button>`:""}
    <button class="btn" onclick="DIR.cbu()">${icon("copy")}CBU / alias</button>
    <button class="btn pri" onclick="DIR.formCobro()">${icon("plus")}Registrar cobro</button></div>
  <div class="kpis k2" style="margin-bottom:14px"><div class="kpi"><div class="v" style="color:var(--ok)">${money(t.cobrado)}</div><div class="l">Cobrado</div></div><div class="kpi"><div class="v">${list.filter(c=>c.estado!=="Pendiente").length} / ${list.length}</div><div class="l">Pagos realizados</div></div></div>
  <div class="table-wrap"><table class="rtable rt-cob"><thead><tr><th>Fecha</th><th>Cliente</th><th>Monto</th><th>Estado</th><th>Observaciones</th><th></th></tr></thead><tbody>
  ${list.map(c=>{ const cu=cuenta(c.cuenta_id); const late=c.estado==="Pendiente"&&c.fecha<today(); return `<tr>
    <td class="rt-fecha">${fmtDate(c.fecha)}</td><td class="rt-cli"><b>${esc(cu?cu.negocio:c.titular)}</b><div class="s">${esc(c.titular||cu?.titular||"")}${cu&&incluyeTxt(cu)?" · "+esc(incluyeTxt(cu)):""}</div></td><td class="num" data-l="Monto">${inlMonto("fin_cobros",c.id,"monto",c.monto)}</td>
    <td data-l="Estado" class="rt-full rt-est">${segEstado(c.id,c.estado,late)}</td><td class="rt-full rt-obs"><input class="inl obs" type="text" maxlength="60" aria-label="Observaciones" placeholder="Observación" value="${esc(c.obs||"")}" onkeydown="if(event.key==='Enter')this.blur()" onchange="DIR.campo('fin_cobros','${c.id}','obs',this.value.trim())"></td>
    <td class="acts-td"><button class="btn sm rec-btn" onclick="DIR.recibo('${c.id}')" title="Generar recibo">${icon("file")}Recibo</button><button class="btn sm ghost ic" onclick="DIR.formCobro('${c.id}')" title="Más opciones" aria-label="Editar">${icon("edit")}</button></td></tr>`; }).join("")
   || `<tr><td colspan="6">${emptyMsg("Sin cobros registrados en este mes.","file")}</td></tr>`}
  </tbody></table></div>`;
}
function vCuentas(seg){
  // "Clientes Furor <año>": registro de altas como la planilla. Cada cliente que contrata queda asentado
  // con la fecha de su primer pago, aunque después se dé de baja.
  const anios=[...new Set(D.fin_cuentas.filter(c=>c.alta).map(c=>c.alta.slice(0,4)))].sort().reverse();
  const y=D.cuAnio||anios[0]||today().slice(0,4);
  const q=D.q.toLowerCase();
  const delAnio=D.fin_cuentas.filter(c=>c.alta&&c.alta.startsWith(y));
  const list=delAnio.filter(c=>!q||[c.negocio,c.titular,c.sede,c.responsable].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>a.alta.localeCompare(b.alta)||a.negocio.localeCompare(b.negocio));
  const porMes={}; list.forEach(c=>(porMes[c.alta.slice(0,7)]=porMes[c.alta.slice(0,7)]||[]).push(c));
  const sinFecha=D.fin_cuentas.filter(c=>!c.alta);
  const totPack=delAnio.reduce((a,c)=>a+Number(c.pack||0),0);
  const fila=c=>{ const con=c.cobro_con?cuenta(c.cobro_con):null; return `<button type="button" class="cu-row ${c.activo?"":"baja"}" onclick="DIR.formCuenta('${c.id}')" title="Editar">
    <span class="cu-neg"><b>${esc(c.negocio)}</b>${con?`<span class="s">con ${esc(con.negocio)}</span>`:""}</span>
    <span class="cu-nom">${esc(c.titular||"—")}</span>
    <span class="cu-fec">${esc(c.alta.slice(8,10)+"-"+c.alta.slice(5,7)+"-"+c.alta.slice(0,4))}</span>
    <span class="cu-resp">${esc(c.responsable||"MC")}</span>
    <span class="cu-mon num">${money(c.pack)}</span>
    <span class="cu-sede"><span class="cu-dot" style="--sc:${sedeColor(c.sede||"Tucumán")}"></span>${esc(c.sede||"Tucumán")}</span>
  </button>`; };
  return `<div class="toolbar">${seg}<input type="search" id="dirQ" placeholder="Buscar cliente…" value="${esc(D.q)}" oninput="DIR.buscar(this.value)">${anios.length>1?`<select aria-label="Año" onchange="DIR._cuAnio(this.value)">${anios.map(a=>`<option ${a===y?"selected":""}>${a}</option>`).join("")}</select>`:""}<span style="flex:1"></span><button class="btn pri" onclick="DIR.formCuenta()">${icon("plus")}Nuevo cliente</button></div>
  <div class="kpis k2" style="margin-bottom:14px">
    <div class="kpi"><div class="v">${delAnio.length}</div><div class="l">Clientes que ingresaron en ${y}</div></div>
    <div class="kpi"><div class="v">${S.mobile?moneyK(totPack):money(totPack)}</div><div class="l">Suma de packs vendidos</div></div>
  </div>
  <div class="card cuentas2">
    <div class="cu-titulo"><h2>Clientes Furor ${y}</h2></div>
    <div class="cu-head"><span>Negocio</span><span>Nombre</span><span>Fecha de pago</span><span>Resp.</span><span class="num">Pack</span><span>Sede</span></div>
    ${Object.keys(porMes).map(m=>{ const it=porMes[m], sum=it.reduce((a,c)=>a+Number(c.pack||0),0);
      return `<div class="cu-mes"><b>${MES_L[Number(m.slice(5))-1]}</b></div>${it.map(fila).join("")}`; }).join("")
      || `<div style="padding:16px">${emptyMsg(q?"No encontré clientes con esa búsqueda.":"Todavía no hay clientes cargados en "+y+".","users")}</div>`}
  </div>
  ${sinFecha.length?`<p class="s" style="margin:10px 2px 0">Hay ${sinFecha.length} cliente${sinFecha.length>1?"s":""} sin fecha de pago (${sinFecha.map(c=>esc(c.negocio)).join(", ")}). Cargale la fecha con el lápiz para que entre en el registro.</p>`:""}`;
}

/* ---------- Gastos ---------- */
function vGastos(){
  const m=D.mes;
  const seg=`<div class="seg"><button class="${!D.anual?"on":""}" onclick="DIR.anual(false)">Del mes</button><button class="${D.anual?"on":""}" onclick="DIR.anual(true)">Vista anual</button></div>`;
  if(D.anual){
    const y=m.slice(0,4), meses=[...Array(12)].map((_,i)=>`${y}-${pad(i+1)}`);
    const conceptos=[...new Set(D.fin_gastos.filter(g=>String(g.fecha).startsWith(y)).map(g=>g.concepto))].sort();
    const val=(k,mm)=>D.fin_gastos.filter(g=>g.concepto===k&&ym(g.fecha)===mm).reduce((a,g)=>a+Number(g.monto),0);
    return `<div class="toolbar">${seg}</div><div class="table-wrap"><table class="anual"><thead><tr><th>Concepto</th>${meses.map((mm,i)=>`<th class="num">${MES_C[i]}</th>`).join("")}<th class="num">Total</th></tr></thead><tbody>
    ${conceptos.map(k=>{ const vs=meses.map(mm=>val(k,mm)); return `<tr><td>${esc(k)}</td>${vs.map(v=>`<td class="num">${v?moneyK(v):""}</td>`).join("")}<td class="num"><b>${moneyK(vs.reduce((a,b)=>a+b,0))}</b></td></tr>`; }).join("")}
    <tr class="tot"><td><b>Total</b></td>${meses.map(mm=>`<td class="num"><b>${moneyK(D.fin_gastos.filter(g=>ym(g.fecha)===mm).reduce((a,g)=>a+Number(g.monto),0))}</b></td>`).join("")}<td class="num"><b>${moneyK(D.fin_gastos.filter(g=>String(g.fecha).startsWith(y)).reduce((a,g)=>a+Number(g.monto),0))}</b></td></tr>
    </tbody></table></div>`;
  }
  const list=D.fin_gastos.filter(g=>ym(g.fecha)===m).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha))||String(a.concepto||"").localeCompare(String(b.concepto||""))); // del 1 al 31
  const tot=list.reduce((a,g)=>a+Number(g.monto),0), prev=D.fin_gastos.filter(g=>ym(g.fecha)===addMes(m,-1)).reduce((a,g)=>a+Number(g.monto),0);
  return `<div class="toolbar">${seg}<span style="flex:1"></span>${!list.length&&prev?`<button class="btn" onclick="DIR.copiarGastos()">Traer los gastos del mes anterior</button>`:""}<button class="btn pri" onclick="DIR.formGasto()">${icon("plus")}Cargar gasto</button></div>
  <div class="table-wrap"><table class="rtable"><thead><tr><th>Fecha</th><th>Concepto</th><th class="num">Monto</th><th>Estado</th><th></th></tr></thead><tbody>
    ${list.map(g=>`<tr class="${g.pagado===false?"g-pend":""}"><td class="rt-fecha">${fmtDate(g.fecha)}</td><td class="rt-cli"><b>${esc(g.concepto)}</b>${g.sede?`<div class="s">${esc(g.sede)}</div>`:""}</td><td class="num" data-l="Monto"><b>${money(g.monto)}</b></td><td data-l="Estado"><button type="button" class="gpag ${g.pagado===false?"pend":"ok"}" onclick="DIR.pagoGasto('${g.id}')" title="Tocá para cambiar">${g.pagado===false?"Pendiente":"Pagado"}</button></td><td><button class="btn sm ghost" onclick="DIR.formGasto('${g.id}')">Editar</button></td></tr>`).join("")||`<tr><td colspan="5">${emptyMsg("Sin gastos en este mes.","file")}</td></tr>`}
    ${list.length?`<tr class="tot"><td colspan="2"><b>Total</b></td><td class="num"><b>${money(tot)}</b></td><td colspan="2"></td></tr>`:""}
  </tbody></table></div>`;
}

/* ---------- Equipo ---------- */
function vEquipo(){
  const m=D.mes, y=m.slice(0,4);
  const list=D.fin_equipo.filter(e=>ym(e.fecha)===m).sort((a,b)=>a.persona.localeCompare(b.persona));
  const personas=[...new Set(D.fin_equipo.filter(e=>String(e.fecha).startsWith(y)).map(e=>e.persona))];
  const anual=personas.map(p=>({p,tot:D.fin_equipo.filter(e=>e.persona===p&&String(e.fecha).startsWith(y)).reduce((a,e)=>a+Number(e.monto),0)})).sort((a,b)=>b.tot-a.tot);
  const tot=list.filter(e=>e.concepto!=="Retiro").reduce((a,e)=>a+Number(e.monto),0);
  return `<div class="toolbar"><span class="s">Sueldos, comisiones y pagos por trabajo. El retiro de Marcelo se muestra aparte y no cuenta como gasto.</span><span style="flex:1"></span>${!list.length&&D.fin_equipo.some(e=>ym(e.fecha)===addMes(m,-1))?`<button class="btn" onclick="DIR.copiarEquipo()">Copiar sueldos del mes anterior</button>`:""}<button class="btn pri" onclick="DIR.formPago()">${icon("plus")}Cargar pago</button></div>
  <div class="split"><div class="table-wrap"><table class="rtable"><thead><tr><th>Persona</th><th>Concepto</th><th class="num">Monto</th><th>Estado</th><th></th></tr></thead><tbody>
    ${list.map(e=>`<tr class="${e.concepto==="Retiro"?"dim":""}"><td class="rt-cli"><b>${esc(e.persona)}</b>${e.notas&&e.notas!=="Importado de CAJA"?`<div class="s">${esc(e.notas)}</div>`:""}</td><td data-l="Concepto">${esc(e.concepto)}</td><td class="num" data-l="Monto"><b>${money(e.monto)}</b></td><td data-l="Estado"><span class="pill ${e.pagado?"ok":"warn"}">${e.pagado?"Pagado":"A pagar"}</span></td><td><button class="btn sm ghost" onclick="DIR.formPago('${e.id}')">Editar</button></td></tr>`).join("")||`<tr><td colspan="5">${emptyMsg("Sin pagos cargados este mes.","users")}</td></tr>`}
    ${list.length?`<tr class="tot"><td colspan="2"><b>Total equipo (sin retiro)</b></td><td class="num"><b>${money(tot)}</b></td><td colspan="2"></td></tr>`:""}
  </tbody></table></div>
  <section class="card">${cardH("Acumulado "+y)}<div class="hbars">${anual.map(a=>`<div class="hb"><span>${esc(a.p)}</span><div><i style="width:${a.tot/Math.max(1,anual[0]?.tot||1)*100}%"></i></div><b>${moneyK(a.tot)}</b></div>`).join("")}</div></section></div>`;
}

/* ---------- Visitas (producciones con clientes) ---------- */
function vVisitas(){
  const m=D.mes, list=D.fin_visitas.filter(v=>ym(v.mes)===m).sort((a,b)=>String(a.fecha||"9999").localeCompare(String(b.fecha||"9999")));
  const tot=list.reduce((a,v)=>a+v.visitas,0), hechas=list.reduce((a,v)=>a+Math.min(v.hechas,v.visitas),0);
  const film=list.reduce((a,v)=>a+Number(v.pago_filmaker||0),0), hook=list.reduce((a,v)=>a+Number(v.pago_hook||0),0);
  const deuda=list.filter(v=>!v.pagado).reduce((a,v)=>a+Number(v.pago_filmaker||0),0);
  const nombres=[...new Set(D.fin_visitas.map(v=>v.filmaker).filter(Boolean))];
  const activos=D.fin_cuentas.filter(c=>c.activo).sort((a,b)=>a.negocio.localeCompare(b.negocio));
  // visitas que el equipo agendó en la Agenda este mes y todavía no están acá
  return `
  <form class="vadd card" onsubmit="DIR.nuevaVisita(event)">
    <b>Agregar visita</b>
    <select id="nvCu" aria-label="Cliente" onchange="DIR._nv('cuenta',this.value)"><option value="">Elegí el cliente…</option>${activos.map(c=>`<option value="${c.id}" ${D.nv.cuenta===c.id?"selected":""}>${esc(c.negocio)}</option>`).join("")}<option value="otro" ${D.nv.cuenta==="otro"?"selected":""}>Otro (escribir)…</option></select>
    ${D.nv.cuenta==="otro"?`<input id="nvTxt" type="text" placeholder="Nombre del negocio" required>`:""}
    <label class="s" style="display:flex;align-items:center;gap:6px">Visitas <input id="nvN" class="inl dia" type="number" min="1" max="12" value="${D.nv.n||1}" onchange="DIR._nv('n',+this.value)"></label>
    <button class="btn pri">${icon("plus")}Agregar</button>
  </form>
  <datalist id="dlFilm">${nombres.map(n=>`<option value="${esc(n)}">`).join("")}</datalist>
  <div class="table-wrap"><table class="rtable vtbl"><thead><tr><th>Cliente</th><th>Visitas</th><th>Fecha</th><th>Filmaker</th><th class="num">Pago filmaker</th><th class="num">Modelo (cliente)</th><th>Pago</th><th></th></tr></thead><tbody>
  ${list.map(v=>`<tr>
    <td class="rt-cli"><b>${esc(v.negocio)}</b>${v.fechas_txt?`<div class="s">${esc(v.fechas_txt)}</div>`:""}${v.notas?`<div class="s">${esc(v.notas)}</div>`:""}</td>
    <td data-l="Visitas hechas"><div class="vchecks">${[...Array(v.visitas)].map((_,i)=>`<button type="button" class="${i<v.hechas?"on":""}" title="Visita ${i+1}: ${i<v.hechas?"hecha":"pendiente"}" onclick="DIR.hecha('${v.id}',${i+1})">${i<v.hechas?icon("ok"):""}</button>`).join("")}<span class="vcant"><button type="button" class="vmenos" title="Quitar una visita" aria-label="Quitar una visita" onclick="DIR.cantVis('${v.id}',-1)" ${v.visitas<=1?"disabled":""}>−</button><button type="button" class="vmas" title="Agregar una visita" aria-label="Agregar una visita" onclick="DIR.cantVis('${v.id}',1)">+</button></span></div></td>
    <td data-l="Fecha"><input class="inl" type="date" value="${esc(v.fecha||"")}" onchange="DIR.campo('fin_visitas','${v.id}','fecha',this.value||null)"></td>
    <td data-l="Filmaker"><input class="inl" type="text" list="dlFilm" value="${esc(v.filmaker||"")}" placeholder="Nombre…" onchange="DIR.campo('fin_visitas','${v.id}','filmaker',this.value)"></td>
    <td class="num" data-l="Pago filmaker">${inlMonto("fin_visitas",v.id,"pago_filmaker",v.pago_filmaker)}</td>
    <td class="num" data-l="Modelo (lo paga el cliente)">${inlMonto("fin_visitas",v.id,"pago_hook",v.pago_hook)}</td>
    <td class="rt-full" data-l="Pago"><div class="estsel"><button type="button" class="ok ${v.pagado?"on":""}" onclick="DIR.campo('fin_visitas','${v.id}','pagado',true)">Pagado</button><button type="button" class="warn ${!v.pagado?"on":""}" onclick="DIR.campo('fin_visitas','${v.id}','pagado',false)">Pendiente</button></div></td>
    <td><button class="btn sm ghost ic" onclick="DIR.borrar('fin_visitas','${v.id}')" title="Borrar" aria-label="Borrar">✕</button></td></tr>`).join("")
   || `<tr><td colspan="8">${emptyMsg("Sin visitas cargadas en "+mesLabel(m).toLowerCase()+".","cal")}</td></tr>`}
  </tbody></table></div>`;
}
const cuentaDeCliente = cid => cid ? D.fin_cuentas.find(c=>c.cliente_id===cid) : null;
async function nuevaVisita(e){
  e.preventDefault();
  const sel=D.nv.cuenta; if(!sel){ toast("Elegí el cliente"); return; }
  const cu=sel==="otro"?null:cuenta(sel), negocio=cu?cu.negocio:(document.getElementById("nvTxt")?.value||"").trim(); if(!negocio) return;
  const prev=[...D.fin_visitas].sort((a,b)=>String(b.creado).localeCompare(String(a.creado))).find(v=>Number(v.pago_filmaker)>0)||{};
  const row={mes:D.mes+"-01",cuenta_id:cu?cu.id:null,negocio,visitas:Math.max(1,Math.min(12,D.nv.n||1)),hechas:0,pago_filmaker:prev.pago_filmaker||0,filmaker:prev.filmaker||""};
  const { data, error } = await sb.from("fin_visitas").insert(row).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(data && !D.fin_visitas.some(v=>v.id===data.id)) D.fin_visitas.push(data);
  D.nv={cuenta:"",n:1}; render(); toast("Visita agregada");
}
async function desdeAgenda(eid){
  const ev=(S.eventos||[]).find(x=>x.id===eid); if(!ev) return;
  const cu=cuentaDeCliente(ev.cliente_id);
  const prev=[...D.fin_visitas].sort((a,b)=>String(b.creado).localeCompare(String(a.creado))).find(v=>Number(v.pago_filmaker)>0)||{};
  const row={mes:ym(ev.fecha)+"-01",cuenta_id:cu?cu.id:null,negocio:cu?cu.negocio:(cliName(ev.cliente_id)||ev.titulo),visitas:1,hechas:ev.fecha<=today()?1:0,fecha:ev.fecha,evento_id:ev.id,pago_filmaker:prev.pago_filmaker||0,filmaker:prev.filmaker||""};
  const { data, error } = await sb.from("fin_visitas").insert(row).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(data && !D.fin_visitas.some(v=>v.id===data.id)) D.fin_visitas.push(data);
  render(); toast("Visita sumada");
}
async function cantVis(id,d){
  const v=D.fin_visitas.find(x=>x.id===id); if(!v) return;
  const n=Math.max(1,Math.min(12,(v.visitas||1)+d)); if(n===v.visitas) return;
  const prev={visitas:v.visitas,hechas:v.hechas}; v.visitas=n; v.hechas=Math.min(v.hechas||0,n); render();
  const { error } = await sb.from("fin_visitas").update({visitas:v.visitas,hechas:v.hechas}).eq("id",id);
  if(error){ Object.assign(v,prev); render(); toast("No se pudo guardar."); } else toast(n+" visita"+(n>1?"s":""));
}
function hecha(id,n){ const v=D.fin_visitas.find(x=>x.id===id); if(!v) return; campo("fin_visitas",id,"hechas", v.hechas>=n ? n-1 : n); }

/* ---------- Comercial ---------- */
/* Comercial: prospectos, honorarios, llamadas y clientes nuevos salen solos de Prospectos
   desde el primer mes en que cada sede cargó prospectos en la app. Antes de eso, lo cargado a mano. */
const SEDES3=["Tucumán","Salta","Santiago del Estero"];
const ETAPA_ORD=["Contactado","Honorarios enviados","Llamada","Reunión","Pendiente avanzar","Ganado"];
const mesLocal = ts => ts ? ymd(new Date(ts)).slice(0,7) : "";
function autoDesde(sede){ const ms=S.prospectos.filter(p=>p.sede===sede).map(p=>mesLocal(p.creado)).filter(Boolean).sort(); return ms[0]||null; }
function autoCamp(sede,mes){
  const d=autoDesde(sede); if(!d||mes<d||mes>today().slice(0,7)) return null;
  const pr=S.prospectos.filter(p=>p.sede===sede&&mesLocal(p.creado)===mes);
  const lleg=e=>pr.filter(p=>ETAPA_ORD.indexOf(p.etapa)>=ETAPA_ORD.indexOf(e)).length;
  return {prospectos:pr.length, pdf:lleg("Honorarios enviados"), llamadas:lleg("Llamada"), clientes_nuevos:lleg("Ganado"), pendientes:pr.filter(p=>p.etapa==="Pendiente avanzar").length, no_interesados:pr.filter(p=>p.etapa==="Perdido").length};
}
function efectiva(sede,mes){
  const rec=D.fin_campanas.find(c=>c.sede===sede&&ym(c.mes)===mes)||null, a=autoCamp(sede,mes);
  if(!rec&&!a) return null;
  return Object.assign({sede,mes:mes+"-01"},rec||{},a||{},{_rec:rec,_auto:!!a});
}
function vComercial(){
  const y=D.mes.slice(0,4), hoyM=today().slice(0,7);
  const mesesSet=new Set(D.fin_campanas.filter(c=>String(c.mes).startsWith(y)).map(c=>ym(c.mes)));
  SEDES3.forEach(sd=>{ const d=autoDesde(sd); if(!d) return; for(let m=d;m<=hoyM;m=addMes(m,1)) if(m.startsWith(y)) mesesSet.add(m); });
  const meses=[...mesesSet].sort().reverse();
  const efs=meses.flatMap(m=>SEDES3.map(sd=>efectiva(sd,m)).filter(Boolean));
  const f=(v)=>v==null||v===""?"—":v;
  if(D.camMes==null) D.camMes = meses.includes(D.mes) ? D.mes : (meses[0]||"");
  const sel=D.camMes, sub=sel?efs.filter(c=>ym(c.mes)===sel):efs;
  const agg=list=>{ const t={prospectos:0,llamadas:0,pdf:0,clientes_nuevos:0,inversion:0,ingresos:0}; list.forEach(c=>Object.keys(t).forEach(k=>t[k]+=Number(c[k])||0)); return t; };
  const mets=c=>{ const conv=c.prospectos&&c.clientes_nuevos!=null?Math.round(c.clientes_nuevos/c.prospectos*1000)/10+"%":"—", cpp=c.prospectos&&c.inversion?money(c.inversion/c.prospectos):"—", roas=c.inversion&&c.ingresos?(c.ingresos/c.inversion).toFixed(1)+"x":"—";
    return [["Prospectos",f(c.prospectos)],["Llamadas",f(c.llamadas)],["Honorarios enviados",f(c.pdf)],["Clientes nuevos",f(c.clientes_nuevos),true],["Conversión",conv,true],["Inversión ads",c.inversion?money(c.inversion):"—"],["Costo x prospecto",cpp],["Ingresos",c.ingresos?money(c.ingresos):"—",true],["ROAS",roas,true]]; };
  const tagAuto=`<span class="pill auto-tag" title="Prospectos, llamadas, honorarios y clientes nuevos se calculan solos desde Prospectos">Auto</span>`;
  const edBtn=(c,sd)=>`<button class="btn sm ghost ic" style="margin-left:auto" onclick="DIR.formCampana('${c&&c._rec?c._rec.id:""}','${sd}','${sel}')" title="${c&&c._auto?"Cargar inversión e ingresos":"Editar"}" aria-label="Editar">${icon("edit")}</button>`;
  const cards = sel
    ? SEDES3.map(sd=>{ const c=sub.find(x=>x.sede===sd); return c?sedeCard(sd,mets(c),(c._auto?tagAuto:"")+edBtn(c,sd)):sedeCard(sd,[["Sin datos cargados",""]],edBtn(null,sd)); }).join("") + (sub.length>1?sedeCard("Total",mets(agg(sub))):"")
    : SEDES3.map(sd=>sedeCard(sd,mets(agg(efs.filter(c=>c.sede===sd))))).join("") + sedeCard("Total",mets(agg(efs)));
  const hayAuto=sub.some(c=>c._auto);
  return `<section class="card">${cardH("Campañas "+y, `<button class="btn sm pri" onclick="DIR.formCampana()">${icon("plus")}Cargar mes</button>`)}
    <div class="cam-meses"><button class="${!sel?"on":""}" onclick="DIR._camMes('')">Año ${y}</button>${meses.map(m=>`<button class="${sel===m?"on":""}" onclick="DIR._camMes('${m}')">${MES_L[Number(m.slice(5,7))-1]}</button>`).join("")}</div>
    <p class="s" style="margin:0 0 10px">${sel?"Análisis de "+MES_L[Number(sel.slice(5,7))-1].toLowerCase()+" por sede.":"Suma de todo el año por sede."}${hayAuto?" Las sedes marcadas como <b>Auto</b> toman prospectos, llamadas, honorarios y clientes nuevos de la sección Prospectos; la inversión y los ingresos los cargás con el lápiz.":""}</p>
    ${efs.length?`<div class="sede-cards zocalo">${cards}</div>`:emptyMsg("Todavía no hay meses cargados.","chart")}
  </section>`;
}

/* ---------- acciones ---------- */
async function cobrar(cid, cobroId, monto){
  if(cobroId) return marcarPagado(cobroId);
  const c=cuenta(cid); if(!c) return;
  await run(sb.from("fin_cobros").insert({cuenta_id:c.id,titular:c.titular,fecha:today().slice(0,7)===D.mes?today():`${D.mes}-${pad(Math.min(c.alta?parseYmd(c.alta).getDate():(c.dia_cobro||1),28))}`,monto,estado:"Pagado"}),"Cobro registrado");
}
function inlMonto(t,id,campo,val){ return `<label class="inl-m"><span>$</span><input class="inl num" ${MONTO_IN} value="${montoVal(Number(val)||0)}" onchange="DIR.campo('${t}','${id}','${campo}',parseMonto(this.value))"></label>`; }
function segEstado(id,estado,late){
  const ops=[["Pagado","ok","Pagado"],["Parcial","info","Parcial"],["Pendiente",late?"bad":"warn",late?"Vencido":"Pendiente"]];
  return `<div class="estsel">${ops.map(([v,cl,l])=>`<button type="button" class="${cl} ${estado===v?"on":""}" onclick="DIR.campo('fin_cobros','${id}','estado','${v}')">${l}</button>`).join("")}</div>`;
}
async function campo(t,id,k,val){
  const row=(D[t]||[]).find(r=>r.id===id); if(!row) return;
  if(row[k]===val) return;
  const prev=row[k]; row[k]=val; render();
  const { error } = await sb.from(t).update({[k]:val}).eq("id",id);
  if(error){ row[k]=prev; render(); toast("No se pudo guardar: "+error.message); return; }
  toast(k==="estado"?(val==="Pagado"?"Marcado como cobrado":"Estado: "+val):k==="activo"?(val?"Cliente activo":"Cliente inactivo"):k==="pagado"?(val?"Marcado como pagado":"Marcado como pendiente"):k==="hechas"?"Visitas hechas: "+val:"Guardado");
}
async function marcarPagado(id){ await run(sb.from("fin_cobros").update({estado:"Pagado"}).eq("id",id),"Marcado como cobrado"); }
async function generar(){
  const rows=porCobrar(D.mes).filter(x=>!x.cobro&&x.cuenta.id).map(x=>({cuenta_id:x.cuenta.id,titular:x.cuenta.titular,fecha:x.fecha,monto:x.monto,estado:"Pendiente"}));
  if(rows.length) await run(sb.from("fin_cobros").insert(rows), rows.length+" cobros pendientes generados");
}
function recordar(cid, fecha, monto){
  const c=cuenta(cid); if(!c) return;
  const cl=S.clientes.find(x=>x.id===c.cliente_id)||{};
  const nombre=(c.titular||"").split(" ")[0];
  const vencido=fecha<today();
  const txt=`Hola ${nombre}! ¿Cómo estás? Te escribo de Furor Marketing para recordarte ${vencido?"que quedó pendiente":"que vence el "+fmtDate(fecha)} el pago mensual de ${c.negocio}: ${money(monto)}.\n\nCuando lo abones, mandame el comprobante por acá. ¡Gracias!`;
  const n=waNumber(cl.whatsapp||"");
  openModal(`<h2>Recordatorio de pago · ${esc(c.negocio)}</h2><div class="form">
    <label class="f full" for="rcTxt">Mensaje<textarea id="rcTxt" style="min-height:150px">${esc(txt)}</textarea></label>
    ${n?"":`<p class="full s" style="margin:0">Este cliente no tiene WhatsApp en su ficha: usá "Elegir chat" o cargalo en Clientes → Editar ficha.</p>`}
    <div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button><div style="display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" class="btn" onclick="copyText($('#rcTxt').value)">${icon("copy")}Copiar</button>
      <a class="btn ${n?"":"wa"}" target="_blank" rel="noopener" href="#" onclick="this.href='https://wa.me/?text='+encodeURIComponent($('#rcTxt').value)">${icon("wa")}Elegir chat</a>
      ${n?`<a class="btn wa" target="_blank" rel="noopener" href="#" onclick="this.href='https://wa.me/${n}?text='+encodeURIComponent($('#rcTxt').value)">${icon("wa")}WhatsApp de ${esc(nombre||c.negocio)}</a>`:""}
    </div></div></div>`);
}
function formCobro(id){
  const c=id?D.fin_cobros.find(x=>x.id===id)||{}:{fecha:(D._fpre||(today().slice(0,7)===D.mes?today():D.mes+"-01")),estado:D._fpre&&D._fpre>today()?"Pendiente":"Pagado"}; D._fpre=null;
  const ord=(a,b)=>a.negocio.localeCompare(b.negocio);
  const act=D.fin_cuentas.filter(x=>x.activo||x.id===c.cuenta_id).sort(ord), bajas=D.fin_cuentas.filter(x=>!x.activo&&x.id!==c.cuenta_id).sort(ord);
  openModal(`<h2>${id?"Editar cobro":"Registrar cobro"}</h2><form class="form" onsubmit="DIR.saveCobro(event,'${id||""}')">
    <label class="f full" for="cbC">Cliente<select id="cbC" required onchange="DIR._cbCli(this.value)">${id?"":`<option value="">Elegí el cliente…</option><option value="nuevo">+ Cliente nuevo (no está en la lista)</option>`}<optgroup label="Clientes activos">${act.map(x=>`<option value="${x.id}" ${x.id===c.cuenta_id?"selected":""}>${esc(x.negocio)}${x.titular&&x.titular!==x.negocio?" · "+esc(x.titular):""}</option>`).join("")}</optgroup>${bajas.length?`<optgroup label="Ex clientes (pagos atrasados)">${bajas.map(x=>`<option value="${x.id}">${esc(x.negocio)}</option>`).join("")}</optgroup>`:""}</select></label>
    <div id="cbNuevo" class="full cb-nuevo" style="display:none">
      <label class="f" for="cbNN">Negocio<input type="text" id="cbNN" placeholder="Ej: Pasaje del Sabor"></label>
      <label class="f" for="cbNT">Nombre<input type="text" id="cbNT" placeholder="Nombre del cliente"></label>
      <label class="f" for="cbNS">Sede<select id="cbNS">${opts(SEDES.slice(0,3),"Tucumán")}</select></label>
      <p class="s full" style="margin:0">Se suma también a Clientes Furor, con esta fecha como fecha de pago.</p>
    </div>
    <label class="f" for="cbF">Fecha<input type="date" id="cbF" required value="${esc(c.fecha)}"></label>
    <label class="f" for="cbM">Monto<input ${MONTO_IN} id="cbM" required value="${c.monto!=null?montoVal(c.monto):""}"></label>
    <label class="f" for="cbE">Estado<select id="cbE">${opts(["Pagado","Parcial","Pendiente"],c.estado)}</select></label>
    <label class="f" for="cbMd">Medio de pago<select id="cbMd"><option value="">—</option>${opts(["Transferencia","Efectivo","Mercado Pago","Otro"],c.medio)}</select></label>
    <label class="f full" for="cbO">Observaciones<input type="text" id="cbO" value="${esc(c.obs)}" placeholder="Ej: resta abonar $100.000"></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_cobros','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
function _cbCli(val){
  const nv=$("#cbNuevo"); if(nv) nv.style.display = val==="nuevo" ? "" : "none";
  if(val==="nuevo"){ setTimeout(()=>{ const i=$("#cbNN"); if(i&&!S.mobile&&!S.tab) i.focus(); }); return; }
  const k=val?(ultimoMonto(val)??cuenta(val)?.pack):null; if(k) $("#cbM").value=montoVal(k);
}
async function saveCobro(e,id){
  e.preventDefault();
  let cid=v("cbC");
  if(!cid){ toast("Elegí el cliente"); return; }
  if(cid==="nuevo"){
    const negocio=v("cbNN").trim(); if(!negocio){ toast("Escribí el nombre del negocio"); return; }
    const nueva={negocio,titular:v("cbNT").trim()||negocio,sede:v("cbNS"),pack:parseMonto(v("cbM")),alta:v("cbF"),activo:true,responsable:"MC"};
    const { data:row, error } = await sb.from("fin_cuentas").insert(nueva).select().single();
    if(error){ toast("No se pudo crear el cliente: "+error.message); return; }
    if(!D.fin_cuentas.some(x=>x.id===row.id)) D.fin_cuentas.push(row);
    cid=row.id;
  }
  const cu=cuenta(cid);
  const data={cuenta_id:cid,titular:cu?.titular||"",fecha:v("cbF"),monto:parseMonto(v("cbM")),estado:v("cbE"),medio:v("cbMd"),obs:v("cbO")};
  let ok;
  if(id){ ok=await run(sb.from("fin_cobros").update(data).eq("id",id),"Cobro actualizado"); if(ok){ const x=D.fin_cobros.find(c=>c.id===id); if(x) Object.assign(x,data); } }
  else { const { data:row, error } = await sb.from("fin_cobros").insert(data).select().single();
    if(error){ toast("No se pudo guardar: "+error.message); return; }
    if(row && !D.fin_cobros.some(c=>c.id===row.id)) D.fin_cobros.push(row); toast("Cobro registrado"); ok=true; }
  if(ok){ closeModal(); render(); }
}
function formCuenta(id){
  const c=id?cuenta(id)||{}:{activo:true,alta:today(),sede:"Tucumán",responsable:"MC"};
  openModal(`<h2>${id?"Editar cliente":"Nuevo cliente"}</h2><form class="form" onsubmit="DIR.saveCuenta(event,'${id||""}')">
    <label class="f" for="cuN">Negocio<input type="text" id="cuN" required value="${esc(c.negocio)}"></label>
    <label class="f" for="cuT">Nombre<input type="text" id="cuT" value="${esc(c.titular)}"></label>
    <label class="f" for="cuP">Monto mensual<input ${MONTO_IN} id="cuP" required value="${c.pack!=null?montoVal(c.pack):""}"></label>
    <label class="f" for="cuA">Fecha de pago (primer pago)<input type="date" id="cuA" value="${esc(c.alta)}"></label>
    <label class="f" for="cuS">Sede<select id="cuS">${opts(SEDES.slice(0,3),c.sede||"Tucumán")}</select></label>
    <label class="f" for="cuR">Responsable<input type="text" id="cuR" value="${esc(c.responsable||"MC")}" placeholder="MC"></label>
    <label class="f full" for="cuCon">Se cobra junto con (mismo titular, un solo pago)<select id="cuCon"><option value="">— Se cobra por separado —</option>${D.fin_cuentas.filter(x=>x.id!==c.id&&!x.cobro_con).sort((a,b)=>((b.titular===c.titular)-(a.titular===c.titular))||(b.activo-a.activo)||a.negocio.localeCompare(b.negocio)).map(x=>`<option value="${x.id}" ${c.cobro_con===x.id?"selected":""}>${esc(x.negocio)} · ${esc(x.titular||"")}${x.titular&&x.titular===c.titular?" (mismo titular)":""}</option>`).join("")}</select></label>
    <label class="f full" for="cuNo">Notas<input type="text" id="cuNo" value="${esc(c.notas)}"></label>
    <label class="check full"><input type="checkbox" id="cuAc" ${c.activo?"checked":""}><span>Sigue siendo cliente (destildalo para darlo de baja)</span></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_cuentas','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveCuenta(e,id){
  e.preventDefault();
  const data={negocio:v("cuN"),titular:v("cuT"),pack:parseMonto(v("cuP")),alta:nz(v("cuA")),sede:v("cuS"),responsable:(v("cuR")||"MC").trim(),notas:v("cuNo"),activo:$("#cuAc").checked,cobro_con:nz(v("cuCon"))};
  if(id){ if(await run(sb.from("fin_cuentas").update(data).eq("id",id),"Cliente actualizado")) closeModal(); return; }
  const { data:row, error } = await sb.from("fin_cuentas").insert(data).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(row && !D.fin_cuentas.some(x=>x.id===row.id)) D.fin_cuentas.push(row);
  toast("Cliente creado"); closeModal(); render();
}
function formGasto(id){
  const g=id?D.fin_gastos.find(x=>x.id===id)||{}:{fecha:(D._fpre||(today().slice(0,7)===D.mes?today():D.mes+"-01")),categoria:"Publicidad"}; D._fpre=null;
  const conceptos=[...new Set(D.fin_gastos.map(x=>x.concepto))].sort();
  openModal(`<h2>${id?"Editar gasto":"Cargar gasto"}</h2><form class="form" onsubmit="DIR.saveGasto(event,'${id||""}')">
    <label class="f full" for="gaK">Concepto<input type="text" id="gaK" list="gaL" required value="${esc(g.concepto)}"><datalist id="gaL">${conceptos.map(c=>`<option value="${esc(c)}">`).join("")}</datalist></label>
    <label class="f" for="gaF">Fecha<input type="date" id="gaF" required value="${esc(g.fecha)}"></label>
    <label class="f" for="gaM">Monto<input ${MONTO_IN} id="gaM" required value="${g.monto!=null?montoVal(g.monto):""}"></label>
    <label class="f" for="gaS">Sede<select id="gaS"><option value="">General</option>${opts(SEDES,g.sede)}</select></label>
    <label class="f" for="gaMd">Medio de pago<select id="gaMd"><option value="">—</option>${opts(["Transferencia","Efectivo","Tarjeta","Mercado Pago","Otro"],g.medio)}</select></label>
    <div class="f full gest"><span>Estado</span><div class="seg gseg" role="group"><button type="button" class="${g.pagado!==false?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');document.getElementById('gaP').value='1'">Pagado</button><button type="button" class="${g.pagado===false?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on');document.getElementById('gaP').value='0'">Pendiente</button></div><input type="hidden" id="gaP" value="${g.pagado===false?"0":"1"}"></div>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_gastos','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveGasto(e,id){
  e.preventDefault();
  const data={concepto:v("gaK"),fecha:v("gaF"),monto:parseMonto(v("gaM")),sede:v("gaS"),medio:v("gaMd"),pagado:v("gaP")!=="0"};
  const ok= id? await run(sb.from("fin_gastos").update(data).eq("id",id),"Gasto actualizado") : await run(sb.from("fin_gastos").insert(data),"Gasto cargado");
  if(ok) closeModal();
}
async function copiarGastos(){
  const prev=D.fin_gastos.filter(g=>ym(g.fecha)===addMes(D.mes,-1));
  if(!prev.length){ toast("El mes anterior no tiene gastos."); return; }
  await run(sb.from("fin_gastos").insert(prev.map(g=>({categoria:g.categoria,concepto:g.concepto,monto:g.monto,sede:g.sede,medio:g.medio,fecha:D.mes+String(g.fecha).slice(7,10),notas:"Copiado del mes anterior",pagado:false}))), prev.length+" gastos cargados como pendientes. Borrá los que no van y ajustá los montos.");
}
async function pagoGasto(id){
  const g=D.fin_gastos.find(x=>x.id===id); if(!g) return;
  const nuevo=g.pagado===false; g.pagado=nuevo; render();
  const { error } = await sb.from("fin_gastos").update({pagado:nuevo}).eq("id",id);
  if(error){ g.pagado=!nuevo; render(); toast("No se pudo guardar."); } else toast(nuevo?"Marcado como pagado":"Marcado como pendiente");
}
function formPago(id){
  const p=id?D.fin_equipo.find(x=>x.id===id)||{}:{fecha:(D._fpre||(today().slice(0,7)===D.mes?today():D.mes+"-01")),concepto:"Sueldo",pagado:!(D._fpre&&D._fpre>today())}; D._fpre=null;
  const personas=[...new Set([...S.miembros.filter(m=>m.activo).map(m=>m.nombre||m.email),...D.fin_equipo.map(e=>e.persona)])].sort();
  openModal(`<h2>${id?"Editar pago":"Cargar pago al equipo"}</h2><form class="form" onsubmit="DIR.savePago(event,'${id||""}')">
    <label class="f" for="paP">Persona<input type="text" id="paP" list="paL" required value="${esc(p.persona)}"><datalist id="paL">${personas.map(x=>`<option value="${esc(x)}">`).join("")}</datalist></label>
    <label class="f" for="paC">Concepto<select id="paC">${opts(CONC_E,p.concepto)}</select></label>
    <label class="f" for="paF">Fecha<input type="date" id="paF" required value="${esc(p.fecha)}"></label>
    <label class="f" for="paM">Monto<input ${MONTO_IN} id="paM" required value="${p.monto!=null?montoVal(p.monto):""}"></label>
    <label class="f full" for="paN">Notas<input type="text" id="paN" value="${esc(p.notas)}"></label>
    <label class="check full"><input type="checkbox" id="paOk" ${p.pagado?"checked":""}><span>Ya está pagado</span></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_equipo','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function savePago(e,id){
  e.preventDefault();
  const persona=v("paP"), mb=S.miembros.find(m=>(m.nombre||m.email)===persona);
  const data={persona,miembro_id:mb?mb.id:null,concepto:v("paC"),fecha:v("paF"),monto:parseMonto(v("paM")),notas:v("paN"),pagado:$("#paOk").checked};
  const ok= id? await run(sb.from("fin_equipo").update(data).eq("id",id),"Pago actualizado") : await run(sb.from("fin_equipo").insert(data),"Pago cargado");
  if(ok) closeModal();
}
async function copiarEquipo(){
  const prev=D.fin_equipo.filter(e=>ym(e.fecha)===addMes(D.mes,-1)&&e.concepto==="Sueldo");
  if(!prev.length){ toast("El mes anterior no tiene sueldos cargados."); return; }
  await run(sb.from("fin_equipo").insert(prev.map(e=>({persona:e.persona,miembro_id:e.miembro_id,concepto:e.concepto,monto:e.monto,fecha:D.mes+"-01",pagado:false,notas:"Copiado del mes anterior"}))), prev.length+" sueldos copiados como 'A pagar'");
}
function formCampana(id, sede, mes){
  const c=id?D.fin_campanas.find(x=>x.id===id)||{}:{mes:(mes||D.mes)+"-01",sede:sede||"Tucumán"};
  const fijo=!!(sede&&mes)||!!id, auto=fijo&&!!autoCamp(c.sede,String(c.mes).slice(0,7));
  const f=(k,l)=>`<label class="f" for="ca_${k}">${l}<input ${MONTO_IN} id="ca_${k}" value="${c[k]!=null?montoVal(c[k]):""}"></label>`;
  openModal(`<h2>${auto?"Inversión e ingresos":id?"Editar campaña":"Cargar campaña del mes"}</h2>${fijo?`<p class="s" style="margin:-8px 0 14px">${esc(c.sede)} · ${esc(MES_L[Number(String(c.mes).slice(5,7))-1])} ${esc(String(c.mes).slice(0,4))}</p>`:""}
  <form class="form" onsubmit="DIR.saveCampana(event,'${id||""}')">
    ${fijo?`<input type="hidden" id="caM" value="${esc(String(c.mes).slice(0,7))}"><input type="hidden" id="caS" value="${esc(c.sede)}">`
      :`<label class="f" for="caM">Mes<input type="month" id="caM" required value="${esc(String(c.mes).slice(0,7))}"></label><label class="f" for="caS">Sede<select id="caS">${opts(SEDES.slice(0,3),c.sede)}</select></label>`}
    ${auto?`<p class="full s" style="margin:0">Prospectos, llamadas, honorarios enviados y clientes nuevos se calculan solos desde Prospectos.</p>`
      :`${f("prospectos","Prospectos")}${f("llamadas","Llamadas")}${f("pdf","Honorarios enviados")}${f("no_interesados","No interesados")}${f("clientes_nuevos","Clientes nuevos")}${f("pendientes","Pendiente avanzar")}`}
    ${f("inversion","Inversión ads")}${f("ingresos","Ingresos")}${f("dias","Días de campaña")}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_campanas','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveCampana(e,id){
  e.preventDefault();
  const data={mes:v("caM")+"-01",sede:v("caS")};
  ["prospectos","llamadas","pdf","no_interesados","clientes_nuevos","pendientes","inversion","ingresos","dias"].forEach(k=>{ const el=document.getElementById("ca_"+k); if(el) data[k]=el.value===""?null:parseMonto(el.value); });
  const ok= id? await run(sb.from("fin_campanas").update(data).eq("id",id),"Guardado") : await run(sb.from("fin_campanas").upsert(data,{onConflict:"mes,sede"}),"Guardado");
  if(ok) closeModal();
}
function borrar(t,id){
  openModal(`<h2>¿Borrar este registro?</h2><p>No se puede deshacer.</p><div class="form"><div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" style="background:var(--danger);border-color:var(--danger)" onclick="DIR._del('${t}','${id}')">Borrar</button></div></div>`);
}

/* =====================================================================
   RECIBOS, AVISOS DE DEUDA Y SIMULADOR  (solo Dirección / admin)
   ===================================================================== */
const MEDIOS = ["Transferencia","Efectivo"];
const pad5 = n => String(n).padStart(5,"0");
const nroRecibo = n => n ? "0001-"+pad5(n) : "0001-·····";
const nroAviso  = n => n ? "A-"+String(n).padStart(4,"0") : "A-····";
const fechaAr = f => { const d=parseYmd(String(f).slice(0,10)); return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear(); };
const periodoDe = f => { const d=parseYmd(String(f).slice(0,10)); return MES_L[d.getMonth()]+" "+d.getFullYear(); };
const esc2 = s => esc(String(s??""));

/* Monto en letras (pesos) */
function enLetras(n){
  n=Math.round(Math.abs(Number(n)||0)); if(!n) return "cero";
  const U=["","uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez","once","doce","trece","catorce","quince","dieciséis","diecisiete","dieciocho","diecinueve","veinte","veintiuno","veintidós","veintitrés","veinticuatro","veinticinco","veintiséis","veintisiete","veintiocho","veintinueve"];
  const DE=["","","","treinta","cuarenta","cincuenta","sesenta","setenta","ochenta","noventa"];
  const CE=["","ciento","doscientos","trescientos","cuatrocientos","quinientos","seiscientos","setecientos","ochocientos","novecientos"];
  const dos=x=> x<30?U[x]:DE[Math.floor(x/10)]+(x%10?" y "+U[x%10]:"");
  const tres=x=> x===100?"cien":[CE[Math.floor(x/100)],dos(x%100)].filter(Boolean).join(" ");
  const apoc=s=> s.replace(/veintiuno$/,"veintiún").replace(/uno$/,"un");
  const mill=Math.floor(n/1e6), mil=Math.floor(n%1e6/1000), r=n%1000, out=[];
  if(mill) out.push(mill===1?"un millón":apoc(tres(mill))+" millones");
  if(mil) out.push(mil===1?"mil":apoc(tres(mil))+" mil");
  if(r) out.push(tres(r));
  return out.join(" ");
}
const montoLetras = n => { const s=enLetras(n); return "Pesos "+s; };

/* Firma: el archivo está cifrado en la app y la clave vive en la base (solo admin). */
let _firma=null;
async function firmaURL(){
  if(_firma!==null) return _firma;
  try{
    const { data } = await sb.from("fin_config").select("valor").eq("clave","firma_key").limit(1);
    const key=Array.isArray(data)?data[0]?.valor:data?.valor;
    if(!key){ _firma=""; return _firma; }
    const buf=new Uint8Array(await (await fetch("img/firma.bin",{cache:"force-cache"})).arrayBuffer());
    const out=new Uint8Array(buf.length), enc=new TextEncoder();
    for(let i=0;i<buf.length;i+=32){
      const ks=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(key+":"+(i/32))));
      for(let j=0;j<32&&i+j<buf.length;j++) out[i+j]=buf[i+j]^ks[j];
    }
    _firma=await new Promise(res=>{ const fr=new FileReader(); fr.onload=()=>res(fr.result); fr.onerror=()=>res(""); fr.readAsDataURL(new Blob([out],{type:"image/png"})); });
  }catch(e){ _firma=""; }
  return _firma;
}
async function siguienteNro(tipo){
  const { data, error } = await sb.rpc("siguiente_nro",{tipo});
  if(error) throw error;
  const n=typeof data==="number"?data:Number(Array.isArray(data)?data[0]:data);
  if(!n||isNaN(n)) throw new Error("sin número");
  return n;
}

/* ---------- documento (mismo diseño para recibo y aviso) ---------- */
function docHead(titulo,sub){
  return `<div class="fd-h"><img src="img/logo-furor.png" alt="Furor Marketing" class="fd-logo"><div class="fd-tit"><div>${titulo}</div><span>${sub}</span></div></div>`;
}
function docFirma(f){
  return `<div class="fd-firma"><div>${f?`<img src="${f}" alt="">`:`<i></i>`}<p>Marcelo Carrizo</p><small>Furor Marketing M.C</small></div></div>`;
}
function docRecibo(o){
  return `<div class="fdoc" id="fdoc">${docHead("RECIBO","N° "+nroRecibo(o.nro||o.prox))}
  <div class="fd-b">
    <div class="fd-row fd-mut"><span>Furor Marketing M.C · Tucumán</span><span>Fecha: ${fechaAr(o.fecha)}</span></div>
    <div class="fd-mut fd-l">Recibí de</div><div class="fd-who">${esc2(o.negocio)}${o.titular&&o.titular!==o.negocio?" · "+esc2(o.titular):""}</div>
    <div class="fd-mut fd-l">La suma de</div><div class="fd-monto">${money(o.monto)}</div><div class="fd-mut">${montoLetras(o.monto)}</div>
    ${o.saldo?(o.resta>0?`<div class="fd-parc"><b>Pago a cuenta del saldo</b> · total ${money(o.total)} · saldo pendiente <b>${money(o.resta)}</b></div>`
                       :`<div class="fd-parc fd-ok"><b>Cancelación del saldo</b> · total del servicio ${money(o.total)} · cuenta saldada</div>`)
      :o.resta>0?`<div class="fd-parc"><b>Anticipo · pago parcial</b> · total ${money(o.total)} · saldo pendiente <b>${money(o.resta)}</b></div>`:""}
    <div class="fd-det"><span class="fd-mut">Concepto</span><span>Servicios profesionales de marketing digital y publicidad</span>
      <span class="fd-mut">Período</span><span>${esc2(o.periodo)}</span>
      <span class="fd-mut">Medio de pago</span><span>${esc2(o.medio||"Transferencia")}</span></div>
    ${docFirma(o.firma)}
  </div>
  <div class="fd-pie">Documento no válido como factura. El presente recibo solo acredita la recepción del pago.</div></div>`;
}
function docAviso(o){
  const cierre=o.tono==="cierre";
  return `<div class="fdoc" id="fdoc">${docHead("AVISO DE DEUDA","N° "+nroAviso(o.nro||o.prox)+" · "+fechaAr(o.fecha))}
  <div class="fd-b">
    <div class="fd-mut fd-l" style="margin-top:0">Señor/a</div><div class="fd-who">${esc2(o.negocio)}${o.titular&&o.titular!==o.negocio?" · "+esc2(o.titular):""}</div>
    <p>Le informamos que su cuenta con <b>Furor Marketing M.C</b> presenta el siguiente saldo pendiente por servicios profesionales de marketing digital y publicidad:</p>
    <table class="fd-tab"><tr><th>Período</th><th>Vencimiento</th><th>Importe</th></tr>
      ${o.items.map(i=>`<tr><td>${esc2(i.periodo)}</td><td>${fechaAr(i.venc)}</td><td>${money(i.importe)}</td></tr>`).join("")}
      <tr class="fd-tot"><td>Total adeudado</td><td></td><td>${money(o.total)}</td></tr></table>
    <p>${cierre?"Con la cancelación del saldo se completa el cierre administrativo de la cuenta y se da por finalizada la relación comercial.":"Le solicitamos regularizar el saldo a la brevedad para mantener su cuenta al día. Ante cualquier consulta, quedamos a disposición."}</p>
    <div class="fd-pago"><b>Formas de pago:</b> transferencia · efectivo</div>
    ${docFirma(o.firma)}
  </div>
  <div class="fd-pie">Aviso informativo de saldo pendiente. No reemplaza una carta documento ni constituye factura.</div></div>`;
}

/* ---------- ventana con vista + mensaje + acciones ---------- */
const DOC={};  // estado de la ventana abierta
function abrirDoc(){
  const d=DOC, esRec=d.tipo==="recibo";
  openModal(`<div class="fdm">
    <div class="fdm-prev"><div class="fdm-scale" id="fdmScale">${esRec?docRecibo(d):docAviso(d)}</div></div>
    <div class="fdm-side">
      <div class="fdm-top"><h2>${esRec?"Recibo":"Aviso"} · ${esc2(d.negocio)}</h2><button type="button" class="btn ghost ic" onclick="closeModal()" aria-label="Cerrar">✕</button></div>
      ${esRec&&!d.saldo?`<div class="fdm-lab">Tipo de pago</div><div class="seg fdm-seg" id="fdTipo"><button type="button" data-t="total" class="${d.resta>0?"":"on"}" onclick="DIR._docTipo('total')">Pago total</button><button type="button" data-t="ant" class="${d.resta>0?"on":""}" onclick="DIR._docTipo('ant')">Anticipo · falta el resto</button></div>
        <div class="fdm-ant" id="fdAnt" ${d.resta>0?"":"hidden"}><label class="fdm-lab" for="fdAntM">¿Cuánto te dejó? <span>de ${money(d.total)}</span></label>
          <input ${MONTO_IN} id="fdAntM" value="${d.resta>0?montoVal(d.monto):""}" placeholder="Monto del anticipo" oninput="DIR._docAnt(this.value,false)" onchange="DIR._docAnt(this.value,true)">
          <div class="s" id="fdAntR">${d.resta>0?`Resta ${money(d.resta)}`:"Poné el monto y se actualiza el recibo."}</div></div>`:""}
      ${esRec?`<div class="fdm-lab">Medio de pago</div><div class="seg fdm-seg" id="fdMedio">${MEDIOS.map(m=>`<button type="button" class="${(d.medio||"Transferencia")===m?"on":""}" onclick="DIR._docMedio('${m}')">${m}</button>`).join("")}</div>`
             :`<div class="fdm-lab">Tono</div><div class="seg fdm-seg"><button type="button" class="${d.tono!=="cierre"?"on":""}" onclick="DIR._docTono('rec')">Recordatorio</button><button type="button" class="${d.tono==="cierre"?"on":""}" onclick="DIR._docTono('cierre')">Cierre de cuenta</button></div>`}
      <label class="fdm-lab" for="fdmMsg">Mensaje <span>(lo podés editar)</span></label>
      <textarea id="fdmMsg" class="fdm-msg" rows="6">${esc2(d.msg)}</textarea>
      <div class="fdm-lab">¿Qué querés hacer?</div>
      <div class="fdm-acts">
        <button type="button" class="btn" onclick="DIR._docAcc('copiar')">${icon("copy")}Copiar mensaje</button>
        <button type="button" class="btn" onclick="DIR._docAcc('pdf')">${icon("download")}Descargar PDF</button>
        <button type="button" class="btn" onclick="DIR._docAcc('img')">${icon("image")}Descargar imagen</button>
        <button type="button" class="btn wa" onclick="DIR._docAcc('wa')">${icon("wa")}Enviar por WhatsApp</button>
      </div>
    </div></div>`);
  $("#modal").classList.add("wide");
  ajustarEscala();
  if(d.firma===undefined || d.firma===null){ firmaURL().then(f=>{ d.firma=f; refrescarDoc(); }); }
  if(!d.nro && !d.prox){
    // número tentativo (el siguiente de la serie); se confirma recién al descargar o enviar
    sb.from("fin_config").select("valor").eq("clave","seq_"+d.tipo).limit(1).then(({data})=>{
      const cur=Number((Array.isArray(data)?data[0]:data)?.valor); if(isNaN(cur)||DOC!==d||d.nro) return;
      d.prox=cur+1; const ta=$("#fdmMsg");
      if(ta){ ta.value=ta.value.replace(/0001-·····/g,nroRecibo(d.prox)); d.msg=ta.value; }
      refrescarDoc();
    });
  }
}
function refrescarDoc(){
  const box=$("#fdmScale"); if(!box) return;
  box.innerHTML = DOC.tipo==="recibo" ? docRecibo(DOC) : docAviso(DOC);
  ajustarEscala();
}
function ajustarEscala(){
  const box=$("#fdmScale"), doc=$("#fdoc"); if(!box||!doc) return;
  const w=box.parentElement.clientWidth, s=Math.min(1, w/560);
  doc.style.transform = s<1 ? `scale(${s})` : "";
  doc.style.transformOrigin="top left";
  requestAnimationFrame(()=>{ box.style.height = (doc.offsetHeight*s)+"px"; });
}
window.addEventListener("resize",()=>{ if($("#fdoc")) ajustarEscala(); });

function cargarScript(src){
  return new Promise((ok,mal)=>{ if(document.querySelector(`script[src="${src}"]`)) return ok();
    const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>mal(new Error("No se pudo cargar "+src)); document.head.appendChild(s); });
}
async function capturar(){
  await cargarScript("https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js");
  const orig=$("#fdoc"); const holder=document.createElement("div");
  holder.style.cssText="position:fixed;left:-10000px;top:0;width:560px;background:#fff";
  const clon=orig.cloneNode(true); clon.style.transform=""; clon.removeAttribute("id"); holder.appendChild(clon); document.body.appendChild(holder);
  await Promise.all([...clon.querySelectorAll("img")].map(im=>im.complete?null:new Promise(r=>{ im.onload=im.onerror=r; })));
  try{ return await window.html2canvas(clon,{scale:2,backgroundColor:"#ffffff",useCORS:true,logging:false}); }
  finally{ holder.remove(); }
}
async function hacerPDF(canvas){
  await cargarScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const { jsPDF } = window.jspdf;
  const w=canvas.width/2, h=canvas.height/2;
  const pdf=new jsPDF({unit:"pt",format:[w,h],orientation:h>=w?"portrait":"landscape"});
  pdf.addImage(canvas.toDataURL("image/jpeg",0.95),"JPEG",0,0,w,h);
  return pdf.output("blob");
}
function bajar(blob,nombre){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=nombre; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); }
const nombreArchivo = ext => (DOC.tipo==="recibo"?"Recibo-"+nroRecibo(DOC.nro):"Aviso-"+nroAviso(DOC.nro))+"-"+String(DOC.negocio||"").replace(/[^\wÁÉÍÓÚáéíóúñÑ]+/g,"-").replace(/^-|-$/g,"")+"."+ext;

async function asegurarNumero(){
  if(DOC.nro) return true;
  try{
    const n=await siguienteNro(DOC.tipo);
    DOC.nro=n;
    if(DOC.tipo==="recibo" && DOC.cobroId && !DOC.saldo){
      const hoy=DOC.fecha;
      await sb.from("fin_cobros").update({recibo_nro:n,recibo_fecha:hoy}).eq("id",DOC.cobroId);
      const c=D.fin_cobros.find(x=>x.id===DOC.cobroId); if(c){ c.recibo_nro=n; c.recibo_fecha=hoy; }
    }
    DOC.msg=($("#fdmMsg")?.value)||DOC.msg;
    if(DOC.tipo==="recibo"){ DOC.msg=DOC.msg.replace(/0001-·····/g,nroRecibo(n)); if(DOC.prox&&DOC.prox!==n) DOC.msg=DOC.msg.split(nroRecibo(DOC.prox)).join(nroRecibo(n)); }
    refrescarDoc(); const ta=$("#fdmMsg"); if(ta) ta.value=DOC.msg;
    return true;
  }catch(e){ toast("No se pudo numerar el documento. Probá de nuevo."); return false; }
}
async function docAcc(acc){
  const msg=($("#fdmMsg")?.value)||DOC.msg; DOC.msg=msg;
  if(acc==="copiar"){
    try{ await navigator.clipboard.writeText(msg); toast("Mensaje copiado"); }
    catch(e){ const ta=$("#fdmMsg"); ta.select(); document.execCommand("copy"); toast("Mensaje copiado"); }
    return;
  }
  if(!(await asegurarNumero())) return;
  toast("Generando…");
  let canvas;
  try{ canvas=await capturar(); }catch(e){ toast("No se pudo generar: "+(e.message||e)); return; }
  if(acc==="img"){ const b=await new Promise(r=>canvas.toBlob(r,"image/png")); if(await COPIA.entregar(b,nombreArchivo("png"))==="bajado") toast("Imagen descargada"); return; }
  const pdf=await hacerPDF(canvas);
  if(acc==="pdf"){ if(await COPIA.entregar(pdf,nombreArchivo("pdf"))==="bajado") toast("PDF descargado"); return; }
  // WhatsApp: en celular y tablet se comparte el PDF directo; en la compu se descarga y se abre el chat.
  const file=new File([pdf],nombreArchivo("pdf"),{type:"application/pdf"});
  if(COPIA.tactil && navigator.canShare && navigator.canShare({files:[file]})){ await COPIA.entregar(pdf,nombreArchivo("pdf"),msg); return; }
  bajar(pdf,nombreArchivo("pdf"));
  const n=waNumber(DOC.wa||"");
  window.open(`https://wa.me/${n||""}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
  toast("PDF descargado: adjuntalo en el chat");
}

/* ---------- RECIBO ---------- */
function datosCobro(c){
  const cu=cuenta(c.cuenta_id)||{}; const cl=(S.clientes||[]).find(x=>x.id===cu.cliente_id)||{};
  return {cu,cl,negocio:cu.negocio||c.titular||"Cliente",titular:c.titular||cu.titular||""};
}
function msgRecibo(o){
  const nom=String(o.titular||"").split(" ")[0]||"";
  const que = o.saldo ? (o.resta>0?"a cuenta del saldo de":"que cancela el saldo de") : o.resta>0 ? "como anticipo de" : "correspondiente a";
  return `Hola${nom?" "+nom:""}! Te adjuntamos el recibo N° ${nroRecibo(o.nro||o.prox)} por ${money(o.monto)}, ${que} ${o.periodo.toLowerCase()}.`+
    (o.resta>0?` Saldo pendiente: ${money(o.resta)}.`:o.saldo?" Quedó todo saldado.":"")+` ¡Gracias!`;
}
function recibo(id){
  const c=D.fin_cobros.find(x=>x.id===id); if(!c) return;
  if(c.estado==="Pendiente") return pagoParaRecibo(c,"nuevo");
  if(c.estado==="Parcial"){
    const {negocio}=datosCobro(c), r=restaDe(c), pag=Number(c.monto)||0;
    return openModal(`<h2>Recibo · ${esc2(negocio)}</h2>
      <p class="s" style="margin:-4px 0 14px">Pagó ${money(pag)} de ${money(pag+r)}. Resta <b>${money(r)}</b>.</p>
      <div class="rc-op">
        <button type="button" class="rc-b" onclick="DIR._recAnt('${c.id}')"><b>Recibo del anticipo</b><span>Lo que ya pagó: ${money(pag)}</span></button>
        <button type="button" class="rc-b pri" onclick="DIR._recSaldo('${c.id}')"><b>Registrar pago del saldo</b><span>Te pagó lo que faltaba (o una parte): hasta ${money(r)}</span></button>
      </div>
      <div class="form"><div class="actions"><span></span><button type="button" class="btn" onclick="closeModal()">Cancelar</button></div></div>`);
  }
  mostrarRecibo(c);
}
function setResta(obs,n){
  const base=String(obs||"").replace(/\s*·?\s*resta \$\s?[\d.]+/ig,"").replace(/^\s*·\s*|\s*·\s*$/g,"").trim();
  return n>0 ? (base?base+" · ":"")+"resta "+pesos(n) : base;
}
function pagoParaRecibo(c,modo){
  const {negocio}=datosCobro(c), late=c.fecha<today(), saldo=modo==="saldo";
  const pagado=saldo?Number(c.monto)||0:0, tot=saldo?restaDe(c):Number(c.monto)||0, total=pagado+tot;
  openModal(`<h2>${saldo?"Pago del saldo":"Recibo"} · ${esc2(negocio)}</h2>
    <p class="s" style="margin:-4px 0 14px">${saldo?`Ya pagó ${money(pagado)} de ${money(total)}. ¿Cuánto te pagó ahora?`:`Este cobro figura ${late?"vencido":"pendiente"}. ¿Qué te pagó?`}</p>
    <form class="form" onsubmit="DIR._pagoRec(event,'${c.id}','${saldo?"saldo":"nuevo"}')">
      ${saldo?"":`<div class="f full"><span>Tipo de pago</span><div class="seg fdm-seg" id="prTipo"><button type="button" class="on" data-t="total">Pago total</button><button type="button" data-t="anticipo">Anticipo · falta el resto</button></div></div>`}
      <label class="f" for="prM">${saldo?"Monto que pagó":"Monto recibido"}<input ${MONTO_IN} id="prM" required value="${montoVal(tot)}"></label>
      <label class="f" for="prF">Fecha del pago<input type="date" id="prF" required value="${today()}"></label>
      <div class="f full"><span>Medio de pago</span><div class="seg fdm-seg" id="prMd">${MEDIOS.map((m,i)=>`<button type="button" class="${i===0?"on":""}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.classList.remove('on'));this.classList.add('on')">${m}</button>`).join("")}</div></div>
      <div class="f full fdm-aviso" id="prRes"></div>
      <div class="actions"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Registrar pago y generar recibo</button></div></div>
    </form>`);
  const inp=$("#prM"), res=$("#prRes"), tipo=$("#prTipo");
  const upd=()=>{ const p=parseMonto(inp.value);
    if(tipo && tipo.querySelector(".on").dataset.t==="total"){ res.innerHTML=`Total: <b>${money(tot)}</b> · queda como <b>Pagado</b>.`; return; }
    res.innerHTML = !(p>0) ? `Poné cuánto te dejó${saldo?"":" de anticipo"}.`
      : p>=tot ? `Queda como <b>Pagado</b>${saldo?" · cuenta saldada":""}.`
      : `Queda como <b>Parcial</b> · resta <b>${money(tot-p)}</b>`; };
  if(tipo) tipo.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
    tipo.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x===b));
    const ant=b.dataset.t==="anticipo";
    inp.value=ant?"":montoVal(tot); if(ant) inp.focus(); upd(); }));
  inp.addEventListener("input",()=>{
    // si escribe un monto menor al total, pasa solo a Anticipo
    if(tipo && parseMonto(inp.value)>0 && parseMonto(inp.value)<tot) tipo.querySelectorAll("button").forEach(x=>x.classList.toggle("on",x.dataset.t==="anticipo"));
    upd(); });
  upd();
}
async function pagoRec(e,id,modo){
  e.preventDefault();
  const c=D.fin_cobros.find(x=>x.id===id); if(!c) return;
  const saldo=modo==="saldo", pago=parseMonto(v("prM"));
  if(!(pago>0)){ toast("Poné el monto que pagó."); return; }
  const medio=[...document.querySelectorAll("#prMd button")].find(b=>b.classList.contains("on"))?.textContent||"Transferencia";
  let upd, rec;
  if(saldo){
    const antes=Number(c.monto)||0, r=restaDe(c), total=antes+r, falta=Math.max(0,r-pago);
    upd={estado:falta>0?"Parcial":"Pagado",monto:antes+Math.min(pago,r),medio,obs:setResta(c.obs,falta)};
    rec={monto:pago,resta:falta,total,saldo:true,fecha:v("prF")};
  }else{
    const tot=Number(c.monto)||0;
    upd = pago>=tot ? {estado:"Pagado",monto:pago,medio,recibo_fecha:v("prF"),obs:setResta(c.obs,0)}
                    : {estado:"Parcial",monto:pago,medio,recibo_fecha:v("prF"),obs:setResta(c.obs,tot-pago)};
  }
  const { error } = await sb.from("fin_cobros").update(upd).eq("id",id);
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  Object.assign(c,upd); render();
  mostrarRecibo(c,rec);
}
function mostrarRecibo(c,rec){
  const {negocio,titular,cl}=datosCobro(c);
  const resta=c.estado==="Parcial"?restaDe(c):0, monto=Number(c.monto)||0;
  Object.keys(DOC).forEach(k=>delete DOC[k]);
  Object.assign(DOC,{tipo:"recibo",cobroId:c.id,nro:c.recibo_nro||null,fecha:c.recibo_fecha||today(),negocio,titular,monto,resta,total:monto+resta,
    periodo:periodoDe(c.fecha),medio:MEDIOS.includes(c.medio)?c.medio:"Transferencia",wa:cl.whatsapp||"",firma:_firma});
  if(rec) Object.assign(DOC,rec,{nro:null});   // recibo del pago del saldo: número nuevo
  DOC.msg=msgRecibo(DOC);
  abrirDoc();
}
async function docMedio(m){
  DOC.medio=m; DOC.msg=($("#fdmMsg")?.value)||DOC.msg;
  document.querySelectorAll("#fdMedio button").forEach(b=>b.classList.toggle("on",b.textContent===m));
  refrescarDoc();
  if(DOC.cobroId){ const c=D.fin_cobros.find(x=>x.id===DOC.cobroId); if(c&&c.medio!==m){ c.medio=m; sb.from("fin_cobros").update({medio:m}).eq("id",DOC.cobroId).then(()=>{}); } }
}

/* Tipo de pago desde el recibo: pago total o anticipo (queda Parcial con lo que resta) */
async function guardarTipo(monto){
  const c=D.fin_cobros.find(x=>x.id===DOC.cobroId); if(!c) return;
  const total=DOC.total, resta=Math.max(0,total-monto);
  const upd = resta>0 ? {estado:"Parcial",monto,obs:setResta(c.obs,resta)} : {estado:"Pagado",monto:total,obs:setResta(c.obs,0)};
  const { error } = await sb.from("fin_cobros").update(upd).eq("id",c.id);
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  Object.assign(c,upd); render();
}
function aplicarMonto(monto){
  DOC.monto=monto; DOC.resta=Math.max(0,DOC.total-monto);
  DOC.msg=msgRecibo(DOC); const ta=$("#fdmMsg"); if(ta) ta.value=DOC.msg;
  const r=$("#fdAntR"); if(r) r.textContent=DOC.resta>0?`Resta ${money(DOC.resta)}`:"Es el total: queda como pago total.";
  refrescarDoc();
}
function docTipo(t){
  document.querySelectorAll("#fdTipo button").forEach(b=>b.classList.toggle("on",b.dataset.t===t));
  const box=$("#fdAnt");
  if(t==="ant"){ box.hidden=false; const i=$("#fdAntM"); i.value=""; i.focus(); const r=$("#fdAntR"); if(r) r.textContent="Poné el monto y se actualiza el recibo."; return; }
  box.hidden=true; aplicarMonto(DOC.total); guardarTipo(DOC.total);
}
function docAnt(val,guardar){
  const x=parseMonto(val); if(!(x>0)) return;
  const m=Math.min(x,DOC.total); aplicarMonto(m);
  if(guardar){ guardarTipo(m); if(x>=DOC.total) toast("Es el total: queda como pago total."); else toast("Anticipo guardado · resta "+money(DOC.total-m)); }
}

/* ---------- AVISO DE DEUDA ---------- */
function msgAviso(o){
  const nom=String(o.titular||"").split(" ")[0]||"";
  const meses=o.items.map(i=>i.periodo.toLowerCase().replace(/ \d{4}$/,""));
  const anio=o.items.length?o.items[o.items.length-1].periodo.slice(-4):"";
  const lista=meses.length>1?meses.slice(0,-1).join(", ")+" y "+meses[meses.length-1]:meses[0]||"";
  const base=`Hola${nom?" "+nom:""}, ¿cómo estás? Te escribimos de Furor Marketing.\n\nTe informamos que en nuestros registros figura un saldo pendiente correspondiente a ${lista} ${anio}, por un total de ${money(o.total)}.\n\n`;
  return base+(o.tono==="cierre"
    ? "Con la cancelación de este saldo se completa el cierre administrativo de la cuenta y se da por finalizada la relación comercial.\n\nTe adjuntamos el aviso con el detalle. Quedamos atentos para coordinar el pago. ¡Gracias!"
    : "Te pedimos regularizarlo a la brevedad para mantener la cuenta al día.\n\nTe adjuntamos el aviso con el detalle. Cualquier consulta, avisanos. ¡Gracias!");
}
function aviso(i){
  const g=(D._deu||[])[i]; if(!g) return;
  const cu=cuenta(g.cid)||{}; const cl=(S.clientes||[]).find(x=>x.id===cu.cliente_id)||{};
  const items=g.items.map(({x,r})=>({periodo:periodoDe(x.fecha),venc:x.fecha,importe:r}));
  Object.keys(DOC).forEach(k=>delete DOC[k]);
  Object.assign(DOC,{tipo:"aviso",nro:null,fecha:today(),negocio:g.nombre,titular:cu.titular||g.items[0]?.x?.titular||"",items,total:g.total,
    tono:cu.activo===false||(cu.cliente_id&&cl.estado==="Baja")?"cierre":"rec",wa:cl.whatsapp||"",firma:_firma});
  DOC.msg=msgAviso(DOC);
  abrirDoc();
}
function docTono(t){
  DOC.tono=t; DOC.msg=msgAviso(DOC);
  document.querySelectorAll(".fdm-seg button").forEach((b,i)=>b.classList.toggle("on",(i===1)===(t==="cierre")));
  const ta=$("#fdmMsg"); if(ta) ta.value=DOC.msg;
  refrescarDoc();
}

/* =====================================================================
   SIMULADOR DE HONORARIOS Y PROMOCIONES
   ===================================================================== */
const ITEMS_BASE=["Gestión de Meta Ads","Community manager · feed + historias","Diseño gráfico · placas","Visita · jornada de grabación (filmmaker)","Edición de reels","Herramientas (CapCut, Meta verificado, IA)"];
const sims = tipo => (D.fin_sims||[]).filter(s=>s.tipo===tipo).sort((a,b)=>(a.orden-b.orden)||String(a.creado).localeCompare(String(b.creado)));
const simDe = id => (D.fin_sims||[]).find(s=>s.id===id);
const costoH = d => (d.items||[]).filter(i=>!i.off).reduce((a,i)=>a+(Number(i.c)||0),0);
const pct = x => isFinite(x)?Math.round(x*100)+"%":"—";
const _guardT={};
// render diferido: el cambio llega en el blur; dejamos que el foco se asiente y render() lo restaura por id
const rs = () => setTimeout(render,0);
function guardarSim(s,inmediato){
  s.actualizado=new Date().toISOString();
  clearTimeout(_guardT[s.id]);
  const go=async()=>{ const { error } = await sb.from("fin_sims").update({nombre:s.nombre,datos:s.datos,actualizado:s.actualizado}).eq("id",s.id); if(error) toast("No se pudo guardar la simulación."); };
  if(inmediato) go(); else _guardT[s.id]=setTimeout(go,500);
}
async function crearSim(tipo,nombre,datos){
  const row={tipo,nombre,datos,orden:sims(tipo).length};
  const { data, error } = await sb.from("fin_sims").insert(row).select().single();
  if(error){ toast("No se pudo crear: "+error.message); return null; }
  const r=data&&data.id?data:Object.assign({id:"tmp"+Date.now(),creado:new Date().toISOString()},row);
  if(!D.fin_sims) D.fin_sims=[];
  if(!D.fin_sims.some(x=>x.id===r.id)) D.fin_sims.push(r);
  return r;
}

function vSimulador(){
  const t=D.simTab||"hon";
  return `<div class="toolbar"><div class="seg"><button class="${t==="hon"?"on":""}" onclick="DIR._simTab('hon')">Honorarios</button><button class="${t==="promo"?"on":""}" onclick="DIR._simTab('promo')">Promociones</button></div>
    <span class="s sim-nota">Solo para probar números · no toca cobros, clientes ni prospectos</span></div>
    ${t==="hon"?vSimHon():vSimPromo()}`;
}

/* ---------- Honorarios ---------- */
function vSimHon(){
  const ls=sims("honorario");
  if(!ls.length) return `<section class="card sim-vacio">${emptyMsg("Armá tu primer honorario: qué incluye, cuánto te cuesta y cuánto te queda por cliente.","file")}
    <div style="text-align:center;margin-top:10px"><button class="btn pri" onclick="DIR._simNueva()">${icon("plus")}Nueva simulación</button></div></section>`;
  let s=simDe(D.simSel); if(!s||s.tipo!=="honorario"){ s=ls[0]; D.simSel=s.id; }
  const d=s.datos||{}, costo=costoH(d), precio=Number(d.precio)||0, queda=precio-costo, mg=precio?queda/precio:0;
  const obj=Number(d.quiero)||50, sugerido=obj<100?Math.ceil(costo/(1-obj/100)/1000)*1000:0;
  return `<div class="sim-chips">${ls.map(x=>`<button type="button" class="sim-chip ${x.id===s.id?"on":""}" onclick="DIR._simSel('${x.id}')">${esc2(x.nombre||"Sin nombre")}</button>`).join("")}
    <button type="button" class="sim-chip nueva" onclick="DIR._simNueva()">${icon("plus")}Nueva simulación</button></div>
  <div class="sim-grid">
    <section class="card">
      <div class="sim-h"><input class="sim-nom" id="si-nom" value="${esc2(s.nombre)}" aria-label="Nombre de la simulación" onchange="DIR._simNom('${s.id}',this.value)">
        <div class="sim-hb"><button class="btn sm ghost" onclick="DIR._simDup('${s.id}')">Duplicar</button><button class="btn sm ghost danger-t" onclick="DIR._simBorrar('${s.id}')">Borrar</button></div></div>
      <div class="sim-sub">Qué incluye y cuánto te cuesta por cliente, por mes</div>
      <div class="sim-it sim-ith"><span>Qué incluye</span><span>Costo / mes</span><span></span></div>
      ${(d.items||[]).map((it,i)=>`<div class="sim-it ${it.off?"off":""}">
        <input class="sim-in" id="si-n-${i}" value="${esc2(it.n)}" aria-label="Ítem" onchange="DIR._simItem('${s.id}',${i},'n',this.value)" ${it.off?"disabled":""}>
        <label class="inl-m"><span>$</span><input class="inl num" id="si-c-${i}" ${MONTO_IN} aria-label="Costo" value="${montoVal(Number(it.c)||0)}" onchange="DIR._simItem('${s.id}',${i},'c',parseMonto(this.value))" ${it.off?"disabled":""}></label>
        <button type="button" class="sim-x" onclick="DIR._simItem('${s.id}',${i},'off',${!it.off})" title="${it.off?"Volver a sumar":"Quitar"}" aria-label="${it.off?"Volver a sumar":"Quitar"}">${it.off?"↺":"✕"}</button></div>`).join("")}
      <button type="button" class="sim-add" onclick="DIR._simAddItem('${s.id}')">${icon("plus")}Agregar ítem</button>
      <div class="sim-tot"><span>Costo operativo por cliente</span><b>${money(costo)}</b></div>
      <div class="sim-tot"><span>Honorario que cobrás</span><label class="inl-m big"><span>$</span><input class="inl num" ${MONTO_IN} id="si-p" aria-label="Honorario" value="${montoVal(precio)}" onchange="DIR._simCampo('${s.id}','precio',parseMonto(this.value))"></label></div>
      <div class="sim-k2"><div class="sim-k"><span>Te queda limpio por cliente</span><b class="${queda<0?"neg":"pos"}">${money(queda)}</b></div><div class="sim-k"><span>Margen neto</span><b>${precio?pct(mg):"—"}</b></div></div>
      <div class="sim-quiero">Quiero ganar <input class="inl num pctin" inputmode="numeric" value="${obj}" id="si-q" aria-label="Margen deseado" onchange="DIR._simCampo('${s.id}','quiero',Math.max(0,Math.min(95,parseInt(this.value)||0)))">% → cobrar <b>${costo?money(sugerido):"—"}</b></div>
    </section>
    ${cardAumentos(s,costo,precio)}
  </div>`;
}
function cardAumentos(s,costo,precio){
  const d=s.datos||{}, aum=(d.aumentos||[]).slice().sort((a,b)=>a.mes.localeCompare(b.mes));
  const infl=Number(d.infl)||0, objM=Number(d.objetivo)||0, ini=today().slice(0,7);
  const filas=[]; let p=precio;
  for(let i=0;i<12;i++){
    const m=addMes(ini,i); const a=aum.filter(x=>x.mes===m);
    a.forEach(x=>{ p=Math.round(p*(1+(Number(x.pct)||0)/100)/1000)*1000; });
    const c=costo*Math.pow(1+infl/100,i), q=p-c, mg=p?q/p:0;
    filas.push({m,p,c,q,mg,a:a.length>0});
  }
  return `<section class="card">
    <div class="sim-h"><h3 class="sim-t">Aumentos programados</h3></div>
    <div class="sim-sub">Cómo evoluciona lo que te queda por cliente, mes a mes</div>
    <div class="sim-aum">${aum.map((x,i)=>`<span class="sim-pill">${MES_C[Number(x.mes.slice(5,7))-1]} ${x.mes.slice(0,4)} · +${x.pct}%<button type="button" onclick="DIR._simAumDel('${s.id}','${x.mes}',${x.pct})" aria-label="Quitar aumento">✕</button></span>`).join("")||`<span class="s">Todavía no cargaste aumentos.</span>`}</div>
    <div class="sim-aumf"><input type="month" id="saM" value="${addMes(ini,1)}" aria-label="Mes del aumento"><span class="inl-m"><input class="inl num pctin" id="saP" inputmode="decimal" placeholder="10" aria-label="Porcentaje"><span>%</span></span><button class="btn sm" onclick="DIR._simAumAdd('${s.id}')">${icon("plus")}Agregar aumento</button></div>
    <div class="sim-cfg"><label>Costos suben <input class="inl num pctin" id="si-i" inputmode="decimal" value="${infl}" onchange="DIR._simCampo('${s.id}','infl',parseFloat(String(this.value).replace(',','.'))||0)">% por mes</label>
      <label>Margen objetivo <input class="inl num pctin" id="si-o" inputmode="numeric" value="${objM||""}" placeholder="—" onchange="DIR._simCampo('${s.id}','objetivo',parseInt(this.value)||0)">%</label></div>
    ${precio?`<div class="table-wrap sim-tw"><table class="sim-tab"><thead><tr><th>Mes</th><th>Honorario</th><th>Costo</th><th>Te queda</th><th>Margen</th></tr></thead><tbody>
      ${filas.map(f=>`<tr class="${objM&&f.mg*100<objM?"bajo":""}"><td>${MES_C[Number(f.m.slice(5,7))-1]} ${f.m.slice(2,4)}${f.a?` <i class="sim-tag">aumento</i>`:""}</td><td>${money(f.p)}</td><td>${money(f.c)}</td><td><b>${money(f.q)}</b></td><td><b>${pct(f.mg)}</b></td></tr>`).join("")}
    </tbody></table></div>${objM?`<div class="s" style="margin-top:8px">Las filas en rojo quedan por debajo de tu margen objetivo: ahí conviene el próximo aumento.</div>`:""}`
    :`<div class="s" style="margin-top:10px">Cargá el honorario para ver la proyección.</div>`}
  </section>`;
}

/* ---------- Promociones ---------- */
function calcPromo(p){
  const h=simDe(p.hon); const precio=h?Number(h.datos?.precio)||0:0, costo=h?costoH(h.datos||{}):0;
  const val=Number(p.valor)||0;
  const conP = p.tipo==="fijo" ? val : p.tipo==="$" ? Math.max(0,precio-val) : Math.round(precio*(1-val/100));
  const minM=Number(p.minMargen)||30;
  const maxPrecio=Math.ceil(costo/(1-minM/100)/1000)*1000;
  return {h,precio,costo,conP,quedaSin:precio-costo,quedaCon:conP-costo,mgSin:precio?(precio-costo)/precio:0,mgCon:conP?(conP-costo)/conP:0,
    pierde:precio-conP,meses:Number(p.meses)||0,minM,descMax:precio?Math.max(0,Math.floor((1-maxPrecio/precio)*100)):0,maxPrecio};
}
const descTxt = p => p.tipo==="fijo" ? "Precio fijo "+money(p.valor) : p.tipo==="$" ? money(p.valor)+" off" : (Number(p.valor)||0)+"% off";
const durTxt = n => !Number(n)?"siempre":Number(n)===1?"el primer mes":`los ${n} primeros meses`;
const durP = p => p.adel&&Number(p.meses)>1 ? `pagando ${p.meses} meses juntos` : durTxt(p.meses);

/* Recomendaciones: se arman con los honorarios y costos cargados; nunca bajan del margen mínimo */
const REC_MIN=60;
function recomendaciones(){
  const hs=sims("honorario").filter(h=>Number(h.datos?.precio)>0).sort((a,b)=>a.datos.precio-b.datos.precio);
  if(!hs.length) return [];
  const B=hs[0], E=hs.length>1?hs[1]:null, out=[];
  out.push({nombre:"Vuelta de prospecto viejo",tag:"Prospectos viejos",d:{hon:B.id,tipo:"%",valor:20,meses:2,para:"Prospectos viejos"},
    why:k=>`Para los que preguntaron y no cerraron. Bajás la barrera de entrada sin tocar el precio de lista, y en el mes 3 vuelve a ${money(k.precio)}. Dejás de ganar ${money(k.pierde*2)} en total.`});
  out.push({nombre:"Trimestre por adelantado",tag:"Clientes nuevos y actuales",d:{hon:B.id,tipo:"%",valor:10,meses:3,adel:true,para:"Clientes nuevos y actuales"},
    why:()=>`Cobrás 3 meses de una y asegurás que el cliente se quede. Es el descuento por pagar más meses que tenías pensado.`});
  const S6=E||B;
  out.push({nombre:"Semestre "+S6.nombre.replace(/^Sistema\s+/i,""),tag:"Clientes que ya confían",d:{hon:S6.id,tipo:"%",valor:15,meses:6,adel:true,para:"Clientes que ya confían"},
    why:()=>`Más descuento a cambio de más compromiso. Te asegura medio año de un cliente de ${S6.nombre.replace(/^Sistema\s+/i,"")}.`});
  if(E){
    const fijo=Math.round((Number(B.datos.precio)+Number(E.datos.precio))/2/10000)*10000;
    const qB=Number(B.datos.precio)-costoH(B.datos);
    out.push({nombre:"Subí a "+E.nombre.replace(/^Sistema\s+/i,""),tag:"Te deja más plata",up:true,d:{hon:E.id,tipo:"fijo",valor:fijo,meses:3,para:"Clientes que hoy están en "+B.nombre.replace(/^Sistema\s+/i,"")},
      why:k=>{ const dif=k.quedaCon-qB; return `Para clientes que hoy están en ${B.nombre.replace(/^Sistema\s+/i,"")}: `+(dif>0?`con la promo te queda <b>${money(dif)} más por mes</b> que ahora`:`te queda ${money(Math.abs(dif))} menos por mes que ahora, pero suben de sistema`)+`, y en el mes 4 pasan a ${money(k.precio)}.`; }});
  }
  const usadas=new Set(sims("promo").map(x=>String(x.nombre).trim().toLowerCase()));
  return out.map(r=>{ const k=calcPromo(r.d); return Object.assign(r,{k}); })
    .filter(r=>r.k.conP>0 && r.k.mgCon*100>=REC_MIN && !usadas.has(r.nombre.toLowerCase()));
}
function bloqueRec(){
  const rs=recomendaciones(); D._rec=rs;
  if(!rs.length) return "";
  return `<div class="rec-h"><h4>Recomendadas para vos</h4><div class="s">calculadas con tus honorarios y costos · ninguna baja de ${REC_MIN}% de margen</div></div>
  ${rs.map((r,i)=>{ const k=r.k, d=r.d; return `<div class="rec">
    <div class="promo-t"><b>${esc2(r.nombre)}</b><span class="rec-tag ${r.up?"up":""}">${esc2(r.tag)}</span></div>
    <div class="promo-d"><b>${descTxt(d)}</b> ${durP(d)} · ${esc2(k.h.nombre)}</div>
    <div class="rec-row"><div><div class="promo-p"><s>${money(k.precio)}</s> <b>${money(k.conP)}</b>${d.adel?` <span class="s">/mes · ${money(k.conP*d.meses)} ${d.meses===3?"el trimestre":"en total"}</span>`:""}</div>
      <div class="promo-q">Te queda <b>${money(k.quedaCon)}</b> por cliente <span class="s">· ${pct(k.mgCon)}</span></div></div>
      <button class="btn sm" onclick="DIR._recUsar(${i})">Usar esta promo</button></div>
    <div class="rec-why">${r.why(k)}</div></div>`; }).join("")}`;
}
function msgPromoDef(p,k){
  const hn=k.h?k.h.nombre:"el servicio";
  return `Hola {nombre}! 👋 ¿Cómo va todo con {negocio}?\nTe escribo porque abrimos una promo: ${p.tipo==="fijo"?`${hn} a ${money(k.conP)}/mes ${durP(p)}`:`${descTxt(p)} ${durP(p)} en ${hn}: ${money(k.conP)}/mes`}${k.meses?`. Después, ${money(k.precio)}`:""}.${p.vence?`\nEs hasta el ${fechaAr(p.vence)}.`:""} ¿Te paso los detalles?`;
}
function vSimPromo(){
  const ls=sims("promo"), hs=sims("honorario");
  if(!hs.length) return `<section class="card sim-vacio">${emptyMsg("Primero armá un honorario en la pestaña Honorarios: la promo se calcula sobre su precio y su costo.","file")}</section>`;
  let p=simDe(D.promoSel); if(!p||p.tipo!=="promo") { p=ls[0]||null; D.promoSel=p?p.id:null; }
  return `<div class="sim-grid">
    <div class="sim-col">
      <section class="card"><div class="sim-h"><h3 class="sim-t">Mis promociones</h3><button class="btn sm pri" onclick="DIR._promoNueva()">${icon("plus")}Nueva promo</button></div>
        ${ls.length?ls.map(x=>{ const d=x.datos||{}, k=calcPromo(d); return `<div class="promo-c ${x.id===(p&&p.id)?"sel":""} ${d.estado==="Pausada"?"paus":""}" onclick="DIR._promoSel('${x.id}')" role="button" tabindex="0">
          <div class="promo-t"><b>${esc2(x.nombre||"Promo")}</b><button type="button" class="promo-st ${d.estado==="Pausada"?"off":"on"}" onclick="event.stopPropagation();DIR._promoEst('${x.id}')" title="Cambiar estado">${d.estado==="Pausada"?"Pausada":"Activa"}</button></div>
          <div class="promo-d"><b>${descTxt(d)}</b> ${durP(d)} · ${esc2(k.h?k.h.nombre:"sin honorario")}</div>
          ${d.para||d.vence?`<div class="s">${d.para?"Para: "+esc2(d.para):""}${d.para&&d.vence?" · ":""}${d.vence?"vence "+fechaAr(d.vence):""}</div>`:""}
          <div class="promo-p"><s>${money(k.precio)}</s> <b>${money(k.conP)}</b></div>
          <div class="promo-q ${k.quedaCon<0?"neg":""}">Te queda por cliente: <b>${money(k.quedaCon)}</b>${k.quedaCon<0?" · no cubre el costo":""}</div></div>`; }).join("")
          :`<div class="s" style="padding:6px 0">Todavía no armaste promociones.</div>`}
        ${bloqueRec()}
      </section>
      ${p?`<section class="card"><div class="sim-h"><h3 class="sim-t">Mensaje de la promo</h3></div>
        <textarea class="fdm-msg" id="pmMsg" rows="6" onchange="DIR._promoCampo('${p.id}','msg',this.value)">${esc2((p.datos||{}).msg||msgPromoDef(p.datos||{},calcPromo(p.datos||{})))}</textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" onclick="DIR._promoCopiar()">${icon("copy")}Copiar mensaje</button><button class="btn ghost" onclick="DIR._promoCampo('${p.id}','msg','')">Volver al texto automático</button></div></section>`:""}
    </div>
    ${p?cardPromo(p,hs):`<section class="card sim-vacio">${emptyMsg("Tocá “Nueva promo” para armar la primera.","target")}</section>`}
  </div>`;
}
function cardPromo(p,hs){
  const d=p.datos||{}, k=calcPromo(d);
  const seg=(campo,ops,val)=>`<div class="seg fdm-seg">${ops.map(([v2,l])=>`<button type="button" class="${String(val)===String(v2)?"on":""}" onclick="DIR._promoCampo('${p.id}','${campo}',${JSON.stringify(v2).replace(/"/g,"&quot;")})">${l}</button>`).join("")}</div>`;
  return `<section class="card">
    <div class="sim-h"><h3 class="sim-t">Armar la promo</h3><button class="btn sm ghost danger-t" onclick="DIR._simBorrar('${p.id}')">Borrar</button></div>
    <div class="form sim-form">
      <label class="f full" for="pmN">Nombre<input type="text" id="pmN" value="${esc2(p.nombre)}" onchange="DIR._simNom('${p.id}',this.value)"></label>
      <label class="f" for="pmH">Sobre qué honorario<select id="pmH" onchange="DIR._promoCampo('${p.id}','hon',this.value)">${hs.map(h=>`<option value="${h.id}" ${h.id===d.hon?"selected":""}>${esc2(h.nombre)} · ${money(h.datos?.precio)}</option>`).join("")}</select>
        <small class="s">Costo operativo ${money(k.costo)} por cliente</small></label>
      <div class="f full"><span>Descuento</span><div class="sim-desc">${seg("tipo",[["%","%"],["$","$"],["fijo","Precio fijo"]],d.tipo||"%")}
        <label class="inl-m">${d.tipo==="%"||!d.tipo?"":"<span>$</span>"}<input class="inl num" ${d.tipo==="%"||!d.tipo?'inputmode="decimal"':MONTO_IN} id="pm-val" aria-label="Valor del descuento" value="${d.tipo==="%"||!d.tipo?(d.valor??""):montoVal(d.valor)}" onchange="DIR._promoCampo('${p.id}','valor',${d.tipo==="%"||!d.tipo?"parseFloat(String(this.value).replace(',','.'))||0":"parseMonto(this.value)"})">${d.tipo==="%"||!d.tipo?"<span>%</span>":""}</label></div></div>
      <div class="f full"><span>Durante</span>${seg("meses",[[1,"1 mes"],[2,"2 meses"],[3,"3 meses"],[6,"6 meses"],[0,"Siempre"]],d.meses??3)}</div>
      <label class="f" for="pmP">Para quién<input type="text" id="pmP" value="${esc2(d.para||"")}" placeholder="Prospectos viejos" onchange="DIR._promoCampo('${p.id}','para',this.value)"></label>
      <label class="f" for="pmV">Vence<input type="date" id="pmV" value="${esc2(d.vence||"")}" onchange="DIR._promoCampo('${p.id}','vence',this.value)"></label>
    </div>
    <div class="sim-cmp">
      <div class="sim-box"><span class="s">Sin promo</span><div>Cobrás <b>${money(k.precio)}</b></div><div>Te queda <b class="pos">${money(k.quedaSin)}</b> · ${pct(k.mgSin)}</div></div>
      <div class="sim-box promo"><span class="s">Con promo · ${descTxt(d)}</span><div>Cobrás <b>${money(k.conP)}</b></div><div>Te queda <b class="${k.quedaCon<0?"neg":"pos"}">${money(k.quedaCon)}</b> · ${k.conP?pct(k.mgCon):"—"}</div></div>
    </div>
    <div class="sim-k2"><div class="sim-k"><span>Dejás de ganar por cliente</span><b class="neg">${money(k.pierde)} / mes</b>${k.meses?`<small>${money(k.pierde*k.meses)} en ${k.meses===1?"el mes":"los "+k.meses+" meses"}</small>`:""}</div>
      <div class="sim-k"><span>Precio mínimo (cubre costo)</span><b>${money(k.costo)}</b><small>debajo de eso perdés plata</small></div></div>
    <div class="fdm-aviso warn">Para no bajar de <input class="inl num pctin" inputmode="numeric" value="${k.minM}" id="pm-min" aria-label="Margen mínimo" onchange="DIR._promoCampo('${p.id}','minMargen',parseInt(this.value)||0)">% de margen, el descuento máximo es <b>${k.descMax}%</b> (cobrar ${money(k.maxPrecio)}).</div>
    ${k.meses?`<div class="fdm-aviso okk">Desde el mes ${k.meses+1} vuelve a ${money(k.precio)} y te queda ${money(k.quedaSin)} por cliente.</div>`:""}
  </section>`;
}

/* ---------- acciones del simulador ---------- */
const SIM = {
  _simTab(t){ D.simTab=t; render(); },
  _simSel(id){ D.simSel=id; render(); },
  async _simNueva(){
    const n=sims("honorario").length;
    const r=await crearSim("honorario", n?"Nuevo honorario":"Sistema Base", {items:ITEMS_BASE.map(x=>({n:x,c:0})),precio:330000,quiero:50,infl:0,objetivo:0,aumentos:[]});
    if(r){ D.simSel=r.id; render(); }
  },
  async _simDup(id){ const s=simDe(id); if(!s) return; const r=await crearSim(s.tipo,(s.nombre||"")+" (copia)",JSON.parse(JSON.stringify(s.datos||{}))); if(r){ if(s.tipo==="promo") D.promoSel=r.id; else D.simSel=r.id; render(); toast("Simulación duplicada"); } },
  _simBorrar(id){
    const s=simDe(id); if(!s) return;
    openModal(`<h2>¿Borrar “${esc2(s.nombre)}”?</h2><p>Se borra solo esta simulación. No se puede deshacer.</p><div class="form"><div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" style="background:var(--danger);border-color:var(--danger)" onclick="DIR._simBorrarOk('${id}')">Borrar</button></div></div>`);
  },
  async _simBorrarOk(id){
    const { error } = await sb.from("fin_sims").delete().eq("id",id);
    if(error){ toast("No se pudo borrar."); return; }
    D.fin_sims=D.fin_sims.filter(x=>x.id!==id); closeModal(); render(); toast("Borrado");
  },
  _simNom(id,v){ const s=simDe(id); if(!s) return; s.nombre=String(v).trim()||"Sin nombre"; guardarSim(s,true); rs(); },
  _simCampo(id,k,v){ const s=simDe(id); if(!s) return; s.datos=s.datos||{}; s.datos[k]=v; guardarSim(s); rs(); },
  _simItem(id,i,k,v){ const s=simDe(id); if(!s) return; const it=(s.datos.items||[])[i]; if(!it) return; it[k]=v; guardarSim(s); rs(); },
  _simAddItem(id){ const s=simDe(id); if(!s) return; s.datos.items=s.datos.items||[]; s.datos.items.push({n:"Nuevo ítem",c:0}); guardarSim(s); render();
    setTimeout(()=>{ const ins=document.querySelectorAll(".sim-it:not(.sim-ith) .sim-in"); const last=ins[ins.length-1]; if(last){ last.focus(); last.select(); } },30); },
  _simAumAdd(id){ const s=simDe(id); if(!s) return; const m=v("saM"), p=parseFloat(String(v("saP")).replace(",","."));
    if(!m){ toast("Elegí el mes del aumento."); return; } if(!(p>0)){ toast("Poné el porcentaje del aumento."); return; }
    s.datos.aumentos=(s.datos.aumentos||[]).filter(x=>x.mes!==m).concat([{mes:m,pct:p}]); guardarSim(s); render(); },
  _simAumDel(id,m,p){ const s=simDe(id); if(!s) return; s.datos.aumentos=(s.datos.aumentos||[]).filter(x=>!(x.mes===m&&Number(x.pct)===Number(p))); guardarSim(s); render(); },
  async _promoNueva(){
    const h=sims("honorario")[0]; if(!h) return;
    const r=await crearSim("promo","Nueva promo",{hon:h.id,tipo:"%",valor:20,meses:3,para:"",vence:"",estado:"Activa",minMargen:30,msg:""});
    if(r){ D.promoSel=r.id; render(); }
  },
  _promoSel(id){ D.promoSel=id; render(); },
  async _recUsar(i){
    const r=(D._rec||[])[i]; if(!r) return;
    const r2=await crearSim("promo",r.nombre,Object.assign({vence:"",estado:"Pausada",minMargen:REC_MIN,msg:""},JSON.parse(JSON.stringify(r.d))));
    if(r2){ D.promoSel=r2.id; render(); toast("Agregada a tus promociones (pausada)"); }
  },
  _promoEst(id){ const s=simDe(id); if(!s) return; s.datos.estado=s.datos.estado==="Pausada"?"Activa":"Pausada"; guardarSim(s,true); render(); },
  _promoCampo(id,k,v){ const s=simDe(id); if(!s) return; s.datos=s.datos||{}; s.datos[k]=v; if(k==="tipo") s.datos.valor=v==="%"?20:0; guardarSim(s); rs(); },
  async _promoCopiar(){ const t=v("pmMsg"); try{ await navigator.clipboard.writeText(t); }catch(e){ const ta=$("#pmMsg"); ta.select(); document.execCommand("copy"); } toast("Mensaje copiado"); }
};

/* ---------- CBU / alias: mensaje para que el cliente transfiera ----------
   Los datos bancarios viven en fin_config (solo admin), nunca en el código. */
let BK=null;
const cbNum = v => String(v||"").replace(/\D/g,"");
function cbuOk(v){ // dígitos verificadores del CBU/CVU
  if(!/^\d{22}$/.test(v)) return false;
  const dv=(t,w)=>(10-[...t].reduce((a,x,i)=>a+Number(x)*w[i%4],0)%10)%10;
  return dv(v.slice(0,7),[7,1,3,9])===Number(v[7]) && dv(v.slice(8,21),[3,9,7,1])===Number(v[21]);
}
function cbTexto(){
  const l=[["Titular",BK.titular],["Banco",BK.banco],["CBU",BK.cbu],["Alias",BK.alias]].filter(x=>x[1]).map(([k,v])=>`*${k}:* ${v}`).join("\n");
  return `*FUROR MARKETING*\nDatos para transferencia\n\n${l}\n\nUna vez realizado el pago, por favor envianos el comprobante por este medio.\n\n¡Muchas gracias!`;
}
async function cbu(){
  if(!BK){
    const { data, error } = await sb.from("fin_config").select("valor").eq("clave","datos_cobro").limit(1);
    if(error){ toast("No se pudieron cargar tus datos. Probá de nuevo."); return; }
    try{ BK=data&&data[0]?JSON.parse(data[0].valor):null; }catch(e){ BK=null; }
  }
  if(!BK||!(BK.cbu||BK.alias)) return formCbu();
  const solo=BK.cbu||BK.alias, ac=k=>`<div class="cb-ac"><button type="button" class="btn pri" onclick="DIR._cb('${k}')">${icon("copy")}Copiar</button><button type="button" class="btn wa" onclick="DIR._cb('${k}',1)">${icon("wa")}WhatsApp</button></div>`;
  openModal(`<div class="cb-h"><h2>CBU / alias</h2><button type="button" class="btn sm" onclick="DIR.formCbu()">${icon("edit")}Mis datos</button></div>
    <div class="cb-l">1. Datos bancarios</div><div class="cb-b">${esc(cbTexto()).replace(/\*([^*\n]+)\*/g,"<b>$1</b>")}</div>${ac("datos")}
    <div class="cb-l cb-l2">2. ${BK.cbu?"CBU":"Alias"} solo, para copiar</div><div class="cb-b">${esc(solo)}</div>${ac("solo")}
    <div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div></div>`);
}
function cbEnviar(k,wa){
  const t=k==="solo"?(BK.cbu||BK.alias):cbTexto();
  if(wa) window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener"); else copyText(t);
}
function formCbu(){
  const d=BK||{};
  openModal(`<h2>Mis datos de cobro</h2><p class="s cb-p">Se cargan una sola vez. Solo los ves vos.</p>
    <form class="form" onsubmit="DIR.saveCbu(event)">
      <label class="f full" for="cbC">CBU o CVU<input type="text" id="cbC" inputmode="numeric" maxlength="30" autocomplete="off" placeholder="22 números" value="${esc(d.cbu||"")}"></label>
      <label class="f full" for="cbA">Alias (opcional)<input type="text" id="cbA" maxlength="20" autocomplete="off" autocapitalize="off" value="${esc(d.alias||"")}"></label>
      <label class="f" for="cbT">Titular<input type="text" id="cbT" maxlength="80" required value="${esc(d.titular||"")}"></label>
      <label class="f" for="cbB">Banco<input type="text" id="cbB" maxlength="40" value="${esc(d.banco||"")}"></label>
      <div class="actions"><button type="button" class="btn" onclick="${BK?"DIR.cbu()":"closeModal()"}">Cancelar</button><button class="btn pri">Guardar</button></div>
    </form>`);
}
async function saveCbu(e){
  e.preventDefault();
  const v=id=>document.getElementById(id).value.trim(), n={titular:v("cbT"),banco:v("cbB"),cbu:cbNum(v("cbC")),alias:v("cbA")};
  if(!n.cbu&&!n.alias){ toast("Cargá el CBU o el alias."); return; }
  if(n.cbu&&!cbuOk(n.cbu)){ toast(n.cbu.length!==22?`El CBU tiene 22 números y pusiste ${n.cbu.length}.`:"Ese CBU no es válido. Revisá los números."); return; }
  const { error } = await sb.from("fin_config").upsert({clave:"datos_cobro",valor:JSON.stringify(n)},{onConflict:"clave"});
  if(error){ toast("No se pudo guardar. Probá de nuevo."); return; }
  BK=n; toast("Datos guardados"); cbu();
}

/* ---------- Mensajes: plantillas generales para los clientes ----------
   Cada plantilla tiene varias versiones y cada semana (desde el domingo) toca la siguiente.
   Lo que Marcelo edita se guarda en fin_config (solo admin). */
const MSJ_BASE=[
 {id:"inicio",t:"Inicio de semana",v:[
  "Hola, buen día. Buena semana.\n\nEn el transcurso de estos días estaremos publicando en redes el contenido generado en la visita, y avanzamos también con las campañas publicitarias.\n\nSi tiene alguna novedad o promoción para sumar, me indica y lo organizamos.\n\nGracias.",
  "Buen día, ¿cómo está?\n\nEsta semana seguimos con el calendario de trabajo, accionando en redes con el material de la visita y con las campañas en marcha.\n\nCualquier cosa puntual que quiera comunicar, me avisa.\n\nGracias.",
  "Hola, buen día. Buen comienzo de semana.\n\nYa tenemos organizado el contenido de estos días para publicar en sus redes, y seguimos de cerca las campañas.\n\nSi hay algún producto que quiera destacar, me indica.\n\nGracias.",
  "Buen día. Buena semana.\n\nLe cuento que estos días continuamos con las publicaciones en redes y el trabajo sobre las campañas publicitarias.\n\nSi surge algo nuevo en el negocio, me escribe y lo sumamos.\n\nGracias."]},
 {id:"ads",t:"Gestión de ads",v:[
  "Hola, buen día. Buena semana.\n\nEn el transcurso de esta semana le estaré enviando el reporte de cómo van las campañas al día de hoy.\n\nGracias.",
  "Buen día, ¿cómo está?\n\nEstoy revisando las campañas y en estos días le paso el reporte con los resultados.\n\nCualquier consulta, me escribe.",
  "Hola, buen día. Buen comienzo de semana.\n\nSeguimos con las campañas activas. En la semana le comparto cómo vienen los números.\n\nGracias.",
  "Buen día. Buena semana.\n\nYa estamos con el seguimiento de las campañas. Apenas tenga el reporte listo, se lo envío.\n\nGracias."]},
 {id:"info",t:"Pedir información",v:[
  "Hola, buen día. Buena semana.\n\nEstoy organizando las historias de estos días. Me indica en qué producto o servicio quiere que hagamos enfoque y ya avanzamos con eso.\n\nGracias.",
  "Buen día, ¿cómo está?\n\nPara organizar mejor el contenido de la semana, ¿hay algún producto o promoción que quiera que mostremos en redes?\n\nQuedo atento, gracias.",
  "Hola, buen día.\n\nEstamos armando las publicaciones de estos días. Si tiene novedades, precios o alguna oferta para comunicar, me los pasa y lo preparamos.\n\nGracias.",
  "Buen día. Buena semana.\n\nLe consulto qué le gustaría destacar esta semana en sus redes, así lo dejamos organizado con el equipo.\n\nGracias."]},
 {id:"visita",t:"Visita de contenido",v:[
  "Hola, buen día. ¿Cómo está?\n\nEstoy organizando las próximas visitas para generar contenido nuevo. Me indica qué día y horario le queda cómodo y lo dejo agendado.\n\nGracias.",
  "Buen día. Buena semana.\n\nQueremos coordinar la próxima visita para grabar contenido. ¿Qué día le viene bien?\n\nQuedo atento, gracias.",
  "Hola, buen día.\n\nEstamos armando el calendario de visitas. Me pasa un día y horario que le sirva y lo coordinamos con el equipo.\n\nGracias.",
  "Buen día, ¿cómo está?\n\nPara seguir con material nuevo en sus redes, necesitamos coordinar una visita. Me indica cuándo puede y lo agendo.\n\nGracias."]},
 {id:"feriado",t:"Semana con feriado",v:[
  "Hola, buen día. Buena semana.\n\nEsta semana tenemos feriado, pero seguimos con el calendario de trabajo y accionando en redes.\n\nMe indica si va a cerrar o cambia el horario, así lo comunicamos.\n\nGracias.",
  "Buen día, ¿cómo está?\n\nPor el feriado de esta semana, le consulto si trabaja con horario normal o cierra. Con eso lo avisamos en sus redes.\n\nGracias.",
  "Hola, buen día.\n\nComo esta semana hay feriado, ya dejamos organizado el contenido para que sus redes sigan activas.\n\nSi cambia el horario de atención, me avisa y lo publicamos.\n\nGracias.",
  "Buen día. Buena semana.\n\nLe escribo por el feriado: me indica qué días y horarios atiende, así lo dejamos comunicado en redes.\n\nGracias."]},
 {id:"cierre",t:"Cierre de semana",v:[
  "Hola, buen día.\n\nCerramos la semana con el contenido publicado y las campañas en marcha.\n\nEl lunes le escribo para contarle cómo seguimos.\n\nBuen fin de semana.",
  "Buen día, ¿cómo está?\n\nTerminamos la semana con sus redes al día y las campañas activas.\n\nSi necesita algo para el fin de semana, me escribe.\n\nQue descanse.",
  "Hola, buen día.\n\nLe cuento que esta semana avanzamos con lo organizado en redes y en campañas. El lunes continuamos con lo que sigue.\n\nBuen fin de semana.",
  "Buen día.\n\nYa cerramos el trabajo de esta semana y dejamos todo encaminado para la próxima.\n\nCualquier novedad, me avisa. Buen fin de semana."]}
];
const MJ={l:null,nom:"",mas:{},cargando:false};
async function leerMsj(){
  const { data, error } = await sb.from("fin_config").select("valor").eq("clave","mensajes").limit(1);
  if(error) throw error;
  try{ const l=data&&data[0]?JSON.parse(data[0].valor):null; if(Array.isArray(l)) return l; }catch(e){}
  return JSON.parse(JSON.stringify(MSJ_BASE));
}
async function cargarMsj(){
  if(MJ.cargando) return; MJ.cargando=true;
  try{ MJ.l=await leerMsj(); }catch(e){ console.error(e); if(!MJ.l) MJ.l=JSON.parse(JSON.stringify(MSJ_BASE)); toast("No se pudieron cargar tus cambios. Probá de nuevo."); }
  MJ.cargando=false;
  if(D.tab==="mensajes"&&!(document.activeElement&&document.activeElement.id==="mjNom")) renderSoon();
}
// Se vuelve a leer antes de guardar, para no pisar lo editado desde otro dispositivo.
async function guardarMsj(cambio){
  try{
    const l=cambio(await leerMsj());
    const { error } = await sb.from("fin_config").upsert({clave:"mensajes",valor:JSON.stringify(l)},{onConflict:"clave"});
    if(error) throw error;
    MJ.l=l; return true;
  }catch(e){ console.error(e); toast("No se pudo guardar. Probá de nuevo."); return false; }
}
function semanaNro(){ const [a,m,d]=today().split("-").map(Number); return Math.floor((Date.UTC(a,m-1,d)/864e5+18)/7); }
const mjIdx = x => (semanaNro()+(MJ.mas[x.id]||0))%x.v.length;
function mjTexto(x){
  const t=x.v[mjIdx(x)], n=MJ.nom.trim(); if(!n) return t;
  const m=t.match(/^(hola|buen d[ií]a|buenos d[ií]as|buenas tardes|buenas noches|buenas)(?=[\s,.!?]|$)/i);
  if(!m) return n+", "+t.charAt(0).toLowerCase()+t.slice(1);
  const r=t.slice(m[0].length); return m[0]+" "+n+(/^ /.test(r)?",":"")+r;
}
function vMensajes(){
  if(!MJ.l){ cargarMsj(); return `<div class="card">${emptyMsg("Cargando mensajes…","clock")}</div>`; }
  return `<div class="mj-top"><label class="f" for="mjNom">Nombre (opcional)<input type="text" id="mjNom" maxlength="40" autocomplete="off" placeholder="Vacío: sale general" value="${esc(MJ.nom)}" oninput="DIR._mjNom(this.value)"></label>
    <button class="btn pri" onclick="DIR.formMsj()">${icon("plus")}Nueva plantilla</button></div>
  ${MJ.l.length?`<div class="mj-grid">${MJ.l.map(x=>`<div class="card mj-c"><div class="mj-h"><b>${esc(x.t)}</b><button class="btn sm ghost ic" onclick="DIR.formMsj('${x.id}')" aria-label="Editar ${esc(x.t)}" title="Editar">${icon("edit")}</button></div>
    <div class="mj-t" id="mj-${x.id}">${esc(mjTexto(x))}</div>
    ${x.v.length>1?`<button class="mj-otra" onclick="DIR._mjOtra('${x.id}')">Otra versión<span>${mjIdx(x)+1} de ${x.v.length}</span></button>`:""}
    <div class="cb-ac"><button class="btn" onclick="DIR._mjEnviar('${x.id}')">${icon("copy")}Copiar</button><button class="btn wa" onclick="DIR._mjEnviar('${x.id}',1)">${icon("wa")}WhatsApp</button></div></div>`).join("")}</div>`:`<div class="card">${emptyMsg("Todavía no hay plantillas.","message")}</div>`}`;
}
function mjNom(v){ MJ.nom=v; MJ.l.forEach(x=>{ const e=document.getElementById("mj-"+x.id); if(e) e.textContent=mjTexto(x); }); }
function mjOtra(id){ MJ.mas[id]=(MJ.mas[id]||0)+1; render(); }
function mjEnviar(id,wa){
  const x=MJ.l.find(k=>k.id===id); if(!x) return; const t=mjTexto(x);
  if(wa) window.open("https://wa.me/?text="+encodeURIComponent(t),"_blank","noopener"); else copyText(t);
}
const mjCampo=(i,t)=>`<label class="f full mj-v">Versión ${i}<textarea rows="7" maxlength="1500">${esc(t)}</textarea></label>`;
function formMsj(id){
  const x=id?MJ.l.find(k=>k.id===id):null; if(id&&!x) return;
  const v=x?x.v:[""];
  openModal(`<h2>${x?"Editar plantilla":"Nueva plantilla"}</h2><form class="form" onsubmit="DIR.saveMsj(event,'${x?x.id:""}')">
    <label class="f full" for="mjT">Título<input type="text" id="mjT" maxlength="40" required value="${esc(x?x.t:"")}"></label>
    ${v.map((t,i)=>mjCampo(i+1,t)).join("")}
    <div class="full"><button type="button" class="btn sm" onclick="DIR._mjMas(this)">${icon("plus")}Agregar versión</button></div>
    <div class="actions"><div>${x?`<button type="button" class="btn danger" onclick="DIR._mjBorrar('${x.id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
function mjMas(b){
  const n=document.querySelectorAll(".mj-v").length; if(n>=8){ toast("Hasta 8 versiones por plantilla."); return; }
  b.parentElement.insertAdjacentHTML("beforebegin",mjCampo(n+1,"")); b.parentElement.previousElementSibling.querySelector("textarea").focus();
}
async function saveMsj(e,id){
  e.preventDefault();
  const t=document.getElementById("mjT").value.trim(), v=[...document.querySelectorAll(".mj-v textarea")].map(a=>a.value.trim()).filter(Boolean);
  if(!t||!v.length){ toast(t?"Escribí al menos un mensaje.":"Poné un título."); return; }
  const b=e.submitter; if(b) b.disabled=true;
  const nid=id||"m"+Date.now().toString(36);
  const ok=await guardarMsj(l=>{ const i=l.findIndex(k=>k.id===nid); if(i>=0) l[i]={id:nid,t,v}; else l.push({id:nid,t,v}); return l; });
  if(b) b.disabled=false;
  if(ok){ closeModal(); toast("Guardado"); render(); }
}
async function mjBorrar(id){
  if(!confirm("¿Borrar esta plantilla?")) return;
  if(await guardarMsj(l=>l.filter(k=>k.id!==id))){ closeModal(); toast("Plantilla borrada"); render(); }
}

window.DIR = {
  formMsj, saveMsj, _mjNom:mjNom, _mjOtra:mjOtra, _mjEnviar:mjEnviar, _mjMas:mjMas, _mjBorrar:mjBorrar,
  cbu, formCbu, saveCbu, _cb:cbEnviar,
  vista,
  tab(k){ D.tab=k; if(k==="mensajes") cargarMsj(); render(); window.scrollTo(0,0); }, sub(k){ D.sub=k; render(); }, anual(b){ D.anual=b; render(); },
  mes(k){ D.mes=addMes(D.mes,k); render(); }, buscar(q){ D.q=q; render(); },
  cobrar, marcarPagado, campo, generar, recordar, formCobro, saveCobro, formCuenta, saveCuenta, async recargar(){ if(!D.loaded||D.loading) return; const res=await Promise.all(FT.map(t=>sb.from(t).select("*"))); res.forEach((r,i)=>{ if(!r.error) D[FT[i]]=r.data||[]; }); D.fin_cuentas.sort((a,b)=>a.negocio.localeCompare(b.negocio)); render(); }, formGasto, saveGasto, copiarGastos, pagoGasto, abrirPago, diaPagos, cobroPend, _drag, _drop, moverPago, agregarCal, _agregar, formNota, saveNota,
  formPago, savePago, _cbCli, copiarEquipo, formCampana, saveCampana, borrar, nuevaVisita, desdeAgenda, hecha, cantVis, deudaAcc, _deuda, _deudaMonto, formDeuda, saveDeuda,
  _camMes(m){ D.camMes=m; render(); },
  _cuAnio(y){ D.cuAnio=y; render(); },
  _deuAll(){ D.deuAll=!D.deuAll; render(); },
  _nv(k,v){ D.nv[k]=v; if(k==="cuenta") render(); },
  async _del(t,id){ if(await run(sb.from(t).delete().eq("id",id),"Borrado")){ if(D[t]) D[t]=D[t].filter(r=>r.id!==id); closeModal(); render(); } },
  _c(id){ return ultimoMonto(id)??cuenta(id)?.pack; },
  recibo, aviso, _pagoRec:pagoRec, _recAnt(id){ const c=D.fin_cobros.find(x=>x.id===id); if(c) mostrarRecibo(c); }, _recSaldo(id){ const c=D.fin_cobros.find(x=>x.id===id); if(c) pagoParaRecibo(c,"saldo"); }, _docMedio:docMedio, _docTipo:docTipo, _docAnt:docAnt, _docTono:docTono, _docAcc:docAcc,
  ...SIM
};
render();
})();
