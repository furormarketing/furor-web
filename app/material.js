"use strict";
/* =========================================================
   Material: elegir servicio → ver el archivo → enviarlo a un prospecto.
   El PDF se dibuja con pdf.js (se carga recién al entrar acá).
   Celular y tablet: comparte el PDF. Compu: manda un link (material_links + función "material" + /p/), que vence a los 60 días.
   ========================================================= */
const PDFJS = "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/";
const MA = { sel:null, pag:1, docs:{}, img:{}, err:{}, env:null, busy:{} };   // docs: archivo ya bajado; img: páginas ya dibujadas
const maTipo = m => { const a=m.archivo; if(!a) return "link"; const n=(a.nombre||"").toLowerCase(), t=a.tipo||""; return t==="application/pdf"||n.endsWith(".pdf")?"pdf":t.startsWith("image/")?"img":"otro"; };
const maClave = m => m.id+"|"+(m.archivo?m.archivo.path:"");
const maDe = sv => S.material.filter(m=>servMat(m)===sv).sort((a,b)=>(CAT_MAT.indexOf(b.categoria)===1)-(CAT_MAT.indexOf(a.categoria)===1)||CAT_MAT.indexOf(a.categoria)-CAT_MAT.indexOf(b.categoria)||String(a.titulo).localeCompare(String(b.titulo)));
const maPeso = a => a&&a.tam ? (a.tam/1048576).toFixed(1).replace(".",",").replace("0,0","0,1")+" MB" : "";
const maExt = m => m.archivo ? (m.archivo.nombre.split(".").pop()||"").slice(0,4).toUpperCase() : "Link";

const maScript = src => new Promise((ok,mal)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>{ s.remove(); mal(new Error("Sin conexión")); }; document.head.appendChild(s); });
let _pdfjs=null;
function maPdfjs(){ return _pdfjs=_pdfjs||maScript(PDFJS+"pdf.min.js").then(()=>{ window.pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+"pdf.worker.min.js"; return window.pdfjsLib; }).catch(e=>{ _pdfjs=null; throw e; }); }
/* Baja el archivo una sola vez por sesión */
function maDoc(m){
  const k=maClave(m);
  return MA.docs[k]=MA.docs[k]||(async()=>{
    const {data,error}=await sb.storage.from("material").download(m.archivo.path); if(error||!data) throw error||new Error("Sin archivo");
    const d={blob:data,n:1,pdf:null};
    if(maTipo(m)==="pdf"){ const lib=await maPdfjs(); d.pdf=await lib.getDocument({data:await data.arrayBuffer(),isEvalSupported:false}).promise; d.n=d.pdf.numPages; }
    return d;
  })().then(d=>{ MA.docs[k].ok=d; return d; }).catch(e=>{ delete MA.docs[k]; throw e; });
}
async function maDibuja(d, n, ancho){
  const pg=await d.pdf.getPage(n), b=pg.getViewport({scale:1}), vp=pg.getViewport({scale:ancho/Math.max(b.width,b.height)}), c=document.createElement("canvas");
  c.width=Math.round(vp.width); c.height=Math.round(vp.height); await pg.render({canvasContext:c.getContext("2d"),viewport:vp}).promise; return c;
}
/* Deja lista la imagen de una página y vuelve a pintar */
async function maPagina(m, n, callado){
  const k=maClave(m)+"|"+n; if(MA.img[k]||MA.busy[k]) return; MA.busy[k]=true;
  try{
    const d=await maDoc(m); let url;
    if(d.pdf){ const c=await maDibuja(d,n,1700), bl=await new Promise(r=>c.toBlob(r,"image/jpeg",.88)); c.width=c.height=0; url=URL.createObjectURL(bl); }
    else url=URL.createObjectURL(d.blob);
    MA.img[k]=url; delete MA.err[maClave(m)];
  }catch(e){ console.error(e); if(!callado) MA.err[maClave(m)]=true; }
  delete MA.busy[k]; maRepinta();
}
/* Repinta solo el visor: no toca lo que se esté escribiendo en el envío */
function maRepinta(){ if(S.view!=="material") return; const v=$("#maVisor"), m=maActual(); if(v&&m) v.innerHTML=maVisor(m); maFullPinta(); }
/* Miniatura de la primera página: se guarda en la base una sola vez (la genera dirección al entrar) */
let _maPort=false;
async function maPortadas(){
  if(_maPort||!isAdmin()) return; _maPort=true;
  try{ for(const m of S.material.filter(x=>!x.portada&&maTipo(x)!=="otro"&&x.archivo&&!MA["np"+maClave(x)])){
    if(S.view!=="material") break;
    MA["np"+maClave(m)]=true;
    try{
      const d=await maDoc(m); let c;
      if(d.pdf) c=await maDibuja(d,1,190);
      else { const b=await createImageBitmap(d.blob), e=190/Math.max(b.width,b.height); c=document.createElement("canvas"); c.width=Math.round(b.width*e); c.height=Math.round(b.height*e); c.getContext("2d").drawImage(b,0,0,c.width,c.height); }
      const u=c.toDataURL("image/jpeg",.78); if(u.length<60000) await run(sb.from("material").update({portada:u}).eq("id",m.id));
    }catch(e){ console.error(e); }
  } }finally{ _maPort=false; }
}
const maMini = m => m.portada&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.portada) ? `<span class="ma-mini"><img src="${m.portada}" alt=""></span>` : `<span class="ma-mini v">${m.archivo?`<img src="${LOGO}" alt="">`:icon("eye")}</span>`;
const maActual = () => { const l=maDe(S.f.matServ||""); return l.find(m=>m.id===MA.sel)||l[0]||null; };

function vMaterial(){
  if(!SERV_MAT.some(x=>x[0]===S.f.matServ)) S.f.matServ=(SERV_MAT.find(x=>maDe(x[0]).length)||SERV_MAT[0])[0];
  const l=maDe(S.f.matServ), m=maActual(), env=!!(MA.env&&m&&MA.env.id===m.id);
  document.body.classList.toggle("ma-env",env);
  setTimeout(()=>{ if(S.view!=="material") return; if(m&&["pdf","img"].includes(maTipo(m))&&!MA.err[maClave(m)]) maPagina(m,MA.pag); maPortadas(); },0);
  const tabs=`<div class="ma-serv">${SERV_MAT.map(([n,ic])=>`<button type="button" class="${n===S.f.matServ?"on":""}" ${n===S.f.matServ?'aria-current="true"':""} onclick="maServ('${n}')">${icon(ic)}<span>${n}</span><b>${maDe(n).length}</b></button>`).join("")}</div>`;
  return `<div class="ma-top">${pageHead("Ventas","Material","",isAdmin()?`<button class="btn pri" onclick="formMaterial()">${icon("plus")}Subir material</button>`:"")}</div>${tabs}
  ${m?`<div class="ma-g ${env?"env":""}">
    <aside class="card ma-lista"><div class="ma-h">${esc(S.f.matServ)}</div>${l.map(x=>`<button type="button" class="${x===m?"on":""}" ${x===m?'aria-current="true"':""} onclick="maElige('${x.id}')">${maMini(x)}<span><b>${esc(x.titulo)}</b><i>${esc(x.categoria||"")} · ${esc(maExt(x))}</i></span></button>`).join("")}</aside>
    <section class="card ma-visor" id="maVisor">${maVisor(m)}</section>
    ${env?`<section class="card ma-envio" aria-label="Enviar a un prospecto">${maEnvio(m)}</section>`:""}</div>`
  :`<div class="card">${emptyMsg("Todavía no hay material en este servicio.","file")}</div>`}`;
}
function maServ(n){ S.f.matServ=n; MA.sel=null; MA.pag=1; MA.env=null; render(); }
function maElige(id){ const e=MA.env; MA.sel=id; MA.pag=1; MA.env=null; if(e&&!S.mobile) maAbreEnvio(id,e.p); else render(); if(S.mobile){ const v=$("#maVisor"); if(v) v.scrollIntoView({block:"start",behavior:"smooth"}); } }
function maIr(n){ const m=maActual(), d=m&&MA.docs[maClave(m)], t=d&&d.ok?d.ok.n:1; MA.pag=Math.min(t,Math.max(1,MA.pag+n)); maPagina(m,MA.pag); maRepinta(); }
function maReintenta(){ const m=maActual(); delete MA.err[maClave(m)]; maPagina(m,MA.pag); maRepinta(); }
let _maX=null;
const maToca = e => { _maX=e.touches.length===1?e.touches[0].clientX:null; };
const maSuelta = e => { if(_maX==null) return; const d=e.changedTouches[0].clientX-_maX; _maX=null; if(Math.abs(d)>45) maIr(d<0?1:-1); };
function maHoja(m){
  const k=maClave(m), u=MA.img[k+"|"+MA.pag], d=MA.docs[k]&&MA.docs[k].ok, n=d?d.n:1, t=maTipo(m);
  if(t==="link"||t==="otro") return `<div class="ma-sin">${icon("file")}<b>${t==="link"?"Este material es un link":"Este tipo de archivo no se puede ver acá"}</b><span>${t==="link"?esc(shortUrl(m.link||"")):"Descargalo para abrirlo."}</span></div>`;
  if(MA.err[k]&&!u) return `<div class="ma-sin">${icon("file")}<b>No se pudo mostrar el archivo</b><button type="button" class="btn sm" onclick="maReintenta()">Probar de nuevo</button></div>`;
  return `<div class="ma-hoja" ontouchstart="maToca(event)" ontouchend="maSuelta(event)">${u?`<img src="${u}" alt="${esc(m.titulo)}, página ${MA.pag} de ${n}">`:`<div class="ma-carga" role="status">Abriendo…</div>`}</div>
  ${n>1?`<div class="ma-pags"><button type="button" aria-label="Página anterior" ${MA.pag<=1?"disabled":""} onclick="maIr(-1)">‹</button><span>${MA.pag} de ${n}</span><button type="button" aria-label="Página siguiente" ${MA.pag>=n?"disabled":""} onclick="maIr(1)">›</button></div>`:""}`;
}
function maVisor(m){
  const t=maTipo(m), env=MA.env&&MA.env.id===m.id, link=safeUrl(m.link);
  return `<div class="ma-t"><div><h2>${esc(m.titulo)}</h2><span>${[m.categoria,maExt(m),maPeso(m.archivo)].filter(Boolean).map(esc).join(" · ")}</span></div>${isAdmin()?`<button type="button" class="btn sm" onclick="formMaterial('${m.id}')">${icon("edit")}Editar</button>`:""}</div>
  ${m.descripcion?`<p class="ma-d">${esc(m.descripcion)}</p>`:""}
  <div class="ma-p">${maHoja(m)}</div>
  <div class="ma-b">${env?"":`<button type="button" class="btn wa" onclick="maAbreEnvio('${m.id}')">${icon("wa")}Enviar a un prospecto</button>`}${["pdf","img"].includes(t)?`<button type="button" class="btn" onclick="maFull()">${icon("eye")}Pantalla completa</button>`:""}${m.archivo?`<button type="button" class="btn" onclick="abrirMaterial('${m.id}',true)">${icon("download")}Descargar</button>`:""}${link?`<a class="btn" href="${esc(link)}" target="_blank" rel="noopener">Abrir link</a>`:""}</div>`;
}
/* ---------- Pantalla completa (para mostrar en una reunión) ---------- */
function maFull(){
  if($("#maFull")) return; const f=document.createElement("div"); f.id="maFull"; f.setAttribute("role","dialog"); f.setAttribute("aria-label","Pantalla completa"); document.body.appendChild(f); maFullPinta();
  f._k=e=>{ if(e.key==="Escape") maFullCierra(); else if(e.key==="ArrowRight") maIr(1); else if(e.key==="ArrowLeft") maIr(-1); }; document.addEventListener("keydown",f._k);
  const c=f.querySelector(".ma-x"); if(c) c.focus();
}
function maFullPinta(){ const f=$("#maFull"), m=maActual(); if(f&&m) f.innerHTML=`<button type="button" class="ma-x" aria-label="Cerrar" onclick="maFullCierra()">×</button>${maHoja(m)}`; }
function maFullCierra(){ const f=$("#maFull"); if(f){ document.removeEventListener("keydown",f._k); f.remove(); } }
window.addEventListener("hashchange",()=>{ maFullCierra(); MA.env=null; document.body.classList.remove("ma-env"); });

/* ---------- Envío ---------- */
function maMensaje(m, p){
  const n=p?mtNombre(p.nombre):"", h=n?`Hola ${n}, ¿cómo está?`:"Hola, ¿cómo está?", s=servMat(m), t=m.titulo.trim();
  const ser={"Sistemas MKT":"marketing","Gestión Ads":"publicidad","Desarrollo web":"desarrollo web"}[s];
  if(m.categoria==="Honorarios"&&/^honorarios/i.test(t)) return h+" Le envío los honorarios de nuestro servicio"+(ser?" de "+ser:"")+".\n\nLos puede ver con tranquilidad y cualquier duda me escribe.";
  if(["Honorarios","Propuestas"].includes(m.categoria)) return h+` Le envío la propuesta de ${/^propuesta/i.test(t)&&ser?ser:t} que le comenté.\n\nLa puede ver con tranquilidad y cualquier duda me escribe.`;
  return h+` Le comparto “${t}”.\n\nCualquier duda me escribe y lo vemos.`;
}
const maAvanza = p => p&&["Contactado","Llamada"].includes(p.etapa);
function maToken(){ const L="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789"; let o=""; while(o.length<20){ crypto.getRandomValues(new Uint8Array(32)).forEach(b=>{ if(b<220&&o.length<20) o+=L[b%55]; }); } return o; }
const maUrl = tk => new URL("../p/?k="+tk, location.href.split(/[?#]/)[0]).href;
function maAbreEnvio(id, pid){
  const m=S.material.find(x=>x.id===id); if(!m) return;
  MA.sel=id; MA.env={id,p:pid||null,q:"",txt:null,edit:false,hon:["Honorarios","Propuestas"].includes(m.categoria),url:""}; render();
  if(S.mobile) scrollTo(0,0);
  if(m.archivo){ maDoc(m).then(()=>maEnvPinta()).catch(()=>{}); maLink(MA.env,m); } else MA.env.url=safeUrl(m.link)||"";
}
/* El link queda creado antes del toque, así WhatsApp abre al instante */
async function maLink(e, m){
  const tk=maToken(); e.falla=false;
  const {error}=await sb.from("material_links").insert({token:tk,material_id:m.id});
  if(error){ console.error(error); e.falla=true; } else e.url=maUrl(tk);
  if(MA.env===e) maEnvPinta();
}
function maCandidatos(q){
  const mia=MT_SEDES.includes(S.me.sede)?S.me.sede:"", n=norm(q||""), num=(q||"").replace(/\D/g,"");
  return S.prospectos.filter(p=>activeProsp(p)&&(!n||norm([p.nombre,p.negocio].join(" ")).includes(n)||(num.length>3&&(p.whatsapp||"").replace(/\D/g,"").includes(num))))
    .sort((a,b)=>(mtSede(b)===mia)-(mtSede(a)===mia)||maAvanza(b)-maAvanza(a)||String(b.actualizado).localeCompare(String(a.actualizado)));
}
function maLista(){
  const e=MA.env, sel=S.prospectos.find(p=>p.id===e.p), l=maCandidatos(e.q), v=[...(sel?[sel]:[]),...l.filter(p=>p!==sel)].slice(0,e.q?6:sel?3:4);
  return v.map(p=>`<button type="button" class="${p===sel?"on":""}" aria-pressed="${p===sel}" onclick="maPros('${p.id}')"><span class="avatar">${esc(initials(p.nombre))}</span><span><b>${esc(p.nombre)}</b><i>${esc([p.negocio,mtSede(p),ETAPA_CORTA[p.etapa]].filter(Boolean).join(" · "))}</i></span>${p===sel?icon("ok"):""}</button>`).join("")||`<p class="s">No hay prospectos con ese nombre.</p>`;
}
const maTxt = (m,p) => MA.env.txt!=null?MA.env.txt:maMensaje(m,p);
const maHref = (m,p) => `https://wa.me/${waNumber(p.whatsapp)}?text=${encodeURIComponent(maTxt(m,p)+"\n\n"+MA.env.url)}`;
const maTactil = () => !!(window.COPIA&&COPIA.tactil&&navigator.canShare);
function maPie(m){
  const e=MA.env, p=S.prospectos.find(x=>x.id===e.p), w=p&&waNumber(p.whatsapp||""), d=MA.docs[maClave(m)], tac=maTactil()&&!!m.archivo;
  if(!p) return `<button type="button" class="btn wa ma-ok" disabled>${icon("wa")}Elegí un prospecto</button>`;
  const linkBtn=(cls,tx)=>!w?`<button type="button" class="btn ${tac?"":"ma-ok"}" onclick="formProspecto('${p.id}')">${icon("edit")}No tiene número: cargarlo</button>`:e.falla?`<button type="button" class="btn" onclick="maLink(MA.env,maActual());maEnvPinta()">No se pudo crear el link. Probar de nuevo</button>`:e.url?`<a class="btn ${cls}" id="maWa" href="${esc(maHref(m,p))}" target="_blank" rel="noopener" onclick="maEnviado()">${icon("wa")}${tx}</a>`:`<button type="button" class="btn ${cls}" disabled>Preparando…</button>`;
  return `${tac?`<button type="button" class="btn wa ma-ok" ${d&&d.ok?"":"disabled"} onclick="maComparte()">${icon("wa")}${d&&d.ok?"Enviar el PDF":"Preparando…"}</button>${linkBtn("ma-2","Mandar un link a su chat")}`.replace("Enviar el PDF",maTipo(m)==="pdf"?"Enviar el PDF":"Enviar el archivo"):linkBtn("wa ma-ok","Enviar por WhatsApp")}
  ${maAvanza(p)?`<label class="check"><input type="checkbox" ${e.hon?"checked":""} onchange="MA.env.hon=this.checked"><span>Pasar a “Honorarios enviados”</span></label>`:""}
  <p class="ma-nota">${tac?"Con el PDF, elegís el contacto en WhatsApp. El mensaje queda copiado por si hay que pegarlo.":"Va con un link para ver el archivo."}</p>`;
}
function maEnvio(m){
  const e=MA.env, p=S.prospectos.find(x=>x.id===e.p);
  return `<div class="ma-eh"><h2>Enviar ${esc(m.titulo)}</h2><button type="button" class="mt-lk" onclick="MA.env=null;render()">Cerrar</button></div>
  <label class="ma-l" for="maQ">¿A quién?</label><input type="search" id="maQ" placeholder="Buscar prospecto…" autocomplete="off" value="${esc(e.q)}" oninput="MA.env.q=this.value;$('#maPros').innerHTML=maLista()">
  <div class="ma-pros" id="maPros">${maLista()}</div>
  <div class="ma-l">Mensaje</div>${e.edit?`<textarea id="maTx" class="mt-edit" aria-label="Mensaje" oninput="MA.env.txt=this.value;maHrefs()">${esc(maTxt(m,p))}</textarea>`:`<div class="mt-msj"><div>${esc(maTxt(m,p))}</div><span><button type="button" class="mt-lk" onclick="maEdita()">Editar</button></span></div>`}
  <div id="maPie">${maPie(m)}</div>`;
}
function maEnvPinta(){ const m=maActual(), x=$("#maPie"); if(MA.env&&m&&x) x.innerHTML=maPie(m); }
function maHrefs(){ const a=$("#maWa"), m=maActual(), p=S.prospectos.find(x=>x.id===MA.env.p); if(a&&p) a.href=maHref(m,p); }
function maPros(id){ const e=MA.env; e.p=e.p===id?null:id; e.q=""; e.txt=null; e.edit=false; const y=scrollY; render(); scrollTo(0,y); }
function maEdita(){ const e=MA.env, m=maActual(); e.txt=maTxt(m,S.prospectos.find(x=>x.id===e.p)); e.edit=true; render(); const t=$("#maTx"); if(t) t.focus(); }
function maAnota(){
  const e=MA.env, m=maActual(), p=e&&S.prospectos.find(x=>x.id===e.p); if(!p) return; const pasa=maAvanza(p)&&e.hon;
  MA.env=null; render();
  mtGuardar(p.id,Object.assign({contactos:(p.contactos||0)+1,ultimo_contacto:mtAhora(),proximo:mtHabil(3)},pasa?{etapa:"Honorarios enviados"}:{}),`${m.titulo} enviado a ${mtNombre(p.nombre)||p.nombre}`+(pasa?". Pasó a Honorarios enviados":""));
}
function maEnviado(){ setTimeout(maAnota,80); }   // deja que se abra WhatsApp y después anota
async function maComparte(){
  const m=maActual(), e=MA.env, p=S.prospectos.find(x=>x.id===e.p), d=MA.docs[maClave(m)]; if(!p||!d||!d.ok) return;
  const tx=maTxt(m,p); try{ navigator.clipboard.writeText(tx).catch(()=>{}); }catch(_){}
  const r=await COPIA.entregar(new Blob([d.ok.blob],{type:m.archivo.tipo||"application/pdf"}),m.archivo.nombre,tx);
  if(r==="ok"&&MA.env===e) maAnota();
}
