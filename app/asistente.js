"use strict";
/* =========================================================
   Asistente comercial: un plan por mes para cada cliente activo (tablas planes y plan_ideas).
     Las ideas las deja cargadas Claude antes de cada mes; el equipo las usa, las cambia y suma las suyas.
     El cliente ve su plan con un link (/plan/?k=token), solo si ya está revisado.
   Estilos preview: biblioteca de estilos de edición de video con su prompt (tabla estilos, solo dirección).
   ========================================================= */
const AS = { cli:null, mes:null, tk:0 };
const AS_AREAS = [["community","Community","grid","Ana"],["grafica","Gráfica","image","Lourdes"],["campana","Campañas y video","mega","Marcelo"]];
const AS_TIPOS = { oferta:["Incentivo"], community:["Historia","Feed","Reel"], grafica:["Placa","Carrusel","Placa de historia"], campana:["Anuncio","Otro ángulo","Qué filmar"] };
const AS_TAREA = { community:"Community", grafica:"Diseño", campana:"Ads", oferta:"General" };
const AS_DATOS = [["vende","Qué vende","Productos o servicios principales"],["ganancia","Qué le deja más ganancia","Lo que más le conviene vender"],["flojos","Qué días o momentos tiene flojos","Ej: lunes y martes, o a la mañana"],["no_ofrecer","Qué no quiere ofrecer","Ej: descuentos en efectivo"]];
const asNom = m => MESES[+m.slice(5)-1];
const asMas = (m,n) => { const d=new Date(+m.slice(0,4),+m.slice(5)-1+n,1); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"); };
const asPlan = (c,m) => S.planes.find(p=>p.cliente_id===c&&p.mes===m);
const asHay = m => S.planes.some(p=>p.mes===m);
function asMes(){ if(AS.mes) return AS.mes; const h=today().slice(0,7), s=asMas(h,1); return !asHay(h)&&asHay(s)?s:h; }
/* Activos, más los que ya tenían plan ese mes aunque después hayan salido */
const asClis = m => S.clientes.filter(c=>c.estado==="Activo"||(c.estado!=="Baja"&&asPlan(c.id,m))).sort((a,b)=>a.nombre.localeCompare(b.nombre));
const asIdeas = (p,a,rep) => S.plan_ideas.filter(i=>i.plan_id===p.id&&i.area===a&&!!i.repuesto===!!rep).sort((x,y)=>x.orden-y.orden||String(x.creado).localeCompare(String(y.creado)));
const asQuien = a => { const n=(AS_AREAS.find(x=>x[0]===a)||[])[3]; return n?S.miembros.find(m=>m.activo&&norm(m.nombre).startsWith(norm(n)))||null:null; };
const asEst = p => !p?["Sin plan",""]:p.estado==="Presentado"?["Presentado","ok"]:p.estado==="Listo"?["Listo","info"]:["Por revisar","warn"];
const asUrl = p => new URL("../plan/?k="+p.token, location.href.split(/[?#]/)[0]).href;

function asVerMes(n){ AS.mes=asMas(asMes(),n); render(); }
function asElige(id){ AS.cli=id; render(); scrollTo(0,0); }

function vAsistente(){
  const m=asMes(), L=asClis(m), c=L.find(x=>x.id===AS.cli)||L[0], p=c&&asPlan(c.id,m), min=asMas(today().slice(0,7),-3), max=asMas(today().slice(0,7),2);
  const cab=`${pageHead("Cuentas","Asistente comercial","Ideas para encarar el mes de cada cliente.",`<div class="as-mes"><button type="button" aria-label="Mes anterior" ${m<=min?"disabled":""} onclick="asVerMes(-1)">‹</button><b>${esc(asNom(m).replace(/^./,x=>x.toUpperCase()))} ${m.slice(0,4)}</b><button type="button" aria-label="Mes siguiente" ${m>=max?"disabled":""} onclick="asVerMes(1)">›</button></div>`)}`;
  if(!c) return cab+`<div class="card">${emptyMsg("Todavía no hay clientes activos.","briefcase")}</div>`;
  return `${cab}<div class="as-g">
    <aside class="card as-cl" aria-label="Clientes">${L.map(x=>{ const e=asEst(asPlan(x.id,m)); return `<button type="button" class="${x===c?"on":""}" ${x===c?'aria-current="true"':""} onclick="asElige('${x.id}')"><span><b>${esc(x.nombre)}</b>${x.rubro?`<i>${esc(x.rubro)}</i>`:""}</span><em class="${e[1]}">${e[0]}</em></button>`; }).join("")}</aside>
    <label class="as-sel"><span class="vh">Cliente</span><select onchange="asElige(this.value)">${L.map(x=>`<option value="${x.id}" ${x===c?"selected":""}>${esc(x.nombre)} · ${asEst(asPlan(x.id,m))[0]}</option>`).join("")}</select></label>
    <div class="as-p">${asVista(c,p,m)}</div></div>`;
}
function asVista(c,p,m){
  const e=asEst(p), ad=isAdmin(), d=c.comercial||{}, faltan=AS_DATOS.filter(x=>!String(d[x[0]]||"").trim()).length;
  const top=`<div class="as-top"><div><h2>${esc(c.nombre)}</h2><p>${esc([c.rubro,c.sede,c.plan].filter(Boolean).join(" · "))}</p></div><div><span class="pill ${e[1]}">${e[0]}</span><button type="button" class="btn sm" onclick="asDatos('${c.id}')">${icon("edit")}Datos del cliente</button></div></div>
  ${faltan>=3?`<div class="as-falta">${icon("alert")}<span>Faltan datos de este cliente. Con eso, las ideas del próximo mes salen mucho mejor.</span><button type="button" class="btn sm" onclick="asDatos('${c.id}')">Completar</button></div>`:""}`;
  if(!p) return top+`<div class="card">${emptyMsg(`Todavía no hay plan de ${asNom(m)} para este cliente.`,"idea")}<div class="as-pie">${ad?`<button type="button" class="btn pri" onclick="asCrear('${c.id}','${m}')">${icon("plus")}Armarlo a mano</button>`:""}<button type="button" class="btn" onclick="asPedir('${c.id}','${m}')">${icon("idea")}Pedir ideas a Claude</button></div></div>`;
  const of=asIdeas(p,"oferta"), conf=of.filter(i=>i.confirmar).length, w=waNumber(c.whatsapp||"");
  const wa=`https://wa.me/${w||""}?text=${encodeURIComponent(asMsj(c,p))}`;
  return `${top}
  <section class="card as-idea"><div><span class="as-k">La idea de ${asNom(m)}</span><h3>${esc(p.idea||"Sin idea central todavía")}</h3>${p.por_que?`<p><b>Por qué:</b> ${esc(p.por_que)}</p>`:""}${p.enfoque?`<p class="as-enf"><b>Cómo encaramos el mes:</b> ${esc(p.enfoque)}</p>`:""}</div>${ad?`<button type="button" class="btn sm" onclick="asFormPlan('${p.id}')">${icon("edit")}Editar</button>`:""}</section>
  <div class="as-st"><h3>Incentivos para ofrecer</h3>${conf?`<span>${conf===1?"1 se confirma":conf+" se confirman"} con el cliente antes de anunciar</span>`:""}<button type="button" class="mt-lk" onclick="asFormIdea('${p.id}','oferta')">+ Sumar incentivo</button></div>
  ${of.length?`<div class="as-of">${of.map(asOferta).join("")}</div>`:`<p class="as-nada">Sin incentivos todavía.</p>`}
  <div class="as-ar">${AS_AREAS.map(([a,n,ic,q])=>{ const l=asIdeas(p,a), us=l.filter(i=>i.usada_el).length;
    return `<section class="card"><div class="as-h">${icon(ic)}<div><h3>${n}</h3><span>${q}${l.length?` · ${us} de ${l.length} usadas`:""}</span></div></div>
    ${l.length?`<ul>${l.map(asFila).join("")}</ul>`:`<p class="as-nada">Sin ideas todavía.</p>`}
    <button type="button" class="mt-lk" onclick="asFormIdea('${p.id}','${a}')">+ Sumar idea</button></section>`; }).join("")}</div>
  <div class="as-pie">${ad&&p.estado==="Por revisar"?`<button type="button" class="btn pri" onclick="asEstado('${p.id}','Listo')">${icon("check")}Ya lo revisé</button>`:""}
    ${ad&&p.estado!=="Por revisar"?(conf?`<button type="button" class="btn wa" onclick="asAntes('${p.id}')">${icon("wa")}Presentar al cliente</button>`:`<a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener" onclick="asPresento('${p.id}')">${icon("wa")}${p.estado==="Presentado"?"Volver a mandar":"Presentar al cliente"}</a>`):""}
    ${p.estado!=="Por revisar"?`<a class="btn" href="${esc(asUrl(p))}" target="_blank" rel="noopener">${icon("eye")}Ver como el cliente</a>`:""}
    <button type="button" class="btn" onclick="asPedir('${c.id}','${m}')">${icon("idea")}Pedir más ideas</button></div>
  ${p.estado==="Presentado"&&p.presentado_el?`<p class="as-nota">Presentado el ${esc(fmtDate(mtDiaDe(p.presentado_el)))}.${ad?` <button type="button" class="mt-lk" onclick="asEstado('${p.id}','Por revisar')">Volver a revisión</button>`:""}</p>`:ad&&p.estado==="Listo"?`<p class="as-nota"><button type="button" class="mt-lk" onclick="asEstado('${p.id}','Por revisar')">Volver a revisión</button></p>`:""}`;
}
const asEstrella = i => `<button type="button" class="as-star ${i.estrella?"on":""}" aria-pressed="${!!i.estrella}" title="Funcionó bien" aria-label="Marcar que funcionó bien" onclick="asEstrellar('${i.id}')">${icon("star")}</button>`;
const asOferta = i => `<article class="${i.usada_el?"us":""}"><b>${esc(i.texto)}</b><p>${esc(i.detalle)}</p>${i.confirmar?`<button type="button" class="as-conf" onclick="asConfirmada('${i.id}')" title="Tocá cuando el cliente te lo confirme">${icon("alert")}Confirmar con el cliente</button>`:""}<div><button type="button" class="btn sm" onclick="asCambiar('${i.id}')">${icon("rot")}Cambiar</button>${asEstrella(i)}<button type="button" class="as-op" aria-label="Editar incentivo" onclick="asFormIdea('${i.plan_id}','oferta','${i.id}')">${icon("edit")}</button></div></article>`;
const asFila = i => `<li class="${i.usada_el?"us":""}"><button type="button" class="as-ch" role="checkbox" aria-checked="${!!i.usada_el}" aria-label="Usada" title="${i.usada_el?"Usada"+(i.usada_por?" por "+esc(memName(i.usada_por)):""):"Marcar como usada"}" onclick="asUsar('${i.id}')"></button>
  <button type="button" class="as-tx" onclick="asOpc('${i.id}')"><i>${esc(i.tipo)}${i.autor?` · idea de ${esc(String(memName(i.autor)).split(" ")[0])}`:""}</i><b>${esc(i.texto)}</b>${i.detalle?`<span>${esc(i.detalle)}</span>`:""}</button>${asEstrella(i)}</li>`;
const asI = id => S.plan_ideas.find(i=>i.id===id);
const asGuarda = (id,d,msg) => run(sb.from("plan_ideas").update(d).eq("id",id),msg);
function asUsar(id){ const i=asI(id); if(i) asGuarda(id,i.usada_el?{usada_el:null,usada_por:null}:{usada_el:new Date().toISOString(),usada_por:S.me.id}); }
function asEstrellar(id){ const i=asI(id); if(i) asGuarda(id,{estrella:!i.estrella},i.estrella?"":"Marcada: funcionó bien"); }
function asConfirmada(id){ const i=asI(id); openModal(`<h2>¿El cliente ya confirmó?</h2><p><b>${esc(i.texto)}.</b> ${esc(i.detalle)}</p><p class="s">Hasta que lo confirme, no aparece en el link que ve el cliente.</p><div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Todavía no</button><button type="button" class="btn pri" onclick="closeModal();asGuarda('${id}',{confirmar:false},'Confirmado')">Sí, está confirmado</button></div></div>`); }

/* Opciones de una idea */
function asOpc(id){
  const i=asI(id), q=asQuien(i.area); if(!i) return;
  openModal(`<h2>${esc(i.texto)}</h2>${i.detalle?`<p>${esc(i.detalle)}</p>`:""}<div class="as-opc">
    <button type="button" class="btn" onclick="closeModal();asUsar('${id}')">${icon("check")}${i.usada_el?"Marcar como no usada":"Marcar como usada"}</button>
    <button type="button" class="btn" onclick="asCambiar('${id}')">${icon("rot")}Cambiar por otra</button>
    <button type="button" class="btn" onclick="asTarea('${id}')">${icon("send")}Pasar como tarea${q?" a "+esc(q.nombre.split(" ")[0]):""}</button>
    <button type="button" class="btn" onclick="asFormIdea('${i.plan_id}','${i.area}','${id}')">${icon("edit")}Editar o borrar</button></div>
    <div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div></div>`);
}
async function asTarea(id){
  const i=asI(id), p=S.planes.find(x=>x.id===i.plan_id), q=asQuien(i.area); if(S._asT) return; S._asT=true;
  const ok=await run(sb.from("tareas").insert({creado_por:S.me.id,titulo:(i.tipo?i.tipo+": ":"")+i.texto,detalle:[i.detalle,p.idea?`Idea de ${asNom(p.mes)}: ${p.idea}`:""].filter(Boolean).join("\n"),asignado:q?q.id:null,cliente_id:p.cliente_id,area:AS_TAREA[i.area],estado:"pendiente",prioridad:"media"}),"Tarea creada"+(q?" para "+q.nombre.split(" ")[0]:""));
  S._asT=false; if(ok) closeModal();
}
function asCambiar(id){
  const i=asI(id), p=S.planes.find(x=>x.id===i.plan_id), l=asIdeas(p,i.area,true);
  openModal(`<h2>Cambiar por otra idea</h2><p class="s">Ahora está: <b>${esc(i.texto)}</b></p>${l.length?`<div class="as-alt">${l.map(r=>`<button type="button" onclick="asSwap('${id}','${r.id}')"><i>${esc(r.tipo)}</i><b>${esc(r.texto)}</b>${r.detalle?`<span>${esc(r.detalle)}</span>`:""}</button>`).join("")}</div>`:`<p>No quedan ideas de repuesto para esto.</p>`}
  <div class="as-opc"><button type="button" class="btn" onclick="asFormIdea('${p.id}','${i.area}','${id}')">${icon("edit")}Escribir la mía</button><button type="button" class="btn" onclick="asPedir('${p.cliente_id}','${p.mes}')">${icon("idea")}Pedir ideas nuevas</button></div>
  <div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button></div></div>`);
}
async function asSwap(a,b){
  const x=asI(a), y=asI(b); if(!x||!y||S._asS) return; S._asS=true; closeModal();
  const ok=await asGuarda(b,{repuesto:false,orden:x.orden}) && await asGuarda(a,{repuesto:true,orden:y.orden,usada_el:null,usada_por:null},"Idea cambiada"); S._asS=false; return ok;
}
function asFormIdea(pid,area,id){
  const i=id?asI(id):{area,tipo:AS_TIPOS[area][0],confirmar:false}, of=area==="oferta", ts=[...new Set([...AS_TIPOS[area],...(i.tipo?[i.tipo]:[])])];
  openModal(`<h2>${id?"Editar":"Sumar"} ${of?"incentivo":"idea"}</h2><form class="form" onsubmit="asSaveIdea(event,'${pid}','${area}','${id||""}')">
    ${of?"":`<label class="f full" for="aiTi">Tipo<select id="aiTi">${opts(ts,i.tipo)}</select></label>`}
    <label class="f full" for="aiTx">${of?"Incentivo":"Idea"}<input type="text" id="aiTx" required maxlength="160" value="${esc(i.texto)}" placeholder="${of?"Ej: Envío sin cargo esta semana":"Ej: Encuesta sobre qué prefieren"}"></label>
    <label class="f full" for="aiDe">Detalle (opcional)<textarea id="aiDe" maxlength="500">${esc(i.detalle)}</textarea></label>
    ${of?`<label class="check full"><input type="checkbox" id="aiCo" ${i.confirmar?"checked":""}><span>Lo paga el cliente: confirmarlo con él antes de anunciar</span></label>`:""}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="asBorrar('${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function asSaveIdea(e,pid,area,id){
  e.preventDefault(); const b=e.submitter; if(b) b.disabled=true;
  const d={texto:v("aiTx"),detalle:v("aiDe"),tipo:area==="oferta"?"Incentivo":v("aiTi")}; if(area==="oferta") d.confirmar=$("#aiCo").checked;
  const ok=id?await asGuarda(id,d,"Guardado"):await run(sb.from("plan_ideas").insert(Object.assign({plan_id:pid,area,autor:S.me.id,orden:100},d)),"Sumada al plan");
  if(ok) closeModal(); else if(b) b.disabled=false;
}
async function asBorrar(id){
  const i=Object.assign({},asI(id)); closeModal();
  if(await run(sb.from("plan_ideas").delete().eq("id",id))){ S.plan_ideas=S.plan_ideas.filter(x=>x.id!==id); render(); toastAccion("Idea borrada","Deshacer",()=>run(sb.from("plan_ideas").insert(i),"Recuperada"),7000); }
}

/* Plan: crear, editar, estado */
async function asCrear(cid,m){ if(await run(sb.from("planes").insert({cliente_id:cid,mes:m}))){ const p=asPlan(cid,m); if(p) asFormPlan(p.id); } }
function asFormPlan(id){
  const p=S.planes.find(x=>x.id===id);
  openModal(`<h2>La idea de ${asNom(p.mes)}</h2><form class="form" onsubmit="asSavePlan(event,'${id}')">
    <label class="f full" for="apId">Idea del mes<input type="text" id="apId" required maxlength="120" value="${esc(p.idea)}"></label>
    <label class="f full" for="apPq">Por qué <span class="s">(lo ve el cliente)</span><textarea id="apPq" maxlength="400">${esc(p.por_que)}</textarea></label>
    <label class="f full" for="apEn">Cómo encaramos el mes <span class="s">(solo para el equipo)</span><textarea id="apEn" maxlength="600">${esc(p.enfoque)}</textarea></label>
    <div class="actions"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function asSavePlan(e,id){ e.preventDefault(); if(await run(sb.from("planes").update({idea:v("apId"),por_que:v("apPq"),enfoque:v("apEn")}).eq("id",id),"Guardado")) closeModal(); }
const asEstado = (id,estado) => run(sb.from("planes").update({estado}).eq("id",id), estado==="Listo"?"Listo. Ya se lo podés presentar al cliente":"Volvió a revisión");
const asMsj = (c,p) => `Hola, ¿cómo estás? Ya tenemos armado lo que vamos a trabajar en ${asNom(p.mes)} para ${c.nombre}, tanto en redes como en la publicidad.\n\nTe lo dejo acá para que lo veas y sepas en qué vamos a estar trabajando. Cualquier cosa me escribís.\n\n${asUrl(p)}`;
function asPresento(id){ setTimeout(()=>run(sb.from("planes").update({estado:"Presentado",presentado_el:new Date().toISOString()}).eq("id",id)),80); }
function asAntes(id){
  const p=S.planes.find(x=>x.id===id), c=cli(p.cliente_id), l=asIdeas(p,"oferta").filter(i=>i.confirmar);
  openModal(`<h2>Hay incentivos sin confirmar</h2><p>Estos los paga el cliente. Conviene hablarlos antes de anunciarlos:</p><ul class="as-lc">${l.map(i=>`<li><b>${esc(i.texto)}</b></li>`).join("")}</ul><p class="s">Si lo presentás ahora, esos no aparecen en el link. Cuando te los confirme, se suman solos.</p>
  <div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><a class="btn wa" href="${esc(`https://wa.me/${waNumber(c.whatsapp||"")||""}?text=${encodeURIComponent(asMsj(c,p))}`)}" target="_blank" rel="noopener" onclick="asPresento('${id}');setTimeout(closeModal,90)">${icon("wa")}Presentar igual</a></div></div>`);
}

/* Datos que usa el asistente */
function asDatos(cid){
  const c=cli(cid), d=c.comercial||{}, tx=`Hola, ¿cómo estás? Para preparar las propuestas del mes necesito que me cuentes cuatro cosas de ${c.nombre}:\n\n1. ¿Qué es lo que más vendés?\n2. ¿Qué te deja más ganancia?\n3. ¿Qué días o momentos tenés más flojos?\n4. ¿Hay algo que no quieras ofrecer, como descuentos?\n\nMe podés contestar por audio, sin problema.`;
  openModal(`<h2>Datos de ${esc(c.nombre)}</h2><p class="s">El asistente los usa para pensar las ideas de cada mes. Se cargan una sola vez.</p><form class="form" onsubmit="asSaveDatos(event,'${cid}')">
    ${AS_DATOS.map(([k,l,ph])=>`<label class="f full" for="ad_${k}">${l}<textarea id="ad_${k}" rows="2" maxlength="400" placeholder="${ph}">${esc(d[k])}</textarea></label>`).join("")}
    <div class="actions"><a class="btn wa" href="${esc(`https://wa.me/${waNumber(c.whatsapp||"")||""}?text=${encodeURIComponent(tx)}`)}" target="_blank" rel="noopener">${icon("wa")}Pedírselos</a><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function asSaveDatos(e,cid){ e.preventDefault(); const d={}; AS_DATOS.forEach(([k])=>d[k]=v("ad_"+k)); if(await run(sb.from("clientes").update({comercial:d}).eq("id",cid),"Datos guardados")) closeModal(); }

/* Pedir ideas a Claude: copia el pedido y después se pegan acá */
function asPedido(c,m){
  const d=c.comercial||{}, p=asPlan(c.id,m), us=p?S.plan_ideas.filter(i=>i.plan_id===p.id).map(i=>i.texto):[];
  return `Necesito ideas comerciales nuevas para un cliente de Furor Marketing.\n\nCliente: ${c.nombre}\nRubro: ${c.rubro||"(completar)"}\nCiudad: ${c.sede||""}\nMes: ${asNom(m)} ${m.slice(0,4)}\n${AS_DATOS.map(([k,l])=>d[k]?`${l}: ${d[k]}`:"").filter(Boolean).join("\n")}${p&&p.idea?`\nIdea central del mes: ${p.idea}`:""}${us.length?`\n\nYa tenemos estas, no las repitas:\n- ${us.join("\n- ")}`:""}\n\nDame 10 ideas concretas, en tono argentino y humano, sin frases de relleno ni emojis. No inventes precios, premios ni datos del negocio.\nRespondeme solo con una idea por línea, en este formato:\nárea | tipo | idea\n\nÁreas: Incentivo, Community, Gráfica o Campaña.\nTipos: Historia, Feed o Reel para Community; Placa o Carrusel para Gráfica; Anuncio o Qué filmar para Campaña.`;
}
function asPedir(cid,m){
  const c=cli(cid), p=asPlan(cid,m);
  openModal(`<h2>Pedir ideas para ${esc(c.nombre)}</h2><p><b>1.</b> Copiá el pedido y pegalo en Claude.</p><button type="button" class="btn pri" onclick="asCopia('${cid}','${m}')">${icon("copy")}Copiar el pedido</button>
  ${p||isAdmin()?`<form class="form" onsubmit="asPegar(event,'${cid}','${m}')"><label class="f full" for="apPe"><span><b>2.</b> Pegá acá lo que te respondió</span><textarea id="apPe" rows="6" placeholder="Community | Historia | ¿Cuál preferís?"></textarea></label><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button><button class="btn pri">Sumar al plan</button></div></form>`:""}`);
}
function asCopia(cid,m){ copyText(asPedido(cli(cid),m)); }
function asLee(t){
  return String(t).split("\n").map(l=>l.replace(/^[\s*\-•\d.)|]+/,"").replace(/[\s|]+$/,"").replace(/\*\*/g,"").trim()).filter(Boolean).map(l=>{
    const x=l.split("|").map(s=>s.trim()).filter(Boolean); if(x.length<2) return null; const n=norm(x[0]);
    const area=/incentiv|oferta/.test(n)?"oferta":/communit/.test(n)?"community":/grafic|disen/.test(n)?"grafica":/campan|anunci|ads/.test(n)?"campana":null; if(!area||n==="area") return null;
    const texto=x.length>2?x.slice(2).join(" · "):x[1]; return {area,tipo:area==="oferta"?"Incentivo":(x.length>2?x[1]:AS_TIPOS[area][0]).slice(0,40),texto:texto.slice(0,300),confirmar:area==="oferta"};
  }).filter(x=>x&&x.texto);
}
async function asPegar(e,cid,m){
  e.preventDefault(); const l=asLee(v("apPe")); if(!l.length){ toast("No encontré ideas. Pegá la respuesta tal cual, una por línea."); return; }
  const b=e.submitter; if(b) b.disabled=true;
  let p=asPlan(cid,m); if(!p){ if(!await run(sb.from("planes").insert({cliente_id:cid,mes:m}))){ if(b) b.disabled=false; return; } p=asPlan(cid,m); }
  if(p&&await run(sb.from("plan_ideas").insert(l.map((x,i)=>Object.assign({plan_id:p.id,orden:50+i},x))),l.length+(l.length===1?" idea sumada":" ideas sumadas"))) closeModal(); else if(b) b.disabled=false;
}

/* =============== Estilos preview =============== */
const ES = { rubro:"", sel:null, cli:"", otro:"", obj:"", ctx:"", url:{} };
const ES_OBJ = ["Que escriban por WhatsApp","Mostrar un producto","Mostrar resultados","Dar a conocer el negocio","Anunciar una promo"];
const ES_F = [["para","Para qué sirve","target"],["ritmo","Ritmo","clock"],["texto","Texto en pantalla","txt"],["sonido","Sonido","mus"],["filmar","Qué hay que filmar","image"]];
const ES_RUB = ["Gastronomía","Peluquería y estética","Tecnología","Automotor","Indumentaria","Hogar y obra","Fábrica y máquinas","Turismo","Servicios"];
const esLista = () => S.estilos.slice().sort((a,b)=>(!!a.demo)-(!!b.demo)||a.orden-b.orden||String(a.creado).localeCompare(String(b.creado)));
const esPoster = s => s.demo?`estilos/${encodeURIComponent(s.demo)}.jpg`:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s.poster||"")?s.poster:"";
function esSrc(s){
  if(s.video){ const u=ES.url[s.id]; if(u&&u.p===s.video.path&&u.t>Date.now()) return u.u; esFirma(s); return ""; }
  return s.demo?`estilos/${encodeURIComponent(s.demo)}.mp4`:"";
}
async function esFirma(s){
  if(ES["b"+s.id]) return; ES["b"+s.id]=true;
  const {data,error}=await sb.storage.from("estilos").createSignedUrl(s.video.path,3600); delete ES["b"+s.id];
  if(error||!data){ console.error(error); return; } ES.url[s.id]={u:data.signedUrl,p:s.video.path,t:Date.now()+3300000};
  document.querySelectorAll(`video[data-es="${s.id}"]`).forEach(x=>{ x.src=data.signedUrl; x.load(); });
}
/* Link de referencia: Instagram, TikTok y YouTube se ven con su propio reproductor */
function esLink(u){
  let x; try{ x=new URL(/^https?:\/\//i.test(u)?u:"https://"+u); }catch(e){ return null; } if(!/^https?:$/.test(x.protocol)||!x.hostname.includes(".")) return null;
  const h=x.hostname.replace(/^(www|m)\./,""), p=x.pathname, o={url:x.href,red:h,marco:"",foto:""}; let m;
  if(h==="instagram.com"){ o.red="Instagram"; if((m=p.match(/\/(reels?|p|tv)\/([\w-]+)/))&&!/^\/share\//.test(p)) o.marco=`https://www.instagram.com/${m[1]==="p"?"p":"reel"}/${m[2]}/embed/`; }
  else if(h.endsWith("tiktok.com")){ o.red="TikTok"; if(m=p.match(/\/video\/(\d+)/)) o.marco=`https://www.tiktok.com/player/v1/${m[1]}?rel=0&description=0`; }
  else if(h==="youtu.be"||h==="youtube.com"){ o.red="YouTube"; m=h==="youtu.be"?p.match(/^\/([\w-]{11})/):p.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)||x.search.match(/[?&]v=([\w-]{11})/); if(m){ o.marco=`https://www.youtube-nocookie.com/embed/${m[1]}?playsinline=1&rel=0`; o.foto=`https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`; } }
  return o;
}
const esPend = s => !!s.analizar||!String(s.prompt||"").trim();
function esMarco(s,g){
  const l=esLink(s.link), ig=l&&l.red==="Instagram", ft=esPoster(s)||(l&&l.foto);
  if(!l) return `<span class="es-sin">${icon("film")}Falta el video</span>`;
  if(!g&&ft) return `<img src="${esc(ft)}" alt="" loading="lazy">`;
  if(!l.marco) return g?`<a class="es-sin" href="${esc(l.url)}" target="_blank" rel="noopener">${icon("play")}Ver en ${esc(l.red)}</a>`:`<span class="es-sin">${icon("film")}${esc(l.red)}</span>`;
  return `<iframe class="${ig?"ig":""}" src="${esc(l.marco)}" title="Video de ${esc(l.red)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" ${g?"":'tabindex="-1" aria-hidden="true"'}></iframe>`;
}
const esVid = (s,g) => !s.video&&s.link?esMarco(s,g):esVideo(s,g);
const esVideo = (s,g) => s.video||s.demo?`<video data-es="${s.id}" ${esSrc(s)?`src="${esc(esSrc(s))}"`:""} ${esPoster(s)?`poster="${esc(esPoster(s))}"`:""} ${g?"controls autoplay":""} muted loop playsinline preload="${g?"auto":esPoster(s)?"none":"metadata"}"></video>${s.demo&&!s.video?`<span class="es-ej">Ejemplo</span>`:""}`:`<span class="es-sin">${icon("film")}Falta el video</span>`;
function vEstilos(){
  const L=esLista(), s=L.find(x=>x.id===ES.sel); if(s) return esDetalle(s);
  const pn=L.filter(esPend), R=[...new Set(L.map(x=>x.rubro))], l=L.filter(x=>!ES.rubro||x.rubro===ES.rubro);
  return `${pageHead("Cuentas","Estilos preview","Guardá videos de referencia por rubro y usá su prompt para editar los de tus clientes.",`<button class="btn pri" onclick="esForm()">${icon("plus")}Nuevo estilo</button>`)}
  ${pn.length?`<div class="as-falta">${icon("clock")}<span>${pn.length===1?"Hay 1 video sin analizar.":`Hay ${pn.length} videos sin analizar.`} Pasale el pedido a Claude y te arma el prompt.</span><button type="button" class="btn sm" onclick="esPedir()">Pedir el prompt</button></div>`:""}
  ${S.mobile&&!S.tab?`<label class="as-sel es-fs"><span class="vh">Rubro</span><select onchange="ES.rubro=this.value;render()"><option value="">Todos los rubros</option>${R.map(r=>`<option ${ES.rubro===r?"selected":""}>${esc(r)}</option>`).join("")}</select></label>`:`<div class="es-f" role="group" aria-label="Rubro">${["",...R].map(r=>`<button type="button" class="${ES.rubro===r?"on":""}" aria-pressed="${ES.rubro===r}" onclick="ES.rubro=${esc(JSON.stringify(r))};render()">${esc(r||"Todos")}</button>`).join("")}</div>`}
  ${l.length?`<div class="es-g">${l.map(x=>`<article class="es-c"><button type="button" class="es-v" aria-label="Ver ${esc(x.titulo)}" onclick="esAbre('${x.id}')" onmouseenter="esPlay(this,1)" onmouseleave="esPlay(this,0)">${esVid(x)}<span class="es-pl">${icon("play")}</span></button><div><i>${esc(x.rubro)}</i><h3>${esc(x.titulo)}</h3><p>${esc(x.descripcion||x.busca)}</p><div class="es-a"><button type="button" class="btn ${esPend(x)?"es-fp":"pri"}" onclick="esAbre('${x.id}')">${esPend(x)?"Falta el prompt":"Usar este estilo"}</button><button type="button" class="btn ic" title="Cambiar el video o los datos" aria-label="Cambiar el video de ${esc(x.titulo)}" onclick="esForm('${x.id}')">${icon("edit")}</button></div></div></article>`).join("")}</div>`:`<div class="card">${emptyMsg("Todavía no hay estilos cargados.","film")}</div>`}`;
}
function esPlay(b,on){ const x=b.querySelector("video"); if(!x||S.mobile||S.tab) return; b.classList.toggle("play",!!on); if(on) x.play().catch(()=>{}); else { x.pause(); } }
function esAbre(id){ ES.sel=id; render(); scrollTo(0,0); }
function esCierra(){ ES.sel=null; render(); scrollTo(0,0); }
window.addEventListener("hashchange",()=>{ ES.sel=null; });
function esDatos(s,vacio){
  const c=!vacio&&ES.cli&&ES.cli!=="otro"?cli(ES.cli):null, a=(c&&c.alta_respuestas)||{}, mk=(c&&c.marca)||{};
  return {n:c?c.nombre:!vacio&&ES.cli==="otro"&&ES.otro.trim()||"", r:(c&&c.rubro)||"", s:c&&c.sede||"", col:mk.colores||a.colores||"", o:vacio?"":ES.obj||ES_OBJ[0], x:vacio?"":ES.ctx.trim()};
}
function esPrompt(s,vacio){
  const d=esDatos(s,vacio), L=[];
  L.push(`Editá un reel vertical (9:16) para ${d.n||"[nombre del cliente]"} con el estilo "${s.titulo}".`);
  L.push("Rubro: "+(d.r||s.rubro)+(d.s?`. Ciudad: ${d.s}`:"")+".");
  if(d.o||vacio) L.push("Objetivo: "+(d.o||"[completar]")+".");
  if(d.x||vacio) L.push("Contexto de este video: "+(d.x||"[completar]")+(/[.!?]$/.test(d.x)?"":"."));
  if(d.col) L.push("Colores de la marca: "+d.col+".");
  const ref=s.video||s.link; L.push("Te adjunto los clips"+(ref?", el logo y el video de referencia. De la referencia tomá el estilo de edición, no el contenido.":" y el logo. Usá el logo original, sin modificarlo."));
  return L.join("\n")+"\n\n"+s.prompt.trim();
}
function esDetalle(s){
  const lk=s.link?esLink(s.link):null, pd=esPend(s), f=s.ficha||{}, cs=S.clientes.filter(c=>c.estado!=="Baja").sort((a,b)=>a.nombre.localeCompare(b.nombre)), pl=ES.cli&&ES.cli!=="otro"&&asPlan(ES.cli,asMes());
  return `<button type="button" class="es-back" onclick="esCierra()">← Estilos preview</button>
  <div class="es-d"><div class="es-dv">${esVid(s,true)}</div>
  <section class="card es-i"><span class="es-r">${esc(s.rubro)}</span><h1>${esc(s.titulo)}</h1>${s.descripcion?`<p>${esc(s.descripcion)}</p>`:""}${s.busca?`<div>${icon("star")}<span><b>Qué busco</b>${esc(s.busca)}</span></div>`:""}${ES_F.filter(x=>f[x[0]]).map(([k,l,ic])=>`<div>${icon(ic)}<span><b>${l}</b>${esc(f[k])}</span></div>`).join("")}<span class="es-ib"><button type="button" class="btn sm" onclick="esForm('${s.id}')">${icon("edit")}Cambiar video o datos</button>${lk?`<a class="btn sm" href="${esc(lk.url)}" target="_blank" rel="noopener">${icon("link")}Ver el original</a>`:""}</span></section>
  ${pd?`<section class="card es-p"><div class="card-h"><h2>Falta armar el prompt</h2></div><ol class="es-ol"><li><b>Copiá el pedido</b> y pegalo en Claude.${s.video?" Lleva un link para que vea el video que subiste.":` Adjuntale la grabación de pantalla del video: ${esc(lk?lk.red:"la red")} no deja verlo solo con el link.`}</li><li><b>Claude lo analiza</b> y te devuelve el prompt.</li><li><b>Pegalo acá</b> y queda guardado para todos los clientes de ese rubro.</li></ol>
    <div class="es-a"><button type="button" class="btn pri" onclick="esPedir('${s.id}')">${icon("copy")}Armar el pedido</button></div>
    <form onsubmit="esPegaP(event,'${s.id}')"><label class="f" for="esPg">Prompt<textarea id="esPg" rows="8" required placeholder="Pegá acá la respuesta de Claude"></textarea></label><button class="btn">${icon("check")}Guardar prompt</button></form>${s.prompt?`<details class="es-de"><summary>Ver el prompt del video anterior</summary><pre>${esc(s.prompt)}</pre><button type="button" class="btn sm" onclick="esSigue('${s.id}')">Seguir usando este</button></details>`:""}</section></div>`:`<section class="card es-p"><div class="card-h"><h2>Prompt listo para Claude</h2></div>
    <div class="es-s"><label class="f" for="esCli">Cliente<select id="esCli" onchange="ES.cli=this.value;render()"><option value="">Elegir…</option><option value="otro" ${ES.cli==="otro"?"selected":""}>Otro (posible cliente)</option>${cs.map(c=>`<option value="${c.id}" ${ES.cli===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select></label>
    <label class="f" for="esObj">Objetivo<select id="esObj" onchange="ES.obj=this.value;esPinta('${s.id}')">${opts(ES_OBJ,ES.obj||ES_OBJ[0])}</select></label></div>
    ${ES.cli==="otro"?`<label class="f" for="esOtro">Nombre del negocio<input type="text" id="esOtro" value="${esc(ES.otro)}" oninput="ES.otro=this.value;esPinta('${s.id}')"></label>`:""}
    <label class="f" for="esCtx">Contexto de este video<textarea id="esCtx" rows="2" placeholder="Ej: promo de martes, mostrar el local nuevo" oninput="ES.ctx=this.value;esPinta('${s.id}')">${esc(ES.ctx)}</textarea></label>
    ${pl&&pl.idea&&ES.ctx!==pl.idea?`<button type="button" class="mt-lk es-u" onclick="ES.ctx=S.planes.find(p=>p.id==='${pl.id}').idea;render()">Usar la idea de ${asNom(pl.mes)}: “${esc(pl.idea)}”</button>`:""}
    <div class="es-a"><button type="button" class="btn pri" onclick="esCopia('${s.id}')">${icon("copy")}Copiar prompt</button>${s.video?`<button type="button" class="btn" onclick="esBaja('${s.id}')">${icon("download")}Bajar la referencia</button>`:""}</div>
    <pre id="esTx">${esc(esPrompt(s))}</pre></section></div>`}`;
}
function esPinta(id){ const x=$("#esTx"), s=S.estilos.find(e=>e.id===id); if(x&&s) x.textContent=esPrompt(s); }
async function esCopia(id,vacio){ const s=S.estilos.find(e=>e.id===id); try{ await navigator.clipboard.writeText(esPrompt(s,vacio)); toast("Prompt copiado. Pegalo en Claude con los clips"); }catch(e){ toast("No se pudo copiar"); } }
async function esBaja(id){
  const s=S.estilos.find(e=>e.id===id); toast("Descargando…"); const {data,error}=await sb.storage.from("estilos").download(s.video.path); if(error||!data){ toast("No se pudo descargar el video."); return; }
  const n="referencia-"+norm(s.titulo).replace(/[^a-z0-9]+/g,"-")+"."+(s.video.nombre.split(".").pop()||"mp4");
  if(maTactil()){ await COPIA.entregar(data,n,""); return; }
  const a=document.createElement("a"); a.href=URL.createObjectURL(data); a.download=n; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),20000);
}
/* Pedido para Claude: los videos subidos van con un link que vence en un día */
async function esPedir(id){
  const l=id?S.estilos.filter(x=>x.id===id):esLista().filter(esPend);
  openModal(`<h2>Pedir el prompt</h2><p class="s">Preparando el pedido…</p>`); const B=[];
  for(const s of l){ let v=""; if(s.video){ const {data}=await sb.storage.from("estilos").createSignedUrl(s.video.path,86400); v=data?data.signedUrl:""; }
    B.push([`Estilo: ${s.titulo}`,`Rubro: ${s.rubro}`,s.busca?`Qué busco: ${s.busca}`:"",v?`Video para analizar: ${v}`:s.link?"Video para analizar: te adjunto la grabación de pantalla":"",s.link?`Publicación original: ${s.link}`:"",`Id en la app: ${s.id}`].filter(Boolean).join("\n")); }
  ES.ped=`Analizá ${l.length===1?"este video":"estos videos"} de referencia y armame el prompt de edición de cada estilo, para después usarlo con los clips de mis clientes en Claude.\n\n${B.join("\n\n")}\n\nMirá el video de verdad: cómo arranca, cuánto duran los planos, cómo son los cortes, el texto en pantalla (letra, tamaño, lugar, cómo entra), el color y el sonido. Si no podés verlo, decímelo y no lo inventes.\n\nEl prompt tiene que describir la forma de editar, no el contenido, y servir para cualquier negocio de ese rubro. Usá estos títulos: Estructura, Ritmo, Texto en pantalla, Color y sonido, No hagas. En español rioplatense, claro y concreto. Aclarale que no invente precios ni promos y que use el logo original.\n\nSi en este chat tenés conectado el Supabase de la app de Furor, guardalo en la tabla estilos: en la fila de ese id completá prompt, descripcion y ficha (para, ritmo, texto, sonido, filmar) y poné analizar en false. Si no, pasame el prompt para pegarlo yo.`;
  const f=l.filter(s=>!s.video).length;
  openModal(`<h2>Pedir el prompt</h2><p>Copiá el pedido y pegalo en Claude.${f?` <b>Adjuntale también ${f===1&&l.length===1?"la grabación de pantalla del video":"la grabación de pantalla de los que cargaste con link"}</b>: con el link solo no lo puede ver.`:" Ya lleva el link para ver lo que subiste."}</p><pre class="es-pe">${esc(ES.ped)}</pre><div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button><button type="button" class="btn pri" onclick="copyText(ES.ped)">${icon("copy")}Copiar el pedido</button></div></div>`);
}
async function esPegaP(e,id){ e.preventDefault(); const b=e.submitter; if(b) b.disabled=true; if(!await run(sb.from("estilos").update({prompt:v("esPg"),analizar:false,actualizado:new Date().toISOString()}).eq("id",id),"Prompt guardado")&&b) b.disabled=false; else render(); }
const esSigue = id => run(sb.from("estilos").update({analizar:false}).eq("id",id),"Listo, queda ese prompt");
function esForm(id){
  const s=id?S.estilos.find(x=>x.id===id):{rubro:ES.rubro}, f=s.ficha||{}; ES.modo=s.video&&!s.link?"video":"link";
  openModal(`<h2>${id?"Cambiar video o datos":"Nuevo estilo"}</h2><form class="form" onsubmit="esSave(event,'${id||""}')">
    <div class="full"><div class="seg es-seg" role="group" aria-label="Cómo cargar el video"><button type="button" data-m="link" onclick="esModo('link')">${icon("link")}Pegar link</button><button type="button" data-m="video" onclick="esModo('video')">${icon("film")}Subir video</button></div></div>
    <label class="f full" for="efL" data-f="link">Link de Instagram, TikTok o YouTube<input type="text" id="efL" inputmode="url" autocapitalize="off" autocomplete="off" value="${esc(s.link)}" placeholder="https://www.instagram.com/reel/…"></label>
    <label class="f full" for="efV" data-f="video">Video del celular o la compu (hasta ${MAX_MB} MB)<input type="file" id="efV" accept="video/mp4,video/quicktime,video/webm">${s.video?`<span class="s">Ya tiene uno: ${esc(s.video.nombre)}. Elegí otro solo para reemplazarlo.</span>`:""}</label>
    <label class="f" for="efR">Rubro<input type="text" id="efR" required list="efRl" value="${esc(s.rubro)}"><datalist id="efRl">${[...new Set([...ES_RUB,...S.estilos.map(x=>x.rubro)])].map(r=>`<option value="${esc(r)}">`).join("")}</datalist></label>
    <label class="f" for="efT">Nombre (opcional)<input type="text" id="efT" maxlength="60" value="${esc(s.titulo)}" placeholder="Ej: Primer bocado"></label>
    <label class="f full" for="efB">Qué te gusta o qué buscás<textarea id="efB" rows="2" maxlength="400" placeholder="Ej: cómo entran los textos, que se vea premium">${esc(s.busca)}</textarea></label>
    <details class="full es-de"><summary>Más datos: prompt, descripción y portada</summary><div class="form">
    <label class="f full" for="efP">Prompt<textarea id="efP" rows="9" placeholder="Lo arma Claude cuando analiza el video">${esc(s.prompt)}</textarea><span class="s">El cliente, el rubro y el contexto se agregan solos arriba.</span></label>
    <label class="f full" for="efD">De qué trata<textarea id="efD" rows="2" maxlength="200">${esc(s.descripcion)}</textarea></label>
    <label class="f full" for="efI">Portada (solo si no aparece sola)<input type="file" id="efI" accept="image/*"></label>
    ${ES_F.map(([k,l])=>`<label class="f full" for="ef_${k}">${l}<input type="text" id="ef_${k}" maxlength="160" value="${esc(f[k])}"></label>`).join("")}</div></details>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="esBorra('${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="efS">Guardar</button></div></div></form>`);
  esModo(ES.modo);
}
function esModo(m){ ES.modo=m; document.querySelectorAll("#modal .es-seg button").forEach(b=>{ const on=b.dataset.m===m; b.classList.toggle("on",on); b.setAttribute("aria-pressed",on); }); document.querySelectorAll("#modal [data-f]").forEach(x=>{ x.hidden=x.dataset.f!==m; }); }
/* Achica una imagen para usarla de portada */
async function esFoto(f){ try{ const b=await createImageBitmap(f), e=Math.min(1,360/b.width), c=document.createElement("canvas"); c.width=Math.round(b.width*e); c.height=Math.round(b.height*e); c.getContext("2d").drawImage(b,0,0,c.width,c.height); return c.toDataURL("image/jpeg",.75); }catch(e){ return null; } }
/* Foto de portada sacada del propio video */
function esCuadro(f){
  return new Promise(ok=>{ const x=document.createElement("video"), u=URL.createObjectURL(f), fin=r=>{ clearTimeout(t); URL.revokeObjectURL(u); ok(r); }, t=setTimeout(()=>fin(null),8000);
    x.muted=true; x.playsInline=true; x.preload="auto"; x.onerror=()=>fin(null); x.onloadeddata=()=>{ x.currentTime=Math.min(1,(x.duration||2)/3); };
    x.onseeked=()=>{ try{ const e=360/Math.max(1,x.videoWidth), c=document.createElement("canvas"); c.width=360; c.height=Math.round(x.videoHeight*e); c.getContext("2d").drawImage(x,0,0,c.width,c.height); const d=c.toDataURL("image/jpeg",.72); fin(d.length<140000?d:c.toDataURL("image/jpeg",.45)); }catch(_){ fin(null); } }; x.src=u; });
}
async function esSave(e,id){
  e.preventDefault(); const s=id?S.estilos.find(x=>x.id===id):{}, f=ES.modo==="video"?$("#efV").files[0]:null, im=$("#efI").files[0], b=$("#efS"), ficha={}; ES_F.forEach(([k])=>{ const t=v("ef_"+k); if(t) ficha[k]=t; });
  let link=s.link||""; if(ES.modo==="link"){ const t=v("efL"); link=""; if(t){ const l=esLink(t); if(!l){ toast("Ese link no es válido. Copialo desde Compartir."); return; } link=l.url.replace(/[?&](igsh|igshid|utm_[a-z]+|_r|_t|si)=[^&#]*/g,"").replace(/\?$/,""); } }
  if(!link&&!f&&!s.video&&!s.demo){ toast(ES.modo==="link"?"Pegá el link del video.":"Elegí el video."); return; }
  if(f&&f.size>MAX_MB*1048576){ toast(`El video pesa más de ${MAX_MB} MB. Recortalo o grabá menos tiempo.`); return; }
  const rubro=v("efR"), prompt=v("efP"), nuevo=!!f||link!==(s.link||"")&&!!link, tocado=prompt!==String(s.prompt||"").trim();
  const d={rubro,titulo:v("efT")||`${rubro} ${S.estilos.filter(x=>norm(x.rubro)===norm(rubro)).length+(id?0:1)}`,descripcion:v("efD"),busca:v("efB"),prompt,ficha,link,actualizado:new Date().toISOString()};
  // video nuevo con el prompt de antes: queda marcado para analizar
  if(!prompt||(nuevo&&!tocado)) d.analizar=true; else if(tocado) d.analizar=false;
  if(nuevo){ d.demo=null; d.poster=null; if(s.demo&&!tocado){ if(d.descripcion===s.descripcion) d.descripcion=""; if(JSON.stringify(ficha)===JSON.stringify(s.ficha||{})||Object.keys(ficha).every(k=>ficha[k]===(s.ficha||{})[k])) d.ficha={}; } }
  b.disabled=true; let viejo=null;
  if(f){ b.textContent="Subiendo video…"; const ext=(f.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,""), path=`${Date.now()}_${maToken().slice(0,8)}.${ext}`, tipo=f.type||(ext==="mov"?"video/quicktime":"video/mp4");
    const poster=await esCuadro(f), up=await sb.storage.from("estilos").upload(path,f,{contentType:tipo}); if(up.error){ toast("No se pudo subir: "+up.error.message); b.disabled=false; b.textContent="Guardar"; return; }
    viejo=s.video&&s.video.path; Object.assign(d,{video:{path,nombre:f.name,tipo,tam:f.size},poster}); }
  else if(nuevo&&s.video){ viejo=s.video.path; d.video=null; }
  if(im){ const p=await esFoto(im); if(p) d.poster=p; }
  const ok=id?await run(sb.from("estilos").update(d).eq("id",id),"Guardado"):await run(sb.from("estilos").insert(Object.assign({orden:S.estilos.length+1},d)),"Estilo sumado");
  if(ok){ if(viejo) sb.storage.from("estilos").remove([viejo]); closeModal(); } else { b.disabled=false; b.textContent="Guardar"; }
}
function esBorra(id){ const s=S.estilos.find(x=>x.id===id); openModal(`<h2>¿Borrar “${esc(s.titulo)}”?</h2><p>Se borran el video y el prompt. No se puede deshacer.</p><div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="button" class="btn danger" onclick="esBorraYa('${id}')">Borrar</button></div></div>`); }
async function esBorraYa(id){ const s=S.estilos.find(x=>x.id===id); if(await run(sb.from("estilos").delete().eq("id",id),"Estilo borrado")){ if(s.video) sb.storage.from("estilos").remove([s.video.path]); S.estilos=S.estilos.filter(x=>x.id!==id); ES.sel=null; closeModal(); render(); } }
