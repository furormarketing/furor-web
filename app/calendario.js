"use strict";
/* =========================================================
   Furor · Generador de calendario de trabajo por cliente
   Se abre desde la ficha del cliente. Se guarda en clientes.calendario.
   ========================================================= */
(function(){
const COL={g:"#5ecde0",s:"#fddc5c",p:"#b5ea3c",a:"#4f6cff",v:"#ff3b3b",r:"#b07cff",ga:"#ff9a2e"};
const SOFT={g:"#e3f6fa",s:"#fff6d6",p:"#eefad6",x:"#f2f4f3"};
const DARK={g:"#0e5866",s:"#6b5200",p:"#456000",x:"#7a8a82"};
const NOM={g:"Armado gráfico",s:"Stories",p:"Publicación",a:"Ads",v:"Visita",r:"Reunión de asesoría",ga:"Google Ads",x:"Libre"};
const SUB={g:"Diseño de placas de la semana",s:"Historias del día",p:"Posteo en el feed",x:"Sin tareas"};
const PRINC=["g","s","p","x"], EXTRA=["s","a","v","r","ga"];
const DIAS=["LUNES","MARTES","MIÉRCOLES","JUEVES","VIERNES"];
const SISTEMAS=["Base","Expansión","Dominio"];
const ADS=[["mes","1 vez al mes"],["sem","1 por semana"],["2sem","2 por semana"]];
const adsTxt=k=>(ADS.find(a=>a[0]===k)||ADS[0])[1];

/* El calendario de cada sistema: lunes armado, martes a viernes stories, miércoles y viernes publicación */
function generar(sis,ads){
  const W=[0,1,2,3].map(()=>[{t:"g",x:[]},{t:"s",x:[]},{t:"p",x:["s"]},{t:"s",x:[]},{t:"p",x:["s"]}]);
  for(let i=0;i<4;i++){
    if(ads==="2sem") W[i][1].x.push("a");
    if(ads!=="mes"||i===0) W[i][4].x.push("a");
  }
  if(sis==="Expansión"||sis==="Dominio") W[0][2].x.push("v");
  if(sis==="Dominio"){ W[2][2].x.push("v"); W[1][3].x.push("r"); W[0][4].x.push("ga"); }
  return W;
}
const sisDePlan=p=>/domin/i.test(p||"")?"Dominio":/expans/i.test(p||"")?"Expansión":"Base";

const ST={};  // estado de la ventana abierta
const e2=s=>esc(String(s??""));

/* ---------- documento ---------- */
function pills(c){ return c.x.length?`<div class="kc-pls">${c.x.map(x=>`<span class="kc-pl" style="background:${COL[x]};color:${x==="s"?"#4a3b00":"#fff"}">${NOM[x]}</span>`).join("")}</div>`:""; }
function doc(){
  const d=ST.cal, W=d.celdas;
  const usados=new Set(); W.forEach(r=>r.forEach(c=>{ if(c.t!=="x") usados.add(c.t); c.x.forEach(x=>usados.add(x)); }));
  const ley=["g","s","p","a","v","r","ga"].filter(k=>usados.has(k));
  const nl=String(d.neg||"").length, fs=nl>34?17:nl>24?20:24;
  let celdas="";
  W.forEach((r,i)=>{
    celdas+=`<div class="kc-wl">SEMANA ${i+1}</div>`;
    r.forEach((c,j)=>{ const k=c.t||"x", sel=ST.sel&&ST.sel[0]===i&&ST.sel[1]===j;
      celdas+=`<div class="kc-cell${sel?" sel":""}" data-w="${i}" data-d="${j}" style="background:${SOFT[k]};border-top-color:${k==="x"?"#d5ddd9":COL[k]};color:${DARK[k]}"><div class="kc-tk">${NOM[k]}</div><div class="kc-sub">${SUB[k]}</div>${pills(c)}</div>`; });
  });
  return `<div class="kc-doc" id="kcDoc">
    <div class="kc-sb"><img src="img/logo-furor.png" alt="Furor Marketing" class="kc-logo">
      <div class="kc-h1">CALENDARIO<br>DE TRABAJO</div><div class="kc-h2">Planificación mensual</div>
      <div class="kc-cl"><div class="kc-lab">CLIENTE</div><div class="kc-neg" style="font-size:${fs}px">${e2(d.neg)}</div></div>
      <div class="kc-dl">
        <div><div class="kc-lab">SISTEMA</div><span class="kc-sis">${e2(d.sis)}</span></div>
        <div><div class="kc-lab">DÍAS Y HORARIO</div><div class="kc-dd">${e2(d.dias)} · ${e2(d.horario)}</div></div>
        <div><div class="kc-lab">PERÍODO</div><div class="kc-dd">Mensual · 4 semanas</div></div>
        <div><div class="kc-lab">ADS</div><div class="kc-dd">${adsTxt(d.ads)}</div></div>
      </div>
      <div class="kc-ley">${ley.map(k=>`<div><i style="background:${COL[k]}"></i>${NOM[k]}</div>`).join("")}</div>
    </div>
    <div class="kc-mn"><div class="kc-gr">${DIAS.map(x=>`<div class="kc-dh">${x}</div>`).join("")}${celdas}</div></div>
  </div>`;
}

/* ---------- ventana ---------- */
function abrir(cid){
  const c=cli(cid); if(!c) return;
  const g=c.calendario&&c.calendario.celdas?JSON.parse(JSON.stringify(c.calendario)):null;
  Object.keys(ST).forEach(k=>delete ST[k]);
  ST.cid=cid; ST.sel=null;
  ST.cal=g||{neg:c.nombre||"",sis:sisDePlan(c.plan),ads:"mes",dias:"Lunes a viernes",horario:"8:30 a 14:00 hs"};
  if(!g) ST.cal.celdas=generar(ST.cal.sis,ST.cal.ads);
  openModal(`<div class="kcm">
    <div class="kcm-side" id="kcSide"></div>
    <div class="kcm-prev"><div class="kcm-scale" id="kcScale"></div></div></div>`);
  $("#modal").classList.add("wide","xwide");
  pintar();
}
function lado(){
  const d=ST.cal, seg=(fn,ops,val)=>`<div class="seg kcm-seg">${ops.map(([k,l])=>`<button type="button" class="${val===k?"on":""}" onclick="CAL.${fn}('${k}')">${l}</button>`).join("")}</div>`;
  let ed="";
  if(ST.sel){ const [i,j]=ST.sel, c=d.celdas[i][j];
    ed=`<div class="kcm-ed"><div class="kcm-edh"><b>Semana ${i+1} · ${DIAS[j].charAt(0)+DIAS[j].slice(1).toLowerCase()}</b><button type="button" class="btn sm ghost" onclick="CAL.cel(-1)">Listo</button></div>
      <div class="kcm-lab">Tarea del día</div>${seg("principal",PRINC.map(k=>[k,k==="x"?"Libre":NOM[k]]),c.t||"x")}
      <div class="kcm-lab">Sumar a ese día</div><div class="kcm-chips">${EXTRA.filter(k=>k!==c.t).map(k=>`<button type="button" class="kcm-chip ${c.x.includes(k)?"on":""}" onclick="CAL.extra('${k}')"><i style="background:${COL[k]}"></i>${NOM[k]}</button>`).join("")}</div></div>`;
  }
  return `<div class="kcm-top"><h2>Calendario de trabajo</h2><button type="button" class="btn ghost ic" onclick="closeModal()" aria-label="Cerrar">✕</button></div>
    <label class="kcm-lab" for="kcNeg">Negocio</label><input type="text" id="kcNeg" value="${e2(d.neg)}" oninput="CAL.campo('neg',this.value)">
    <div class="kcm-lab">Sistema de trabajo</div>${seg("sistema",SISTEMAS.map(s=>[s,s]),d.sis)}
    <div class="kcm-lab">Ads</div>${seg("ads",ADS,d.ads)}
    <div class="kcm-2"><label><span class="kcm-lab">Días</span><input type="text" value="${e2(d.dias)}" oninput="CAL.campo('dias',this.value)"></label>
      <label><span class="kcm-lab">Horario</span><input type="text" value="${e2(d.horario)}" oninput="CAL.campo('horario',this.value)"></label></div>
    ${ed||`<div class="kcm-hint">Tocá cualquier día del calendario para cambiar la tarea o sumarle Ads, Visita o Reunión.</div>`}
    <div class="kcm-lab">¿Qué querés hacer?</div>
    <div class="kcm-acts">
      <button type="button" class="btn" onclick="CAL.acc('pdf')">${icon("download")}Descargar PDF</button>
      <button type="button" class="btn" onclick="CAL.acc('img')">${icon("image")}Descargar imagen</button>
      <button type="button" class="btn" onclick="CAL.acc('guardar')">${icon("check")}Guardar en la ficha</button>
      <button type="button" class="btn wa" onclick="CAL.acc('wa')">${icon("wa")}Enviar por WhatsApp</button>
    </div>`;
}
function pintar(soloDoc){
  if(!soloDoc){ const sd=$("#kcSide"); if(sd) sd.innerHTML=lado(); }
  const box=$("#kcScale"); if(!box) return;
  box.innerHTML=doc();
  box.querySelectorAll(".kc-cell").forEach(el=>el.addEventListener("click",()=>cel(+el.dataset.w,+el.dataset.d)));
  escala();
}
function escala(){
  const box=$("#kcScale"), d=$("#kcDoc"); if(!box||!d) return;
  const s=Math.min(1,box.parentElement.clientWidth/1400);
  d.style.transform=s<1?`scale(${s})`:""; d.style.transformOrigin="top left";
  box.style.height=(d.offsetHeight*s)+"px";
}
window.addEventListener("resize",()=>{ if($("#kcDoc")) escala(); });

function cel(i,j){
  if(i<0){ ST.sel=null; pintar(); return; }
  ST.sel=(ST.sel&&ST.sel[0]===i&&ST.sel[1]===j)?null:[i,j]; pintar();
  if(ST.sel && S.mobile){ const ed=$(".kcm-ed"); if(ed) ed.scrollIntoView({behavior:"smooth",block:"center"}); }
}
function regenerar(){ ST.cal.celdas=generar(ST.cal.sis,ST.cal.ads); ST.sel=null; pintar(); }

/* ---------- exportar ---------- */
function cargarScript(src){
  return new Promise((ok,mal)=>{ if(document.querySelector(`script[src="${src}"]`)&&(src.includes("html2canvas")?window.html2canvas:window.jspdf)) return ok();
    const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>mal(new Error("sin conexión")); document.head.appendChild(s); });
}
async function capturar(){
  await cargarScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  if(document.fonts&&document.fonts.ready) await document.fonts.ready;
  const holder=document.createElement("div"); holder.style.cssText="position:fixed;left:-20000px;top:0;width:1400px;background:#fff";
  const sel=ST.sel; ST.sel=null;
  holder.innerHTML=doc(); ST.sel=sel;
  const clon=holder.firstElementChild; clon.removeAttribute("id"); document.body.appendChild(holder);
  await Promise.all([...clon.querySelectorAll("img")].map(im=>im.complete?null:new Promise(r=>{ im.onload=im.onerror=r; })));
  try{ return await window.html2canvas(clon,{scale:1.5,backgroundColor:"#ffffff",useCORS:true,logging:false}); }
  finally{ holder.remove(); }
}
async function pdfDe(cv){
  await cargarScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const { jsPDF }=window.jspdf, w=cv.width/1.5, h=cv.height/1.5;
  const pdf=new jsPDF({unit:"pt",format:[w,h],orientation:w>=h?"landscape":"portrait"});
  pdf.addImage(cv.toDataURL("image/jpeg",0.93),"JPEG",0,0,w,h);
  return pdf.output("blob");
}
function bajar(blob,n){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=n; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },1500); }
const archivo=ext=>"Calendario-"+String(ST.cal.neg||"cliente").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w]+/g,"-").replace(/^-|-$/g,"")+"."+ext;
async function guardar(aviso){
  const c=cli(ST.cid); if(!c) return false;
  const val=JSON.parse(JSON.stringify(ST.cal)); val.actualizado=new Date().toISOString();
  const { error }=await sb.from("clientes").update({calendario:val}).eq("id",c.id);
  if(error){ toast("No se pudo guardar el calendario."); return false; }
  c.calendario=val; if(aviso) toast("Calendario guardado en la ficha");
  return true;
}
async function acc(tipo){
  if(tipo==="guardar"){ if(await guardar(true)){ closeModal(); render(); } return; }
  guardar(false);
  toast("Generando…");
  let cv; try{ cv=await capturar(); }catch(e){ toast("No se pudo generar: revisá la conexión."); return; }
  if(tipo==="img"){ cv.toBlob(b=>{ bajar(b,archivo("png")); toast("Imagen descargada"); },"image/png"); return; }
  const pdf=await pdfDe(cv);
  if(tipo==="pdf"){ bajar(pdf,archivo("pdf")); toast("PDF descargado"); return; }
  const c=cli(ST.cid)||{}, nom=String(c.contacto||"").split(" ")[0];
  const msg=`Hola${nom?" "+nom:""}! Te comparto el calendario de trabajo de ${ST.cal.neg} para este mes. Cualquier consulta, avisanos.`;
  const file=new File([pdf],archivo("pdf"),{type:"application/pdf"});
  if(S.mobile&&navigator.canShare&&navigator.canShare({files:[file]})){
    try{ await navigator.share({files:[file],text:msg}); return; }catch(e){ if(e&&e.name==="AbortError") return; }
  }
  bajar(pdf,archivo("pdf"));
  window.open(`https://wa.me/${waNumber(c.whatsapp||"")||""}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
  toast("PDF descargado: adjuntalo en el chat");
}

/* ---------- tarjeta en la ficha ---------- */
function tarjeta(c){
  const g=c.calendario;
  return `<section class="card kc-card"><h2>${icon("cal")}Calendario de trabajo</h2>
    ${g&&g.celdas?`<p class="s" style="margin:0 0 12px">Sistema <b>${e2(g.sis)}</b> · Ads ${adsTxt(g.ads)} · ${e2(g.dias)} · ${e2(g.horario)}</p>
      <button class="btn pri" onclick="CAL.abrir('${c.id}')">${icon("eye")}Ver y enviar calendario</button>`
    :`<p class="s" style="margin:0 0 12px">Todavía no tiene calendario. Se arma solo según el sistema de trabajo.</p>
      <button class="btn pri" onclick="CAL.abrir('${c.id}')">${icon("plus")}Armar calendario</button>`}
  </section>`;
}

window.CAL={
  abrir, tarjeta, cel, acc,
  campo(k,v){ ST.cal[k]=v; pintar(true); },
  sistema(s){ ST.cal.sis=s; regenerar(); },
  ads(a){ ST.cal.ads=a; regenerar(); },
  principal(t){ if(!ST.sel) return; const c=ST.cal.celdas[ST.sel[0]][ST.sel[1]]; c.t=t; c.x=c.x.filter(x=>x!==t); pintar(); },
  extra(k){ if(!ST.sel) return; const c=ST.cal.celdas[ST.sel[0]][ST.sel[1]]; c.x=c.x.includes(k)?c.x.filter(x=>x!==k):EXTRA.filter(x=>x===k||c.x.includes(x)); pintar(); }
};
})();
