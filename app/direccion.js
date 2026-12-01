"use strict";
/* =========================================================
   Furor · Dirección (sub-app privada del administrador)
   Se descarga solo cuando el admin entra a #direccion.
   La base de datos rechaza estas tablas para cualquier otro usuario.
   ========================================================= */
(function(){
const FT = ["fin_cuentas","fin_cobros","fin_gastos","fin_equipo","fin_campanas","fin_visitas","fin_notas"];
const D = { loaded:false, loading:false, tab:"resumen", sub:"mes", mes:today().slice(0,7), anual:false,
  fin_cuentas:[], fin_cobros:[], fin_gastos:[], fin_equipo:[], fin_campanas:[], fin_visitas:[], fin_notas:[], q:"", nv:{cuenta:"",n:1} };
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
  FT.forEach(t=>ch.on("postgres_changes",{event:"*",schema:"public",table:t},p=>{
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
    if(c.estado==="Baja" && cu.activo) upd.activo=false;
    if((c.estado==="Activo"||c.estado==="Onboarding") && !cu.activo) upd.activo=true;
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
function porCobrar(m){
  // Meses pasados: solo lo que figura como pendiente en el registro (como la planilla).
  // Mes actual y siguientes: además, los clientes activos que ya estaban dados de alta y todavía no pagaron.
  const out=[], actual=today().slice(0,7);
  if(m>=actual) D.fin_cuentas.filter(c=>c.activo && !c.cobro_con && inicioCuenta(c)<=m).forEach(c=>{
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
  syncCuentas();
  const tabs=[["resumen","Resumen"],["cobros","Cobros"],["visitas","Visitas"],["gastos","Gastos"],["equipo","Equipo"],["comercial","Comercial"]];
  const body={resumen:vResumen,cobros:vCobros,gastos:vGastos,equipo:vEquipo,comercial:vComercial,visitas:vVisitas}[D.tab]();
  return `<div class="dir">
    <div class="dir-head"><div><div class="eyebrow">${icon("lock")} Privado · solo vos</div><h1>Dirección</h1></div>
      <div class="mes-sel"><button class="btn" onclick="DIR.mes(-1)" aria-label="Mes anterior">‹</button><b>${mesLabel(D.mes)}</b><button class="btn" onclick="DIR.mes(1)" aria-label="Mes siguiente">›</button></div></div>
    <div class="tabs dir-tabs">${tabs.map(([k,l])=>`<button class="${D.tab===k?"on":""}" onclick="DIR.tab('${k}')">${l}</button>`).join("")}</div>
    ${body}</div>`;
}

/* ---------- Resumen ---------- */
function vResumen(){
  const m=D.mes, t=totalesMes(m), prev=totalesMes(addMes(m,-1)), pc=porCobrar(m);
  const totPC=pc.reduce((a,x)=>a+x.monto,0);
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
    <div class="kpi big ok"><div class="l">Cobrado</div><div class="v">${money(t.cobrado)}</div>${delta(t.cobrado,prevCob)}</div>
    <div class="kpi big warn"><div class="l">${m<today().slice(0,7)?"Quedó sin cobrar":"Por cobrar"}</div><div class="v">${money(totPC)}</div><div class="s">${pc.length} cliente${pc.length!==1?"s":""}${venc.length?` · <b style="color:var(--danger)">${venc.length} vencido${venc.length>1?"s":""}</b>`:""}</div></div>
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
  const out=[];
  porCobrar(m).forEach(x=>out.push({t:"cob",f:x.fecha,n:x.cuenta.negocio,mo:x.monto,hecho:false,late:x.fecha<today(),x}));
  D.fin_cobros.filter(c=>ym(c.fecha)===m&&c.estado!=="Pendiente").forEach(c=>out.push({t:"cob",f:c.fecha,n:(cuenta(c.cuenta_id)||{}).negocio||c.titular,mo:Number(c.monto),hecho:true,id:c.id}));
  D.fin_gastos.filter(g=>ym(g.fecha)===m).forEach(g=>out.push({t:"gas",f:g.fecha,n:g.concepto||"Gasto",mo:Number(g.monto),hecho:g.pagado!==false,id:g.id}));
  D.fin_equipo.filter(e=>ym(e.fecha)===m&&e.concepto!=="Retiro").forEach(e=>out.push({t:"eq",f:e.fecha,n:(e.concepto==="Sueldo"?"Sueldo ":e.concepto+" · ")+e.persona,mo:Number(e.monto),hecho:!!e.pagado,id:e.id}));
  (D.fin_notas||[]).filter(x=>ym(x.fecha)===m).forEach(x=>out.push({t:"nota",f:x.fecha,n:x.texto||"Nota",mo:0,hecho:!!x.hecho,id:x.id}));
  const ord={nota:0,cob:1,gas:2,eq:3};
  return out.sort((a,b)=>(a.hecho-b.hecho)||(ord[a.t]-ord[b.t])||a.n.localeCompare(b.n));
}
// fines de semana: sábado pasa al viernes, domingo al lunes (si el lunes es del mismo mes)
function diaHabil(f,m){ const d=parseYmd(f), w=d.getDay(); if(w===6) return addDays(f,-1); if(w===0){ const l=addDays(f,1); return ym(l)===m?l:addDays(f,-2); } return f; }
const PAG_T={cob:"Cobro",gas:"Gasto",eq:"Equipo",nota:"Nota"};
function chipPago(it,i){
  return `<button type="button" class="cpg ${it.t} ${it.hecho?"hecho":""} ${it.late&&!it.hecho?"late":""}" draggable="true" ondragstart="DIR._drag(event,${i})" onclick="DIR.abrirPago(${i})" title="${esc(PAG_T[it.t]+": "+it.n+(it.mo?" · "+money(it.mo):"")+" · arrastralo para cambiar de día")}">${it.hecho?icon("ok"):""}<span>${esc(it.n)}</span>${it.mo?`<em class="cpg-mo">${money(it.mo)}</em>`:""}</button>`;
}
function calPagos(m){
  const items=itemsPagos(m); D._pagos=items;
  const porDia={}; items.forEach((it,i)=>{ const k=diaHabil(it.f,m); (porDia[k]=porDia[k]||[]).push(i); });
  const [y,mm]=m.split("-").map(Number), first=`${m}-01`, last=new Date(y,mm,0).getDate();
  let d=first; while(parseYmd(d).getDay()!==1) d=addDays(d,-1);
  const hoy=today(), semanas=[];
  while(d<=`${m}-${pad(last)}`){ semanas.push([0,1,2,3,4].map(i=>addDays(d,i))); d=addDays(d,7); }
  const pend=items.filter(x=>!x.hecho), aCob=pend.filter(x=>x.t==="cob").reduce((a,x)=>a+x.mo,0), aPag=pend.filter(x=>x.t!=="cob").reduce((a,x)=>a+x.mo,0);
  const head=cardH(`Mi calendario · ${MES_L[mm-1].toLowerCase()}`,`<div class="cpg-hr"><span class="cpg-leg"><span class="nota">Nota</span><span class="cob">Cobro cliente</span><span class="gas">Gasto</span><span class="eq">Sueldo / equipo</span></span><button class="btn sm pri" onclick="DIR.agregarCal()">${icon("plus")}Agregar</button></div>`);
  const resumen="";
  if(S.mobile){
    // en el celular: lista por día; los días ya pasados solo si quedó algo sin hacer
    const dias=Object.keys(porDia).sort().filter(k=>k>=hoy||porDia[k].some(i=>!items[i].hecho));
    return `<section class="card cpg-card">${head}${resumen}<div class="cpg-mlist">${dias.map(k=>`<div class="cpg-md ${k===hoy?"hoy":""}"><div class="cpg-mdh">${DIAS_L[parseYmd(k).getDay()]} ${parseYmd(k).getDate()}${k===hoy?" · hoy":""}</div>${porDia[k].map(i=>chipPago(items[i],i)).join("")}</div>`).join("")||emptyMsg("Sin pagos este mes.","cal")}</div></section>`;
  }
  return `<section class="card cpg-card">${head}${resumen}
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
  const it=(D._pagos||[])[i]; if(!it||!fecha) return;
  if(diaHabil(it.f,D.mes)===fecha && it.f===fecha) return;
  const tabla={gas:"fin_gastos",eq:"fin_equipo",nota:"fin_notas",cob:"fin_cobros"}[it.t];
  if(it.t==="cob" && !it.hecho && !(it.x&&it.x.cobro)){ // todavía no hay registro: se crea el cobro pendiente con la fecha nueva
    const c=it.x.cuenta; const row={cuenta_id:c.id,titular:c.titular||c.negocio,fecha,monto:it.mo,estado:"Pendiente",medio:"",obs:""};
    const { data, error } = await sb.from("fin_cobros").insert(row).select().single();
    if(error){ toast("No se pudo mover: "+error.message); return; }
    if(data && !D.fin_cobros.some(x=>x.id===data.id)) D.fin_cobros.push(data);
  } else {
    const id=it.t==="cob"&&!it.hecho?it.x.cobro.id:it.id, arr=D[tabla], r=arr.find(x=>x.id===id); const prev=r?r.fecha:null;
    if(r) r.fecha=fecha; render();
    const { error } = await sb.from(tabla).update({fecha}).eq("id",id);
    if(error){ if(r) r.fecha=prev; render(); toast("No se pudo mover."); return; }
  }
  render(); toast(it.n+" → "+fmtDate(fecha));
}
function agregarCal(fecha){
  const f=fecha||(today().slice(0,7)===D.mes?today():D.mes+"-01");
  openModal(`<h2>Agregar${fecha?" el "+DIAS_L[parseYmd(f).getDay()].toLowerCase()+" "+parseYmd(f).getDate():""}</h2>
    ${fecha?"":`<label class="f full" for="acF">Fecha<input type="date" id="acF" value="${f}"></label>`}
    <div class="cpg-tipos">
      <button type="button" class="cpg-tipo nota" onclick="DIR._agregar('nota','${f}')"><b>Nota</b><span>Recordatorio, idea, algo para hacer</span></button>
      <button type="button" class="cpg-tipo cob" onclick="DIR._agregar('cob','${f}')"><b>Cobro de cliente</b><span>Pago que entra</span></button>
      <button type="button" class="cpg-tipo gas" onclick="DIR._agregar('gas','${f}')"><b>Gasto</b><span>Alquiler, software, compras</span></button>
      <button type="button" class="cpg-tipo eq" onclick="DIR._agregar('eq','${f}')"><b>Sueldo / equipo</b><span>Pago a alguien del equipo</span></button>
    </div>
    <div class="actions pz-act"><div></div><button type="button" class="btn" onclick="closeModal()">Cancelar</button></div>`);
}
function _agregar(t,f){
  const el=document.getElementById("acF"); if(el&&el.value) f=el.value;
  closeModal(); D._fpre=f;
  if(t==="nota") return formNota(null,f);
  if(t==="cob") return formCobro();
  if(t==="gas") return formGasto();
  return formPago();
}
function formNota(id,fecha){
  D._fpre=null;
  const n=id?(D.fin_notas.find(x=>x.id===id)||{}):{fecha:fecha||today(),texto:"",hecho:false};
  openModal(`<h2>${id?"Nota":"Nueva nota"}</h2><form class="form" onsubmit="DIR.saveNota(event,'${id||""}')">
    <label class="f full" for="noT">Qué es<input type="text" id="noT" required value="${esc(n.texto)}" placeholder="Ej: pagar monotributo, llamar al contador…"></label>
    <label class="f" for="noF">Fecha<input type="date" id="noF" required value="${esc(n.fecha)}"></label>
    <label class="check f" style="align-self:end"><input type="checkbox" id="noH" ${n.hecho?"checked":""}><span>Ya está hecho</span></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_notas','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
  if(!S.mobile) setTimeout(()=>{ const i=document.getElementById("noT"); if(i&&!id) i.focus(); });
}
async function saveNota(e,id){
  e.preventDefault();
  const data={texto:v("noT").trim(),fecha:v("noF"),hecho:document.getElementById("noH").checked};
  if(id){ const r=D.fin_notas.find(x=>x.id===id); const prev=r?{...r}:null; if(r) Object.assign(r,data); closeModal(); render();
    const { error } = await sb.from("fin_notas").update(data).eq("id",id); if(error){ if(r&&prev) Object.assign(r,prev); render(); toast("No se pudo guardar."); } return; }
  const { data:row, error } = await sb.from("fin_notas").insert(data).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(row && !D.fin_notas.some(x=>x.id===row.id)) D.fin_notas.push(row);
  closeModal(); render(); toast("Nota agregada");
}
const DIAS_L=["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
function diaPagos(k){
  const items=D._pagos||[], m=D.mes, l=items.map((it,i)=>[it,i]).filter(([it])=>diaHabil(it.f,m)===k);
  openModal(`<h2>${DIAS_L[parseYmd(k).getDay()]} ${parseYmd(k).getDate()}</h2><div class="cpg-dlist">${l.map(([it,i])=>chipPago(it,i)).join("")}</div><div class="actions pz-act"><div></div><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
function abrirPago(i){
  const it=(D._pagos||[])[i]; if(!it) return;
  if(it.t==="cob" && !it.hecho){
    const x=it.x, c=x.cuenta;
    openModal(`<h2>${esc(c.negocio)}</h2><p class="s" style="margin:-4px 0 12px">Cobro ${x.fecha<today()?"vencido":"pendiente"}${c.titular&&c.titular!==c.negocio?" · "+esc(c.titular):""}</p>
      <div class="form"><label class="f" for="cpgM">Monto<input ${MONTO_IN} id="cpgM" value="${montoVal(x.monto)}"></label>
      <label class="f" for="cpgF">Fecha<input type="date" id="cpgF" value="${x.fecha}"></label></div>
      <div class="cpg-acc">
        <button type="button" class="btn pri" onclick="DIR.cobroPend(${i},'cobrado')">${icon("ok")}Marcar cobrado</button>
        <button type="button" class="btn" onclick="DIR.cobroPend(${i},'guardar')">Guardar cambios</button>
        <button type="button" class="btn wa" onclick="closeModal();DIR.recordar('${c.id||""}','${x.fecha}',${x.monto})">${icon("wa")}Recordar</button>
        <button type="button" class="btn danger" onclick="DIR.cobroPend(${i},'quitar')">Quitar de este mes</button>
      </div>`);
    return;
  }
  if(it.t==="nota") return formNota(it.id);
  if(it.t==="cob") return formCobro(it.id);
  if(it.t==="gas") return formGasto(it.id);
  return formPago(it.id);
}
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
  const ds=deudas(), tot=ds.reduce((a,g)=>a+g.total,0);
  if(!ds.length) return `<div class="rs-ok">${icon("ok")}Nadie debe meses anteriores</div>`;
  return `<div class="dtot"><span>Total adeudado · ${ds.length} cliente${ds.length>1?"s":""}</span><b>${money(tot)}</b></div>
  <div class="dlist">${(D.deuAll?ds:ds.slice(0,5)).map(g=>`<div class="drow"><div class="dn">${esc(g.nombre)}</div>
    <div class="dm">${g.items.map(({x,r})=>`<button type="button" class="dchip" onclick="DIR.deudaAcc('${x.id}')" title="Cobrado o ya no se cobra">${MES_C[Number(String(x.fecha).slice(5,7))-1]} ${money(r)}${x.estado==="Parcial"?" · resta":""}</button>`).join("")}</div>
    <div class="dt"><b>${money(g.total)}</b>${g.cid?`<button class="btn sm wa ic" onclick="DIR.recordar('${g.cid}','${g.items[0].x.fecha}',${g.total})" title="Recordar por WhatsApp" aria-label="Recordar por WhatsApp">${icon("wa")}</button>`:""}</div></div>`).join("")}</div>${ds.length>5?`<button class="linkbtn rs-more" onclick="DIR._deuAll()">${D.deuAll?"Ver menos":`Ver los ${ds.length} clientes`}</button>`:""}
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
  if(!S.mobile) setTimeout(()=>{ const i=document.getElementById("dmMon"); if(i){ i.focus(); i.select(); } },50);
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
    <button class="btn pri" onclick="DIR.formCobro()">${icon("plus")}Registrar cobro</button></div>
  <div class="kpis k2" style="margin-bottom:14px"><div class="kpi"><div class="v" style="color:var(--ok)">${money(t.cobrado)}</div><div class="l">Cobrado</div></div><div class="kpi"><div class="v">${list.filter(c=>c.estado!=="Pendiente").length} / ${list.length+pc.filter(x=>!x.cobro).length}</div><div class="l">Pagos realizados</div></div></div>
  <div class="table-wrap"><table class="rtable"><thead><tr><th>Fecha</th><th>Cliente</th><th>Monto</th><th>Estado</th><th>Observaciones</th><th></th></tr></thead><tbody>
  ${list.map(c=>{ const cu=cuenta(c.cuenta_id); const late=c.estado==="Pendiente"&&c.fecha<today(); return `<tr>
    <td class="rt-fecha">${fmtDate(c.fecha)}</td><td class="rt-cli"><b>${esc(cu?cu.negocio:c.titular)}</b><div class="s">${esc(c.titular||cu?.titular||"")}${cu&&incluyeTxt(cu)?" · "+esc(incluyeTxt(cu)):""}</div></td><td class="num" data-l="Monto">${inlMonto("fin_cobros",c.id,"monto",c.monto)}</td>
    <td data-l="Estado" class="rt-full">${segEstado(c.id,c.estado,late)}</td><td class="rt-full"><input class="inl obs" type="text" maxlength="60" aria-label="Observaciones" value="${esc(c.obs||"")}" onkeydown="if(event.key==='Enter')this.blur()" onchange="DIR.campo('fin_cobros','${c.id}','obs',this.value.trim())"></td>
    <td class="acts-td">${c.estado!=="Pagado"&&cu?`<button class="btn sm wa" onclick="DIR.recordar('${cu.id}','${c.fecha}',${c.monto})" aria-label="Recordar por WhatsApp" title="Recordar por WhatsApp">${icon("wa")}</button>`:""}<button class="btn sm ghost ic" onclick="DIR.formCobro('${c.id}')" title="Más opciones" aria-label="Editar">${icon("edit")}</button></td></tr>`; }).join("")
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
  const list=D.fin_gastos.filter(g=>ym(g.fecha)===m).sort((a,b)=>(a.pagado!==false)-(b.pagado!==false)||Number(b.monto)-Number(a.monto));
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
  const ag=(S.eventos||[]).filter(e=>e.tipo==="Visita"&&ym(e.fecha)===m&&!list.some(v=>v.evento_id===e.id||(v.fecha===e.fecha&&cuentaDeCliente(e.cliente_id)&&v.cuenta_id===cuentaDeCliente(e.cliente_id)?.id)));
  return `<div class="toolbar"><span class="s">Producciones con clientes: cuántas visitas, cuándo, y cuánto se le paga al filmaker. El pago a la modelo lo abona el cliente: queda solo como registro y no cuenta como gasto.</span></div>
  <form class="vadd card" onsubmit="DIR.nuevaVisita(event)">
    <b>Agregar visita</b>
    <select id="nvCu" aria-label="Cliente" onchange="DIR._nv('cuenta',this.value)"><option value="">Elegí el cliente…</option>${activos.map(c=>`<option value="${c.id}" ${D.nv.cuenta===c.id?"selected":""}>${esc(c.negocio)}</option>`).join("")}<option value="otro" ${D.nv.cuenta==="otro"?"selected":""}>Otro (escribir)…</option></select>
    ${D.nv.cuenta==="otro"?`<input id="nvTxt" type="text" placeholder="Nombre del negocio" required>`:""}
    <label class="s" style="display:flex;align-items:center;gap:6px">Visitas <input id="nvN" class="inl dia" type="number" min="1" max="12" value="${D.nv.n||1}" onchange="DIR._nv('n',+this.value)"></label>
    <button class="btn pri">${icon("plus")}Agregar</button>
  </form>
  ${ag.length?`<div class="card vag"><b>${icon("cal")} Agendadas por el equipo en la Agenda</b>${ag.map(e=>`<div class="row"><div class="main"><div class="t">${esc(e.titulo)}</div><div class="s">${fmtDate(e.fecha)}${e.hora?" · "+String(e.hora).slice(0,5)+" hs":""}</div></div><button class="btn sm pri" onclick="DIR.desdeAgenda('${e.id}')">${icon("plus")}Sumar</button></div>`).join("")}</div>`:""}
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
  if(val==="nuevo"){ setTimeout(()=>{ const i=$("#cbNN"); if(i&&!S.mobile) i.focus(); }); return; }
  const k=val?(ultimoMonto(val)??cuenta(val)?.pack):null; if(k) $("#cbM").value=montoVal(k);
}
async function saveCobro(e,id){
  e.preventDefault();
  let cid=v("cbC");
  if(!cid){ toast("Elegí el cliente"); return; }
  if(cid==="nuevo"){
    const negocio=v("cbNN").trim(); if(!negocio){ toast("Escribí el nombre del negocio"); return; }
    const nueva={negocio,titular:v("cbNT").trim()||negocio,sede:v("cbNS"),pack:parseMonto(v("cbM")),alta:v("cbF"),activo:true,responsable:"MC"};
    const { data:cl } = await sb.from("clientes").insert({nombre:negocio,contacto:nueva.titular,sede:nueva.sede,estado:"Activo",inicio:nueva.alta}).select().single();
    if(cl){ nueva.cliente_id=cl.id; _syncHecho.add(cl.id+cl.estado); if(typeof applyChange==="function") applyChange("clientes",{eventType:"INSERT",new:cl}); }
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
    ${!id?`<label class="check full"><input type="checkbox" id="cuEq" checked><span>Crear también la ficha en Clientes para el equipo (sin montos)</span></label>`:""}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="DIR.borrar('fin_cuentas','${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveCuenta(e,id){
  e.preventDefault();
  const data={negocio:v("cuN"),titular:v("cuT"),pack:parseMonto(v("cuP")),alta:nz(v("cuA")),sede:v("cuS"),responsable:(v("cuR")||"MC").trim(),notas:v("cuNo"),activo:$("#cuAc").checked,cobro_con:nz(v("cuCon"))};
  if(id){ if(await run(sb.from("fin_cuentas").update(data).eq("id",id),"Cliente actualizado")) closeModal(); return; }
  if($("#cuEq")?.checked){
    const { data:cl } = await sb.from("clientes").insert({nombre:data.negocio,contacto:data.titular,sede:data.sede,estado:"Activo",inicio:data.alta}).select().single();
    if(cl){ data.cliente_id=cl.id; _syncHecho.add(cl.id+cl.estado); }
  }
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

window.DIR = {
  vista,
  tab(k){ D.tab=k; render(); window.scrollTo(0,0); }, sub(k){ D.sub=k; render(); }, anual(b){ D.anual=b; render(); },
  mes(k){ D.mes=addMes(D.mes,k); render(); }, buscar(q){ D.q=q; render(); },
  cobrar, marcarPagado, campo, generar, recordar, formCobro, saveCobro, formCuenta, saveCuenta, formGasto, saveGasto, copiarGastos, pagoGasto, abrirPago, diaPagos, cobroPend, _drag, _drop, moverPago, agregarCal, _agregar, formNota, saveNota,
  formPago, savePago, _cbCli, copiarEquipo, formCampana, saveCampana, borrar, nuevaVisita, desdeAgenda, hecha, cantVis, deudaAcc, _deuda, _deudaMonto, formDeuda, saveDeuda,
  _camMes(m){ D.camMes=m; render(); },
  _cuAnio(y){ D.cuAnio=y; render(); },
  _deuAll(){ D.deuAll=!D.deuAll; render(); },
  _nv(k,v){ D.nv[k]=v; if(k==="cuenta") render(); },
  async _del(t,id){ if(await run(sb.from(t).delete().eq("id",id),"Borrado")){ if(D[t]) D[t]=D[t].filter(r=>r.id!==id); closeModal(); render(); } },
  _c(id){ return ultimoMonto(id)??cuenta(id)?.pack; }
};
render();
})();
