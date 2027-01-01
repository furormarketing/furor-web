"use strict";
/* =========================================================
   Furor · Panel interno — app.js
   Vanilla JS + Supabase (auth, base de datos, archivos, tiempo real)
   ========================================================= */

/* ---------- Constantes ---------- */
const CFG = window.FUROR_CONFIG || {};
const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true }
});
const NAV = [
  ["inicio","Inicio","home","Operación"],["agenda","Agenda","cal","Operación"],["tareas","Tareas","check","Operación"],["chat","Chat","chat","Operación"],
  ["clientes","Clientes","briefcase","Cuentas"],["contenido","Contenido","grid","Cuentas"],["asistente","Asistente comercial","idea","Cuentas"],["estilos","Estilos preview","film","Cuentas"],["ads","Ads clientes","mega","Cuentas"],
  ["prospectos","Prospectos","target","Ventas"],["plantillas","Plantillas","message","Ventas"],["material","Material","file","Ventas"],
  ["metas","Metas","meta","Equipo"],["equipo","Equipo","users","Equipo"],
  ["direccion","Dirección","lock","Privado"]
];
const navItems = () => NAV.filter(n=>!["direccion","estilos"].includes(n[0])||isAdmin());
const MOBILE_NAV = ["inicio","agenda","prospectos","chat"];
const ICONS = {
  salir:'<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M15 8l4 4-4 4M19 12H9"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
  idea:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.200 1 2.100h5c0-.9.4-1.600 1-2.100A6 6 0 0 0 12 3z"/>',
  star:'<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
  rot:'<path d="M20 11a8 8 0 0 0-14.500-4L3 9.500M3 4v5.500h5.500M4 13a8 8 0 0 0 14.500 4l2.500-2.500M21 20v-5.500h-5.500"/>',
  mus:'<circle cx="6.500" cy="17.500" r="2.500"/><circle cx="17" cy="15.500" r="2.500"/><path d="M9 17.500V6l10.500-2v11.500"/>',
  txt:'<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  mega:'<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4.5v-15L7 9H4a1 1 0 0 0-1 1z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13"/>',
  trash:'<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/>',
  cal:'<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  check:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m8 12 3 3 5-6"/>',
  chat:'<path d="M20 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>',
  briefcase:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  message:'<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12.5h5"/>',
  file:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  meta:'<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
  alert:'<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  phone:'<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
  wa:'<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3 3z"/><path d="M9 9.5c.5 2 2 3.5 4.5 4.5l1-1.2 2 .9c-.3 1.3-1.3 1.8-2.3 1.6-3-.6-5.4-3-6-6-.2-1 .3-2 1.6-2.3l.9 2z"/>',
  ok:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  download:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
  pause:'<rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/>',
  mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  send:'<path d="M21 3 3 10.5l7 3 3 7z"/><path d="m10 13.5 4.5-4.5"/>'
};
const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]||""}</svg>`;
const ETAPAS = ["Contactado","Honorarios enviados","Llamada","Reunión","Pendiente avanzar","Ganado","Perdido"];
const ETAPA_C = {"Contactado":"var(--info)","Honorarios enviados":"var(--s-sde)","Llamada":"var(--warn)","Reunión":"#7a4fd0","Pendiente avanzar":"#0e7c86","Ganado":"var(--ok)","Perdido":"var(--danger)"};
const ETAPA_L = {"Ganado":"Cliente nuevo"};
const etapaL = e => ETAPA_L[e]||e;
const SERV_MAT = [["Sistemas MKT","target"],["Desarrollo web","grid"],["Gestión Ads","mega"],["General","file"]];
const servMat = m => m.servicio||"General";
const CAT_MAT = ["Honorarios","Propuestas","Contratos","Presentaciones","Guías y procesos","General"];
const ETAPAS_TPL = ["Primer contacto","Seguimiento","Reunión","Propuesta","Pendiente avanzar","Cierre","Recuperar","Otro"];
const ORIGENES = ["Anuncio Meta","Instagram orgánico","Referido","Búsqueda en frío","Google","Web","Otro"];
const SEDES = ["Tucumán","Salta","Santiago del Estero","Otra provincia"];
const SEDE_VAR = {"Tucumán":"--s-tuc","Salta":"--s-sal","Santiago del Estero":"--s-sde"};
const ROLES = {admin:"Dirección",cm:"Community Manager",setter:"Setter",diseno:"Diseño gráfico",ugc:"UGC",web:"Desarrollo web",otro:"Otro"};
const AREAS = ["General","Ventas / Setter","Community","Diseño","Ads","Web","Administración"];
const ESTADOS_CLI = ["Activo","Alta pendiente","En pausa","Baja"];
const PLANES = ["Plan base","Plan expansión","Solo gestión de ads","Desarrollo web","Otro"];
const TIPOS_EV = ["Actividad","Reunión","Llamada","Videollamada","Visita","Feriado"];
const esFer = e => e.tipo==="Feriado";
// un color por tipo, para reconocerlos de un vistazo en el calendario
const TIPO_COL = {Actividad:"#3f51b5",Reunión:"#4f9a2e",Llamada:"#039be5",Videollamada:"#8e24aa",Visita:"#e67c73",Tarea:"#ef8a00",Feriado:"#0b8043"};
const tcol = t => TIPO_COL[t]||"#5b6770";
const feriadosDe = (fecha, sede) => S.eventos.filter(e=>esFer(e)&&e.fecha===fecha&&(!sede||!e.sede||e.sede===sede));
const FORMATOS = ["Feed","Historia"];
const EST_ENT = ["En edición","Para revisar","Aprobada","Programada","Publicada"];
const DKEYS = ["lun","mar","mie","jue","vie","sab","dom"];
const DIAS = ["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const MES_C = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
const TABLES = ["miembros","clientes","tareas","eventos","entregas","publicaciones","mensajes","config","material","plantillas","prospectos","publicados","lecturas","ads_campanas","ads_saldos","ads_reportes","notas_semana","planes","plan_ideas","estilos"];
const MAX_MB = 50;

/* ---------- Estado ---------- */
const S = {
  session:null, me:null, loading:true, authMode:"entrar", authErr:"", authBusy:false,
  miembros:[], clientes:[], tareas:[], eventos:[], entregas:[], publicaciones:[], mensajes:[], config:[], material:[], plantillas:[], prospectos:[], publicados:[], ads_campanas:[], ads_saldos:[], ads_reportes:[], notas_semana:[], planes:[], plan_ideas:[], estilos:[], nsOff:0, adsAll:false, adsQ:"", adsOpen:{}, adsTab:"cli", rep:null, adsHist:{}, selPub:{}, lecturas:[], rec:null,
  more:false, chatOpen:false, tEstM:'pendiente', pendAtt:{}, sending:false, tareaId:null, mobile:window.matchMedia('(max-width:900px)').matches, tab:false, pEtM:'',
  view:"inicio", cliId:null, cliTab:"resumen",
  f:{ cliQ:"", cliSede:"", cliEstado:"Activo", tScope:"todas", tArea:"", agSede:"", calSel:null, ctScope:"todas", chatQ:"", pScope:"todos", pSede:"", pQ:"", matCat:"", tplEt:"", pubEst:"pendientes", pubCli:"", pubQ:"" },
  cal:(()=>{const d=new Date();return {y:d.getFullYear(),m:d.getMonth()};})(),
  weekOff:0, chatCh:"general", drafts:{}, pedido:false
};

/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl = u => { const s=String(u||"").trim(); if(!s) return ""; if(/^https?:\/\//i.test(s)) return s; if(/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(s)) return "https://"+s; return ""; };
const pad = n => String(n).padStart(2,"0");
const ymd = d => d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today = () => ymd(new Date());
const parseYmd = s => { const [y,m,d]=String(s).split("-").map(Number); return new Date(y,(m||1)-1,d||1); };
const addDays = (s,n) => { const d=parseYmd(s); d.setDate(d.getDate()+n); return ymd(d); };
const fmtDate = s => { if(!s) return ""; const d=parseYmd(s); return d.getDate()+" "+MES_C[d.getMonth()]; };
const fmtDayLong = s => { const d=parseYmd(s); return ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"][d.getDay()]+" "+d.getDate()+" de "+MESES[d.getMonth()]; };
const relDays = s => { const n=Math.round((parseYmd(s)-parseYmd(today()))/86400000); if(n===0) return "hoy"; if(n===1) return "mañana"; if(n===-1) return "ayer"; return n<0?"hace "+(-n)+" días":"en "+n+" días"; };
const hhmm = t => t ? String(t).slice(0,5) : "";
const dayKey = s => DKEYS[(parseYmd(s).getDay()+6)%7];
const weekStart = off => { const d=new Date(); d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7); return ymd(d); };
const initials = n => (n||"?").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0].toUpperCase()).join("") || "?";
const sedeColor = s => `var(${SEDE_VAR[s]||"--s-otra"})`;
const isAdmin = () => S.me && S.me.rol==="admin";
const mem = id => S.miembros.find(m=>m.id===id);
const memName = id => { const m=mem(id); return m ? (m.nombre||m.email) : (id?"Ex integrante":"Sin asignar"); };
const memLabel = id => { const m=mem(id); return m ? (m.nombre||m.email)+" · "+(ROLES[m.rol]||m.rol)+(m.sede?" "+m.sede:"") : "Sin asignar"; };
const cli = id => S.clientes.find(c=>c.id===id);
const MEM_COLORS=["#185638","#1f5fa6","#c2570c","#8e3fb0","#b8326b","#0f7c80","#7a5a10","#4b5bd6","#a33a2a","#2f7d32"];
function memColor(id){ const i=S.miembros.findIndex(m=>m.id===id); if(i>=0) return MEM_COLORS[i%MEM_COLORS.length]; let h=0; for(const c of String(id)) h=(h*31+c.charCodeAt(0))>>>0; return MEM_COLORS[h%MEM_COLORS.length]; }
const cliName = id => cli(id)?.nombre || "";
const norm = s => String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const hermanos = c => c && c.contacto ? S.clientes.filter(x=>x.id!==c.id && norm(x.contacto)===norm(c.contacto) && norm(x.contacto)!==norm(x.nombre)) : [];
const cfg = k => (S.config.find(c=>c.clave===k)||{}).valor || null;
function toastAccion(msg,label,fn,ms){ const t=$("#toast"); t.innerHTML=`<span>${esc(msg)}</span><button type="button" class="toast-btn">${esc(label)}</button>`; t.querySelector("button").onclick=()=>{ t.classList.remove("show"); fn(); }; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),ms||5000); }
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show"); clearTimeout(toast._t); toast._t=setTimeout(()=>t.classList.remove("show"),3000); }
const ls = { get(k,d){ try{ const v=localStorage.getItem(k); return v==null?d:JSON.parse(v); }catch(e){ return d; } }, set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} } };

/* ---------- Datos ---------- */
const ORDER = { mensajes:["creado",true], miembros:["nombre",true], clientes:["nombre",true], material:["creado",false], plantillas:["orden",true], prospectos:["actualizado",false], publicados:["fecha",false], ads_campanas:["inicio",false], ads_saldos:["fecha",false], ads_reportes:["hasta",false], notas_semana:["orden",true] };
async function loadTable(t){
  let q = sb.from(t).select("*");
  if(ORDER[t]) q = q.order(ORDER[t][0], {ascending:ORDER[t][1]});
  if(t==="plan_ideas"){ // la base entrega de a 1000 filas: se piden por tramos
    const T=[]; for(let i=0;i<20;i++){ const {data,error}=await sb.from(t).select("*").order("creado",{ascending:true}).order("id").range(i*1000,i*1000+999); if(error){ console.error(t,error); return false; } T.push(...(data||[])); if(!data||data.length<1000) break; }
    S[t]=T; return true;
  }
  if(t==="mensajes") q = sb.from(t).select("*").order("creado",{ascending:false}).limit(1500);
  if(t==="publicaciones") q = q.gte("fecha", addDays(today(),-60));
  if(t==="publicados") q = q.gte("fecha", addDays(today(),-120));
  const { data, error } = await q;
  if(error){ console.error(t,error); return false; } // si falla, se queda con lo que ya tenía (no se borra nada)
  S[t] = t==="mensajes" ? (data||[]).reverse() : (data||[]);
  if(t==="tareas" && typeof _borrando!=="undefined") S.tareas=S.tareas.filter(x=>!_borrando[x.id]);
  return true;
}
/* La sesión vence cada tanto (sobre todo si el celular estuvo bloqueado). Antes de pedir datos, la renovamos. */
async function sesionViva(){
  try{
    const { data } = await sb.auth.getSession(); let ses=data.session;
    if(ses && ses.expires_at && ses.expires_at*1000 < Date.now()+60000){ const r=await sb.auth.refreshSession(); ses=r.data.session||ses; }
    if(ses){ S.session=ses; if(ses.access_token) sb.realtime.setAuth(ses.access_token); }
    return ses;
  }catch(e){ return S.session; }
}
const reloadTimers = {};
function scheduleReload(t){
  clearTimeout(reloadTimers[t]);
  reloadTimers[t]=setTimeout(async()=>{ await loadTable(t); if(t==="miembros") S.me = S.miembros.find(m=>m.user_id===S.session?.user?.id) || S.me; render(); }, 250);
}
let channel=null;
const PK = { lecturas:r=>r.miembro_id+"|"+r.canal, config:r=>r.clave };
const keyOf = (t,r) => (PK[t]||(x=>x.id))(r);
let _rf=0;
// mientras alguien escribe en una nota o en un campo editable de una tabla, no se redibuja la pantalla (si no, se borra lo que está escribiendo)
// cualquier campo de texto con foco (menos el chat, que tiene que seguir mostrando mensajes nuevos)
const _esEditable = el => !!(el && el.tagName && (el.tagName==="TEXTAREA" || (el.tagName==="INPUT" && !/^(checkbox|radio|button|submit|file|range|color)$/i.test(el.type||""))) && !String(el.id||"").startsWith("msg-"));
const escribiendoNota = () => _esEditable(document.activeElement);
document.addEventListener("focusout", e=>{ if(_esEditable(e.target)) setTimeout(()=>{ if(S._pendRender && !escribiendoNota()){ S._pendRender=false; render(); } },60); });
function renderSoon(){ if(escribiendoNota()){ S._pendRender=true; return; } if(_rf) return; _rf=requestAnimationFrame(()=>{ _rf=0; render(); }); }
function applyChange(t, p){
  const arr=S[t]; if(!Array.isArray(arr)) return scheduleReload(t);
  const ev=p.eventType, nw=p.new, old=p.old;
  if(t==="notas_semana" && ev==="UPDATE" && nw && document.activeElement && document.activeElement.id==="ns-"+nw.id){ const loc=arr.find(r=>r.id===nw.id); if(loc){ Object.assign(loc, nw, {texto:loc.texto}); return; } }
  if(ev==="DELETE"){ const k=keyOf(t,old); S[t]=arr.filter(r=>keyOf(t,r)!==k); }
  else {
    if(!nw || Array.isArray(nw) || Object.keys(nw).length===0 || (PK[t]?false:!nw.id)) return scheduleReload(t);
    if(t==="tareas" && _borrando[nw.id]) return;
    const k=keyOf(t,nw), i=arr.findIndex(r=>keyOf(t,r)===k);
    // reemplaza el mensaje "enviando…" propio por el definitivo
    if(ev==="INSERT" && t==="mensajes") S.mensajes=arr.filter(r=>!(String(r.id).startsWith("tmp")&&r.autor===nw.autor&&(r.texto||"")===(nw.texto||"")&&(r.adjuntos||[]).length===(nw.adjuntos||[]).length));
    if(ev==="INSERT" && t==="publicaciones") S.publicaciones=arr.filter(r=>!(r.id==="tmp"&&r.cliente_id===nw.cliente_id&&r.fecha===nw.fecha&&r.formato===nw.formato));
    const cur=S[t], j=cur.findIndex(r=>keyOf(t,r)===k);
    if(j>=0) cur[j]=nw; else cur.push(nw);
    if(t==="mensajes") S.mensajes.sort((a,b)=>String(a.creado).localeCompare(String(b.creado)));
  }
  if(t==="miembros") S.me = S.miembros.find(m=>m.user_id===S.session?.user?.id) || S.me;
  renderSoon();
}
S.rt="conectando";
function subscribe(){
  if(channel) sb.removeChannel(channel);
  // El canal de tiempo real necesita la credencial del usuario: sin ella, las reglas de seguridad no dejan pasar los avisos
  if(S.session?.access_token) sb.realtime.setAuth(S.session.access_token);
  channel = sb.channel("furor-db");
  TABLES.forEach(t=>channel.on("postgres_changes",{event:"*",schema:"public",table:t},p=>applyChange(t,p)));
  channel.subscribe(st=>{
    const antes=S.rt;
    S.rt = st==="SUBSCRIBED" ? "ok" : (st==="CHANNEL_ERROR"||st==="TIMED_OUT"||st==="CLOSED") ? "caido" : "conectando";
    if(st==="SUBSCRIBED" && antes==="caido") ponerseAlDia();
    if(S.rt==="caido") setTimeout(()=>{ if(S.rt==="caido") subscribe(); },4000);
    if(antes!==S.rt) renderSoon();
  });
}
// Respaldo: cada pocos segundos trae solo los mensajes nuevos (por si el tiempo real se corta)
async function ponerseAlDia(){
  if(!S.me) return;
  const ult=S.mensajes.filter(m=>!String(m.id).startsWith("tmp")).slice(-1)[0];
  const q=sb.from("mensajes").select("*").order("creado",{ascending:true}).limit(200);
  const { data } = ult ? await q.gt("creado", ult.creado) : await q;
  (data||[]).forEach(m=>applyChange("mensajes",{eventType:"INSERT",new:m}));
  const { data:lec } = await sb.from("lecturas").select("*");
  // solo se redibuja si cambió algo (antes redibujaba cada 8 segundos y movía lo que estabas leyendo)
  const firma=a=>(a||[]).map(x=>JSON.stringify(x)).sort().join("|");
  if(lec && firma(lec)!==firma(S.lecturas)){ S.lecturas=lec; renderSoon(); }
}
setInterval(()=>{ if(S.me && !document.hidden) ponerseAlDia(); }, 8000);
// Al volver a la app después de un rato, se trae todo de nuevo (por si se cortó la conexión)
let _hiddenAt=0;
document.addEventListener("visibilitychange",async()=>{
  if(document.hidden){ _hiddenAt=Date.now(); return; }
  if(S.me && _hiddenAt && Date.now()-_hiddenAt>30000){
    const ses=await sesionViva(); if(!ses){ S.session=null; return afterAuth(); }
    await Promise.all(TABLES.map(loadTable)); subscribe(); if(window.DIR&&DIR.recargar) DIR.recargar(); render();
  }
});
async function run(promise, okMsg){
  // Al crear o editar pedimos la fila guardada y la ponemos en pantalla al instante,
  // sin depender de que llegue el aviso en vivo (si la conexión en vivo se cae, igual se ve).
  let tabla=null, tabla_ev="UPDATE";
  try{
    const u=promise&&promise.url, m=promise&&promise.method;
    if(u&&(m==="POST"||m==="PATCH")&&typeof promise.select==="function"){
      const t=String(u.pathname||u).split("/").pop().split("?")[0];
      if(TABLES.includes(t)&&!/[?&]select=/.test(String(u.search||""))){ promise=promise.select(); tabla=t; tabla_ev=m==="POST"?"INSERT":"UPDATE"; }
    }
  }catch(e){ tabla=null; }
  const { data, error } = await promise;
  if(!error && tabla && data){ (Array.isArray(data)?data:[data]).forEach(r=>applyChange(tabla,{eventType:tabla_ev,new:r})); renderSoon(); }
  if(error){
    console.error(error);
    const m = String(error.message||"");
    toast(/row-level security|permission/i.test(m) ? "No tenés permiso para hacer eso." : "No se pudo guardar: "+m);
    return false;
  }
  if(okMsg) toast(okMsg);
  return true;
}

/* ---------- Auth ---------- */
async function boot(){
  const { data } = await sb.auth.getSession();
  S.session = data.session;
  sb.auth.onAuthStateChange((ev, session)=>{
    const before = S.session?.user?.id;
    S.session = session;
    if(session?.access_token) sb.realtime.setAuth(session.access_token);
    if((session?.user?.id) !== before) afterAuth();
  });
  await afterAuth();
  route();
  if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
  // al abrir la app se limpia el puntito del ícono
  const limpiarBadge=()=>{ try{ if(navigator.clearAppBadge) navigator.clearAppBadge(); }catch(e){} };
  limpiarBadge(); document.addEventListener("visibilitychange",()=>{ if(!document.hidden) limpiarBadge(); });
}
async function afterAuth(){
  if(!S.session){ S.me=null; S.loading=false; if(channel){ sb.removeChannel(channel); channel=null; } render(); return; }
  S.loading=true; render();
  await sesionViva();
  let ok=await loadTable("miembros");
  if(!ok || !S.miembros.some(m=>m.user_id===S.session.user.id)){ // reintento con la sesión renovada antes de decir "no autorizado"
    try{ await sb.auth.refreshSession(); }catch(e){}
    ok=await loadTable("miembros");
  }
  if(!ok){ S.loading=false; S.errCarga=true; render(); return; }
  S.errCarga=false;
  S.me = S.miembros.find(m=>m.user_id===S.session.user.id) || null;
  if(S.me && S.me.activo){
    await Promise.all(TABLES.filter(t=>t!=="miembros").map(loadTable));
    subscribe();
    estadoPush().then(render);
  }
  S.loading=false; render();
}
async function doAuth(e){
  e.preventDefault();
  const email=$("#aMail").value.trim().toLowerCase(), pass=$("#aPass").value;
  S.authErr=""; S.authBusy=true; renderLogin();
  let res;
  if(S.authMode==="registro"){
    if(pass.length<8){ S.authErr="La contraseña tiene que tener al menos 8 caracteres."; S.authBusy=false; return renderLogin(); }
    res = await sb.auth.signUp({ email, password:pass });
    if(!res.error && !res.data.session) res = await sb.auth.signInWithPassword({ email, password:pass });
  } else if(S.authMode==="recuperar"){
    res = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin+location.pathname });
    S.authBusy=false;
    if(res.error){ S.authErr="No se pudo enviar el mail. Probá en unos minutos."; return renderLogin(); }
    S.authMode="entrar"; S.authErr=""; toast("Te mandamos un mail para crear una contraseña nueva."); return renderLogin();
  } else {
    res = await sb.auth.signInWithPassword({ email, password:pass });
  }
  S.authBusy=false;
  if(res.error){
    const m=String(res.error.message||"");
    S.authErr = /MAIL_NO_AUTORIZADO|Database error saving new user/i.test(m) ? "Ese mail no está autorizado. Pedile a Marcelo que te sume al equipo."
      : /already registered/i.test(m) ? "Ese mail ya tiene cuenta. Entrá con tu contraseña."
      : /Invalid login/i.test(m) ? "Mail o contraseña incorrectos."
      : /Email not confirmed/i.test(m) ? "Tu mail no está confirmado. Revisá tu bandeja de entrada."
      : "No se pudo ingresar: "+m;
    renderLogin();
  }
}
async function logout(){
  // al salir, este dispositivo deja de recibir los avisos de esta cuenta
  try{ const reg=await navigator.serviceWorker?.getRegistration(), sub=await reg?.pushManager?.getSubscription(); if(sub) await sb.from("push_subs").delete().eq("endpoint",sub.endpoint); }catch(e){}
  await sb.auth.signOut(); location.hash=""; }
async function handleRecovery(){
  // Si el usuario viene del mail de recuperación, pedimos contraseña nueva
  if(!/type=recovery/.test(location.hash)) return;
  openModal(`<h2>Nueva contraseña</h2><form class="form" onsubmit="saveNewPass(event)"><label class="f full" for="np">Contraseña nueva<input type="password" id="np" minlength="8" required autocomplete="new-password"></label><div class="actions"><span></span><button class="btn pri">Guardar</button></div></form>`);
}
async function saveNewPass(e){ e.preventDefault(); if(await run(sb.auth.updateUser({password:$("#np").value}),"Contraseña actualizada")){ closeModal(); location.hash=""; } }

/* ---------- Ruteo ---------- */
function route(){
  const h=(location.hash||"").replace(/^#/,"");
  if(h.startsWith("cliente-")){ S.view="clientes"; S.cliId=h.slice(8); }
  else if(h==="metas"||h==="metas-hoy"||h==="novedades"){ S.view="metas"; S.cliId=null; S.tareaId=null; S.mSel=null; S.mSede=h==="metas-hoy"&&S.me&&SEDES.slice(0,3).includes(S.me.sede)?S.me.sede:null; }
  else if(h==="publicados"){ S.view="contenido"; S.ctTab="pub"; S.cliId=null; S.tareaId=null; }
  else if(h.startsWith("tarea-")){ S.view="tareas"; S.tareaId=h.slice(6); S.cliId=null; }
  else { if(h==="prospectos") S.pTab=""; S.view = NAV.some(n=>n[0]===h) ? h : "inicio"; S.cliId=null; S.tareaId=null; if(h==="contenido") S.ctTab="cal"; }
  if(["direccion","estilos"].includes(S.view) && S.me && !isAdmin()){ S.view="inicio"; }
  render(); window.scrollTo(0,0);
}
window.addEventListener("hashchange", route);

/* ---------- Derivados ---------- */
const openTasks = () => S.tareas.filter(t=>t.estado!=="hecha");
const overdue = l => l.filter(t=>t.vence && t.vence<today());
const prio = {alta:0,media:1,baja:2};
const vencida = t => !!(t.vence && t.vence<today() && t.estado!=="hecha");
const sortTasks = l => l.slice().sort((a,b)=>(vencida(b)-vencida(a)) || (prio[a.prioridad]??1)-(prio[b.prioridad]??1) || String(a.vence||"9999").localeCompare(String(b.vence||"9999")));
const evFrom = from => S.eventos.filter(e=>e.fecha>=from).sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")));
const pubDone = (cid,fecha,f) => S.publicaciones.some(p=>p.cliente_id===cid&&p.fecha===fecha&&p.formato===f);
const proxLunes = () => { const d=parseYmd(today()), w=d.getDay(); return addDays(today(), w===1?0:((8-w)%7||7)); };
/* Pauta semanal + ajustes puntuales (pauta.aj): piezas movidas/quitadas de un día y piezas extra agregadas. */
/* En feriado no hay contenido: ni piezas, ni botones, ni atrasos (si el feriado es de una sede, solo para sus clientes) */
const ctFer = (c,fecha) => S.eventos.some(e=>esFer(e)&&e.fecha===fecha&&(!e.sede||e.sede===c.sede));
function expected(c, fecha){
  if(ctFer(c,fecha)) return [];
  const p=c.pauta||{}, aj=p.aj||{};
  let base=(c.pauta_desde && fecha<c.pauta_desde) ? [] : (Array.isArray(p[dayKey(fecha)]) ? p[dayKey(fecha)] : []);
  base=base.filter(f=>!(aj.quita||[]).includes(fecha+"|"+f));
  const ex=(aj.extra||{})[fecha]||[];
  return base.concat(ex.filter(f=>!base.includes(f)));
}
const esExtra = (c,fecha,f) => (((c.pauta||{}).aj||{}).extra||{})[fecha]?.includes(f);
const pautaClients = () => S.clientes.filter(c=>c.estado!=="Baja" && c.estado!=="En pausa" && DKEYS.some(k=>(c.pauta||{})[k]?.length));
function pendingToday(onlyMine){
  const t=today(); const out=[];
  pautaClients().filter(c=>!onlyMine||c.responsable===S.me?.id).forEach(c=>expected(c,t).forEach(f=>{ if(!pubDone(c.id,t,f)) out.push({c,f}); }));
  return out;
}
function lateThisWeek(){
  const ws=weekStart(0), t=today(); let n=0;
  for(let d=ws; d<t; d=addDays(d,1)) pautaClients().forEach(c=>expected(c,d).forEach(f=>{ if(!pubDone(c.id,d,f)) n++; }));
  return n;
}
const chKey = m => m.tarea_id ? "t-"+m.tarea_id : (m.cliente_id||"general");
function vistoHasta(ch, mid){
  const r=S.lecturas.find(l=>l.miembro_id===(mid||S.me?.id)&&l.canal===ch);
  return r ? r.visto_hasta : (mid ? "" : ls.get("furor-seen-"+ch,""));
}
function unread(ch){
  const seen=vistoHasta(ch);
  return S.mensajes.filter(m=>chKey(m)===ch && m.autor!==S.me?.id && m.creado>seen).length;
}
function unreadTotal(){ const act=new Set(["general",...S.clientes.filter(c=>c.estado==="Activo").map(c=>c.id)]); const chs=new Set(S.mensajes.filter(m=>!m.tarea_id).map(chKey).filter(k=>act.has(k))); let n=0; chs.forEach(c=>n+=unread(c)); return n; }
const _seenQ={};
function markSeen(ch){
  const last=S.mensajes.filter(m=>chKey(m)===ch && !String(m.id).startsWith("tmp")).slice(-1)[0]; if(!last) return;
  ls.set("furor-seen-"+ch,last.creado);
  if(document.hidden) return;
  const cur=S.lecturas.find(l=>l.miembro_id===S.me.id&&l.canal===ch);
  if(cur && cur.visto_hasta>=last.creado) return;
  if(_seenQ[ch]===last.creado) return; _seenQ[ch]=last.creado;
  if(cur) cur.visto_hasta=last.creado; else S.lecturas.push({miembro_id:S.me.id,canal:ch,visto_hasta:last.creado});
  sb.from("lecturas").upsert({miembro_id:S.me.id,canal:ch,visto_hasta:last.creado},{onConflict:"miembro_id,canal"}).then(({error})=>{ if(error) console.error(error); });
}
document.addEventListener("visibilitychange",()=>{ if(!document.hidden && S.me) render(); });
const openPedidos = () => S.mensajes.filter(m=>m.pedido && !m.resuelto);

/* ---------- Render ---------- */
const LOGO = "img/logo-furor.png";
/* Pantalla de inicio (verde de marca) mientras la app trae los datos */
const SPLASH_HTML = `<img src="${LOGO}" alt=""><div class="sp-t">Furor Marketing</div><div class="sp-s">PANEL OPERATIVO</div><div class="sp-bar"><i></i></div><div class="sp-foot">Tucumán · Salta · Santiago del Estero</div>`;
function mostrarSplash(){
  let sp=document.getElementById("splash");
  if(!sp){ sp=document.createElement("div"); sp.id="splash"; sp.className="splash"; sp.setAttribute("role","status"); sp.setAttribute("aria-label","Cargando Furor Marketing"); sp.innerHTML=SPLASH_HTML; document.body.appendChild(sp); }
  clearTimeout(sp._t); sp.classList.remove("out");
}
function ocultarSplash(){
  const sp=document.getElementById("splash"); if(!sp||sp.classList.contains("out")) return;
  sp.classList.add("out"); sp._t=setTimeout(()=>sp.remove(),450);
}
function render(){
  const root=$("#root");
  if(S.loading){ mostrarSplash(); return; }
  ocultarSplash();
  if(!S.session) return renderLogin();
  if(S.errCarga){
    root.innerHTML=`<div class="login"><div class="side-brand"><img src="${LOGO}" alt="Furor Marketing"><div><h2>Panel interno del equipo Furor</h2></div><small>Furor Marketing</small></div><div class="form-side"><div class="box"><img class="mobile-logo" src="${LOGO}" alt="Furor Marketing"><h1>Sin conexión</h1><p>No pudimos traer los datos. Revisá internet y probá de nuevo.</p><button class="btn pri block" onclick="afterAuth()">Reintentar</button><button class="btn block" style="margin-top:8px" onclick="logout()">Salir y volver a entrar</button></div></div></div>`;
    return;
  }
  if(!S.me || !S.me.activo){
    root.innerHTML=`<div class="login"><div class="side-brand"><img src="${LOGO}" alt="Furor Marketing"><div><h2>Panel interno del equipo Furor</h2></div><small>Furor Marketing · Tucumán · Salta · Santiago del Estero</small></div><div class="form-side"><div class="box"><img class="mobile-logo" src="${LOGO}" alt="Furor Marketing"><h1>Acceso pendiente</h1><p>Tu cuenta (${esc(S.session.user.email)}) todavía no está habilitada en el equipo de Furor. Pedile a Marcelo que te sume.</p><button class="btn block" onclick="logout()">Salir</button></div></div></div>`;
    return;
  }
  const ae=document.activeElement, aid=ae&&ae.id, sel=ae&&typeof ae.selectionStart==="number"?ae.selectionStart:null;
  const msgsEl=$(".msgs"), atBottom = msgsEl ? (msgsEl.scrollHeight-msgsEl.scrollTop-msgsEl.clientHeight<60) : true;
  if(!$(".app")){
    root.innerHTML=`<div class="app">
      <aside class="side"><div class="brand"><img src="${LOGO}" alt="Furor Marketing"><div><b>Furor Marketing</b><span>Panel interno</span></div></div><nav id="nav"></nav><div class="me" id="meBox"></div></aside>
      <div><header class="topbar" id="topbar"></header><main id="main"></main></div></div>
      <nav class="bottom-nav" id="bnav"></nav><button class="fab" id="fab" hidden></button><div class="more-sheet" id="more" onclick="if(event.target.id==='more'){S.more=false;render()}"></div>`;
  }
  renderNav();
  const views={inicio:vInicio,agenda:vAgenda,contenido:vContenido,clientes:vClientes,tareas:vTareas,chat:vChat,metas:vMetas,equipo:vEquipo,prospectos:vProspectos,plantillas:vPlantillas,material:vMaterial,ads:vAds,direccion:vDireccion,asistente:vAsistente,estilos:vEstilos};
  const HS=".table-wrap,.week,.etcells,.cdays,.tabs,.serv-tabs";
  const hsPrev=S.view===S._lastView?[...document.querySelectorAll("#main "+HS)].map(e=>e.scrollLeft):[];
  // cajas con desplazamiento propio (ej. la vista del contrato): se mantiene dónde estabas leyendo
  const VS=".ctr-paper,.channels,.as-cl,.cpg-mlist,[data-keep-scroll]";
  const vsPrev=S.view===S._lastView?[...document.querySelectorAll("#main "+VS)].map(e=>[e.id||e.className,e.scrollTop]):[];
  $("#main").innerHTML = views[S.view]();
  S._lastView=S.view;
  if(hsPrev.length) document.querySelectorAll("#main "+HS).forEach((e,i)=>{ if(hsPrev[i]) e.scrollLeft=hsPrev[i]; });
  if(vsPrev.length) document.querySelectorAll("#main "+VS).forEach((e,i)=>{ const p=vsPrev[i]; if(p&&p[1]&&p[0]===(e.id||e.className)) e.scrollTop=p[1]; });
  const dsTop=(document.querySelector("body > .daysheet-bg .daypanel")||{}).scrollTop||0;
  document.querySelectorAll("body > .daysheet-bg").forEach(x=>x.remove());
  const ds=$("#main .daysheet-bg"); if(ds){ if(S._sheetAnim){ ds.classList.add("anim"); S._sheetAnim=false; } document.body.appendChild(ds); if(dsTop){ const dp=ds.querySelector(".daypanel"); if(dp) dp.scrollTop=dsTop; } }
  if(aid){ const el=document.getElementById(aid); if(el){ el.focus(); try{ if(sel!=null) el.setSelectionRange(sel,sel); }catch(e){} } }
  const m2=$(".msgs"); if(m2 && atBottom) m2.scrollTop=m2.scrollHeight;
  if(S.view==="chat" && (!S.mobile || S.chatOpen)) markSeen(S.chatCh);
  if(S.view==="clientes" && S.cliId && S.cliTab==="chat") markSeen(S.cliId);
  if(S.view==="tareas" && S.tareaId) markSeen("t-"+S.tareaId);
  renderFab();
  document.body.dataset.v=S.view;
  ajustarCal(); document.querySelectorAll("#main textarea.ns-in").forEach(nsAlto);
  hidratarImagenes();
}
function navBadges(){
  return { chat:unreadTotal(), tareas:overdue(openTasks().filter(t=>t.asignado===S.me.id)).length, contenido:pendingToday(S.me.rol==="cm").length+(isAdmin()?S.publicados.filter(porEnviar).length:0), prospectos:0, publicados:(S.me.rol==="admin"?S.publicados.filter(porEnviar).length:0) };
}
function renderNav(){
  const b=navBadges(); let html="", grp="";
  navItems().forEach(([k,l,ic,g])=>{
    if(g!==grp){ html+=`<div class="nav-group">${g}</div>`; grp=g; }
    html+=`<a href="#${k}" class="${S.view===k?"on":""}">${icon(ic)}<span class="lbl">${l}</span>${b[k]?`<span class="badge">${b[k]}</span>`:""}</a>`;
  });
  $("#nav").innerHTML=`<div class="nav">${html}</div>`;
  const nm=S.me.nombre||S.me.email;
  $("#meBox").innerHTML=`<div class="avatar">${esc(initials(nm))}</div><div style="min-width:0"><div class="n">${esc(nm)}</div><div class="r">${esc(ROLES[S.me.rol]||"")}${S.me.sede?" · "+esc(S.me.sede):""}</div><button onclick="logout()">Cerrar sesión</button></div>`;
  const cur=NAV.find(n=>n[0]===S.view);
  $("#topbar").innerHTML=`<img src="${LOGO}" alt="Furor"><b>${esc(cur?cur[1]:"Furor")}</b><button class="avatar" onclick="S.more=true;render()" aria-label="Más opciones">${esc(initials(nm))}</button>`;
  const inMore=!MOBILE_NAV.includes(S.view), moreBadge=navItems().filter(n=>!MOBILE_NAV.includes(n[0])).reduce((a,n)=>a+(b[n[0]]||0),0);
  $("#bnav").innerHTML=MOBILE_NAV.map(k=>{const n=NAV.find(x=>x[0]===k);return `<a href="#${k}" class="${S.view===k?"on":""}">${icon(n[2])}${n[1]}${b[k]?`<span class="badge">${b[k]}</span>`:""}</a>`;}).join("")+`<button class="${inMore?"on":""}" onclick="S.more=true;render()">${icon("more")}Más${moreBadge?`<span class="badge">${moreBadge}</span>`:""}</button>`;
  const mo=$("#more"); mo.classList.toggle("open",!!S.more);
  mo.innerHTML=S.more?`<div class="sheet">${navItems().filter(n=>!MOBILE_NAV.includes(n[0])).map(([k,l,ic])=>`<a href="#${k}" class="${S.view===k?"on":""}" ${S.view===k?'aria-current="page"':""} onclick="S.more=false;if(S.view==='${k}')render()">${icon(ic)}<span>${l}</span>${b[k]?`<span class="badge" style="position:absolute;top:6px;right:8px">${b[k]}</span>`:""}</a>`).join("")}<button type="button" class="salir" onclick="logout()">${icon("salir")}<span>Cerrar sesión</span></button></div>`:"";
}
function renderLogin(){
  const m=S.authMode;
  $("#root").innerHTML=`<div class="login">
   <div class="side-brand"><img src="${LOGO}" alt="Furor Marketing"><div><h2>El panel donde trabaja el equipo Furor.</h2><p>Agenda de las tres sedes, clientes, contenido, prospectos y material de venta en un solo lugar.</p></div><small>Furor Marketing · Tucumán · Salta · Santiago del Estero</small></div>
   <div class="form-side"><div class="box">
    <img class="mobile-logo" src="${LOGO}" alt="Furor Marketing">
    <h1>${m==="registro"?"Crear mi acceso":m==="recuperar"?"Recuperar contraseña":"Ingresar"}</h1>
    <p>${m==="registro"?"Usá el mail con el que te sumó Marcelo y elegí tu contraseña.":m==="recuperar"?"Te mandamos un link para crear una contraseña nueva.":"Ingresá con tu mail y contraseña del equipo."}</p>
    <form onsubmit="doAuth(event)">
      ${S.authErr?`<div class="err">${esc(S.authErr)}</div>`:""}
      <label class="f" for="aMail">Mail<input type="email" id="aMail" required autocomplete="email" autocapitalize="none"></label>
      ${m!=="recuperar"?`<label class="f" for="aPass">Contraseña<input type="password" id="aPass" required minlength="${m==="registro"?8:1}" autocomplete="${m==="registro"?"new-password":"current-password"}" autocapitalize="none"></label>`:""}
      <button class="btn pri block" ${S.authBusy?"disabled":""}>${S.authBusy?"Un momento…":m==="registro"?"Crear mi acceso":m==="recuperar"?"Enviar link":"Entrar"}</button>
    </form>
    <div class="alt">${m==="entrar"?`¿Primera vez? <a href="#" onclick="S.authMode='registro';S.authErr='';renderLogin();return false;">Crear mi acceso</a> · <a href="#" onclick="S.authMode='recuperar';S.authErr='';renderLogin();return false;">Olvidé mi contraseña</a>`:`<a href="#" onclick="S.authMode='entrar';S.authErr='';renderLogin();return false;">Volver a ingresar</a>`}</div>
   </div></div></div>`;
}
const pageHead = (eyebrow, title, sub, acts) => `<div class="head"><div><div class="eyebrow">${eyebrow}</div><h1>${title}</h1>${sub?`<p>${sub}</p>`:""}</div>${acts?`<div class="acts">${acts}</div>`:""}</div>`;
const cardH = (title, right) => `<div class="card-h"><h2>${title}</h2>${right||""}</div>`;
const emptyMsg = (txt, ic) => `<div class="empty">${icon(ic||"ok")}<span>${txt}</span></div>`;

/* ---------- Piezas comunes ---------- */
function evRow(e,mv){
  if(esFer(e)){ const d=parseYmd(e.fecha); return `<div class="row ferrow"><div class="when" style="--sc:var(--danger)"><b>${d.getDate()}</b><span>${MES_C[d.getMonth()]}</span></div>
  <div class="main"><div class="t">${!e.titulo||e.titulo==="Feriado"?`<span class="pill bad">Feriado</span>`:`${esc(e.titulo)} <span class="pill bad">Feriado</span>`}</div><div class="s">${esc([relDays(e.fecha), e.notas].filter(Boolean).join(" · "))}</div></div>
  <button class="btn sm ghost" onclick="formEvento('${e.id}')">Editar</button></div>`; }
  const d=parseYmd(e.fecha), parts=(e.participantes||[]).map(memName).join(", "), link=safeUrl(e.link);
  return `<div class="row evrow ${e.hecho?"hecho":""}"><div class="when" style="--sc:${tcol(e.tipo)}"><b>${d.getDate()}</b><span>${MES_C[d.getMonth()]}</span></div>
  <div class="main"><div class="t">${esc(e.titulo)}</div>
  <div class="s">${esc([e.tipo, hhmm(e.hora)?hhmm(e.hora)+" hs":"", relDays(e.fecha), e.cliente_id?cliName(e.cliente_id):e.contacto].filter(Boolean).join(" · "))}</div>
  ${parts?`<div class="s">Con: ${esc(parts)}</div>`:""}
  ${link?`<div class="s"><a href="${esc(link)}" target="_blank" rel="noopener">Unirse a la videollamada</a></div>`:(e.lugar?`<div class="s">${esc(e.lugar)}</div>`:"")}
  </div>${mv?`<button type="button" class="mv-h" onpointerdown="agTouch(event,'e','${e.id}')" onclick="event.preventDefault()" aria-label="Arrastrar a otro día" title="Mantené apretado y arrastrá hasta el día nuevo"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>Mover</button>`:""}<button class="btn sm ghost" onclick="formEvento('${e.id}')">Editar</button></div>`;
}
const ckHecho = e => `<button type="button" class="ckh ${e.hecho?"on":""}" onclick="event.stopPropagation();toggleHecho('${e.id}')" title="${e.hecho?"Hecho · tocá para desmarcar":"Marcar como hecho"}" aria-label="${e.hecho?"Desmarcar":"Marcar como hecho"}">${icon("ok")}</button>`;
async function toggleHecho(id){
  const e=S.eventos.find(x=>x.id===id); if(!e) return; e.hecho=!e.hecho; render();
  const { error } = await sb.from("eventos").update({hecho:e.hecho}).eq("id",id);
  if(error){ e.hecho=!e.hecho; render(); toast("No se pudo guardar."); }
}
function taskRow(t,mv){
  if(t.estado==="hecha") return `<div class="row evrow hecho"><div class="main"><a class="t" href="#tarea-${t.id}" style="color:inherit;text-decoration:none;display:block">${esc(t.titulo)}</a>
  <div class="s">${esc(["Tarea hecha", t.asignado?memName(t.asignado):"", t.cliente_id?cliName(t.cliente_id):""].filter(Boolean).join(" · "))}</div></div></div>`;
  const late=t.vence&&t.vence<today();
  return `<div class="row"><div class="main"><a class="t" href="#tarea-${t.id}" style="color:inherit;text-decoration:none;display:block">${esc(t.titulo)}</a>
  <div class="s">${esc([memName(t.asignado), t.cliente_id?cliName(t.cliente_id):"", t.area].filter(Boolean).join(" · "))}</div></div>
  ${t.vence?`<span class="pill ${late?"bad":t.vence===today()?"warn":""}">${esc(late?"Venció "+fmtDate(t.vence):fmtDate(t.vence))}</span>`:""}
  ${mv&&t.vence?`<button type="button" class="mv-h" onpointerdown="agTouch(event,'t','${t.id}')" onclick="event.preventDefault()" aria-label="Arrastrar a otro día" title="Mantené apretado y arrastrá hasta el día nuevo"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg>Mover</button>`:""}<button class="btn sm" onclick="advance('${t.id}')">${t.estado==="curso"?"Terminar":"Empezar"}</button></div>`;
}
const EST_CLS = {"Activo":"ok","Alta pendiente":"info","En pausa":"warn","Baja":"bad"};
const estSel = c => `<div class="estsel" role="group" aria-label="Estado de ${esc(c.nombre)}" onclick="event.preventDefault();event.stopPropagation()">${ESTADOS_CLI.map(e=>`<button type="button" class="${EST_CLS[e]} ${c.estado===e?"on":""}" ${c.estado===e?'aria-pressed="true"':""} onclick="event.preventDefault();event.stopPropagation();setEstadoCli('${c.id}','${e}')">${esc(e)}</button>`).join("")}</div>`;
async function setEstadoCli(id, estado){
  const c=cli(id); if(!c||c.estado===estado) return;
  if(estado==="Activo"&&c.estado==="Alta pendiente"&&!isAdmin()){ toast("Solo Marcelo puede pasar un cliente de Alta pendiente a Activo."); return; }
  const prev=c.estado, data={estado};
  if(estado==="Alta pendiente"&&!c.alta_token) data.alta_token=altaToken();
  Object.assign(c,data); render();
  const { error } = await sb.from("clientes").update(data).eq("id",id);
  if(error){ c.estado=prev; render(); toast(/SOLO_ADMIN_ACTIVA/.test(error.message||"")?"Solo Marcelo puede pasar un cliente a Activo.":"No se pudo cambiar el estado."); }
  else if(S.f.cliEstado&&S.f.cliEstado!==estado&&S.view==="clientes"&&!S.cliId){
    // estaba mirando otro filtro (por ej. "Alta pendiente"): paso al estado nuevo para que no "desaparezca"
    S.f.cliEstado=estado; S.f.cliSede=""; render(); toast(`${c.nombre} ya está en ${estado==="Activo"?"Activos":estado}`);
  }
  else toast(`${c.nombre}: ${estado}`);
}
const estPill = e => `<span class="pill ${e==="Activo"?"ok":e==="Alta pendiente"?"info":e==="En pausa"?"warn":"bad"}">${esc(e||"—")}</span>`;
const entPill = e => `<span class="pill ${e==="Publicada"?"ok":e==="Aprobada"||e==="Programada"?"info":e==="Para revisar"?"warn":""}">${esc(e)}</span>`;

/* ---------- Inicio (Mi día) ---------- */
function vInicio(){
  const t=today(), mineAll=openTasks().filter(x=>x.asignado===S.me.id), mine=sortTasks(mineAll);
  const ferHoy=feriadosDe(t,S.me.sede), evHoy=S.eventos.filter(e=>e.fecha===t&&!esFer(e)).sort((a,b)=>String(a.hora||"").localeCompare(String(b.hora||"")));
  const myEv=evFrom(t).filter(e=>esFer(e)?(!e.sede||!S.me.sede||e.sede===S.me.sede):((e.participantes||[]).includes(S.me.id)||e.creado_por===S.me.id)).slice(0,6);
  const evs = myEv.length ? myEv : evFrom(t).slice(0,6);
  const pend=pendingToday(S.me.rol==="cm"), lateW=lateThisWeek();
  const ped=openPedidos(), paraRevisar=S.entregas.filter(e=>e.estado==="Para revisar");
  const venc=overdue(S.me.rol==="admin"?openTasks():mineAll);
  const pAtr=prospAtrasados(S.me.rol!=="admin"), pHoy=[];
  const enf=cfg("enfoque")||{}; const objs=Array.isArray(enf.objetivos)?enf.objetivos:[];
  const first=(S.me.nombre||"").split(" ")[0];

  const alerts=[
    [ferHoy.length?"Hoy":0,"bad","cal","Feriado"+(ferHoy.some(f=>f.titulo&&f.titulo!=="Feriado")?": "+ferHoy.map(f=>f.titulo+(f.sede?" ("+f.sede+")":"")).join(" · "):""),"#agenda"],
    [lateW,"bad","alert","Publicaciones atrasadas esta semana","#contenido"],
    [venc.length,"bad","clock",S.me.rol==="admin"?"Tareas vencidas del equipo":"Tareas tuyas vencidas","#tareas"],
    [ped.length,"warn","chat","Pedidos sin resolver","#chat"],
    [paraRevisar.length,"warn","eye","Piezas esperando revisión","#clientes"],
    [isAdmin()?S.publicados.filter(porEnviar).length:0,"warn","send","Links publicados sin enviar al cliente","#publicados"],
    [pend.length,"info","grid","Publicaciones para hoy","#contenido"],
    [evHoy.length,"info","cal","Reuniones, llamadas y visitas hoy","#agenda"]
  ].filter(a=>a[0]);

  return `
  ${pageHead(esc(fmtDayLong(t)), first?"Hola, "+esc(first):"Mi día", "", `<button class="btn" onclick="formTarea()">${icon("plus")}Tarea</button><button class="btn" onclick="formProspecto()">${icon("plus")}Prospecto</button><button class="btn pri" onclick="formEvento()">${icon("cal")}Agendar</button>`)}

  ${bannerNotis()}
  <section class="hero">
    <div><div class="eyebrow">Enfoque de la semana</div>
      ${enf.texto?`<p class="focus-text">${esc(enf.texto)}</p>`:`<p class="focus-text" style="opacity:.75">${isAdmin()?"Definí la prioridad de la semana para que todo el equipo empuje para el mismo lado.":"Todavía no hay enfoque cargado para esta semana."}</p>`}
      ${objs.length?`<div class="objs">${objs.map((o,i)=>`<label class="obj ${o.hecho?"done":""}"><input type="checkbox" ${o.hecho?"checked":""} ${isAdmin()?"":"disabled"} onchange="toggleObj(${i})">${esc(o.t)}</label>`).join("")}</div>`:""}
      ${objs.length?`<div class="meta">${objs.filter(o=>o.hecho).length} de ${objs.length} objetivos cumplidos</div>`:""}
    </div>
    ${isAdmin()?`<button class="btn sm" onclick="formEnfoque()">Editar enfoque</button>`:""}
  </section>

  <div class="section-t">${icon("alert")}Requiere atención</div>
  ${alerts.length?`<div class="alerts">${alerts.map(([n,c,ic,l,h])=>`<a class="alert ${c}" href="${h}"><div class="ic">${icon(ic)}</div><div><div class="v">${n}</div><div class="l">${l}</div></div></a>`).join("")}</div>`
    :`<div class="allgood">${icon("ok")}Todo al día. No hay nada atrasado ni pendiente urgente.</div>`}

  <div class="section-t">${icon("clock")}Tu día</div>
  <div class="split">
    <div class="grid">
      <section class="card">${cardH(`${myEv.length?"Mi agenda":"Agenda del equipo"}`, `<a href="#agenda">Ver agenda →</a>`)}
        <div class="list">${evs.length?evs.map(evRow).join(""):emptyMsg("Nada agendado por ahora.","cal")}</div></section>
      <section class="card">${cardH(`Publicar hoy <span class="count">${pend.length}</span>`, `<a href="#contenido">Calendario →</a>`)}
        <div class="list">${pend.length?pend.slice(0,10).map(({c,f})=>`<div class="row"><div class="main"><div class="t">${esc(c.nombre)}</div><div class="s">${esc(f)}${c.instagram?" · "+esc(c.instagram):""}</div></div><button class="btn sm pri" onclick="togglePub('${c.id}','${t}','${f}')">${icon("ok")}Publicado</button></div>`).join(""):emptyMsg(ferHoy.some(f=>!f.sede)?"Hoy es feriado: no hay nada para publicar.":pautaClients().length?"Todo publicado por hoy.":"Cargá la pauta de cada cliente para ver acá lo que toca subir.","grid")}</div></section>

    </div>
    <div class="grid">
      <section class="card">${cardH(`Mis tareas <span class="count">${mine.length}</span>`, `<a href="#tareas">Tablero →</a>`)}
        <div class="list">${mine.length?mine.slice(0,7).map(taskRow).join(""):emptyMsg("No tenés tareas pendientes.","check")}</div></section>
      <section class="card">${cardH(`Pedidos abiertos <span class="count">${ped.length}</span>`, `<a href="#chat">Chat →</a>`)}
        <div class="list">${ped.length?ped.slice(-6).reverse().map(m=>`<div class="row"><div class="main"><div class="t">${esc(m.texto.length>110?m.texto.slice(0,110)+"…":m.texto)}</div><div class="s">${esc(memName(m.autor))} · ${esc(m.cliente_id?cliName(m.cliente_id):"General")}</div></div><button class="btn sm" onclick="resolver('${m.id}')">Resuelto</button></div>`).join(""):emptyMsg("No hay pedidos abiertos.","chat")}</div></section>
      ${mtInicio()}
    </div>
  </div>`;
}

/* ---------- Agenda ---------- */
function tareaFecha(x){ return x.vence || (x.estado==="hecha"&&x.hecha_el ? ymd(new Date(x.hecha_el)) : null); }
function agendaPorDia(){
  const evs=S.eventos; // agenda general: sin filtro por provincia
  const by={}; evs.forEach(e=>(by[e.fecha]=by[e.fecha]||{e:[],t:[]}).e.push(e));
  S.tareas.forEach(x=>{ const f=tareaFecha(x); if(f) (by[f]=by[f]||{e:[],t:[]}).t.push(x); });
  return by;
}
const agArr = (tipo,id) => S.mobile ? "" : ` draggable="true" ondragstart="agDrag(event,'${tipo}','${id}')" ondragend="agDragEnd(event)"`;
const evChip = e => `<div class="ev gc" style="--tc:${tcol(e.tipo)}" title="${esc(e.tipo+": "+e.titulo)}${S.mobile?"":" · arrastralo para cambiar de día"}"${agArr("e",e.id)}>${esc((hhmm(e.hora)?hhmm(e.hora)+" ":"")+e.titulo)}</div>`;
/* Celular: mantener apretado "Mover" en la lista del día y arrastrar con el dedo sobre el calendario */
function agTouch(ev,tipo,id){
  const h=ev.currentTarget; if(ev.button>0) return;
  const it=(tipo==="t"?S.tareas:S.eventos).find(x=>x.id===id); if(!it) return;
  const x0=ev.clientX, y0=ev.clientY; let on=false, ghost=null, timer=null, sobre=null;
  try{ h.setPointerCapture(ev.pointerId); }catch(_){}
  const empezar=()=>{ if(on) return; on=true; document.body.classList.add("ag-mov");
    ghost=document.createElement("div"); ghost.className="ag-ghost"; ghost.style.setProperty("--tc",tcol(tipo==="t"?"Tarea":it.tipo)); ghost.textContent=it.titulo; document.body.appendChild(ghost);
    if(navigator.vibrate) try{ navigator.vibrate(15); }catch(_){}
    mover(x0,y0); };
  const mover=(x,y)=>{ if(!ghost) return; ghost.style.left=x+"px"; ghost.style.top=y+"px";
    const el=document.elementFromPoint(x,y), d=el&&el.closest(".cal .day[data-k]");
    if(sobre&&sobre!==d) sobre.classList.remove("drop"); sobre=d; if(d) d.classList.add("drop"); };
  timer=setTimeout(empezar,260);
  const fin=e2=>{ clearTimeout(timer); h.removeEventListener("pointermove",pm); h.removeEventListener("pointerup",fin); h.removeEventListener("pointercancel",fin);
    if(ghost) ghost.remove(); document.body.classList.remove("ag-mov"); if(sobre) sobre.classList.remove("drop");
    if(!on){ toast("Mantené apretado y arrastrá hasta el día nuevo"); return; }
    const k=e2.type==="pointerup"&&sobre?sobre.dataset.k:null;
    if(k){ S.diaSheet=false; agMover({tipo,id},k); } };
  const pm=e2=>{ if(!on){ if(Math.hypot(e2.clientX-x0,e2.clientY-y0)>8) empezar(); else return; } e2.preventDefault(); mover(e2.clientX,e2.clientY); };
  h.addEventListener("pointermove",pm); h.addEventListener("pointerup",fin); h.addEventListener("pointercancel",fin);
}
/* Arrastrar eventos y tareas a otro día del mes (como el calendario de Dirección) */
function agDrag(e,tipo,id){ e.stopPropagation(); S._agDrag={tipo,id}; try{ e.dataTransfer.setData("text/plain",id); e.dataTransfer.effectAllowed="move"; }catch(_){} e.currentTarget.classList.add("dragging"); }
function agDragEnd(e){ S._agDrag=null; e.currentTarget.classList.remove("dragging"); document.querySelectorAll(".cal .day.drop").forEach(x=>x.classList.remove("drop")); }
function agOver(e){ if(!S._agDrag) return; e.preventDefault(); try{ e.dataTransfer.dropEffect="move"; }catch(_){} e.currentTarget.classList.add("drop"); }
async function agDrop(e,fecha){
  e.preventDefault(); e.currentTarget.classList.remove("drop");
  const g=S._agDrag; S._agDrag=null; if(!g) return;
  agMover(g,fecha);
}
async function agMover(g,fecha){
  const tabla=g.tipo==="t"?"tareas":"eventos", campo=g.tipo==="t"?"vence":"fecha";
  const it=(g.tipo==="t"?S.tareas:S.eventos).find(x=>x.id===g.id); if(!it||it[campo]===fecha) return;
  const prev=it[campo]; it[campo]=fecha; S.f.calSel=fecha; render();
  const { error } = await sb.from(tabla).update({[campo]:fecha}).eq("id",g.id);
  if(error){ it[campo]=prev; render(); toast("No se pudo mover: "+error.message); return; }
  const d=parseYmd(fecha); toast(`${g.tipo==="t"?"Tarea movida":"Evento movido"} al ${DIA_CORTO[d.getDay()].toLowerCase()} ${d.getDate()}`);
}
function agVistaSeg(){ return `<div class="seg"><button class="${S.agVista!=="lista"?"on":""}" onclick="S.agVista='mes';render()">Mes</button><button class="${S.agVista==="lista"?"on":""}" onclick="S.agVista='lista';render()">Lista</button></div>`; }
function vAgenda(){
  if(S.agVista==="lista") return vAgendaLista();
  const {y,m}=S.cal, first=new Date(y,m,1), start=new Date(first); start.setDate(1-((first.getDay()+6)%7));
  const t=today(), by=agendaPorDia();
  let cells=DIAS.slice(0,5).map(d=>`<div class="dow">${d}</div>`).join("");
  for(let i=0;i<42;i++){
    const d=new Date(start); d.setDate(start.getDate()+i);
    if(i%7>4) continue; // agenda de lunes a viernes
    if(i%7===0){ const fin=new Date(d); fin.setDate(d.getDate()+4); if(d.getMonth()!==m && fin.getMonth()!==m) { i+=6; continue; } }
    const k=ymd(d), it=by[k]||{e:[],t:[]}, fer=it.e.filter(esFer);
    const evs=it.e.filter(e=>!esFer(e)).sort((a,b)=>String(a.hora||"").localeCompare(String(b.hora||"")));
    const ts=it.t;
    const list=[...evs.map(evChip), ...ts.map(x=>`<div class="ev gc" style="--tc:${tcol("Tarea")}" title="${esc("Tarea: "+x.titulo)}"${x.vence&&x.estado!=="hecha"?agArr("t",x.id):""}>${esc(x.titulo)}</div>`)];
    cells+=`<div class="day ${d.getMonth()!==m?"out":""} ${k===t?"today":""} ${S.f.calSel===k?"sel":""} ${fer.length?"feriado":""}" tabindex="0" onclick="abrirDia('${k}')" onkeydown="if(event.key==='Enter')abrirDia('${k}')" data-k="${k}" data-mas="${Math.max(0,list.length-(S.tab?8:4))}" ondragover="agOver(event)" ondragleave="this.classList.remove('drop')" ondrop="agDrop(event,'${k}')"><div class="num">${d.getDate()}</div>${fer.length?`<div class="ev gc" style="--tc:${tcol("Feriado")}" title="Feriado">${esc(fer[0].titulo||"Feriado")}</div>`:""}${list.slice(0,S.tab?8:4).join("")}${list.length>(S.tab?8:4)?`<div class="ev more">+${list.length-(S.tab?8:4)} más</div>`:""}</div>`;
  }
  const sel=S.f.calSel||t, si=by[sel]||{e:[],t:[]};
  return `
  <div class="head"><div><div class="eyebrow">Operación</div><h1>Agenda Furor</h1></div>
    <div class="acts"><button class="btn" onclick="calMove(-1)" aria-label="Mes anterior">‹</button><h2 style="min-width:150px;text-align:center;text-transform:capitalize">${MESES[m]} ${y}</h2><button class="btn" onclick="calMove(1)" aria-label="Mes siguiente">›</button><button class="btn" onclick="calToday()">Hoy</button><button class="btn" onclick="toggleFeriado('${sel}')">${(by[sel]||{e:[]}).e.some(esFer)?"Quitar feriado":"Marcar feriado"}</button><button class="btn pri" onclick="formEvento(null,'${sel}')">${icon("plus")}Agendar</button></div></div>
  <div class="toolbar">${agVistaSeg()}
    <div class="legend">${Object.keys(TIPO_COL).map(t=>`<span><span class="sede-dot" style="background:${tcol(t)}"></span>${t}</span>`).join("")}</div></div>
  <div class="cal-layout"><div class="cal">${cells}</div>
    ${S.mobile||S.tab?(S.diaSheet?`<div class="daysheet-bg" onclick="if(event.target===this){S.diaSheet=false;render()}"><section class="card daypanel sheet">${dayPanel(sel,si)}</section></div>`:""):`<section class="card daypanel">${dayPanel(sel,si)}</section>`}</div>`;
}
/* Lista / historial: ver qué se hizo y cuándo, con buscador */
const AG_FIL=[["","Todo"],["Actividad","Actividades"],["reu","Reuniones y llamadas"],["Visita","Visitas"],["tarea","Tareas"]];
function vAgendaLista(){
  const {y,m}=S.cal, q=(S.agQ||"").trim().toLowerCase(), fil=S.agFil||"", t=today();
  const mes=`${y}-${pad(m+1)}`;
  const items=[];
  S.eventos.forEach(e=>{ if(esFer(e)) return;
    if(fil==="tarea"||(fil==="reu"&&!["Reunión","Llamada","Videollamada"].includes(e.tipo))||(fil&&fil!=="reu"&&e.tipo!==fil)) return;
    items.push({f:e.fecha,h:hhmm(e.hora)||"",k:"e",o:e,txt:[e.titulo,e.tipo,e.notas,e.contacto,e.lugar,e.cliente_id?cliName(e.cliente_id):""].join(" ")}); });
  if(!fil||fil==="tarea") S.tareas.forEach(x=>{ const f=tareaFecha(x); if(!f) return; items.push({f,h:"",k:"t",o:x,txt:[x.titulo,x.detalle,x.area,x.cliente_id?cliName(x.cliente_id):""].join(" ")}); });
  let list = q ? items.filter(i=>i.txt.toLowerCase().includes(q)) : items.filter(i=>i.f.slice(0,7)===mes);
  list.sort((a,b)=> q ? (b.f.localeCompare(a.f)||a.h.localeCompare(b.h)) : (a.f.localeCompare(b.f)||a.h.localeCompare(b.h)));
  const grupos=[]; list.forEach(i=>{ const g=grupos[grupos.length-1]; if(g&&g.f===i.f) g.it.push(i); else grupos.push({f:i.f,it:[i]}); });
  const hechos=list.filter(i=>i.k==="e"?i.o.hecho:i.o.estado==="hecha").length;
  const fila=i=>{ if(i.k==="t"){ const x=i.o, ok=x.estado==="hecha";
      return `<div class="agl-row"><span class="agl-h"></span><a class="agl-t" href="#tarea-${x.id}">${esc(x.titulo)}</a><div class="agl-s"><span class="agl-tag" style="--tc:${tcol("Tarea")}">Tarea</span>${esc([x.asignado?memName(x.asignado):"",x.cliente_id?cliName(x.cliente_id):""].filter(Boolean).join(" · "))}</div></div>`; }
    const e=i.o; return `<div class="agl-row"><span class="agl-h">${esc(i.h)}</span><button type="button" class="agl-t" onclick="formEvento('${e.id}')">${esc(e.titulo)}</button><div class="agl-s"><span class="agl-tag" style="--tc:${tcol(e.tipo)}">${esc(e.tipo)}</span>${esc([e.cliente_id?cliName(e.cliente_id):e.contacto].filter(Boolean).join(" · "))}</div></div>`; };
  const head = S.mobile ? `<div class="m-head"><div><div class="eyebrow">Operación</div><h1>Agenda</h1></div></div>`
    : `<div class="head"><div><div class="eyebrow">Operación</div><h1>Agenda Furor</h1><p>Todo lo agendado queda registrado. Buscá cuándo se hizo algo o repasá el mes.</p></div><div class="acts"><button class="btn pri" onclick="formEvento(null,'${today()}')">${icon("plus")}Agendar</button></div></div>`;
  return `${head}
  <div class="toolbar ag-tb">${agVistaSeg()}<input type="search" id="agQ" placeholder="Buscar: campaña, cliente, reunión…" value="${esc(S.agQ||"")}" oninput="S.agQ=this.value;render()"></div>
  <div class="agl-fil">${AG_FIL.map(([k,l])=>`<button class="${fil===k?"on":""}" onclick="S.agFil='${k}';render()">${l}</button>`).join("")}</div>
  ${q?`<div class="ns-bar"><b>${list.length} resultado${list.length===1?"":"s"} para “${esc(S.agQ.trim())}”</b><span style="flex:1"></span><button class="btn" onclick="S.agQ='';render()">Limpiar</button></div>`
     :`<div class="ns-bar"><button class="btn" onclick="calMove(-1)" aria-label="Mes anterior">‹</button><b style="text-transform:capitalize">${MESES[m]} ${y}</b><button class="btn" onclick="calMove(1)" aria-label="Mes siguiente">›</button>${mes!==t.slice(0,7)?`<button class="btn" onclick="calToday()">Este mes</button>`:""}<span style="flex:1"></span><span class="s">${list.length} en el mes</span></div>`}
  ${grupos.length?`<div class="card agl">${grupos.map(g=>`<div class="agl-dia ${g.f===t?"hoy":""} ${g.f<t?"pasado":""}"><div class="agl-fecha"><b>${parseYmd(g.f).getDate()}</b><span>${q?MES_C[parseYmd(g.f).getMonth()]+" "+g.f.slice(2,4):["dom","lun","mar","mié","jue","vie","sáb"][parseYmd(g.f).getDay()]}</span>${g.f===t?`<i>hoy</i>`:""}</div><div class="agl-items">${g.it.map(fila).join("")}</div></div>`).join("")}</div>`
     :`<div class="card">${emptyMsg(q?"No encontré nada con esa búsqueda.":"No hay nada agendado este mes.","cal")}</div>`}`;
}
const QA_TIPOS=[["Actividad","target"],["Reunión","users"],["Llamada","phone"],["Videollamada","eye"],["Visita","image"],["Tarea","check"]];
function dayPanel(sel, si){
  if(S.qa==="Feriado") S.qa="Actividad";
  const tp=S.qa||"Actividad", conHora=tp!=="Tarea", esF=si.e.some(esFer);
  const ph={Actividad:"Ej: Campaña diciembre, lanzamiento, grabación",Reunión:"Ej: Reunión con Cálido",Llamada:"Ej: Llamar a prospecto de Salta",Videollamada:"Ej: Presentación de propuesta",Tarea:"Ej: Diseñar placas de DG Service",Visita:"Qué se produce (opcional)",Feriado:"Ej: Día de la Soberanía Nacional"}[tp];
  return `<div class="dp-h"><h2>${esc(fmtDayLong(sel))}</h2>${S.mobile||S.tab?`<button class="btn sm ghost" onclick="S.diaSheet=false;render()" aria-label="Cerrar">✕</button>`:""}</div>
  <form class="qadd" onsubmit="quickAdd(event,'${sel}')">
    <div class="qtipos">${QA_TIPOS.map(([t,ic])=>`<button type="button" class="${tp===t?"on":""}" style="--tc:${tcol(t)}" onclick="S.qa='${t}';render();setTimeout(()=>{const i=document.getElementById('qaTit');if(i&&!S.mobile&&!S.tab)i.focus()})">${icon(ic)}${t}</button>`).join("")}<button type="button" class="fer-t ${esF?"on":""}" onclick="toggleFeriado('${sel}')" title="${esF?"Quitar el feriado de este día":"Marcar este día como feriado"}">${icon("cal")}${esF?"Es feriado · quitar":"Feriado"}</button></div>
    ${tp==="Visita"?`<div class="qrow" style="margin-bottom:6px"><select id="qaCli" aria-label="Cliente" onchange="S.qaCli=this.value">${cliOptions(S.qaCli||"").replace("Ninguno / interno","Elegí el cliente…")}</select></div>`:""}
    <div class="qrow"><input type="text" id="qaTit" ${tp==="Visita"?"":"required"} autocomplete="off" placeholder="${esc(ph)}" value="${esc(S.qaTxt||"")}" oninput="S.qaTxt=this.value">
      ${conHora?`<input type="time" id="qaHora" aria-label="Hora" value="${esc(S.qaHora||"")}" oninput="S.qaHora=this.value">`:""}
      <button class="btn pri" id="qaBtn">${icon("plus")}Agregar</button></div>
    <button type="button" class="qmas" onclick="qaMas('${sel}')">Más detalles (cliente, sede, participantes…)</button>
  </form>
  <div class="dp-list">
  ${si.e.length||si.t.length?"":`<div class="empty">Nada para este día todavía.</div>`}
  ${si.e.length?`<div class="list">${si.e.map(e=>evRow(e,S.mobile||S.tab)).join("")}</div>`:""}
  ${si.t.length?`<h3 style="margin:14px 0 4px">Tareas</h3><div class="list">${si.t.slice().sort((a,b)=>(a.estado==="hecha")-(b.estado==="hecha")).map(t=>taskRow(t,S.mobile||S.tab)).join("")}</div>`:""}</div>`;
}
async function toggleFeriado(fecha){
  const ex=S.eventos.filter(e=>esFer(e)&&e.fecha===fecha);
  if(ex.length){
    S.eventos=S.eventos.filter(e=>!ex.includes(e)); render();
    const { error } = await sb.from("eventos").delete().in("id",ex.map(e=>e.id));
    if(error){ S.eventos.push(...ex); render(); toast("No se pudo quitar."); } else toast("Feriado quitado");
    return;
  }
  const { data, error } = await sb.from("eventos").insert({titulo:"Feriado",tipo:"Feriado",fecha,sede:"",participantes:[],creado_por:S.me.id}).select().single();
  if(error){ toast("No se pudo guardar: "+error.message); return; }
  if(data && !Array.isArray(data)) applyChange("eventos",{eventType:"INSERT",new:data});
  toast("Marcado como feriado");
}
function abrirDia(k){
  if(S.f.calSel!==k){ S.qaTxt=""; S.qaHora=""; }
  S.f.calSel=k; if(S.mobile||S.tab){ if(!S.diaSheet) S._sheetAnim=true; S.diaSheet=true; } render();
  if(!S.mobile&&!S.tab) setTimeout(()=>{ const i=document.getElementById("qaTit"); if(i) i.focus(); });
}
function qaMas(fecha){
  const tp=S.qa||"Actividad", tit=S.qaTxt||"";
  if(tp==="Tarea"){ formTarea(null,null,fecha); }
  else { formEvento(null,fecha); const sel=document.getElementById("eTipo"); if(sel){ sel.value=tp; } const ec=document.getElementById("eCli"); if(ec&&S.qaCli) ec.value=S.qaCli; const h=document.getElementById("eHora"); if(h&&S.qaHora) h.value=S.qaHora; }
  const ti=document.getElementById(tp==="Tarea"?"tTit":"eTit"); if(ti&&tit) ti.value=tit;
}
async function quickAdd(e, fecha){
  e.preventDefault();
  const tp=S.qa||"Actividad"; let titulo=(S.qaTxt||"").trim();
  const cliV = tp==="Visita" ? (S.qaCli||"") : "";
  if(tp==="Visita"){ if(!cliV){ toast("Elegí el cliente de la visita"); return; } const cn=cliName(cliV); titulo = titulo ? `Visita ${cn} · ${titulo}` : `Visita a ${cn}`; }
  if(!titulo) return;
  const btn=document.getElementById("qaBtn"); if(btn) btn.disabled=true;
  let res;
  if(tp==="Tarea") res=await sb.from("tareas").insert({titulo,vence:fecha,asignado:S.me.id,prioridad:"media",estado:"pendiente",area:"General",creado_por:S.me.id}).select().single();
  else res=await sb.from("eventos").insert({titulo,tipo:tp,fecha,hora:nz(S.qaHora||""),cliente_id:cliV||null,sede:(cliV&&cli(cliV)?.sede)||S.me.sede||"",participantes:[S.me.id],creado_por:S.me.id}).select().single();
  if(btn) btn.disabled=false;
  if(res.error){ toast("No se pudo guardar: "+res.error.message); return; }
  applyChange(tp==="Tarea"?"tareas":"eventos",{eventType:"INSERT",new:res.data});
  S.qaTxt=""; S.qaHora=""; S.qaCli=""; render(); toast(tp==="Tarea"?"Tarea agregada":tp==="Visita"?"Visita agendada":tp==="Actividad"?"Actividad registrada":"Agendado");
  if(!S.mobile&&!S.tab) setTimeout(()=>{ const i=document.getElementById("qaTit"); if(i) i.focus(); });
}
function calMove(n){ let {y,m}=S.cal; m+=n; if(m<0){m=11;y--;} if(m>11){m=0;y++;} S.cal={y,m}; render(); }
function calToday(){ const d=new Date(); S.cal={y:d.getFullYear(),m:d.getMonth()}; S.f.calSel=today(); render(); }

/* ---------- Calendario de contenido ---------- */
function ctTabs(){
  const pend=S.publicados.filter(porEnviar).length;
  return `<div class="tabs" style="margin-bottom:14px"><button class="${S.ctTab!=="pub"?"on":""}" onclick="S.ctTab='cal';render()">Calendario</button><button class="${S.ctTab==="pub"?"on":""}" onclick="S.ctTab='pub';render()">Links publicados${pend?` <span class="badge">${pend}</span>`:""}</button></div>`;
}
function vContenido(){ return S.ctTab==="pub" ? vPublicadosCont() : vCalendarioCont(); }
const DKEYS_LAB = DKEYS.slice(0,5); // lunes a viernes
function vCalendarioCont(){
  const ws=weekStart(S.weekOff), days=[...Array(5)].map((_,i)=>addDays(ws,i)), t=today();
  let list=pautaClients();
  const late=lateThisWeek();
  const rows=list.map(c=>`<tr><td class="cli"><a href="#cliente-${c.id}" onclick="S.cliTab='pauta'" title="Abrir la ficha de ${esc(c.nombre)}">${esc(c.nombre)}</a></td>
    ${days.map(d=>{
      if(ctFer(c,d)) return `<td class="ctfer ${d===t?"today":""}" title="Feriado"></td>`;
      const exp=expected(c,d).map(f=>pzChip(c,d,f,t)).join("");
      const ents=S.entregas.filter(e=>e.cliente_id===c.id&&e.fecha_pub===d).map(e=>`<button class="chip ent" onclick="formEntrega('${e.id}')" title="${esc(e.estado)}">${esc(e.titulo)}</button>`).join("");
      return `<td class="${d===t?"today":""}" ondragover="pzOver(event,'${c.id}','${d}')" ondragleave="this.classList.remove('drop')" ondrop="pzDrop(event,'${c.id}','${d}')">${exp}${ents}<button class="pz-add" onclick="pzAgregar('${c.id}','${d}')" title="Agregar publicación este día" aria-label="Agregar publicación">+</button></td>`;
    }).join("")}</tr>`).join("");
  return `
  <div class="head"><div><div class="eyebrow">Cuentas</div><h1>Contenido</h1><p>${S.mobile||S.tab||innerWidth<=1250?"Tocá cada pieza para marcarla como publicada. Con ⋯ la pasás a otro día o la quitás.":"Tocá cada pieza para marcarla como publicada. Arrastrala para pasarla a otro día; con ⋯ la quitás y con + agregás una extra."}</p></div>
    <div class="acts"><button class="btn" onclick="S.weekOff--;render()" aria-label="Semana anterior">‹</button><h2 style="min-width:170px;text-align:center">${fmtDate(days[0])} – ${fmtDate(days[4])}</h2><button class="btn" onclick="S.weekOff++;render()" aria-label="Semana siguiente">›</button><button class="btn" onclick="S.weekOff=0;render()">Esta semana</button></div></div>
  ${ctTabs()}<div class="toolbar">
    ${late?`<span class="pill bad">${late} publicaciones atrasadas esta semana</span>`:`<span class="pill ok">Semana al día</span>`}
    <span class="s">Verde: publicado · Rojo: atrasado · Línea punteada: pieza programada${days.some(d=>feriadosDe(d).length)?" · Gris: feriado":""}</span></div>
  ${list.length&&innerWidth<700?ctMobile(list,days,t):list.length?`<div class="week"><table><thead><tr><th>Cuenta</th>${days.map((d,i)=>{ const f=feriadosDe(d); return `<th class="${d===t?"today":""} ${f.length?"ferth":""}">${DIAS[i]} ${parseYmd(d).getDate()}${d===t?`<i class="hoy-tag">Hoy</i>`:""}${f.length?`<span class="pill bad" title="${esc(f.map(x=>x.titulo+(x.sede?" ("+x.sede+")":"")).join(" · "))}">Feriado</span>`:""}</th>`; }).join("")}</tr></thead><tbody>${rows}</tbody></table></div>`
    :`<div class="card"><div class="empty">Ninguna cuenta tiene pauta cargada. Entrá a un cliente → pestaña <b>Pauta</b> y marcá qué se publica cada día.</div></div>`}`;
}
function ctMobile(list,days,t){
  if(S.ctDay==null || !days.includes(S.ctDay)) S.ctDay = days.includes(t) ? t : days[0];
  const d=S.ctDay;
  const strip=`<div class="cdays">${days.map((x,i)=>{ const exp=list.reduce((a,c)=>a+expected(c,x).length,0), done=list.reduce((a,c)=>a+expected(c,x).filter(f=>pubDone(c.id,x,f)).length,0), late=x<t&&done<exp, fer=feriadosDe(x).length;
    return `<button class="${x===d?"on":""} ${x===t?"hoy":""} ${late?"late":""} ${fer?"fer":""}" onclick="S.ctDay='${x}';render()"><span>${DIAS[i]}</span><b>${parseYmd(x).getDate()}</b><i>${exp?done+"/"+exp:"–"}</i></button>`; }).join("")}</div>`;
  const fer=feriadosDe(d);
  const cards=list.map(c=>{ if(ctFer(c,d)) return ""; const exp=expected(c,d); const ents=S.entregas.filter(e=>e.cliente_id===c.id&&e.fecha_pub===d);
    if(!exp.length && !ents.length) return "";
    return `<div class="cday-card"><a href="#cliente-${c.id}" onclick="S.cliTab='pauta'"><b>${esc(c.nombre)}</b></a>
      <div class="cday-chips">${exp.map(f=>pzChip(c,d,f,t,true)).join("")}${ents.map(e=>`<button class="chip ent" onclick="formEntrega('${e.id}')">${esc(e.titulo)}</button>`).join("")}<button class="pz-add" onclick="pzAgregar('${c.id}','${d}')" aria-label="Agregar publicación">+</button></div></div>`; }).join("");
  return `${strip}${fer.length?`<div class="note" style="margin-bottom:10px">${icon("cal")}<span><b>Feriado</b>${fer.some(f=>f.titulo&&f.titulo!=="Feriado")?": "+esc(fer.map(f=>f.titulo).join(" · ")):""}${cards?"":" · No hay nada para publicar."}</span></div>`:""}
    ${cards||(fer.length?"":`<div class="card"><div class="empty">No hay publicaciones para este día.</div></div>`)}`;
}
async function togglePub(cid,fecha,formato){
  const ex=S.publicaciones.find(p=>p.cliente_id===cid&&p.fecha===fecha&&p.formato===formato);
  if(ex){ S.publicaciones=S.publicaciones.filter(p=>p!==ex); render(); await run(sb.from("publicaciones").delete().eq("id",ex.id)); }
  else { const row={cliente_id:cid,fecha,formato,hecho_por:S.me.id}; S.publicaciones.push(Object.assign({id:"tmp"},row)); render(); if(await run(sb.from("publicaciones").insert(row)) && formato!=="Historia") formPublicado(null,cid,fecha,formato,true); }
}

function pzChip(c,d,f,t,mob){
  const done=pubDone(c.id,d,f), isLate=!done&&d<t, ex=esExtra(c,d,f);
  const arr = !mob&&!done ? ` draggable="true" ondragstart="pzDrag(event,'${c.id}','${d}','${f}')" ondragend="pzDragEnd(event)"` : "";
  return `<span class="pzc ${done?"done":isLate?"late":""} ${ex?"extra":""}"><span role="button" tabindex="0" class="chip ${done?"done":isLate?"late":""}"${arr} onclick="togglePub('${c.id}','${d}','${f}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}" title="${done?"Marcar como no publicado":"Marcar como publicado"+(mob?"":" · arrastrala para cambiar de día")}">${mob&&done?icon("ok"):""}${esc(f)}</span>${done?"":`<button class="pz-mv" onclick="pzMover('${c.id}','${d}','${f}')" title="Opciones: pasar a otro día o no hacerla" aria-label="Opciones de ${esc(f)}">⋯</button>`}</span>`;
}
function pzDias(d){ // días hábiles desde hoy hasta 2 semanas
  const out=[]; let x=today(); for(let i=0;out.length<10&&i<20;i++,x=addDays(x,1)){ const w=parseYmd(x).getDay(); if(w>0&&w<6&&x!==d) out.push(x); } return out;
}
const DIA_CORTO=["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const pzBtnDia = (x,fn) => `<button type="button" class="pz-dia" onclick="${fn}">${DIA_CORTO[parseYmd(x).getDay()]} <b>${parseYmd(x).getDate()}</b></button>`;
function pzMover(cid,d,f){
  const c=cli(cid); if(!c) return; const ex=esExtra(c,d,f);
  openModal(`<h2>${esc(f)} · ${esc(c.nombre)}</h2><p class="s" style="margin:-4px 0 12px">Programada para el ${DIA_CORTO[parseYmd(d).getDay()].toLowerCase()} ${parseYmd(d).getDate()}.</p>
    <button type="button" class="btn danger pz-quitar" onclick="pzAplicar('${cid}','${d}','${f}',null)">${ex?"Borrar esta publicación":"No se hace esta vez"}</button>
    <p class="s" style="margin:6px 0 14px">${ex?"Era una publicación extra: se borra de ese día.":"Se quita solo de ese día. La pauta semanal del cliente no cambia."}</p>
    <h3 style="margin:0 0 8px;font-size:13px">O pasala a otro día</h3>
    <div class="pz-dias">${pzDias(d).filter(x=>!ctFer(c,x)).map(x=>pzBtnDia(x,`pzAplicar('${cid}','${d}','${f}','${x}')`)).join("")}</div>
    <label class="f full" style="margin-top:10px" for="pzOtra">Otra fecha<input type="date" id="pzOtra" onchange="if(this.value) pzAplicar('${cid}','${d}','${f}',this.value)"></label>
    <div class="actions pz-act"><div></div><button type="button" class="btn" onclick="closeModal()">Cancelar</button></div>`);
}
/* arrastrar una pieza a otro día (solo dentro de la fila del mismo cliente) */
function pzDrag(e,cid,d,f){ S._pzDrag={cid,d,f}; try{ e.dataTransfer.setData("text/plain",f); e.dataTransfer.effectAllowed="move"; }catch(_){} e.currentTarget.closest(".pzc")?.classList.add("dragging"); }
function pzDragEnd(e){ S._pzDrag=null; e.currentTarget.closest(".pzc")?.classList.remove("dragging"); document.querySelectorAll(".week td.drop").forEach(x=>x.classList.remove("drop")); }
function pzOver(e,cid,d){ const g=S._pzDrag; if(!g||g.cid!==cid||g.d===d) return; e.preventDefault(); try{ e.dataTransfer.dropEffect="move"; }catch(_){} e.currentTarget.classList.add("drop"); }
function pzDrop(e,cid,d){
  e.preventDefault(); e.currentTarget.classList.remove("drop");
  const g=S._pzDrag; S._pzDrag=null; if(!g||g.cid!==cid||g.d===d) return;
  const c=cli(cid); if(c&&expected(c,d).includes(g.f)){ toast("Ese día ya tiene "+g.f); return; }
  pzAplicar(cid,g.d,g.f,d);
}
function pzAgregar(cid,d){
  const c=cli(cid); if(!c) return; const ya=expected(c,d);
  openModal(`<h2>Agregar publicación</h2><p class="s" style="margin:-4px 0 12px">${esc(c.nombre)} · ${DIA_CORTO[parseYmd(d).getDay()].toLowerCase()} ${parseYmd(d).getDate()}. Solo para ese día, no cambia la pauta semanal.</p>
    <div class="pz-dias">${FORMATOS.filter(f=>!ya.includes(f)).map(f=>`<button type="button" class="pz-dia" onclick="pzAplicar('${cid}',null,'${f}','${d}')"><b>${esc(f)}</b></button>`).join("")||`<span class="s">Ya tiene todos los formatos ese día.</span>`}</div>
    <div class="actions pz-act"><div></div><button type="button" class="btn" onclick="closeModal()">Cancelar</button></div>`);
}
/* desde: día original (null si es extra nueva) · hacia: día nuevo (null = se quita) */
async function pzAplicar(cid,desde,f,hacia){
  const c=cli(cid); if(!c) return;
  if(hacia&&ctFer(c,hacia)){ toast("Ese día es feriado. Elegí otro."); return; }
  const prev=c.pauta, p=JSON.parse(JSON.stringify(c.pauta||{})), aj=p.aj=p.aj||{};
  aj.quita=aj.quita||[]; aj.extra=aj.extra||{};
  if(desde){
    if(aj.extra[desde]?.includes(f)){ aj.extra[desde]=aj.extra[desde].filter(x=>x!==f); if(!aj.extra[desde].length) delete aj.extra[desde]; }
    else if(!aj.quita.includes(desde+"|"+f)) aj.quita.push(desde+"|"+f);
  }
  if(hacia){
    const k=hacia+"|"+f;
    if(aj.quita.includes(k)) aj.quita=aj.quita.filter(x=>x!==k); // vuelve a su día original
    else { aj.extra[hacia]=aj.extra[hacia]||[]; if(!aj.extra[hacia].includes(f)) aj.extra[hacia].push(f); }
  }
  const lim=addDays(today(),-45); aj.quita=aj.quita.filter(x=>x.slice(0,10)>=lim); Object.keys(aj.extra).forEach(k=>{ if(k<lim) delete aj.extra[k]; });
  c.pauta=p; closeModal(); render();
  const { error } = await sb.from("clientes").update({pauta:p}).eq("id",cid);
  if(error){ c.pauta=prev; render(); toast("No se pudo guardar."); return; }
  toast(!desde?f+" agregado":!hacia?f+" quitado de ese día":f+" movido al "+DIA_CORTO[parseYmd(hacia).getDay()].toLowerCase()+" "+parseYmd(hacia).getDate());
}

/* ---------- Clientes ---------- */
function vClientes(){
  if(S.cliId){ const c=cli(S.cliId); if(c) return fichaCliente(c); }
  const q=S.f.cliQ.toLowerCase();
  const base=S.clientes.filter(c=>!S.f.cliEstado||c.estado===S.f.cliEstado);
  const tiles=`<div class="sede-tiles"><button class="stile ${!S.f.cliSede?"on":""}" onclick="S.f.cliSede='';render()" style="--sc:var(--brand)"><b>${base.length}</b><span>${S.f.cliEstado?esc(S.f.cliEstado)+"s":"Todos"}</span></button>${SEDES.slice(0,3).map(sd=>`<button class="stile ${S.f.cliSede===sd?"on":""}" onclick="S.f.cliSede=S.f.cliSede==='${sd}'?'':'${sd}';render()" style="--sc:${sedeColor(sd)}"><b>${base.filter(c=>c.sede===sd).length}</b><span>${sd}</span></button>`).join("")}</div>`;
  const list=S.clientes.filter(c=>(!S.f.cliSede||c.sede===S.f.cliSede)&&(!S.f.cliEstado||c.estado===S.f.cliEstado)&&(!q||[c.nombre,c.rubro,c.instagram,c.contacto].join(" ").toLowerCase().includes(q)));
  return `
  <div class="head"><div><div class="eyebrow">Cuentas</div><h1>Clientes</h1><p>Ficha, recursos, entregas y chat de cada cuenta</p></div><button class="btn pri" onclick="formCliente()">${icon("plus")}Nuevo cliente</button></div>
  ${tiles}
  ${(()=>{ const nA=S.clientes.filter(c=>c.estado==="Alta pendiente").length; return nA&&S.f.cliEstado!=="Alta pendiente"?`<button type="button" class="note alta-aviso" onclick="S.f.cliEstado='Alta pendiente';S.f.cliSede='';render()">${icon("file")}<span><b>${nA} ${nA>1?"clientes":"cliente"} en Alta pendiente</b>${(()=>{const l=S.clientes.filter(c=>c.estado==="Alta pendiente"&&altaListo(c)).length; return l?` · ${l} ${l>1?"listos":"listo"} para activar`:"";})()}</span><span class="alta-ir" aria-hidden="true">›</span></button>`:""; })()}
  <div class="toolbar">
    <input type="search" id="cliQ" placeholder="Buscar por nombre, rubro, Instagram…" value="${esc(S.f.cliQ)}" oninput="S.f.cliQ=this.value;render()">
    <select id="cliSede" aria-label="Sede" onchange="S.f.cliSede=this.value;render()"><option value="">Todas las sedes</option>${SEDES.map(s=>`<option ${S.f.cliSede===s?"selected":""}>${s}</option>`).join("")}</select>
    <select id="cliEstado" aria-label="Estado" onchange="S.f.cliEstado=this.value;render()"><option value="">Todos los estados</option>${ESTADOS_CLI.map(s=>`<option ${S.f.cliEstado===s?"selected":""}>${s}</option>`).join("")}</select>
    <span class="pill">${list.length} de ${S.clientes.length}</span></div>
  ${S.mobile&&list.length?`<div class="mcards">${list.map(c=>{ const ents=S.entregas.filter(e=>e.cliente_id===c.id&&e.estado!=="Publicada").length; const un=unread(c.id);
    return `<a class="mcard cli" href="#cliente-${c.id}" style="--sc:${sedeColor(c.sede)}"><div class="mc-top">${cliAv(c)}<b class="cn">${esc(c.nombre)}</b></div>${c.contacto&&c.contacto!==c.nombre?`<div class="titular">${icon("users")}${esc(c.contacto)}${hermanos(c).length?` <span class="pill">${hermanos(c).length+1} negocios</span>`:""}</div>`:""}
    <div class="s">${c.sede?`<span class="sede-dot" style="--sc:${sedeColor(c.sede)}"></span>${esc(c.sede)}`:"Sin sede"}${c.rubro?" · "+esc(c.rubro):""}${c.responsable?" · "+esc(memName(c.responsable)):""}</div>
    ${altaPill(c)?`<div style="margin-top:6px">${altaPill(c)}</div>`:""}${ents||un?`<div style="display:flex;gap:6px;margin-top:6px">${ents?`<span class="pill info">${ents} pieza${ents>1?"s":""}</span>`:""}${un?`<span class="pill bad">${un} mensaje${un===1?"":"s"}</span>`:""}</div>`:""}${estSel(c)}</a>`; }).join("")}</div>`
  :list.length?`<div class="table-wrap"><table class="cli-tbl"><thead><tr><th>Negocio · Titular</th><th>Sede</th><th>Servicio</th><th>Responsable</th><th>Estado</th><th>Pendiente</th></tr></thead><tbody>
  ${list.map(c=>{ const ents=S.entregas.filter(e=>e.cliente_id===c.id&&e.estado!=="Publicada").length; const un=unread(c.id); return `<tr class="click cli-tr" style="--sc:${sedeColor(c.sede)}" onclick="location.hash='cliente-${c.id}'"><td><div class="cli-cell">${cliAv(c)}<div><b class="cn">${esc(c.nombre)}</b>${c.contacto&&c.contacto!==c.nombre?`<div class="titular">${icon("users")}${esc(c.contacto)}${hermanos(c).length?` <span class="pill">${hermanos(c).length+1} negocios</span>`:""}</div>`:c.contacto===c.nombre?`<div class="s" style="color:var(--warn)">Falta el nombre del negocio</div>`:""}${c.rubro?`<div class="s cl-rubro" title="${esc(c.rubro)}">${esc(c.rubro)}</div>`:""}</div></div></td><td>${c.sede?`<span class="sede-dot" style="--sc:${sedeColor(c.sede)}"></span>${esc(c.sede)}`:"—"}</td><td>${esc(c.plan||"—")}</td><td>${esc(c.responsable?memName(c.responsable):"—")}</td><td class="estcell">${estSel(c)}</td><td>${altaPill(c)}${ents?`<span class="pill info">${ents} pieza${ents>1?"s":""}</span> `:""}${un?`<span class="pill bad">${un} mensaje${un===1?"":"s"}</span>`:""}</td></tr>`; }).join("")}
  </tbody></table></div>`:`<div class="card"><div class="empty">${S.clientes.length?"No hay clientes con esos filtros.":"Todavía no hay clientes. Cargá el primero."}</div></div>`}`;
}

/* ---------- Alta de clientes (formulario público con link único) ---------- */
// Mismos campos que el formulario de app/alta/alta.js
const ALTA_CAMPOS = [
  ["El negocio",[["rubro","Qué vende"],["horarios","Días y horarios"],["direccion","Dirección"],["instagram","Instagram"],["web","Web"],["razon","Razón social"],["cuit","CUIT"]]],
  ["Contacto del negocio",[["wa_consultas","WhatsApp para consultas"],["mail","Mail"],["aprueba_nombre","Aprueba contenidos"],["aprueba_wa","WhatsApp de quien aprueba"],["pagos_nombre","Responsable de pagos"],["pagos_wa","WhatsApp de pagos"]]],
  ["Marca",[["logo","Logo"],["colores","Colores"],["drive","Carpeta de fotos y videos"],["referencias","Cuentas de referencia"],["no_mostrar","Lo que no quiere que se muestre"]]],
  ["Objetivos",[["productos","Qué quiere vender más"],["ticket","Ticket promedio"],["cliente_ideal","Cliente ideal"],["competidores","Competidores"],["diferencial","Diferencial"],["presupuesto","Presupuesto mensual de anuncios"],["consultas_hoy","Consultas por mes hoy"],["objetivo","Objetivo a 3 meses"]]],
  ["Últimos detalles",[["meta_cuenta","Tiene cuenta publicitaria de Meta"],["publicidad_antes","Hizo publicidad paga antes"],["experiencia","Cómo le fue"],["fechas","Fechas o promociones importantes"],["comentarios","Comentarios"]]]
];
function altaToken(){ const a=new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a,b=>"ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[b%57]).join(""); }
const altaLink = c => c.alta_token ? new URL("alta/?c="+c.alta_token, location.href.split("#")[0]).href : "";
// Para activar alcanzan formulario + pago. El contrato se registra pero todavía no es obligatorio.
const altaListo = c => !!(c.alta_form_el&&c.alta_pago_el);
const altaN = c => [c.alta_form_el,c.alta_pago_el].filter(Boolean).length;
const altaPill = c => c.estado!=="Alta pendiente" ? "" : altaListo(c) ? `<span class="pill ok">Listo para activar</span> ` : `<span class="pill info">Alta ${altaN(c)}/2</span> `;
const fechaHora = t => { const d=new Date(t); return `${d.getDate()} ${MES_C[d.getMonth()]} · ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
function altaCard(c){
  const link=altaLink(c), listo=altaListo(c);
  const item=(ok,tit,sub,campo)=>`<div class="alta-it ${ok?"ok":""}">${campo?`<button type="button" class="alta-box" role="checkbox" aria-checked="${ok?"true":"false"}" aria-label="${esc(tit)}" onclick="marcarAlta('${c.id}','${campo}')">${ok?icon("ok"):""}</button>`:`<span class="alta-box auto" aria-hidden="true">${ok?icon("ok"):""}</span>`}<div><b>${tit}</b><span class="s">${ok?fechaHora(ok)+" · ":""}${sub}</span></div></div>`;
  return `<section class="card alta-card">
    <div class="alta-head"><h2>${icon("file")}Alta del cliente</h2><span class="pill ${listo?"ok":"info"}">${altaN(c)} de 2</span></div>
    <div class="alta-grid">
      <div class="alta-items">
        ${item(c.alta_form_el,"Formulario completo","se marca solo cuando el cliente lo envía")}
        ${item(c.alta_pago_el,"Pago recibido","lo marca la setter","alta_pago_el")}
        ${item(c.alta_contrato_el,"Contrato firmado (opcional)",c.contrato_firmado_el?"firmado digitalmente":"se tilda solo cuando firma desde el link, o a mano","alta_contrato_el")}
        ${c.alta_form_el||Object.keys(c.alta_respuestas||{}).length?`<button class="btn sm" onclick="verAlta('${c.id}')">${icon("file")}Ver respuestas${c.alta_form_el?"":" (a medias)"}</button>`:""}
      </div>
      <div class="alta-side">
        ${link?`<div class="f" style="margin:0">Link del formulario</div>
        <div class="alta-link"><input type="text" readonly value="${esc(link)}" aria-label="Link del formulario" onclick="this.select()"><button class="btn sm" data-v="${esc(link)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar</button></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${waNumber(c.whatsapp||"")?`<button class="btn sm wa" onclick="enviarAltaWa('${c.id}')">${icon("wa")}Enviar por WhatsApp</button>`:""}<button class="btn sm ghost" onclick="nuevoLinkAlta('${c.id}')">Generar otro link</button></div>
        <p class="s" style="margin:0">Abre solo el formulario de este cliente. No da acceso al portal ni a datos de otros clientes.</p>`
        :`<button class="btn sm pri" onclick="nuevoLinkAlta('${c.id}')">Generar link del formulario</button>`}
      </div>
    </div>
    ${listo?`<div class="alta-listo"><div><b>Listo para activar</b><span class="s">Formulario completo y pago recibido. ${isAdmin()?"":"Lo pasa a Activo Marcelo."}</span></div>${isAdmin()?`<button class="btn pri" onclick="setEstadoCli('${c.id}','Activo')">Pasar a Activo</button>`:""}</div>`:""}
  </section>`;
}
async function marcarAlta(id, campo){
  const c=cli(id); if(!c) return;
  const prev=c[campo], val=prev?null:new Date().toISOString();
  c[campo]=val; render();
  const { error } = await sb.from("clientes").update({[campo]:val}).eq("id",id);
  if(error){ c[campo]=prev; render(); toast("No se pudo guardar."); }
  else if(altaListo(c)) toast(isAdmin()?`${c.nombre} está listo para activar`:`${c.nombre} está listo para activar. Le avisamos a Marcelo.`);
}
async function nuevoLinkAlta(id){
  const c=cli(id); if(!c) return;
  if(c.alta_token&&!confirm("El link anterior va a dejar de funcionar. ¿Generar uno nuevo?")) return;
  const prev=c.alta_token; c.alta_token=altaToken(); render();
  const { error } = await sb.from("clientes").update({alta_token:c.alta_token}).eq("id",id);
  if(error){ c.alta_token=prev; render(); toast("No se pudo generar el link."); } else toast("Link listo para enviar");
}
function enviarAltaWa(id){
  const c=cli(id); if(!c) return;
  const nom=String(c.contacto||"").trim().split(" ")[0];
  const txt=`¡Hola${nom?" "+nom:""}! Bienvenido a Furor Marketing. Para arrancar a trabajar, completá este formulario con los datos de ${c.nombre} (te va a llevar unos 5 minutos):\n${altaLink(c)}`;
  window.open(`https://wa.me/${waNumber(c.whatsapp)}?text=${encodeURIComponent(txt)}`,"_blank","noopener");
}
async function verAlta(id){
  const c=cli(id); if(!c) return;
  const r=c.alta_respuestas||{};
  const val=(k,v)=>{
    if(k==="logo") return v&&v.path?`<button class="btn sm" onclick="bajarAltaArchivo('${c.id}')">${icon("file")}${esc(v.nombre||"Descargar")}</button>`:"";
    if(k==="drive"){ const u=safeUrl(v); return u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(v)}</a>`:esc(v||""); }
    return esc(v||"");
  };
  openModal(`<h2>Formulario de alta · ${esc(c.nombre)}</h2>
    <p class="s" style="margin:-4px 0 14px">${c.alta_form_el?"Enviado el "+fechaHora(c.alta_form_el):"Todavía no lo envió: estas son las respuestas guardadas hasta ahora."}</p>
    ${ALTA_CAMPOS.map(([g,cs])=>{ const filas=cs.map(([k,l])=>{ const h=r[k]!=null&&r[k]!==""&&r[k]!==false?val(k,r[k]):""; return h?`<div><dt>${esc(l)}</dt><dd style="white-space:pre-wrap;overflow-wrap:anywhere">${h}</dd></div>`:""; }).join(""); return filas?`<h3 style="margin:14px 0 6px;font-size:13px;letter-spacing:1px;text-transform:uppercase;color:var(--brand)">${esc(g)}</h3><dl class="ficha">${filas}</dl>`:""; }).join("")}
    <div class="actions"><span></span><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div>`);
}
async function bajarAltaArchivo(id){
  const c=cli(id), f=c&&(c.alta_respuestas||{}).logo; if(!f||!f.path) return;
  const { data, error } = await sb.storage.from("altas").createSignedUrl(f.path, 600, { download:f.nombre||true });
  if(error||!data){ toast("No se pudo abrir el archivo."); return; }
  window.open(data.signedUrl,"_blank","noopener");
}
function cliAv(c){ const ini=String(c.nombre||"?").replace(/[^\p{L}\p{N} ]/gu,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?"; return `<span class="cav" style="--sc:${sedeColor(c.sede)}">${esc(ini)}</span>`; }
function fichaCliente(c){
  const tabs=[["resumen","Ficha"],["contrato","Contrato"],["publicados","Publicados"],["ads","Ads"],["chat","Chat"],["pauta","Pauta"],["agenda","Tareas y agenda"]];
  const un=unread(c.id);
  const body={ads:c=>adsCard(c,true),resumen:tabResumen,publicados:c=>`<div class="toolbar"><button class="btn pri" onclick="formPublicado(null,'${c.id}')">${icon("plus")}Cargar link</button></div>`+pubGroup(c,S.publicados.filter(p=>p.cliente_id===c.id)),chat:()=>chatBox(c.id,true),pauta:tabPauta,agenda:tabAgenda,contrato:c=>window.tabContrato?tabContrato(c):""}[S.cliTab]||tabResumen;
  return `
  <div class="eyebrow" style="margin-bottom:10px"><a href="#clientes" style="text-decoration:none">← Clientes</a></div>
  <div class="cli-hero" style="--sc:${sedeColor(c.sede)}"><div class="ch-main">${cliAv(c)}<div style="min-width:0"><h1>${esc(c.nombre)}</h1>
    <div class="ch-meta">${c.contacto&&c.contacto!==c.nombre?`<span class="titular">${icon("users")}<b>${esc(c.contacto)}</b></span>`:""}${c.sede?`<span class="sede-tag">${esc(c.sede)}</span>`:""}${c.rubro?`<span class="pill ch-rubro" title="${esc(c.rubro)}">${esc(c.rubro)}</span>`:""}${c.plan?`<span class="pill info">${esc(c.plan)}</span>`:""}</div>${hermanos(c).length?`<div class="hermanos">${icon("briefcase")}<span>Otros negocios de ${esc(c.contacto.split(" ")[0])}:</span>${hermanos(c).map(h=>`<a class="pill info" href="#cliente-${h.id}">${esc(h.nombre)}</a>`).join("")}</div>`:""}</div>
    </div>
    <div class="ch-est"><span class="s">Estado</span>${estSel(c)}</div>
    <div class="ch-acts">${cliAcciones(c)}<button class="btn" onclick="formCliente('${c.id}')">${icon("edit")}Editar ficha</button></div></div>
  ${c.estado==="Alta pendiente"?altaCard(c):""}
  <div class="tabs">${tabs.map(([k,l])=>`<button class="${S.cliTab===k?"on":""}" onclick="S.cliTab='${k}';render()">${l}${k==="chat"&&un?` <span class="badge">${un}</span>`:""}</button>`).join("")}</div>
  ${body(c)}`;
}
const dd = x => (x==null||x===""||x==="—") ? `<span class="nodata">—</span>` : esc(x);
function cliAcciones(c){
  const ig=String(c.instagram||"").replace(/^@/,""), wa=waNumber(c.whatsapp||""), drive=(c.recursos||[]).map(r=>safeUrl(r.url)).find(Boolean);
  return [wa?`<a class="btn wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${icon("wa")}WhatsApp</a>`:"",
    ig?`<a class="btn" href="https://instagram.com/${encodeURIComponent(ig)}" target="_blank" rel="noopener">${icon("image")}Instagram</a>`:"",
    drive?`<a class="btn" href="${esc(drive)}" target="_blank" rel="noopener">${icon("file")}Carpeta</a>`:"",
    `<button class="btn" onclick="S.cliTab='chat';render()">${icon("chat")}Chat</button>`].join("");
}
function tabResumen(c){
  const ig=String(c.instagram||"").replace(/^@/,""), rec=c.recursos||[], acc=c.accesos||[], mk=c.marca||{};
  return `${window.CAL?CAL.tarjeta(c):""}<div class="grid g2">
    <section class="card"><h2>${icon("file")}Recursos y carpetas</h2>
      <div class="links">${rec.length?rec.map(r=>{const u=safeUrl(r.url);return u?`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener"><span>${esc(r.nombre||"Link")}</span><span class="s">Abrir ↗</span></a>`:"";}).join(""):`<div class="empty">Sin links. En "Editar ficha" agregá el Drive de creativos, Canva, logos, fotos.</div>`}</div></section>
    <section class="card"><h2>${icon("briefcase")}Datos</h2><dl class="ficha">
      <div><dt>Responsable</dt><dd>${dd(c.responsable?memLabel(c.responsable):"—")}</dd></div>
      <div><dt>Contacto</dt><dd>${dd(c.contacto||"—")}</dd></div>
      ${c.rubro?`<div class="full"><dt>Rubro</dt><dd>${esc(c.rubro)}</dd></div>`:""}
      <div><dt>WhatsApp</dt><dd>${dd(c.whatsapp||"—")}</dd></div>
      <div><dt>Cliente desde</dt><dd>${dd(c.inicio?fmtDate(c.inicio)+" "+c.inicio.slice(0,4):"—")}</dd></div>
      <div><dt>Inversión en ads</dt><dd>${dd(c.inversion||"—")}</dd></div></dl>
      ${c.alta_form_el?`<div style="margin-top:12px"><button class="btn sm" onclick="verAlta('${c.id}')">${icon("file")}Respuestas del formulario de alta</button></div>`:""}</section>
  </div>`;
}
function tabEntregas(c){
  const list=S.entregas.filter(e=>e.cliente_id===c.id).sort((a,b)=>(a.estado==="Publicada")-(b.estado==="Publicada") || String(a.fecha_pub||"9999").localeCompare(String(b.fecha_pub||"9999")));
  return `<div class="toolbar"><button class="btn pri" onclick="formEntrega(null,'${c.id}')">+ Nueva pieza</button><span class="s">Reels, posts, carruseles e historias listos o en proceso</span></div>
  ${list.length?`<div class="ent-grid">${list.map(entCard).join("")}</div>`:`<div class="card"><div class="empty">Sin piezas cargadas para este cliente.</div></div>`}`;
}
function entCard(e){
  const files=e.archivos||[], link=safeUrl(e.link);
  return `<div class="ent-card">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><div class="t">${esc(e.titulo)}</div><div class="s">${esc(e.formato)}${e.fecha_pub?" · sale el "+fmtDate(e.fecha_pub):""}${e.asignado?" · "+esc(memName(e.asignado)):""}</div></div>${entPill(e.estado)}</div>
    <div class="steps">${EST_ENT.map(s=>`<button class="${e.estado===s?"on":""}" onclick="setEstEnt('${e.id}','${s}')">${s}</button>`).join("")}</div>
    ${files.length||link?`<div class="files">${files.map((f,i)=>`<div class="file"><span style="overflow-wrap:anywhere">${esc(f.nombre)} <span class="s">${(f.tam/1048576).toFixed(1)} MB</span></span><button class="btn sm" onclick="downloadFile('${e.id}',${i})">Descargar</button></div>`).join("")}${link?`<div class="file"><span>Link externo</span><a class="btn sm" href="${esc(link)}" target="_blank" rel="noopener">Abrir</a></div>`:""}</div>`:""}
    ${e.copy?`<div class="copy-box">${esc(e.copy)}</div><div><button class="btn sm" data-v="${esc(e.copy)}" onclick="copyText(this.dataset.v)">Copiar copy</button></div>`:""}
    <div style="display:flex;gap:6px;flex-wrap:wrap"><label class="btn sm" style="cursor:pointer">Adjuntar archivo<input type="file" hidden onchange="uploadFiles('${e.id}',this.files)" multiple accept="video/*,image/*,application/pdf"></label><button class="btn sm ghost" onclick="formEntrega('${e.id}')">Editar</button></div>
  </div>`;
}
function tabPauta(c){
  const p=c.pauta||{}, total=DKEYS_LAB.reduce((a,k)=>a+(p[k]||[]).length,0);
  const porFmt=FORMATOS.map(f=>[f,DKEYS_LAB.filter(k=>(p[k]||[]).includes(f)).length]).filter(x=>x[1]);
  return `<section class="card"><h2>${icon("cal")}Pauta de publicación</h2>
    <p class="s" style="margin:0 0 12px">Tocá lo que se publica cada día. <b>Se guarda solo.</b> Con esto se arma el <a href="#contenido">Calendario de contenido</a> de la CM: cuando lo marca como publicado, le pide el link y queda en <b>Publicados</b> para mandárselo al cliente.</p>
    <div class="pauta2">${DKEYS_LAB.map((k,i)=>`<div class="pd ${(p[k]||[]).length?"has":""}"><b>${DIAS[i]}</b>${FORMATOS.map(f=>{ const on=(p[k]||[]).includes(f); return `<button type="button" class="pz-b fmt-${f.toLowerCase()} ${on?"on":""}" aria-pressed="${on}" onclick="togglePauta('${c.id}','${k}','${f}')">${on?icon("ok"):""}${f}</button>`; }).join("")}</div>`).join("")}</div>
    ${total||c.pauta_desde?`<div class="pz-desde">${icon("clock")}<span>Cuenta para el calendario desde</span><input type="date" class="inl" value="${esc(c.pauta_desde||"")}" onchange="setPautaDesde('${c.id}',this.value)">${c.pauta_desde&&c.pauta_desde>today()?`<span class="s">· antes de esa fecha no figura nada como pendiente ni atrasado</span>`:""}</div>`:""}
    <div class="pauta-foot">
      <div class="pz-sum">${total?`<b>${total} ${total>1?"publicaciones":"publicación"} por semana</b><span class="s">${porFmt.map(([f,n])=>n+" "+f.toLowerCase()+(n>1?(f==="Reel"?"s":f==="Historia"?"s":f==="Carrusel"?"es":"s"):"")).join(" · ")}</span>`:`<span class="s">Todavía no hay nada marcado.</span>`}</div>
      ${total?`<button class="btn sm ghost" onclick="limpiarPauta('${c.id}')">Borrar pauta</button>`:""}
      <label class="f" style="flex-direction:row;align-items:center;gap:8px;margin:0">Responsable de la cuenta <select id="pzResp" style="width:auto" onchange="setResponsable('${c.id}',this.value)">${memOptions(c.responsable)}</select></label>
    </div>
  </section>`;
}
async function guardarPautaCli(c, pauta, msg){
  const prev=c.pauta, prevD=c.pauta_desde, data={pauta,actualizado:new Date().toISOString()};
  if(!c.pauta_desde) data.pauta_desde=proxLunes();
  Object.assign(c,data); render();
  const { error } = await sb.from("clientes").update(data).eq("id",c.id);
  if(error){ c.pauta=prev; c.pauta_desde=prevD; render(); toast("No se pudo guardar la pauta."); } else if(msg) toast(msg);
}
function togglePauta(id, d, f){
  const c=cli(id); if(!c) return;
  const pauta={}; DKEYS.forEach(k=>pauta[k]=[...((c.pauta||{})[k]||[])]); if((c.pauta||{}).aj) pauta.aj=c.pauta.aj;
  pauta[d] = pauta[d].includes(f) ? pauta[d].filter(x=>x!==f) : FORMATOS.filter(x=>x===f||pauta[d].includes(x));
  guardarPautaCli(c, pauta);
}
function limpiarPauta(id){ const c=cli(id); if(!c) return; const pauta={}; DKEYS.forEach(k=>pauta[k]=[]); if((c.pauta||{}).aj) pauta.aj=c.pauta.aj; guardarPautaCli(c,pauta,"Pauta borrada"); }
async function setPautaDesde(id, v){
  const c=cli(id); if(!c) return; const prev=c.pauta_desde; c.pauta_desde=v||null; render();
  const { error } = await sb.from("clientes").update({pauta_desde:v||null}).eq("id",id);
  if(error){ c.pauta_desde=prev; render(); toast("No se pudo guardar."); } else toast(v?"La pauta cuenta desde el "+fmtDate(v):"La pauta cuenta desde siempre");
}
async function setResponsable(id, v){
  const c=cli(id); if(!c) return; const prev=c.responsable; c.responsable=v||null;
  const { error } = await sb.from("clientes").update({responsable:v||null,actualizado:new Date().toISOString()}).eq("id",id);
  if(error){ c.responsable=prev; render(); toast("No se pudo guardar."); } else toast(v?"Responsable: "+memName(v):"Sin responsable");
}
function tabAgenda(c){
  const ts=sortTasks(S.tareas.filter(t=>t.cliente_id===c.id&&t.estado!=="hecha"));
  const evs=S.eventos.filter(e=>e.cliente_id===c.id).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha))).slice(0,8);
  return `<div class="grid g2"><section class="card"><h2>Tareas abiertas <button class="btn sm" onclick="formTarea(null,'${c.id}')">+ Tarea</button></h2><div class="list">${ts.length?ts.map(taskRow).join(""):`<div class="empty">Nada pendiente.</div>`}</div></section>
  <section class="card"><h2>Agenda <button class="btn sm" onclick="formEvento(null,null,'${c.id}')">+ Agendar</button></h2><div class="list">${evs.length?evs.map(evRow).join(""):`<div class="empty">Sin reuniones registradas.</div>`}</div></section></div>`;
}

/* ---------- Archivos ---------- */
async function uploadFiles(entId, fileList){
  const e=S.entregas.find(x=>x.id===entId); if(!e||!fileList||!fileList.length) return;
  const files=[...fileList], big=files.find(f=>f.size>MAX_MB*1048576);
  if(big){ toast(`"${big.name}" pesa más de ${MAX_MB} MB. Subilo a Drive y pegá el link en la pieza.`); return; }
  const archivos=(e.archivos||[]).slice();
  for(const f of files){
    toast("Subiendo "+f.name+"…");
    const safe=f.name.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w.-]+/g,"_");
    const path=`${e.cliente_id}/${e.id}/${Date.now()}_${safe}`;
    const { error } = await sb.storage.from("entregas").upload(path, f, { contentType:f.type||undefined, upsert:false });
    if(error){ toast("No se pudo subir "+f.name+": "+error.message); continue; }
    archivos.push({path,nombre:f.name,tipo:f.type,tam:f.size});
  }
  await run(sb.from("entregas").update({archivos,actualizado:new Date().toISOString()}).eq("id",entId),"Archivo adjuntado");
}
async function downloadFile(entId, i){
  const e=S.entregas.find(x=>x.id===entId); const f=e&&(e.archivos||[])[i]; if(!f) return;
  const { data, error } = await sb.storage.from("entregas").createSignedUrl(f.path, 600, { download:f.nombre });
  if(error){ toast("No se pudo descargar."); return; }
  window.open(data.signedUrl, "_blank", "noopener");
}
async function removeFile(entId, i){
  const e=S.entregas.find(x=>x.id===entId); if(!e) return;
  const f=(e.archivos||[])[i]; const archivos=(e.archivos||[]).filter((_,j)=>j!==i);
  if(f) await sb.storage.from("entregas").remove([f.path]);
  if(await run(sb.from("entregas").update({archivos}).eq("id",entId),"Archivo quitado")){ formEntrega(entId); }
}
async function setEstEnt(id, estado){ await run(sb.from("entregas").update({estado,actualizado:new Date().toISOString()}).eq("id",id)); }
async function copyText(v){ try{ await navigator.clipboard.writeText(v); toast("Copiado"); }catch(e){ toast("No se pudo copiar"); } }

/* ---------- Chat ---------- */
const CHAT_F=[["todos","Todos"],["noleidos","No leídos"],["pedidos","Pedidos"],["Tucumán","Tucumán"],["Salta","Salta"],["Santiago del Estero","Santiago"]];
function chatHora(iso){
  if(!iso) return ""; const d=new Date(iso), k=ymd(d), t=today();
  if(k===t) return pad(d.getHours())+":"+pad(d.getMinutes());
  if(k===addDays(t,-1)) return "Ayer";
  if(k>addDays(t,-6)) return ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"][d.getDay()];
  return pad(d.getDate())+"/"+pad(d.getMonth()+1);
}
function vChat(){
  const q=S.f.chatQ.toLowerCase(), f=S.f.chatF||"todos";
  const chs=[{id:"general",n:"General del equipo",sede:""}].concat(S.clientes.filter(c=>c.estado==="Activo").map(c=>({id:c.id,n:c.nombre,sede:c.sede||""})) /* solo clientes activos: con los que se trabaja */);
  const last = id => (S.mensajes.filter(m=>chKey(m)===id).slice(-1)[0]||{}).creado||"";
  const pedCh = id => S.mensajes.some(m=>chKey(m)===id&&m.pedido&&!m.resuelto);
  const cnt={noleidos:chs.filter(c=>unread(c.id)).length, pedidos:chs.filter(c=>pedCh(c.id)).length};
  const pasa = c => f==="todos" || (f==="noleidos"?unread(c.id)>0 : f==="pedidos"?pedCh(c.id) : c.sede===f || c.id==="general");
  const busca = c => !q || c.n.toLowerCase().includes(q) || S.mensajes.some(m=>chKey(m)===c.id&&String(m.texto||"").toLowerCase().includes(q));
  if(!chs.some(c=>c.id===S.chatCh)) S.chatCh="general"; // si el cliente ya no está activo, vuelve al general
  const sorted=chs.filter(c=>pasa(c)&&busca(c)).sort((a,b)=>a.id==="general"?-1:b.id==="general"?1:String(last(b.id)).localeCompare(String(last(a.id))) || a.n.localeCompare(b.n));
  const filtros=`<div class="ch-f">${CHAT_F.map(([k,l])=>`<button type="button" class="${f===k?"on":""}" onclick="S.f.chatF='${k}';render()">${l}${cnt[k]?` <b>${cnt[k]}</b>`:""}</button>`).join("")}</div>`;
  const lista=`<div class="channels"><input type="search" id="chatQ" placeholder="Buscar cliente o mensaje…" value="${esc(S.f.chatQ)}" oninput="S.f.chatQ=this.value;render()">${filtros}<div class="ch-list">${canales(sorted)||`<div class="s" style="padding:16px">No hay chats con ese filtro.</div>`}</div></div>`;
  const ped=openPedidos().length;
  if(S.mobile){
    if(S.chatOpen) return `<div class="chat mthread">${thread(S.chatCh)}</div>`;
    return `<div class="m-head"><div><div class="eyebrow">Operación</div><h1>Chat</h1></div><span class="pill ${ped?"warn":"ok"}">${ped} pedidos abiertos</span></div>
    <div class="chat mlist">${lista}</div>`;
  }
  return `<div class="head"><div><div class="eyebrow">Operación</div><h1>Chat</h1><p>Pedidos y conversaciones del equipo, por cliente o generales</p></div>
    <span class="pill ${ped?"warn":"ok"}">${ped} pedidos abiertos</span></div>
  <div class="chat">${lista}${thread(S.chatCh)}</div>`;
}
function canales(sorted){ return sorted.map(c=>{const u=unread(c.id), g=c.id==="general", lm=S.mensajes.filter(m=>chKey(m)===c.id).slice(-1)[0];
      return `<button class="${S.chatCh===c.id?"on":""} ${g?"ch-gen":""}" onclick="S.chatCh='${c.id}';S.chatOpen=true;render();if(S.mobile)window.scrollTo(0,0)">${g?`<span class="ch-av gen">${icon("users")}</span>`:`<span class="ch-av" style="--sc:${sedeColor(c.sede||"Tucumán")}">${esc(initials(c.n))}</span>`}<span class="ch-txt"><span class="ch-n"><span>${esc(c.n)}</span>${lm?`<small class="${u?"nu":""}">${chatHora(lm.creado)}</small>`:""}</span><span class="ch-l"><span>${lm?esc((lm.autor===S.me.id?"Vos":memName(lm.autor).split(" ")[0])+": "+msgPreview(lm)):"Sin mensajes"}</span>${u?`<span class="badge">${u}</span>`:""}</span></span></button>`;}).join(""); }
function chatBox(ch){ return `<div class="chat solo">${thread(ch)}</div>`; }
function lectoresDe(ch){
  // Quiénes deberían leer este canal
  if(ch.startsWith("t-")){ const t=S.tareas.find(x=>x.id===ch.slice(2)); const ids=new Set([t?.asignado,t?.creado_por,...S.mensajes.filter(m=>m.tarea_id===ch.slice(2)).map(m=>m.autor)]); return [...ids].filter(Boolean); }
  return S.miembros.filter(m=>m.activo&&m.user_id).map(m=>m.id);
}
function ticks(m, ch){
  if(String(m.id).startsWith("tmp")) return `<span class="tk" title="Enviando">🕓</span>`;
  const otros=lectoresDe(ch).filter(id=>id!==m.autor);
  const vieron=otros.filter(id=>vistoHasta(ch,id)>=m.creado);
  const cls = otros.length && vieron.length===otros.length ? "all" : vieron.length ? "some" : "";
  return `<span class="tk ${cls}" title="${vieron.length?"Visto por "+esc(vieron.map(memName).join(", ")):"Enviado"}">${vieron.length?"✓✓":"✓"}</span>`;
}
function attHtml(m){
  const adj=m.adjuntos||[]; if(!adj.length) return "";
  const auds=adj.map((a,i)=>[a,i]).filter(([a])=>/^audio\//.test(a.tipo||""));
  const imgs=adj.map((a,i)=>[a,i]).filter(([a])=>!/^audio\//.test(a.tipo||""));
  return (imgs.length?`<div class="atts">${imgs.map(([a,i])=>`<button type="button" class="att" onclick="verImagen('${m.id}',${i})" aria-label="Ver imagen"><img data-path="${esc(a.path)}" alt="${esc(a.nombre||"Imagen")}"></button>`).join("")}</div>`:"")
   + auds.map(([a])=>{ const pl=AUD.path===a.path; return `<div class="audio ${pl&&AUD.playing?"playing":""}" data-ap="${esc(a.path)}"><button type="button" class="aplay" onclick="toggleAudio(this.parentElement.dataset.ap,${Number(a.dur)||0})" aria-label="Reproducir audio">${pl&&AUD.loading?'<span class="spin"></span>':pl&&AUD.playing?icon("pause"):icon("play")}</button><div class="abar" onclick="seekAudio(event,this.parentElement.dataset.ap)"><div class="afill" style="width:${pl&&AUD.dur?Math.min(100,AUD.t/AUD.dur*100):0}%"></div></div><span class="atime">${fmtDur(pl&&AUD.t?AUD.t:(a.dur||0))}</span></div>`; }).join("");
}
const msgPreview = m => m.texto || (String((m.adjuntos||[])[0]?.tipo||"").startsWith("audio") ? "🎤 Audio" : (m.adjuntos||[]).length ? "📷 Foto" : "");
const fmtDur = sec => { sec=Math.round(sec||0); return Math.floor(sec/60)+":"+pad(sec%60); };
function thread(ch){
  const msgs=S.mensajes.filter(m=>chKey(m)===ch);
  const isTask=ch.startsWith("t-"), isGen=ch==="general";
  const title= isGen ? "General del equipo" : isTask ? "Conversación de la tarea" : cliName(ch);
  let lastDay="", lastAut="", lastT=0, html="";
  const myLast=[...msgs].reverse().find(m=>m.autor===S.me.id);
  msgs.forEach(m=>{
    const d=new Date(m.creado), day=ymd(d);
    if(day!==lastDay){ html+=`<div class="daysep">${day===today()?"Hoy":fmtDayLong(day)}</div>`; lastDay=day; lastAut=""; }
    const me=m.autor===S.me.id, col=memColor(m.autor), nm=memName(m.autor);
    const cont = m.autor===lastAut && (d-lastT)<5*60000;
    lastAut=m.autor; lastT=d;
    const vistoPor = (myLast && m===myLast) ? lectoresDe(ch).filter(id=>id!==m.autor && vistoHasta(ch,id)>=m.creado) : [];
    const orig=m.responde_a?S.mensajes.find(x=>x.id===m.responde_a):null;
    const reac=Object.entries(m.reacciones||{}).filter(([,l])=>(l||[]).length);
    html+=`<div class="mrow ${me?"me":""} ${cont?"cont":""}" id="m-${m.id}">
      ${me?"":`<div class="mav" style="--mc:${col}" title="${esc(nm)}">${cont?"":esc(initials(nm))}</div>`}
      <div class="msg ${me?"me":""} ${m.pedido?"pedido":""} ${m.resuelto?"ok":""}" style="--mc:${col}" onclick="if(matchMedia('(hover:none)').matches&&!event.target.closest('button,a,.audio')){document.querySelectorAll('.mrow.sel').forEach(x=>{if(x!==this.parentElement)x.classList.remove('sel')});this.parentElement.classList.toggle('sel')}">
        ${!me&&!cont?`<div class="who"><b style="color:${col}">${esc(nm)}</b>${mem(m.autor)?` <span>${esc(ROLES[mem(m.autor).rol]||"")}${mem(m.autor).sede?" · "+esc(mem(m.autor).sede):""}</span>`:""}</div>`:""}
        ${(()=>{ const q=orig?`<button type="button" class="mq" onclick="event.stopPropagation();irMsg('${orig.id}')"><b style="color:${me?"inherit":memColor(orig.autor)}">${esc(orig.autor===S.me.id?"Vos":memName(orig.autor).split(" ")[0])}</b><span>${esc(msgPreview(orig).slice(0,90))}</span></button>`:"";
          return m.texto ? `${attHtml(m)}<div class="b">${q}${conMenciones(m.texto)}</div>` : `${q}${attHtml(m)}`; })()}
        ${String(m.id).startsWith("tmp")?"":`<div class="m-acts"><button type="button" onclick="responder('${ch}','${m.id}')" title="Responder" aria-label="Responder">↩</button><button type="button" onclick="reacMenu(event,'${m.id}')" title="Reaccionar" aria-label="Reaccionar">☺</button></div>`}
        ${reac.length?`<div class="reacs">${reac.map(([e,l])=>`<button type="button" class="${l.includes(S.me.id)?"mia":""}" onclick="reaccionar('${m.id}','${e}')" title="${esc(l.map(id=>memName(id).split(" ")[0]).join(", "))}">${e} ${l.length}</button>`).join("")}</div>`:""}
        <div class="meta-m">${pad(d.getHours())}:${pad(d.getMinutes())}${me?" "+ticks(m,ch):""}</div>
        ${m.pedido?`<div class="tag">${m.resuelto?`<span style="color:var(--ok)">✓ Resuelto</span>`:`<span style="color:var(--warn)">Pedido pendiente</span><button class="btn sm ghost" onclick="resolver('${m.id}')">Marcar resuelto</button>`}</div>`:""}
        ${vistoPor.length?`<div class="visto">Visto por ${esc(vistoPor.map(id=>memName(id).split(" ")[0]).join(", "))}</div>`:""}
      </div></div>`;
  });
  const dk="d-"+ch, rec=S.rec&&S.rec.ch===ch;
  const cl=!isGen&&!isTask?cli(ch):null, drive=cl?(cl.recursos||[]).map(r=>safeUrl(r.url)).find(Boolean):null;
  const peds=msgs.filter(m=>m.pedido&&!m.resuelto);
  const sub = isGen ? `${S.miembros.filter(m=>m.activo).length} integrantes` : cl ? [cl.sede,cl.plan].filter(Boolean).join(" · ") : "";
  const rep=(S.reply||{})[ch], repM=rep?S.mensajes.find(x=>x.id===rep):null;
  return `<div class="thread ${isGen?"gen":""}"><div class="top">${S.mobile&&S.view==="chat"?`<button class="btn sm ghost back" onclick="S.chatOpen=false;render()" aria-label="Volver a los chats">‹</button>`:""}${isGen?`<div class="gen-ic">${icon("users")}</div>`:cl?`<span class="ch-av top-av" style="--sc:${sedeColor(cl.sede||"Tucumán")}">${esc(initials(cl.nombre))}</span>`:""}<div style="flex:1;min-width:0"><b>${esc(title)}</b>${sub?`<div class="s">${esc(sub)}</div>`:""}</div>
      ${cl&&S.view==="chat"?`<div class="top-acts">${drive?`<a class="btn sm" href="${esc(drive)}" target="_blank" rel="noopener">${icon("file")}<span>Drive</span></a>`:""}${window.CAL?`<button type="button" class="btn sm" onclick="CAL.abrir('${ch}')">${icon("cal")}<span>Calendario</span></button>`:""}<a class="btn sm" href="#cliente-${ch}">${icon("users")}<span>Ficha</span></a></div>`:""}</div>
    ${peds.length&&!isTask?`<div class="pin-ped"><span>📌</span><b>${peds.length} ${peds.length>1?"pedidos abiertos":"pedido abierto"}:</b><span class="pin-t">${esc((peds[0].texto||msgPreview(peds[0])).slice(0,110))} · ${esc(memName(peds[0].autor).split(" ")[0])}</span><button type="button" onclick="irMsg('${peds[0].id}')">Ver</button></div>`:""}
    <div class="msgs">${html||`<div class="empty" style="align-self:center">${isTask?"Dejá acá las referencias, fotos y comentarios de esta tarea.":"Todavía no hay mensajes. Escribí el primero."}</div>`}</div>
    ${(S.pendAtt[ch]||[]).length?`<div class="pend">${S.pendAtt[ch].map((p,i)=>`<div class="pthumb"><img src="${p.url}" alt=""><button type="button" onclick="quitarAdj('${ch}',${i})" aria-label="Quitar">✕</button></div>`).join("")}</div>`:""}
    ${rec?`<div class="recbar"><span class="dotrec"></span><b>Grabando</b><span id="recT">${fmtDur(S.rec.seg||0)}</span><span style="flex:1"></span><button type="button" class="btn sm ghost" onclick="cancelarAudio()">Cancelar</button><button type="button" class="btn sm pri" onclick="detenerAudio(true)">${icon("send")}Enviar audio</button></div>`
    :`${repM?`<div class="rep-bar"><div><b style="color:${memColor(repM.autor)}">Respondiendo a ${esc(repM.autor===S.me.id?"vos":memName(repM.autor).split(" ")[0])}</b><span>${esc(msgPreview(repM).slice(0,100))}</span></div><button type="button" onclick="responder('${ch}',null)" aria-label="Cancelar respuesta">✕</button></div>`:""}<form class="composer" onsubmit="sendMsg(event,'${ch}')">
      <label class="btn attach" title="Adjuntar fotos" aria-label="Adjuntar fotos">${icon("plus")}<input type="file" hidden accept="image/*" multiple onchange="agregarAdj('${ch}',this.files);this.value=''"></label>
      <textarea id="msg-${ch}" placeholder="${isTask?"Escribí una indicación o pegá una foto…":"Escribí un mensaje… (@ para mencionar)"}" rows="1" oninput="S.drafts['${dk}']=this.value" onpaste="pegarAdj(event,'${ch}')" onkeydown="if(event.key==='Enter'&&!event.shiftKey&&!S.mobile){event.preventDefault();this.form.requestSubmit();}">${esc(S.drafts[dk]||"")}</textarea>
      ${isTask?"":`<button type="button" class="ped-chip ${S.pedido?"on":""}" onclick="S.pedido=!S.pedido;this.classList.toggle('on',S.pedido)" title="Marcar como pedido (queda fijado hasta que se resuelva)">📌<span>Pedido</span></button>`}
      <button type="button" class="btn attach mic" onclick="grabarAudio('${ch}')" title="Grabar audio" aria-label="Grabar audio" ${S.sending?"disabled":""}>${icon("mic")}</button>
      <button class="btn pri" ${S.sending?"disabled":""}>${S.sending?"…":"Enviar"}</button></form>`}</div>`;
}

/* ---------- respuestas, reacciones y menciones ---------- */
function conMenciones(t){ return esc(t).replace(/(^|\s)@([A-Za-zÁÉÍÓÚáéíóúÑñ]{2,})/g,(x,a,n)=>`${a}<span class="mn">@${n}</span>`); }
function responder(ch,id){ S.reply=S.reply||{}; if(id) S.reply[ch]=id; else delete S.reply[ch]; render(); setTimeout(()=>{ const t=document.getElementById("msg-"+ch); if(t&&id) t.focus(); },20); }
function irMsg(id){ const el=document.getElementById("m-"+id); if(!el){ toast("Ese mensaje es más viejo y no está cargado."); return; } el.scrollIntoView({behavior:"smooth",block:"center"}); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),1600); }
const REACS=["👍","❤️","🔥","✅","😂","👀"];
function reacMenu(e,id){
  e.stopPropagation(); document.querySelectorAll(".reac-pop").forEach(x=>x.remove());
  const pop=document.createElement("div"); pop.className="reac-pop";
  pop.innerHTML=REACS.map(r=>`<button type="button">${r}</button>`).join("");
  pop.querySelectorAll("button").forEach((b,i)=>b.onclick=()=>{ pop.remove(); reaccionar(id,REACS[i]); });
  document.body.appendChild(pop);
  const r=e.currentTarget.getBoundingClientRect(), w=pop.offsetWidth;
  pop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left-w/2))+"px"; pop.style.top=Math.max(8,r.top-pop.offsetHeight-6)+"px";
  setTimeout(()=>document.addEventListener("click",()=>pop.remove(),{once:true}),0);
}
async function reaccionar(id,emoji){
  const m=S.mensajes.find(x=>x.id===id); if(!m) return;
  const prev=JSON.parse(JSON.stringify(m.reacciones||{})), l=new Set((m.reacciones||{})[emoji]||[]);
  l.has(S.me.id)?l.delete(S.me.id):l.add(S.me.id);
  m.reacciones=Object.assign({},m.reacciones||{},{[emoji]:[...l]}); if(!l.size) delete m.reacciones[emoji];
  render();
  const { data, error } = await sb.rpc("reaccionar",{p_mensaje:id,p_emoji:emoji});
  if(error){ m.reacciones=prev; render(); toast("No se pudo reaccionar."); return; }
  if(data) m.reacciones=data;
}
/* ---------- Reproductor de audios ---------- */
// Un solo reproductor fuera de la pantalla: los cambios de la app no lo cortan.
const AUD={el:new Audio(),path:null,playing:false,loading:false,t:0,dur:0,blobs:{}};
AUD.el.preload="auto";
AUD.el.addEventListener("timeupdate",()=>{ AUD.t=AUD.el.currentTime; if(isFinite(AUD.el.duration)) AUD.dur=AUD.el.duration; pintarAudio(); });
AUD.el.addEventListener("ended",()=>{ AUD.playing=false; AUD.t=0; pintarAudio(true); });
AUD.el.addEventListener("pause",()=>{ AUD.playing=false; pintarAudio(true); });
AUD.el.addEventListener("play",()=>{ AUD.playing=true; pintarAudio(true); });
AUD.el.addEventListener("error",()=>{ if(AUD.path){ AUD.loading=false; AUD.playing=false; pintarAudio(true); toast("Este audio no se puede reproducir en este dispositivo."); } });
function pintarAudio(full){
  document.querySelectorAll(".audio[data-ap]").forEach(box=>{
    const me=box.dataset.ap===AUD.path;
    if(!me){ if(box.classList.contains("playing")){ box.classList.remove("playing"); box.querySelector(".aplay").innerHTML=icon("play"); box.querySelector(".afill").style.width="0%"; } return; }
    box.classList.toggle("playing",AUD.playing);
    box.querySelector(".afill").style.width=(AUD.dur?Math.min(100,AUD.t/AUD.dur*100):0)+"%";
    box.querySelector(".atime").textContent=fmtDur(AUD.t||AUD.dur);
    if(full) box.querySelector(".aplay").innerHTML = AUD.loading?'<span class="spin"></span>':AUD.playing?icon("pause"):icon("play");
  });
}
async function cargarAudio(path){
  if(AUD.blobs[path]) return AUD.blobs[path];
  const { data, error } = await sb.storage.from("chat").download(path);
  if(error) throw error;
  const url=URL.createObjectURL(data); AUD.blobs[path]=url; return url;
}
async function toggleAudio(path, durHint){
  if(AUD.path===path && !AUD.loading){ if(AUD.playing) AUD.el.pause(); else AUD.el.play().catch(()=>{}); return; }
  AUD.el.pause(); AUD.path=path; AUD.t=0; AUD.dur=durHint||0; AUD.loading=true; pintarAudio(true);
  try{
    const url=await cargarAudio(path);
    if(AUD.path!==path) return;
    AUD.el.src=url; AUD.loading=false;
    await AUD.el.play();
  }catch(e){ AUD.loading=false; AUD.playing=false; pintarAudio(true); if(e?.name!=="AbortError") toast("No se pudo reproducir el audio."); }
}
function seekAudio(ev, path){
  if(AUD.path!==path || !AUD.dur) return;
  const r=ev.currentTarget.getBoundingClientRect(); AUD.el.currentTime=Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))*AUD.dur;
}

/* ---------- Audios ---------- */
let _mr=null, _chunks=[], _recTimer=null, _stream=null;
async function grabarAudio(ch){
  if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){ toast("Este navegador no permite grabar audio."); return; }
  try{ _stream=await navigator.mediaDevices.getUserMedia({audio:true}); }
  catch(e){ toast("Necesitamos permiso para usar el micrófono."); return; }
  const tipo=(esIOS?["audio/mp4","audio/webm;codecs=opus","audio/webm"]:["audio/webm;codecs=opus","audio/webm","audio/ogg","audio/mp4"]).find(t=>MediaRecorder.isTypeSupported(t))||"";
  _mr=new MediaRecorder(_stream, tipo?{mimeType:tipo}:undefined); _chunks=[];
  _mr.ondataavailable=e=>{ if(e.data.size) _chunks.push(e.data); };
  _mr.start(250);
  S.rec={ch,inicio:Date.now(),seg:0,enviar:false}; render();
  _recTimer=setInterval(()=>{ if(!S.rec) return; S.rec.seg=(Date.now()-S.rec.inicio)/1000; const el=$("#recT"); if(el) el.textContent=fmtDur(S.rec.seg); if(S.rec.seg>=300) detenerAudio(true); },500);
}
function _limpiarRec(){ clearInterval(_recTimer); if(_stream) _stream.getTracks().forEach(t=>t.stop()); _stream=null; }
function cancelarAudio(){ if(_mr&&_mr.state!=="inactive"){ _mr.onstop=null; _mr.stop(); } _limpiarRec(); S.rec=null; render(); }
function detenerAudio(enviar){
  if(!_mr||!S.rec) return;
  const ch=S.rec.ch, dur=(Date.now()-S.rec.inicio)/1000;
  _mr.onstop=async ()=>{
    _limpiarRec(); S.rec=null;
    const tipo=(_mr.mimeType||"audio/webm").split(";")[0];
    const blob=new Blob(_chunks,{type:tipo});
    if(!enviar || dur<0.8 || !blob.size){ render(); if(dur<0.8) toast("Mantené la grabación un poco más."); return; }
    let out=blob, outTipo=tipo;
    // AAC (iPhone) se escucha en todos lados; webm/ogg no se escucha en iPhone: lo pasamos a WAV
    if(!/mp4|aac|m4a/.test(tipo)){ try{ out=await aWav(blob); outTipo="audio/wav"; }catch(e){ console.warn("No se pudo convertir a WAV",e); } }
    await enviarAudio(ch, out, outTipo, dur);
  };
  _mr.stop();
}
async function aWav(blob){
  const ab=await blob.arrayBuffer();
  const AC=window.AudioContext||window.webkitAudioContext; const ctx=new AC();
  const buf=await ctx.decodeAudioData(ab); ctx.close&&ctx.close();
  const rate=16000, len=Math.ceil(buf.duration*rate);
  const off=new OfflineAudioContext(1,len,rate); const src=off.createBufferSource(); src.buffer=buf; src.connect(off.destination); src.start();
  const r=await off.startRendering(); const d=r.getChannelData(0);
  const out=new DataView(new ArrayBuffer(44+d.length*2)); const w=(o,s)=>[...s].forEach((c,i)=>out.setUint8(o+i,c.charCodeAt(0)));
  w(0,"RIFF"); out.setUint32(4,36+d.length*2,true); w(8,"WAVE"); w(12,"fmt "); out.setUint32(16,16,true); out.setUint16(20,1,true); out.setUint16(22,1,true);
  out.setUint32(24,rate,true); out.setUint32(28,rate*2,true); out.setUint16(32,2,true); out.setUint16(34,16,true); w(36,"data"); out.setUint32(40,d.length*2,true);
  for(let i=0;i<d.length;i++){ const v=Math.max(-1,Math.min(1,d[i])); out.setInt16(44+i*2, v<0?v*0x8000:v*0x7FFF, true); }
  return new Blob([out],{type:"audio/wav"});
}
async function enviarAudio(ch, blob, tipo, dur){
  const isTask=ch.startsWith("t-");
  S.sending=true; render();
  const ext=tipo.includes("wav")?"wav":tipo.includes("mp4")?"m4a":tipo.includes("ogg")?"ogg":"webm";
  const path=`${ch}/audio_${Date.now()}_${Math.random().toString(36).slice(2,6)}.${ext}`;
  const up=await sb.storage.from("chat").upload(path, blob, {contentType:tipo});
  if(up.error){ S.sending=false; render(); toast("No se pudo enviar el audio: "+up.error.message); return; }
  const row={texto:"",autor:S.me.id,cliente_id:(ch==="general"||isTask)?null:ch,tarea_id:isTask?ch.slice(2):null,pedido:false,adjuntos:[{path,nombre:"Audio",tipo,tam:blob.size,dur:Math.round(dur)}]};
  const tmp=Object.assign({id:"tmp-"+Date.now(),creado:new Date().toISOString(),resuelto:false},row);
  S.mensajes.push(tmp); S.sending=false; render();
  const { data:ins, error } = await sb.from("mensajes").insert(row).select().single();
  if(error){ S.mensajes=S.mensajes.filter(m=>m!==tmp); render(); toast("No se pudo enviar el audio: "+error.message); return; }
  applyChange("mensajes",{eventType:"INSERT",new:ins});
}
async function sendMsg(e, ch){
  e.preventDefault();
  if(S.sending) return;
  const el=document.getElementById("msg-"+ch), txt=el.value.trim(), pend=S.pendAtt[ch]||[];
  if(!txt && !pend.length) return;
  const isTask=ch.startsWith("t-");
  const row={texto:txt,autor:S.me.id,cliente_id:(ch==="general"||isTask)?null:ch,tarea_id:isTask?ch.slice(2):null,pedido:!isTask&&!!S.pedido,adjuntos:[]};
  const rp=(S.reply||{})[ch]; if(rp) row.responde_a=rp;
  S.sending=true; render();
  for(const p of pend){
    try{
      const blob=await comprimirImagen(p.file);
      const path=`${ch}/${Date.now()}_${Math.random().toString(36).slice(2,7)}.${blob.type==="image/png"?"png":blob.type==="image/gif"?"gif":"jpg"}`;
      const up=await sb.storage.from("chat").upload(path, blob, {contentType:blob.type});
      if(up.error) throw up.error;
      row.adjuntos.push({path,nombre:p.file.name,tipo:blob.type,tam:blob.size});
    }catch(err){ toast("No se pudo subir una imagen: "+(err.message||err)); S.sending=false; render(); return; }
  }
  pend.forEach(p=>URL.revokeObjectURL(p.url));
  S.pendAtt[ch]=[]; S.drafts["d-"+ch]=""; S.pedido=false; el.value=""; if(S.reply) delete S.reply[ch];
  const tmp=Object.assign({id:"tmp-"+Date.now(),creado:new Date().toISOString(),resuelto:false},row);
  S.mensajes.push(tmp); S.sending=false; render();
  const { data:ins, error } = await sb.from("mensajes").insert(row).select().single();
  if(error){ S.mensajes=S.mensajes.filter(m=>m!==tmp); S.drafts["d-"+ch]=txt; render(); toast("No se pudo enviar: "+error.message); return; }
  applyChange("mensajes",{eventType:"INSERT",new:ins});
}
/* ---------- Imágenes del chat ---------- */
function agregarAdj(ch, files){
  const imgs=[...(files||[])].filter(f=>/^image\//.test(f.type));
  if(!imgs.length) return;
  const big=imgs.find(f=>f.size>25*1048576); if(big){ toast("La imagen "+big.name+" es demasiado pesada."); return; }
  S.pendAtt[ch]=(S.pendAtt[ch]||[]).concat(imgs.map(f=>({file:f,url:URL.createObjectURL(f)}))).slice(0,10);
  if(ch==="form-tarea") pintarFotosForm(); else render();
}
function pegarAdj(e, ch){
  const files=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));
  if(files.length){ e.preventDefault(); agregarAdj(ch, files); }
}
function quitarAdj(ch,i){ const p=(S.pendAtt[ch]||[])[i]; if(p) URL.revokeObjectURL(p.url); S.pendAtt[ch].splice(i,1); render(); }
async function comprimirImagen(file){
  if(file.type==="image/gif" || file.size<350*1024) return file;
  try{
    const bmp=await createImageBitmap(file);
    const max=1800, k=Math.min(1, max/Math.max(bmp.width,bmp.height));
    const c=document.createElement("canvas"); c.width=Math.round(bmp.width*k); c.height=Math.round(bmp.height*k);
    const ctx=c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(bmp,0,0,c.width,c.height);
    const blob=await new Promise(r=>c.toBlob(r,"image/jpeg",0.86));
    return blob && blob.size<file.size ? blob : file;
  }catch(e){ return file; }
}
const urlCache={};
async function hidratarImagenes(){
  const imgs=[...document.querySelectorAll("img[data-path]:not([src])")];
  if(!imgs.length) return;
  const now=Date.now(), falta=[...new Set(imgs.map(i=>i.dataset.path))].filter(p=>!(urlCache[p]&&urlCache[p].exp>now));
  if(falta.length){
    const { data } = await sb.storage.from("chat").createSignedUrls(falta, 3600);
    (data||[]).forEach(d=>{ if(d.signedUrl) urlCache[d.path]={url:d.signedUrl,exp:now+3300*1000}; });
  }
  document.querySelectorAll("img[data-path]:not([src])").forEach(i=>{ const c=urlCache[i.dataset.path]; if(c) i.src=c.url; });
}
async function verImagen(mid, i){
  const m=S.mensajes.find(x=>x.id===mid); const a=m&&(m.adjuntos||[])[i]; if(!a) return;
  openModal(`<div class="lightbox"><img data-path="${esc(a.path)}" alt="${esc(a.nombre||"Imagen")}"><div class="actions" style="display:flex;justify-content:space-between;gap:8px;margin-top:12px"><span class="s">${esc(memName(m.autor))} · ${esc(a.nombre||"")}</span><div style="display:flex;gap:8px"><button class="btn" onclick="descargarImagen('${mid}',${i})">${icon("download")}Descargar</button><button class="btn pri" onclick="closeModal()">Cerrar</button></div></div></div>`);
  hidratarImagenes();
}
async function descargarImagen(mid,i){
  const m=S.mensajes.find(x=>x.id===mid); const a=m&&(m.adjuntos||[])[i]; if(!a) return;
  const { data, error } = await sb.storage.from("chat").createSignedUrl(a.path, 600, {download:a.nombre||true});
  if(error){ toast("No se pudo descargar."); return; }
  window.location.href=data.signedUrl;
}
async function resolver(id){ await run(sb.from("mensajes").update({resuelto:true}).eq("id",id),"Pedido resuelto"); }

/* ---------- Tareas ---------- */
function tScopeSeg(){
  const ops=[...(isAdmin()?[["semana","Mi semana"]]:[]),["mias","Mías"],["todas","Todas"]];
  return `<div class="seg">${ops.map(([k,l])=>`<button class="${S.f.tScope===k?"on":""}" onclick="S.f.tScope='${k}';render()">${l}</button>`).join("")}</div>`;
}
function vTareas(){
  if(S.tareaId){ const t=S.tareas.find(x=>x.id===S.tareaId); if(t) return vTarea(t); }
  if(isAdmin() && !S._tInit){ S._tInit=true; S.f.tScope="semana"; }
  if(S.f.tScope==="semana" && !isAdmin()) S.f.tScope="todas";
  if(S.f.tScope==="semana") return vMiSemana();
  let list=S.tareas.slice();
  if(S.f.tScope==="mias") list=list.filter(t=>t.asignado===S.me.id);
  if(S.f.tArea) list=list.filter(t=>t.area===S.f.tArea);
  const col=([k,l])=>{ let it=list.filter(t=>t.estado===k); const n=it.length; it = k==="hecha" ? it.sort((a,b)=>String(b.hecha_el||"").localeCompare(String(a.hecha_el||""))).slice(0,20) : sortTasks(it);
    return `<div class="col"><h3>${l}<span class="pill">${n}</span></h3>${it.length?it.map(taskCard).join(""):`<div class="empty">Vacío</div>`}${n>it.length?`<div class="s" style="padding:4px 2px">Se muestran las últimas ${it.length}.</div>`:""}</div>`; };
  if(S.mobile){
    const cols=[["pendiente","Por hacer"],["curso","En curso"],["hecha","Hechas"]];
    let it=list.filter(t=>t.estado===S.tEstM);
    it = S.tEstM==="hecha" ? it.sort((a,b)=>String(b.hecha_el||"").localeCompare(String(a.hecha_el||""))).slice(0,30) : sortTasks(it);
    return `<div class="m-head"><div><div class="eyebrow">Operación</div><h1>Tareas</h1></div></div>
    <div class="m-filters">${tScopeSeg()}
      <select id="tAreaM" aria-label="Área" onchange="S.f.tArea=this.value;render()"><option value="">Todas las áreas</option>${AREAS.map(a=>`<option ${S.f.tArea===a?"selected":""}>${a}</option>`).join("")}</select></div>
    <div class="etabs">${cols.map(([k,l])=>`<button class="${S.tEstM===k?"on":""}" style="--c:${k==="pendiente"?"var(--s-otra)":k==="curso"?"var(--info)":"var(--ok)"}" onclick="S.tEstM='${k}';render()"><span class="dot"></span>${l}<b>${list.filter(t=>t.estado===k).length}</b></button>`).join("")}</div>
    <div>${it.map(taskCard).join("")||`<div class="card">${emptyMsg(S.tEstM==="hecha"?"Todavía no hay tareas terminadas.":"No hay tareas acá.","check")}</div>`}${S.tEstM==="hecha"&&list.filter(t=>t.estado==="hecha").length>it.length?`<div class="s" style="padding:4px 2px">Se muestran las últimas ${it.length}.</div>`:""}</div>`;
  }
  return `<div class="head"><div><div class="eyebrow">Operación</div><h1>Tareas</h1><p>Quién hace qué y para qué cliente</p></div><button class="btn pri" onclick="formTarea()">${icon("plus")}Nueva tarea</button></div>
  <div class="toolbar">${tScopeSeg()}
    <select id="tArea" aria-label="Área" onchange="S.f.tArea=this.value;render()"><option value="">Todas las áreas</option>${AREAS.map(a=>`<option ${S.f.tArea===a?"selected":""}>${a}</option>`).join("")}</select></div>
  <div class="board">${[["pendiente","Por hacer"],["curso","En curso"],["hecha","Hechas"]].map(col).join("")}</div>`;
}
/* ---------- Mi semana (pizarra personal, solo admin) ---------- */
const NS_DIAS=[["lun","Lun"],["mar","Mar"],["mie","Mié"],["jue","Jue"],["vie","Vie"]];
function notasDe(sem,dia){ return S.notas_semana.filter(n=>n.semana===sem&&n.dia===dia&&n.miembro_id===S.me.id&&!n.hecho).sort((a,b)=>(a.orden-b.orden)||String(a.creado).localeCompare(String(b.creado))); }
const nsAlto = e => { e.style.height="auto"; e.style.height=e.scrollHeight+"px"; };
function nsRow(n){
  return `<div class="ns-row">
    <textarea rows="1" id="ns-${n.id}" class="ns-in" oninput="nsAlto(this);nsEdit('${n.id}',this.value)" onchange="nsBlur('${n.id}',this.value)" onkeydown="nsKey(event,'${n.id}','${n.dia}')" aria-label="Nota">${esc(n.texto)}</textarea><button type="button" class="ns-x" onclick="nsBlur('${n.id}','')" title="Borrar" aria-label="Borrar nota">✕</button></div>`;
}
function nsCol(sem,dia,lbl,fecha){
  const t=today(), fer=fecha?feriadosDe(fecha,S.me.sede):[];
  return `<div class="ns-col ${fecha===t?"hoy":""} ${fer.length?"ns-feriado":""} ${dia==="semana"?"ns-sem":""}">
    <div class="ns-h"><b>${lbl}</b>${fecha===t?`<span class="ns-hoy">hoy</span>`:""}${fer.length?`<span class="ns-fer">FERIADO</span>`:""}</div>
    ${notasDe(sem,dia).map(nsRow).join("")}
    <input type="text" id="nsNew-${dia}" class="ns-new" placeholder="+ escribir…" value="${esc((S.nsDraft||{})[sem+dia]||"")}" oninput="(S.nsDraft=S.nsDraft||{})['${sem}${dia}']=this.value" onkeydown="nsNuevo(event,'${dia}')" onblur="nsSoltar(this,'${dia}')" aria-label="Nueva nota">
  </div>`;
}
function vMiSemana(){
  const sem=weekStart(S.nsOff), dias=NS_DIAS.map(([k,l],i)=>[k,l,addDays(sem,i)]);
  const pend=S.notas_semana.filter(n=>n.semana===sem&&!n.hecho&&n.texto.trim()).length;
  const head = S.mobile ? `<div class="m-head"><div><div class="eyebrow">Operación</div><h1>Tareas</h1></div></div><div class="m-filters">${tScopeSeg()}</div>`
    : `<div class="head"><div><div class="eyebrow">Operación</div><h1>Tareas</h1><p>Tu pizarra de la semana. Escribí lo de cada día y borralo con ✕ cuando esté. Solo la ves vos.</p></div></div><div class="toolbar">${tScopeSeg()}</div>`;
  // la pizarra es de cada cuenta: se muestra con qué cuenta estás, para que no se mezclen dispositivos
  const cuenta=`<div class="ns-cuenta">${icon("users")}Pizarra de <b>${esc(S.me.nombre||"")}</b>${S.me.email?` · ${esc(S.me.email)}`:""}</div>`;
  return `${head}${cuenta}
  <div class="ns-bar"><button class="btn" onclick="S.nsOff--;render()" aria-label="Semana anterior">‹</button><b>${fmtDate(sem)} – ${fmtDate(addDays(sem,4))}</b><button class="btn" onclick="S.nsOff++;render()" aria-label="Semana siguiente">›</button>
    ${S.nsOff?`<button class="btn" onclick="S.nsOff=0;render()">Esta semana</button>`:""}<span style="flex:1"></span>
    ${pend?`<button class="btn" onclick="nsPasar('${sem}')">${icon("send")}Pasar lo pendiente a la semana que viene (${pend})</button>`:""}</div>
  <div class="ns-grid">${dias.map(([k,l,f])=>nsCol(sem,k,`${l} ${parseYmd(f).getDate()}`,f)).join("")}</div>
  ${nsCol(sem,"semana","Para esta semana · sin día fijo",null)}`;
}
const nsTimers={};
function nsEdit(id,val){ const n=S.notas_semana.find(x=>x.id===id); if(!n) return; n.texto=val; clearTimeout(nsTimers[id]); nsTimers[id]=setTimeout(()=>{ if(!String(id).startsWith("tmp")) sb.from("notas_semana").update({texto:val}).eq("id",id).then(({error})=>{ if(error) toast("No se pudo guardar la nota."); }); },600); }
async function nsBlur(id,val){ if(val.trim()) return; clearTimeout(nsTimers[id]); S.notas_semana=S.notas_semana.filter(x=>x.id!==id); render(); if(!String(id).startsWith("tmp")) await sb.from("notas_semana").delete().eq("id",id); }
async function nsToggle(id){ const n=S.notas_semana.find(x=>x.id===id); if(!n) return; n.hecho=!n.hecho; render(); const { error } = await sb.from("notas_semana").update({hecho:n.hecho}).eq("id",id); if(error){ n.hecho=!n.hecho; render(); toast("No se pudo guardar."); } }
async function nsCrear(dia,texto,orden){
  const sem=weekStart(S.nsOff), tmp={id:"tmp"+Date.now()+Math.random(),miembro_id:S.me.id,semana:sem,dia,texto,hecho:false,orden,creado:new Date().toISOString()};
  S.notas_semana.push(tmp); render();
  const { data, error } = await sb.from("notas_semana").insert({miembro_id:S.me.id,semana:sem,dia,texto,orden}).select().single();
  S.notas_semana=S.notas_semana.filter(x=>x.id!==tmp.id);
  if(error){ render(); toast("No se pudo guardar la nota."); return null; }
  applyChange("notas_semana",{eventType:"INSERT",new:data}); return data;
}
function nsNuevo(e,dia){
  if(e.key!=="Enter") return; e.preventDefault(); const inp=e.target, txt=inp.value.trim(); if(!txt) return;
  const sem=weekStart(S.nsOff); inp.value=""; if(S.nsDraft) delete S.nsDraft[sem+dia];
  const lista=notasDe(sem,dia); nsCrear(dia,txt,(lista.length?Math.max(...lista.map(n=>n.orden||0)):0)+1);
}
function nsSoltar(inp,dia){
  // al salir del renglón nuevo, si quedó algo escrito lo guarda como nota
  if(!document.body.contains(inp)) return;
  const txt=inp.value.trim(); if(!txt) return;
  setTimeout(()=>{ if(document.activeElement===inp) return; nsNuevo({key:"Enter",preventDefault(){},target:inp},dia); },0);
}
function nsKey(e,id,dia){
  if(e.key==="Enter"){ e.preventDefault(); const nx=document.getElementById("nsNew-"+dia); if(nx) nx.focus(); }
  else if(e.key==="Backspace" && !e.target.value){ e.preventDefault(); nsBlur(id,""); const nx=document.getElementById("nsNew-"+dia); if(nx) setTimeout(()=>{ const n2=document.getElementById("nsNew-"+dia); if(n2) n2.focus(); }); }
}
async function nsPasar(sem){
  const ids=S.notas_semana.filter(n=>n.semana===sem&&!n.hecho&&n.texto.trim()).map(n=>n.id).filter(id=>!String(id).startsWith("tmp")); if(!ids.length) return;
  const nueva=addDays(sem,7); S.notas_semana.forEach(n=>{ if(ids.includes(n.id)) n.semana=nueva; }); render();
  const { error } = await sb.from("notas_semana").update({semana:nueva}).in("id",ids);
  if(error){ toast("No se pudo pasar."); return; } toast(ids.length+(ids.length>1?" notas pasadas":" nota pasada")+" a la semana del "+fmtDate(nueva));
}
const _borrando={};
async function _borrarYa(id){
  const p=_borrando[id]; if(!p) return; clearTimeout(p.timer); delete _borrando[id];
  const paths=S.mensajes.filter(m=>m.tarea_id===id).flatMap(m=>(m.adjuntos||[]).map(a=>a.path)).filter(Boolean);
  const { error } = await sb.from("tareas").delete().eq("id",id);
  if(error){ if(!S.tareas.some(x=>x.id===id)) S.tareas.push(p.t); render(); toast("No se pudo borrar la tarea."); return; }
  S.mensajes=S.mensajes.filter(m=>m.tarea_id!==id);
  if(paths.length) sb.storage.from("chat").remove(paths);
}
function borrarTarea(id){
  const t=S.tareas.find(x=>x.id===id); if(!t||_borrando[id]) return;
  if($("#modal form[onsubmit*='saveTarea']")) closeModal();
  S.tareas=S.tareas.filter(x=>x.id!==id); if(S.tareaId===id) location.hash="tareas"; render();
  _borrando[id]={t,timer:setTimeout(()=>_borrarYa(id),5000)};
  toastAccion("Tarea borrada","Deshacer",()=>{ const p=_borrando[id]; if(!p) return; clearTimeout(p.timer); delete _borrando[id]; if(!S.tareas.some(x=>x.id===id)) S.tareas.push(t); render(); toast("Tarea recuperada"); });
}
// si se cierra o se minimiza la app con un borrado en espera, se borra en ese momento
const _flushBorrados=()=>Object.keys(_borrando).forEach(_borrarYa);
window.addEventListener("pagehide",_flushBorrados);
document.addEventListener("visibilitychange",()=>{ if(document.hidden) _flushBorrados(); });
function taskCard(t){
  const late=t.vence&&t.vence<today()&&t.estado!=="hecha";
  const nCom=S.mensajes.filter(m=>m.tarea_id===t.id).length, nImg=S.mensajes.filter(m=>m.tarea_id===t.id).reduce((a,m)=>a+(m.adjuntos||[]).length,0), un=unread("t-"+t.id);
  return `<div class="task" onclick="if(!event.target.closest('button,a'))location.hash='tarea-${t.id}'"><a class="t" href="#tarea-${t.id}" style="color:inherit;text-decoration:none;display:block">${esc(t.titulo)}</a>
  ${t.detalle?`<div class="s" style="white-space:pre-wrap">${esc(t.detalle.length>140?t.detalle.slice(0,140)+"…":t.detalle)}</div>`:""}
  <div class="meta"><span>${t.asignado?esc(memName(t.asignado)):"Sin responsable"}</span>${t.cliente_id?`<span>· ${esc(cliName(t.cliente_id))}</span>`:""}${t.area?`<span>· ${esc(t.area)}</span>`:""}</div>
  ${nCom?`<div class="meta"><span class="pill ${un?"bad":""}">${icon("chat")}${nCom} mensaje${nCom>1?"s":""}${un?" · "+un+" sin leer":""}</span>${nImg?`<span class="pill">${icon("image")}${nImg}</span>`:""}</div>`:""}
  <div class="acts"><button class="btn sm" onclick="advance('${t.id}')">${t.estado==="hecha"?"Reabrir":t.estado==="curso"?"Terminar":"Empezar"}</button><button class="btn sm ghost ic del-t" onclick="borrarTarea('${t.id}')" title="Borrar tarea" aria-label="Borrar tarea">${icon("trash")}</button></div></div>`;
}
async function tareaHecha(id){
  const t=S.tareas.find(x=>x.id===id); if(!t) return;
  const prev={estado:t.estado,hecha_el:t.hecha_el}, cambio=t.estado==="hecha"?{estado:"pendiente",hecha_el:null}:{estado:"hecha",hecha_el:new Date().toISOString()};
  Object.assign(t,cambio); render();
  if(!await run(sb.from("tareas").update(cambio).eq("id",id), cambio.estado==="hecha"?"Tarea terminada":"Tarea reabierta")){ Object.assign(t,prev); render(); }
}
const _avanzando={};
async function advance(id){
  const t=S.tareas.find(x=>x.id===id); if(!t||_avanzando[id]) return;
  const prev={estado:t.estado,hecha_el:t.hecha_el};
  const nx = t.estado==="pendiente"?"curso":t.estado==="curso"?"hecha":"pendiente";
  const cambio={estado:nx,hecha_el:nx==="hecha"?new Date().toISOString():null};
  Object.assign(t,cambio); _avanzando[id]=true; render();
  const ok=await run(sb.from("tareas").update(cambio).eq("id",id), nx==="hecha"?"Tarea terminada":nx==="curso"?"Tarea en curso":"Tarea reabierta");
  delete _avanzando[id];
  if(!ok){ Object.assign(t,prev); render(); }
}

function vTarea(t){
  const late=t.vence&&t.vence<today()&&t.estado!=="hecha";
  const PR={alta:"Alta",media:"Media",baja:"Baja"}, ES={pendiente:"Por hacer",curso:"En curso",hecha:"Hecha"};
  return `<div class="head"><div><div class="eyebrow"><a href="#tareas" style="text-decoration:none">← Tareas</a></div><h1>${esc(t.titulo)}</h1>
    <p>${esc([t.cliente_id?cliName(t.cliente_id):"", t.area].filter(Boolean).join(" · "))}</p></div>
    <div class="acts"><button class="btn ghost del-t" onclick="borrarTarea('${t.id}')">${icon("trash")}Borrar</button><button class="btn" onclick="formTarea('${t.id}')">${icon("edit")}Editar</button><button class="btn pri" onclick="advance('${t.id}')">${t.estado==="hecha"?"Reabrir":t.estado==="curso"?"Marcar terminada":"Empezar"}</button></div></div>
  <div class="split tarea-det">
    <section class="card" style="padding:0;overflow:hidden">${thread("t-"+t.id)}</section>
    <section class="card t-info"><h2 style="margin-bottom:12px">Detalle</h2><dl class="ficha">
      <div><dt>Estado</dt><dd><span class="pill ${t.estado==="hecha"?"ok":t.estado==="curso"?"info":""}">${ES[t.estado]}</span></dd></div>
      <div><dt>Responsable</dt><dd>${t.asignado?dd(memName(t.asignado)):dd("")}</dd></div>
      <div><dt>Creada por</dt><dd>${t.creado_por?dd(memName(t.creado_por)):dd("")}</dd></div>
      ${t.cliente_id?`<div><dt>Cliente</dt><dd><a href="#cliente-${t.cliente_id}">${esc(cliName(t.cliente_id))}</a></dd></div>`:""}</dl>
      ${t.detalle?`<h3 style="margin:16px 0 6px">Brief</h3><p style="white-space:pre-wrap;margin:0">${esc(t.detalle)}</p>`:""}
    </section></div>`;
}

/* ---------- Notificaciones push ---------- */
const esIPad = /ipad/i.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1); // el iPad se presenta como Mac
const esIOS = esIPad || /iphone|ipod/i.test(navigator.userAgent);
const esInstalada = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function b64ToU8(b64){ const p="=".repeat((4-b64.length%4)%4), s=atob((b64+p).replace(/-/g,"+").replace(/_/g,"/")); return Uint8Array.from([...s].map(c=>c.charCodeAt(0))); }
async function estadoPush(){
  if(!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)){ S.push = esIOS && !esInstalada ? "ios" : "nosoporta"; return; }
  if(Notification.permission==="denied"){ S.push="bloqueada"; return; }
  try{
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(!sub && Notification.permission==="granted"){ try{ sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(CFG.VAPID_PUBLIC)}); }catch(e){} }
    if(sub && Notification.permission==="granted"){
      S.push="on";
      const { error } = await registrarDisp(reg,sub); if(error&&error.code==="42501") S.push="off";
    } else S.push="off";
  }catch(e){ S.push="off"; }
}
async function guardarSub(sub){
  const j=sub.toJSON();
  const disp=(esIPad?"iPad":esIOS?"iPhone":/android/i.test(navigator.userAgent)?"Android":/mac/i.test(navigator.userAgent)?"Mac":/win/i.test(navigator.userAgent)?"Windows":"Otro")+(esInstalada?" · app":" · navegador");
  return sb.from("push_subs").upsert({miembro_id:S.me.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,dispositivo:disp,ultima_vez:new Date().toISOString()},{onConflict:"endpoint"});
}
// Si el dispositivo había quedado registrado con otra cuenta (error de permiso), pide un registro nuevo.
async function registrarDisp(reg,sub){
  const r=await guardarSub(sub); if(!r.error||r.error.code!=="42501") return r;
  await sub.unsubscribe();
  return guardarSub(await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(CFG.VAPID_PUBLIC)}));
}
async function activarNotis(){
  if(S.push==="ios"){ openModal(`<h2>Notificaciones en ${esIPad?"iPad":"iPhone"}</h2><p>En ${esIPad?"iPad":"iPhone"}, las notificaciones funcionan solo si la app está agregada a la pantalla de inicio:</p><ol style="line-height:1.7"><li>Abrí este link en <b>Safari</b>.</li><li>Tocá el botón <b>Compartir</b> (el cuadrado con la flecha).</li><li>Elegí <b>"Agregar a inicio"</b>.</li><li>Abrí la app <b>Furor</b> desde el ícono y tocá de nuevo "Activar notificaciones".</li></ol><div class="form"><div class="actions"><span></span><button class="btn pri" onclick="closeModal()">Entendido</button></div></div>`); return; }
  if(S.push==="bloqueada"){ openModal(`<h2>Notificaciones bloqueadas</h2><p>Bloqueaste las notificaciones para esta app. Para activarlas:</p><ul style="line-height:1.7"><li><b>Android (Chrome):</b> tocá el candado o los tres puntos → Configuración del sitio → Notificaciones → Permitir.</li><li><b>Compu (Chrome):</b> tocá el candado a la izquierda de la dirección → Notificaciones → Permitir.</li></ul><p>Después recargá la página.</p><div class="form"><div class="actions"><span></span><button class="btn pri" onclick="closeModal()">Entendido</button></div></div>`); return; }
  try{
    const perm=await Notification.requestPermission();
    if(perm!=="granted"){ S.push = perm==="denied"?"bloqueada":"off"; render(); toast("No se activaron las notificaciones."); return; }
    const reg=await navigator.serviceWorker.ready;
    let sub=await reg.pushManager.getSubscription();
    if(!sub) sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToU8(CFG.VAPID_PUBLIC)});
    const { error } = await registrarDisp(reg,sub);
    if(error) throw error;
    S.push="on"; render();
    await sb.rpc("probar_notificacion");
    toast("Listo. Te mandamos una notificación de prueba.");
  }catch(e){ console.error(e); toast("No se pudieron activar: "+(e.message||e)); }
}
async function probarNotis(){
  const { error } = await sb.rpc("probar_notificacion");
  toast(error?"No se pudo mandar la prueba. Probá de nuevo.":"Notificación de prueba enviada");
}
async function desactivarNotis(){
  try{
    const reg=await navigator.serviceWorker.ready; const sub=await reg.pushManager.getSubscription();
    if(sub){ await sb.from("push_subs").delete().eq("endpoint",sub.endpoint); await sub.unsubscribe(); }
    S.push="off"; render(); toast("Notificaciones desactivadas en este dispositivo.");
  }catch(e){ toast("No se pudo desactivar."); }
}
function bannerNotis(){
  if(S.push==="on"||S.push==="nosoporta"||!S.push||ls.get("furor-notis-later","")===today()) return "";
  return `<div class="notibar">${icon("bell")}<div style="flex:1"><b>Activá las notificaciones en este ${S.mobile?"celular":"dispositivo"}</b><div class="s">Te avisamos cuando te asignan una tarea, te escriben o te agendan algo.</div></div><button class="btn pri sm" onclick="activarNotis()">Activar</button><button class="btn ghost sm" onclick="ls.set('furor-notis-later',today());render()">Más tarde</button></div>`;
}
if("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", e=>{ if(e.data?.tipo==="ir"){ location.hash=e.data.url; } });

/* ---------- Dirección (módulo privado, se carga a demanda) ---------- */
let _dirCargando=false;
function vDireccion(){
  if(!isAdmin()) return `<div class="card">${emptyMsg("Esta sección es privada.","lock")}</div>`;
  if(window.DIR) return DIR.vista();
  if(!_dirCargando){
    _dirCargando=true;
    const sc=document.createElement("script"); sc.src="direccion.js?v=69"; sc.onload=()=>render();
    sc.onerror=()=>{ _dirCargando=false; toast("No se pudo abrir Dirección. Revisá la conexión."); };
    document.body.appendChild(sc);
  }
  return `<div class="card">${emptyMsg("Abriendo Dirección…","lock")}</div>`;
}

/* ---------- Botón flotante (celular) ---------- */
function renderFab(){
  const f=$("#fab"); if(!f) return;
  const map={inicio:["Agendar","formEvento()"],agenda:["Agendar","formEvento()"],tareas:(S.tareaId||S.f.tScope==="semana")?null:["Nueva tarea","formTarea()"],prospectos:["Nuevo prospecto","formProspecto()"],ads:["Nueva campaña","formCampAds()"],clientes:S.cliId?null:["Nuevo cliente","formCliente()"],contenido:S.ctTab==="pub"?["Cargar link","formPublicado()"]:null,material:null,equipo:isAdmin()?["Sumar integrante","formMiembro()"]:null};
  const a=S.tab&&S.view==="agenda"&&S.agVista!=="lista"?null:map[S.view]; // en tablet, "Agendar" va arriba y no tapa el calendario
  document.body.classList.toggle("has-fab",!!a);
  if(!a){ f.hidden=true; return; }
  f.hidden=false; f.innerHTML=icon("plus")+`<span>${a[0]}</span>`; f.setAttribute("onclick",a[1]); f.setAttribute("aria-label",a[0]);
}
window.matchMedia('(max-width:900px)').addEventListener("change",e=>{ S.mobile=e.matches; medirTab(); render(); });
window.matchMedia('(max-width:1250px)').addEventListener("change",()=>render());
/* Tablet: de 700 px para arriba en pantallas chicas, o táctil hasta 1400 px (iPad acostado) */
function medirTab(){ const w=innerWidth; S.tab = w>=700 && (w<=900 || (w<=1400 && matchMedia("(pointer:coarse)").matches)); document.documentElement.classList.toggle("tab",S.tab); return S.tab; }
medirTab();
let _tmr; window.addEventListener("resize",()=>{ clearTimeout(_tmr); _tmr=setTimeout(()=>{ const a=S.tab, w=S._ancho; S._ancho=innerWidth; if(medirTab()!==a||(S.tab&&w!==innerWidth)) render(); else { ajustarCal(); document.querySelectorAll("#main textarea.ns-in").forEach(nsAlto); } },120); });
/* Agenda en tablet: el mes entero entra en la pantalla; lo que no entra en un día queda como "+N más" */
function ajustarCal(){
  const c=document.querySelector("#main .cal"); if(!c||(S.mobile&&!S.tab)) return;
  const filas=c.querySelectorAll(".day").length/5, cab=c.querySelector(".dow").offsetHeight, nav=S.mobile?($("#bnav").offsetHeight+12):parseFloat(getComputedStyle($("#main")).paddingBottom)||16;
  const libre=innerHeight-(c.getBoundingClientRect().top+scrollY)-nav;
  c.style.height=Math.max(cab+filas*74,libre)+"px"; c.style.gridTemplateRows=`auto repeat(${filas},minmax(0,1fr))`;
  c.querySelectorAll(".day").forEach(d=>{
    const evs=[...d.querySelectorAll(".ev:not(.more)")], extra=+(d.dataset.mas||0); let mas=d.querySelector(".ev.more"), n=extra;
    evs.forEach(e=>e.hidden=false); if(mas&&!extra) { mas.remove(); mas=null; }
    const entra=()=>d.scrollHeight<=d.clientHeight+1;
    for(let i=evs.length-1;i>=0&&!entra();i--){ evs[i].hidden=true; n++; if(!mas){ mas=document.createElement("div"); mas.className="ev more"; d.appendChild(mas); } mas.textContent=`+${n} más`; }
    if(mas&&n) mas.textContent=`+${n} más`;
  });
}

/* ---------- Metas ----------
   Todo sale de Prospectos. La base guarda sola las fechas (trigger prospectos_seguimiento):
   llamada_el, ganado_el, intentos y el próximo seguimiento (a los 3 días).
   Etapa "Llamada" = atendió y hablaron (así lo marca el equipo); eso es lo que suma a la meta. Los que todavía no atendieron siguen en "Contactado": a esos hay que llamar.
   La lista del día usa la misma regla que seguimientos_de() en la base (la del aviso de la mañana). */
const MT_SEDES = SEDES.slice(0,3);
const mtSede = p => MT_SEDES.includes(p.sede)&&p.sede!=="Tucumán" ? p.sede : "Tucumán";
const mtCfg = () => cfg("metas")||{};
const mtDiaDe = ts => ts ? ymd(new Date(ts)) : "";
const mtMesNom = m => MESES[+m.slice(5)-1];
const mtResp = sede => S.miembros.find(m=>m.activo&&m.sede===sede&&m.rol==="setter") || S.miembros.find(m=>m.activo&&m.sede===sede&&m.rol==="admin");
/* La meta de un mes; si no se cargó, sigue la del último mes que tenga */
function mtMeta(mes, sede){
  const M=mtCfg().meses||{}, k=Object.keys(M).filter(x=>x<=mes).sort().pop(); if(!k) return null;
  const s=o=>sede?Number((o||{})[sede]||0):MT_SEDES.reduce((a,x)=>a+Number((o||{})[x]||0),0);
  return {clientes:s(M[k].clientes), llamadas:s(M[k].llamadas)};
}
const mtClis = (mes, sede) => S.prospectos.filter(p=>p.etapa==="Ganado"&&(!sede||mtSede(p)===sede)&&(!mes||String(p.ganado_el||"").slice(0,7)===mes)).sort((a,b)=>String(a.ganado_el||"").localeCompare(String(b.ganado_el||"")));
const mtLlams = (mes, sede) => S.prospectos.filter(p=>(!sede||mtSede(p)===sede)&&String(p.llamada_el||"").slice(0,7)===mes).length;
const mtEvento = p => S.eventos.filter(e=>e.prospecto_id===p.id&&!e.hecho).sort((a,b)=>(a.fecha+(a.hora||"")).localeCompare(b.fecha+(b.hora||"")))[0];
/* Llamada coordinada para hoy (o que quedó sin hacer en los últimos días) */
const mtCita = p => { const e=mtEvento(p), t=today(); return e&&e.tipo==="Llamada"&&e.fecha<=t&&e.fecha>=addDays(t,-4)?e:null; };
const mtALlamar = p => activeProsp(p)&&(p.etapa==="Contactado"||!!mtCita(p));
function mtLista(sede){
  const t=today(), todos=S.prospectos.filter(p=>mtSede(p)===sede);
  const hechos=todos.filter(p=>mtDiaDe(p.ultimo_contacto)===t).sort((a,b)=>String(a.ultimo_contacto).localeCompare(String(b.ultimo_contacto)));
  const rank=p=>({"Pendiente avanzar":1,"Reunión":2,"Llamada":3,"Honorarios enviados":4}[p.etapa]||5), base=p=>new Date(p.ultimo_contacto||p.actualizado).getTime();
  const vence=p=>p.proximo||addDays(mtDiaDe(Math.max(p.ultimo_contacto?new Date(p.ultimo_contacto):0,new Date(p.actualizado))),3);
  // primero las llamadas coordinadas; después se reparte: uno para llamar, uno para escribir; al final los que ya llevan 3 intentos
  const n={}, pend=todos.filter(p=>activeProsp(p)&&mtDiaDe(p.ultimo_contacto)<t&&vence(p)<=t).sort((a,b)=>rank(a)-rank(b)||base(a)-base(b)||(a.id<b.id?-1:1))
    .map(p=>{ const b=mtCita(p)?0:(p.intentos||0)>=3?2:1, g=mtALlamar(p)?0:1, k=b+"-"+g; n[k]=(n[k]||0)+1; return {p,b,g,n:n[k]}; }).sort((x,y)=>x.b-y.b||x.n-y.n||x.g-y.g);
  const tope=(Number(mtCfg().dia)||10)+((S.mExtra||{})[sede]||0), citas=pend.filter(x=>x.b===0).length;
  const ver=pend.slice(0,Math.max(citas,tope-hechos.length,0)).sort((x,y)=>(x.b===0?0:1)-(y.b===0?0:1)||x.g-y.g||x.b-y.b||x.n-y.n).map(x=>x.p);
  return {hechos, ver, total:hechos.length+ver.length, quedan:pend.length-ver.length};
}

/* Mensajes predeterminados: 1°, 2° y último seguimiento de cada etapa. Dirección los cambia desde "Mensajes". */
const MT_MSJ = {
  "Contactado":[
    "Hola {nombre}, ¿cómo está? Soy {setter}, de Furor Marketing.\n\nLe escribo porque nos había consultado por publicidad para su negocio. ¿Le parece si coordinamos una llamada corta y le cuento cómo trabajamos?",
    "Hola {nombre}, ¿cómo le va? Quise comunicarme y no pudimos coincidir.\n\nSi me dice qué día y en qué horario le queda cómodo, me comunico y vemos su caso.",
    "Hola {nombre}, no quiero insistir de más.\n\nSi más adelante quiere trabajar la publicidad de su negocio, me escribe por acá y lo vemos. Que tenga una buena semana."],
  "Honorarios enviados":[
    "Hola {nombre}, ¿cómo está? Le escribo para saber si pudo ver la propuesta que le envié.\n\nSi le parece, coordinamos una llamada corta y le saco las dudas.",
    "Hola {nombre}, ¿cómo le va? ¿Pudo revisar los honorarios?\n\nSi quiere ajustar algo del plan o arrancar de a poco, lo vemos juntos. Dígame cuándo le queda bien que hablemos.",
    "Hola {nombre}, le escribo una última vez por la propuesta.\n\n¿Le gustaría avanzar o lo dejamos para más adelante? Cualquiera de las dos está bien, así me organizo."],
  "Llamada":[
    "Hola {nombre}, ¿cómo está? Gracias por el tiempo en la llamada.\n\n¿Le quedó alguna duda de lo que hablamos? Si le parece, coordinamos una reunión y vemos cómo sería el trabajo para su negocio.",
    "Hola {nombre}, ¿cómo le va? Le escribo para retomar lo que hablamos por teléfono.\n\n¿Qué día le queda cómodo para una reunión corta?",
    "Hola {nombre}, no quiero insistir de más.\n\nSi quiere seguir con lo que hablamos, me escribe y lo coordinamos. Quedo a disposición."],
  "Reunión":[
    "Hola {nombre}, ¿cómo está? Le escribo por la reunión que coordinamos.\n\n¿Seguimos en pie? Si le surge algo, me avisa y la reprogramamos sin problema.",
    "Hola {nombre}, gracias por el tiempo que nos dio.\n\n¿Le quedó alguna duda de lo que hablamos? Si quiere, lo repasamos en una llamada corta.",
    "Hola {nombre}, ¿cómo le va? Quería saber si pudo pensar lo que conversamos en la reunión.\n\nSi quiere avanzar, le paso los pasos para arrancar."],
  "Pendiente avanzar":[
    "Hola {nombre}, ¿cómo está? Le escribo para saber si pudo pensar lo que conversamos.\n\nSi le quedó alguna duda con la inversión o con la forma de trabajo, me dice y lo vemos.",
    "Hola {nombre}, ¿cómo le va? Quería saber cómo sigue con la decisión.\n\nSi le sirve, arrancamos con un plan más chico y lo vamos ajustando según los resultados.",
    "Hola {nombre}, le escribo una última vez por este tema.\n\nSi quiere avanzar, me confirma y le paso los pasos. Y si no es el momento, lo dejamos para más adelante sin problema."]
};
const mtMsjs = et => { const g=(mtCfg().msj||{})[et]; return (MT_MSJ[et]||MT_MSJ["Contactado"]).map((x,i)=>(g&&g[i])||x); };
function mtNombre(n){ // primer nombre prolijo; si lo cargado no es un nombre ("SIN NOMBRE", "Prospecto 3"), se saluda sin nombre
  const w=String(n||"").trim().split(/\s+/)[0]||""; if(/^(sin|prospecto|cliente|consulta)$/i.test(w)||w.length<3||/\d/.test(w)) return "";
  return w[0].toUpperCase()+w.slice(1).toLowerCase();
}
function mtTexto(p){
  const e=(S.mTxt||{})[p.id]; if(e!=null) return e;
  const l=mtMsjs(p.etapa), i=((S.mVar||{})[p.id]??Math.min(p.intentos||0,2))%l.length, nom=mtNombre(p.nombre);
  return fillTpl(nom?l[i]:l[i].replace(/ ?\{nombre\}/g,""),{nombre:nom,negocio:p.negocio||"su negocio",sede:p.sede||"",setter:(S.me.nombre||"").split(" ")[0]});
}
const mtHref = p => "https://wa.me/"+waNumber(p.whatsapp)+"?text="+encodeURIComponent(mtTexto(p));
function mtOtro(id){ const p=S.prospectos.find(x=>x.id===id); S.mVar=S.mVar||{}; S.mVar[id]=((S.mVar[id]??Math.min(p.intentos||0,2))+1)%3; if(S.mTxt) delete S.mTxt[id]; S.mEdit=null; render(); }
function mtEditar(id){ const p=S.prospectos.find(x=>x.id===id); S.mTxt=S.mTxt||{}; S.mTxt[id]=mtTexto(p); S.mEdit=S.mEdit===id?null:id; render(); if(S.mEdit){ const t=$("#mtTxt"); if(t) t.focus(); } }
function mtEscribe(id,el){ S.mTxt[id]=el.value; const a=$("#mtWa"), p=S.prospectos.find(x=>x.id===id); if(a&&p) a.href=mtHref(p); }

/* Ya figura en Clientes: puede faltar pasarlo a "Cliente nuevo" */
function mtYaCli(p){
  const n=norm(p.nombre), g=norm(p.negocio), largo=n.includes(" ");
  return S.clientes.find(c=>c.estado!=="Baja"&&((largo&&(norm(c.contacto)===n||norm(c.nombre)===n))||(g.length>4&&norm(c.nombre)===g)));
}
/* Próximo día hábil a partir de n días */
const mtHabil = n => { let d=addDays(today(),n); while([0,6].includes(parseYmd(d).getDay())||feriadosDe(d,S.me.sede).length) d=addDays(d,1); return d; };

async function mtGuardar(id, data, msg, seguir){
  const p=S.prospectos.find(x=>x.id===id); if(!p||S._mtBusy) return; S._mtBusy=true;
  const prev={etapa:p.etapa,proximo:p.proximo||today(),contactos:p.contactos||0,intentos:p.intentos||0,ultimo_contacto:p.ultimo_contacto,actualizado:p.actualizado,llamada_el:p.llamada_el||null,honorarios_el:p.honorarios_el||null,ganado_el:p.ganado_el||null};
  const ev=mtCita(p);
  const ok=await run(sb.from("prospectos").update(Object.assign({actualizado:new Date().toISOString()},data)).eq("id",id)); S._mtBusy=false; if(!ok) return;
  if(ev) await run(sb.from("eventos").update({hecho:true}).eq("id",ev.id));
  S.mSel=seguir?id:null; S.mEdit=null; if(S.mTxt) delete S.mTxt[id]; if(S.mVar) delete S.mVar[id]; render();
  toastAccion(msg,"Deshacer",async()=>{ if(await run(sb.from("prospectos").update(prev).eq("id",id),"Listo, quedó como estaba")){ if(ev) await run(sb.from("eventos").update({hecho:false}).eq("id",ev.id)); S.mSel=id; render(); } },7000);
}
const mtAhora = () => new Date().toISOString();
function mtEnviado(id){ setTimeout(()=>{ const p=S.prospectos.find(x=>x.id===id); if(p) mtGuardar(id,{contactos:(p.contactos||0)+1,ultimo_contacto:mtAhora(),proximo:mtHabil(3)},"Anotado: "+p.nombre+". Vuelve el "+fmtDate(mtHabil(3))); },80); }
function mtNoAtendio(id){ const p=S.prospectos.find(x=>x.id===id), d=mtHabil(1); mtGuardar(id,{contactos:(p.contactos||0)+1,ultimo_contacto:mtAhora(),proximo:d},"No atendió. Vuelve el "+fmtDate(d)); }
function mtEtapa(id,et){ const p=S.prospectos.find(x=>x.id===id); mtGuardar(id,Object.assign({etapa:et,ultimo_contacto:mtAhora()},["Ganado","Perdido"].includes(et)?{proximo:null}:{proximo:mtHabil(3)}), et==="Ganado"?"¡Cliente nuevo! "+p.nombre:p.nombre+": "+(et==="Perdido"?"no le interesa":etapaL(et))); }
function mtAtendio(id){ const p=S.prospectos.find(x=>x.id===id); mtGuardar(id,{etapa:"Llamada",ultimo_contacto:mtAhora(),proximo:mtHabil(3)},"Llamada sumada. Marcá cómo siguió",true); }
function mtOtroDia(id){
  const p=S.prospectos.find(x=>x.id===id), o=[["Mañana",mtHabil(1)],["En una semana",mtHabil(7)],["En un mes",mtHabil(30)]];
  if(o[0][1]!==addDays(today(),1)) o[0][0]="Próximo día hábil";
  openModal(`<h2>¿Cuándo le escribimos a ${esc(p.nombre)}?</h2><div class="mt-dias">${o.map(([l,d])=>`<button type="button" class="btn" onclick="mtPosponer('${id}','${d}')"><b>${l}</b><span>${esc(fmtDayLong(d))}</span></button>`).join("")}</div>
  <form class="form" onsubmit="event.preventDefault();mtPosponer('${id}',v('mtFec'))"><label class="f full" for="mtFec">Otra fecha<input type="date" id="mtFec" required min="${addDays(today(),1)}"></label><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar fecha</button></div></form>`);
}
function mtPosponer(id,d){ closeModal(); const p=S.prospectos.find(x=>x.id===id); mtGuardar(id,{proximo:d},p.nombre+" vuelve el "+fmtDate(d)); }
function mtLlamada(id){
  const p=S.prospectos.find(x=>x.id===id), ev=mtEvento(p);
  openModal(`<h2>Agendar llamada con ${esc(p.nombre)}</h2><form class="form" onsubmit="mtSaveLlamada(event,'${id}')">
    <label class="f" for="mlF">Día<input type="date" id="mlF" required min="${today()}" value="${ev&&ev.fecha>=today()?ev.fecha:mtHabil(1)}"></label>
    <label class="f" for="mlH">Hora<input type="time" id="mlH" value="${ev?hhmm(ev.hora):""}"></label>
    <label class="check full"><input type="checkbox" id="mlA" checked><span>Cargarla en la Agenda. Suma a la meta cuando atienda.</span></label>
    <div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar llamada</button></div></form>`);
}
async function mtSaveLlamada(e,id){
  e.preventDefault(); const b=e.submitter; if(b) b.disabled=true;
  const p=S.prospectos.find(x=>x.id===id), f=v("mlF"), h=nz(v("mlH")), ag=$("#mlA").checked, ev=mtEvento(p), resp=mtResp(mtSede(p))||S.me;
  if(!await run(sb.from("prospectos").update({proximo:f,ultimo_contacto:mtAhora(),actualizado:mtAhora()}).eq("id",id))){ if(b) b.disabled=false; return; }
  let ok=true;
  if(ag) ok = ev ? await run(sb.from("eventos").update({fecha:f,hora:h}).eq("id",ev.id))
    : await run(sb.from("eventos").insert({titulo:"Llamada: "+p.nombre,tipo:"Llamada",fecha:f,hora:h,sede:mtSede(p),contacto:[p.nombre,p.negocio].filter(Boolean).join(" · "),notas:p.whatsapp?"Número: "+p.whatsapp:"",participantes:[resp.id],prospecto_id:id,creado_por:S.me.id}));
  closeModal(); S.mSel=null; S.mEdit=null; render();
  if(ok) toast(`Llamada con ${p.nombre}: ${fmtDate(f)}${h?" "+hhmm(h):""}`);
}

const mtBar = (n,m,c) => `<div class="mt-bar"><i style="width:${m?Math.min(100,n/m*100):0}%;background:${c||"var(--brand)"}"></i></div>`;
function mtRing(n,m,c){
  const R=53,L=2*Math.PI*R,f=m?Math.min(1,n/m):0;
  return `<div class="mt-ring"><svg viewBox="0 0 118 118" aria-hidden="true"><circle cx="59" cy="59" r="${R}" fill="none" stroke="var(--line)" stroke-width="12"/>${f?`<circle cx="59" cy="59" r="${R}" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${L*f} ${L}" transform="rotate(-90 59 59)"/>`:""}</svg><div><b>${n}${m?"/"+m:""}</b><span>cliente${(m||n)===1?"":"s"}</span></div></div>`;
}
function mtProgreso(mes, sede){
  const cl=mtClis(mes,sede), M=mtMeta(mes,sede), m=M?M.clientes:0, ll=mtLlams(mes,sede), f=m-cl.length, n=Math.max(m,cl.length);
  const prox=!M&&Object.keys(mtCfg().meses||{}).filter(k=>k>mes).sort()[0], pm=prox&&mtMeta(prox,sede);
  const tit = !m ? `${cl.length} cliente${cl.length===1?"":"s"} nuevo${cl.length===1?"":"s"} en ${mtMesNom(mes)}` : f>0 ? `${sede&&sede===S.me.sede?(f===1?"Te falta":"Te faltan"):(f===1?"Falta":"Faltan")} ${f} cliente${f===1?"":"s"} para la meta de ${mtMesNom(mes)}` : `¡Meta de ${mtMesNom(mes)} cumplida! ${cl.length} cliente${cl.length===1?"":"s"}`;
  return `<section class="card mt-prog"><div class="mt-ph"><b>${tit}</b><span><strong>${ll}</strong> ${M&&M.llamadas?"de "+M.llamadas+" ":""}llamada${(M&&M.llamadas||ll)===1?" atendida":"s atendidas"}</span></div>
    ${n&&n<=12?`<div class="mt-circ" style="--n:${n};--p:${n>1?Math.max(0,cl.length-1)/(n-1)*100:0}%">${Array.from({length:n},(_,i)=>cl[i]?`<button type="button" class="ok" title="${esc(cl[i].nombre)}" aria-label="${esc(cl[i].nombre)}" onclick="formProspecto('${cl[i].id}')">${esc(initials(cl[i].nombre))}</button>`:`<i>${i+1}</i>`).join("")}</div>`:n?mtBar(cl.length,m):""}
    ${pm?`<p class="mt-nota">La meta arranca en ${mtMesNom(prox)}: ${pm.clientes} cliente${pm.clientes===1?"":"s"}.</p>`:""}</section>`;
}
function mtClientes(mes, sede){
  const todos=!!S.mTodos, l=mtClis(todos?"":mes,sede).reverse();
  return `<section class="card mt-cl"><div class="mt-clh"><h2>Clientes conseguidos <span class="count">${l.length}</span></h2><div class="mt-cla"><div class="seg"><button class="${todos?"":"on"}" onclick="S.mTodos=false;render()">${esc(mtMesNom(mes)[0].toUpperCase()+mtMesNom(mes).slice(1))}</button><button class="${todos?"on":""}" onclick="S.mTodos=true;render()">Todos</button></div><button class="btn sm" onclick="formProspecto(null,{etapa:'Ganado',sede:'${sede||S.me.sede||""}'})">${icon("plus")}Agregar</button></div></div>
    <div class="list">${l.length?l.map(p=>{ const w=waNumber(p.whatsapp||""); return `<div class="row mt-cr"><div class="avatar" style="background:${sedeColor(mtSede(p))};color:#fff">${esc(initials(p.nombre))}</div><div class="main"><button type="button" class="mt-nom" onclick="formProspecto('${p.id}')">${esc(p.nombre)}</button><div class="s">${esc([p.negocio,sede?"":mtSede(p)].filter(Boolean).join(" · "))||"Sin negocio cargado"}</div></div>
      <button type="button" class="mt-fec" title="Cambiar la fecha" aria-label="Fecha de alta de ${esc(p.nombre)}, tocar para cambiarla" onclick="mtFormFecha('${p.id}')">${p.ganado_el?esc(fmtDate(p.ganado_el)):"Sin fecha"}</button>${w?`<a class="mt-wai" href="https://wa.me/${w}" target="_blank" rel="noopener" aria-label="WhatsApp de ${esc(p.nombre)}">${icon("wa")}</a>`:""}</div>`; }).join(""):emptyMsg(todos?"Todavía no hay clientes.":`Todavía no hay clientes en ${mtMesNom(mes)}. Aparecen solos cuando un prospecto pasa a “Cliente nuevo”.`,"users")}</div></section>`;
}
function mtFormFecha(id){
  const p=S.prospectos.find(x=>x.id===id);
  openModal(`<h2>¿Cuándo se hizo cliente ${esc(p.nombre)}?</h2><form class="form" onsubmit="mtSaveFecha(event,'${id}')"><label class="f full" for="mfF">Fecha<input type="date" id="mfF" required max="${today()}" value="${esc(p.ganado_el||today())}"></label><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></form>`);
}
async function mtSaveFecha(e,id){ e.preventDefault(); if(await run(sb.from("prospectos").update({ganado_el:v("mfF")}).eq("id",id),"Fecha guardada")) closeModal(); }

function vMetas(){
  const mia=MT_SEDES.includes(S.me.sede)?S.me.sede:"", sede=S.mSede||(isAdmin()?"":mia);
  return sede?mtVistaSede(sede):mtVistaTodas();
}
function mtVistaTodas(){
  const hoyM=today().slice(0,7), mes=S.mMes||hoyM, mv=n=>{ const d=parseYmd(mes+"-01"); d.setMonth(d.getMonth()+n); return ymd(d).slice(0,7); };
  const adm=isAdmin(), nm=mtMesNom(mes);
  return `<div class="head mt-head"><div><div class="eyebrow">Equipo</div><h1>Metas</h1></div><div class="acts"><div class="mt-mes"><button class="btn" aria-label="Mes anterior" onclick="S.mMes='${mv(-1)}';render()">‹</button><b>${nm[0].toUpperCase()+nm.slice(1)} ${mes.slice(0,4)}</b><button class="btn" aria-label="Mes siguiente" onclick="S.mMes='${mv(1)}';render()">›</button></div>${adm?`<button class="btn" onclick="mtFormMsj()">${icon("message")}Mensajes</button><button class="btn" onclick="mtFormMeta('${mes}')">${icon("edit")}Editar meta</button>`:""}</div></div>
  ${mtProgreso(mes,"")}
  <div class="mt-sedes">${MT_SEDES.map(s=>{ const c=sedeColor(s), M=mtMeta(mes,s), r=mtResp(s), ll=mtLlams(mes,s), L=mtLista(s), h=S.prospectos.filter(p=>mtSede(p)===s&&p.llamada_el===today()).length, mio=s===S.me.sede;
    return `<section class="card mt-sc"><div class="mt-sh" style="background:${c}"><b>${esc(s)}</b><span>${esc(mio?(S.me.nombre||"").split(" ")[0]:r?(r.nombre||"").split(" ")[0]:"")}</span></div>
     <div class="mt-sr">${mtRing(mtClis(mes,s).length,M?M.clientes:0,c)}<div class="mt-sl"><span>Llamadas atendidas</span><b>${ll}${M&&M.llamadas?`<small> de ${M.llamadas}</small>`:""}</b></div></div>
     ${mes===hoyM?`<div class="mt-hoy"><div><b>Hoy</b><span>${L.total?`${L.hechos.length} de ${L.total} seguimientos`:"Sin seguimientos"}</span></div>${mtBar(L.hechos.length,L.total,c)}<em>${h?h+(h===1?" llamada atendida":" llamadas atendidas"):"Sin llamadas atendidas todavía"}</em></div>`:""}
     <button class="btn ${mio?"pri":""} block" onclick="S.mSede='${s}';S.mSel=null;render();scrollTo(0,0)">${mio?(L.hechos.length?"Seguir con mi lista":"Empezar mi lista"):"Ver su lista"}</button></section>`; }).join("")}</div>
  ${mtClientes(mes,"")}`;
}
function mtEstadoHoy(p){ const t=today(), e=mtEvento(p); return p.etapa==="Ganado"?"Cliente nuevo":p.etapa==="Perdido"?"No le interesa":e&&e.tipo==="Llamada"&&e.fecha>t?"Llamada "+fmtDate(e.fecha):p.llamada_el===t?"Atendió":"Contactado hoy"; }
function mtTag(p){
  const t=today(), ev=mtCita(p);
  if(mtDiaDe(p.ultimo_contacto)===t) return `<span class="pill ok">${mtEstadoHoy(p)}</span>`;
  if(ev) return `<span class="pill info">Llamada ${ev.fecha===t?"hoy":fmtDate(ev.fecha)}${ev.hora?" "+hhmm(ev.hora):""}</span>`;
  const n=Math.max(0,Math.round((parseYmd(t)-parseYmd(mtDiaDe(p.ultimo_contacto||p.actualizado)))/86400000));
  return `<span class="pill warn">${esc(ETAPA_CORTA[p.etapa])}${n?` hace ${n} día${n===1?"":"s"}`:""}</span>`;
}
function mtVistaSede(sede){
  const adm=isAdmin(), mes=today().slice(0,7), L=mtLista(sede), lista=[...L.hechos,...L.ver], p=(S.mSel&&lista.find(x=>x.id===S.mSel))||L.ver[0], i=lista.indexOf(p);
  const r=mtResp(sede);
  const head=`<div class="head mt-head"><div><div class="eyebrow">${adm?`<button type="button" class="mt-volver" onclick="S.mSede=null;S.mSel=null;render();scrollTo(0,0)">← Las tres sedes</button>`:"Equipo"}</div><h1>Metas</h1></div><div class="acts"><span class="pill mt-sede"><span class="sede-dot" style="--sc:${sedeColor(sede)}"></span>${esc(sede)}${adm&&r&&sede!==S.me.sede?" · "+esc((r.nombre||"").split(" ")[0]):""}</span></div></div>`;
  let card;
  if(!p) card=`<section class="card mt-fin">${icon("ok")}<h2>${L.hechos.length?"Lista de hoy terminada":"No hay seguimientos para hoy"}</h2><p>${L.hechos.length?`${L.hechos.length} seguimiento${L.hechos.length===1?"":"s"} hecho${L.hechos.length===1?"":"s"}.`:"Los prospectos vuelven a los 3 días sin respuesta."}</p>${L.quedan?`<button class="btn pri" onclick="S.mExtra=S.mExtra||{};S.mExtra['${sede}']=(S.mExtra['${sede}']||0)+5;render()">Seguir con ${Math.min(5,L.quedan)} más</button>`:`<a class="btn" href="#prospectos">Ver prospectos</a>`}</section>`;
  else {
    const w=waNumber(p.whatsapp||""), ya=mtYaCli(p), act=activeProsp(p), ll=["Contactado","Honorarios enviados"].includes(p.etapa)||!!mtCita(p), hecho=L.hechos.includes(p), B=(ic,l,f)=>`<button type="button" class="btn" onclick="${f}">${ic?icon(ic):""}${l}</button>`, E=(ic,l,et)=>B(ic,l,`mtEtapa('${p.id}','${et}')`);
    const no=E("","No le interesa","Perdido"), si=E("ok","Es cliente","Ganado"), dia=B("clock","Otro día",`mtOtroDia('${p.id}')`), ag=B("cal","Agendar llamada",`mtLlamada('${p.id}')`), hon=E("file","Envié honorarios","Honorarios enviados");
    const at=B("ok","Atendió",`mtAtendio('${p.id}')`), na=B("phone","No atendió",`mtNoAtendio('${p.id}')`);
    const acc={"Contactado":[at,na,ag,hon,dia,no],"Honorarios enviados":[at,na,ag,si,dia,no],"Llamada":[hon,E("users","Pasó a reunión","Reunión"),si,ag,dia,no],"Reunión":[E("clock","Lo está pensando","Pendiente avanzar"),si,dia,no],"Pendiente avanzar":[ag,si,dia,no]}[p.etapa]||[];
    card=`<section class="card mt-card"><div class="mt-pos"><b>Prospecto ${i+1} de ${L.total}</b><div class="mt-pts" aria-hidden="true">${lista.length<=20?lista.map((x,k)=>`<i class="${k===i?"on":k<L.hechos.length?"ok":""}"></i>`).join(""):""}</div></div>
     <div class="mt-quien"><div class="avatar">${esc(initials(p.nombre))}</div><div><button type="button" class="mt-nom" onclick="formProspecto('${p.id}')" title="Ver la ficha">${esc(p.nombre)}</button><span>${esc(p.negocio||"Sin negocio cargado")}</span>${w?`<a class="mt-tel" href="tel:+${w}">${esc(p.whatsapp)}</a>`:""}</div>${mtTag(p)}</div>
     ${p.notas?`<p class="mt-notas">${esc(p.notas)}</p>`:""}
     ${ya&&act?`<div class="mt-aviso">Ya figura en Clientes (${esc(ya.nombre)}, ${esc(ya.estado)}). Si ya cerró, tocá “Es cliente”.</div>`:act&&(p.intentos||0)>=3?`<div class="mt-aviso">Ya probaron ${p.intentos} veces. Si no contesta, pasalo a “No le interesa”.</div>`:""}
     ${act?`${S.mEdit===p.id?`<textarea id="mtTxt" class="mt-edit" aria-label="Mensaje" oninput="mtEscribe('${p.id}',this)">${esc(mtTexto(p))}</textarea><button type="button" class="mt-lk" onclick="mtEditar('${p.id}')">Listo</button>`:`<div class="mt-msj"><div>${esc(mtTexto(p))}</div><span><button type="button" class="mt-lk" onclick="mtOtro('${p.id}')">Otro mensaje</button><button type="button" class="mt-lk" onclick="mtEditar('${p.id}')">Editar</button></span></div>`}
     <div class="mt-env">${w?`${ll?`<a class="btn mt-llamar" href="tel:+${w}">${icon("phone")}Llamar</a>`:""}<a class="btn wa" id="mtWa" href="${esc(mtHref(p))}" target="_blank" rel="noopener" onclick="mtEnviado('${p.id}')">${icon("wa")}Enviar por WhatsApp</a>`:`<button type="button" class="btn" onclick="formProspecto('${p.id}')">${icon("edit")}No tiene número: cargarlo</button>`}</div>
     <div class="mt-acc ${acc.length>4?"seis":""}">${acc.join("")}</div>`:`<div class="mt-aviso">${esc(mtEstadoHoy(p))}. Para cambiarlo, abrí la ficha.</div><button class="btn" onclick="formProspecto('${p.id}')">Abrir ficha</button>`}
     ${hecho&&L.ver.length?`<button type="button" class="btn block mt-sig" onclick="S.mSel=null;S.mEdit=null;render()">Siguiente prospecto</button>`:""}</section>`;
  }
  const li=(x,k)=>{ const hecho=k<L.hechos.length, lla=mtALlamar(x); return `<button type="button" class="mt-li ${x===p?"on":""} ${hecho?"ok":""}" ${x===p?'aria-current="true"':""} onclick="S.mSel='${x.id}';S.mEdit=null;render();if(S.mobile)document.querySelector('.mt-card')?.scrollIntoView({block:'start',behavior:'smooth'})"><i>${hecho?icon("ok"):lla?icon("phone"):""}</i><b>${esc(x.nombre)}</b><span>${esc(hecho?mtEstadoHoy(x):lla?"Llamar":ETAPA_CORTA[x.etapa])}</span></button>`; };
  return `${head}${mtProgreso(mes,sede)}
  <div class="mt-dos">${card}<section class="card mt-lista"><h2>Lista de hoy <span class="count">${L.hechos.length} de ${L.total}</span></h2>${lista.length?lista.map(li).join(""):`<p class="s">Sin seguimientos por ahora.</p>`}</section></div>
  ${mtClientes(mes,sede)}`;
}

function mtFormMeta(mes){
  const M=mtCfg().meses||{}, k=Object.keys(M).filter(x=>x<=mes).sort().pop(), m=M[k]||{}, nm=mtMesNom(mes);
  openModal(`<h2>Meta de ${nm} ${mes.slice(0,4)}</h2><form onsubmit="mtSaveMeta(event,'${mes}')"><div class="mt-tab"><span></span><b>Clientes</b><b>Llamadas atendidas</b>${MT_SEDES.map((s,i)=>`<span><span class="sede-dot" style="--sc:${sedeColor(s)}"></span>${esc(s)}</span><input type="number" inputmode="numeric" min="0" max="99" id="mmC${i}" aria-label="Clientes ${esc(s)}" value="${Number((m.clientes||{})[s]||0)}"><input type="number" inputmode="numeric" min="0" max="999" id="mmL${i}" aria-label="Llamadas ${esc(s)}" value="${Number((m.llamadas||{})[s]||0)}">`).join("")}<span>Seguimientos por día, cada uno</span><input type="number" inputmode="numeric" min="1" max="50" id="mmD" aria-label="Seguimientos por día" value="${Number(mtCfg().dia)||10}"><span></span></div>
    <p class="s">Los meses siguientes siguen con esta meta hasta que la cambies.</p><div class="form"><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar meta</button></div></div></form>`);
}
const mtSaveCfg = (cambio,msg) => { const x=JSON.parse(JSON.stringify(mtCfg())); cambio(x); return run(sb.from("config").upsert({clave:"metas",valor:x,actualizado:new Date().toISOString()}),msg); };
async function mtSaveMeta(e,mes){
  e.preventDefault(); const n=id=>Math.max(0,parseInt(v(id),10)||0), o=q=>Object.fromEntries(MT_SEDES.map((s,i)=>[s,n(q+i)]));
  if(await mtSaveCfg(x=>{ x.dia=Math.max(1,n("mmD")); x.meses=x.meses||{}; x.meses[mes]={clientes:o("mmC"),llamadas:o("mmL")}; },"Meta guardada")) closeModal();
}
function mtFormMsj(et){
  et=et||"Contactado"; const l=mtMsjs(et);
  openModal(`<h2>Mensajes de seguimiento</h2><form class="form" onsubmit="mtSaveMsj(event,'${et}')"><label class="f full" for="mgE">Etapa del prospecto<select id="mgE" onchange="mtFormMsj(this.value)">${Object.keys(MT_MSJ).map(x=>`<option ${x===et?"selected":""}>${x}</option>`).join("")}</select></label>
    ${["Primer seguimiento","Segundo seguimiento","Último seguimiento"].map((t,i)=>`<label class="f full" for="mg${i}">${t}<textarea id="mg${i}" style="min-height:120px" required>${esc(l[i])}</textarea></label>`).join("")}
    <p class="full s" style="margin:0"><b>{nombre}</b>, <b>{negocio}</b> y <b>{setter}</b> (quien lo manda) se completan solos.</p>
    <div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar mensajes</button></div></form>`);
}
async function mtSaveMsj(e,et){ e.preventDefault(); const l=[0,1,2].map(i=>$("#mg"+i).value.trim()); if(await mtSaveCfg(x=>{ x.msj=x.msj||{}; x.msj[et]=l; },"Mensajes guardados")) closeModal(); }
/* Resumen chico para Inicio */
function mtInicio(){
  const mes=today().slice(0,7), sede=MT_SEDES.includes(S.me.sede)?S.me.sede:"", g=isAdmin()?"":sede, M=mtMeta(mes,g), n=mtClis(mes,g).length, L=sede?mtLista(sede):null;
  return `<section class="card">${cardH("Metas",`<a href="#metas">Ver metas →</a>`)}<div class="mt-ini"><div><b>${n}${M&&M.clientes?` de ${M.clientes}`:""}</b><span>cliente${(M&&M.clientes||n)===1?"":"s"} en ${mtMesNom(mes)}</span></div>${M&&M.clientes?mtBar(n,M.clientes):""}
    ${L?(feriadosDe(today(),sede).length&&!L.hechos.length?`<p class="s">Hoy es feriado. Los seguimientos vuelven el próximo día hábil.</p>`:L.ver.length?`<a class="btn pri block" href="#metas-hoy">Seguimientos de hoy: ${L.hechos.length} de ${L.total}</a>`:`<p class="s">${L.hechos.length?"Seguimientos de hoy terminados.":"Sin seguimientos para hoy."}</p>`):""}</div></section>`;
}

/* ---------- Equipo ---------- */
function avisoEstado(mid){
  if(!S.pushEq){ if(!S._pushEqPidiendo){ S._pushEqPidiendo=true; sb.rpc("estado_push_equipo").then(({data})=>{ S.pushEq=data||[]; S._pushEqPidiendo=false; renderSoon(); }); } return "Notificaciones: …"; }
  const l=S.pushEq.filter(x=>x.miembro_id===mid);
  if(!l.length) return `🔕 <b>No activó las notificaciones</b>`;
  return "🔔 "+l.map(x=>`${esc(x.dispositivo||"Dispositivo")} · abrió la app ${x.ultima_vez?fmtDate(String(x.ultima_vez).slice(0,10)):"—"}`).join(" · ");
}
async function probarA(mid){
  const { error } = await sb.rpc("probar_notif_miembro",{mid});
  toast(error?"No se pudo mandar: "+error.message:"Le mandamos un aviso de prueba a "+(mem(mid)?.nombre||"").split(" ")[0]+". Preguntale si le llegó.");
}
function vEquipo(){
  const list=S.miembros.slice().sort((a,b)=>(b.activo-a.activo)||String(a.nombre).localeCompare(String(b.nombre)));
  return `<div class="head"><div><div class="eyebrow">Equipo</div><h1>Equipo</h1><p>Quién es quién y qué tiene cada uno en curso</p></div>${isAdmin()?`<button class="btn pri" onclick="formMiembro()">${icon("plus")}Sumar integrante</button>`:""}</div>
  <section class="card" style="margin-bottom:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap">${icon("bell")}<div style="flex:1;min-width:200px"><b>Tus notificaciones en este dispositivo</b><div class="s">${S.push==="on"?"Activadas. Te llegan avisos de agenda, tareas, mensajes, el resumen y los seguimientos de la mañana.":S.push==="nosoporta"?"Este navegador no permite notificaciones. Probá con Chrome o con la app instalada.":S.push==="ios"?"En iPhone, primero agregá la app a la pantalla de inicio.":S.push==="bloqueada"?"Están bloqueadas en este navegador.":"Desactivadas."}</div></div>${S.push==="on"?`<button class="btn sm" onclick="probarNotis()">Probar</button><button class="btn sm ghost" onclick="desactivarNotis()">Desactivar</button>`:S.push!=="nosoporta"?`<button class="btn sm pri" onclick="activarNotis()">Activar</button>`:""}</section>
  ${isAdmin()?`<div class="note">${icon("users")}<span>Al sumar a alguien, avisale que entre al link del panel, toque <b>"Crear mi acceso"</b> con ese mismo mail y elija su contraseña. Si lo desactivás, pierde el acceso al instante.</span></div>`:""}
  <div class="people">${list.map(m=>{ const ab=openTasks().filter(t=>t.asignado===m.id), v=overdue(ab).length, cuentas=S.clientes.filter(c=>c.responsable===m.id&&c.estado!=="Baja").length;
    return `<div class="card" style="display:flex;gap:12px;${m.activo?"":"opacity:.55"}"><div class="avatar">${esc(initials(m.nombre||m.email))}</div><div style="min-width:0;flex:1">
      <b>${esc(m.nombre||m.email)}</b><div class="s">${esc(ROLES[m.rol]||m.rol)}${m.sede?" · "+esc(m.sede):""}</div><div class="s pe-mail" title="${esc(m.email)}">${esc(m.email)}</div>
      <div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><span class="pill">${ab.length} tarea${ab.length===1?"":"s"}</span>${v?`<span class="pill bad">${v} vencida${v===1?"":"s"}</span>`:""}${cuentas?`<span class="pill info">${cuentas} cuenta${cuentas===1?"":"s"}</span>`:""}${!m.user_id?`<span class="pill warn">No ingresó aún</span>`:""}${!m.activo?`<span class="pill bad">Desactivado</span>`:""}</div>
      ${isAdmin()?`<div class="s" style="margin-top:6px">${avisoEstado(m.id)}</div><div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm" onclick="formMiembro('${m.id}')">Editar</button>${m.user_id?`<button class="btn sm" onclick="probarA('${m.id}')">${icon("bell")}Probar aviso</button>`:""}</div>`:""}</div></div>`; }).join("")}</div>`;
}
function formMiembro(id){
  const m=id?mem(id)||{}:{rol:"cm",activo:true};
  const self = id===S.me.id;
  openModal(`<h2>${id?"Editar integrante":"Sumar integrante"}</h2><form class="form" onsubmit="saveMiembro(event,'${id||""}')">
    <label class="f" for="mNom">Nombre<input type="text" id="mNom" required value="${esc(m.nombre)}"></label>
    <label class="f" for="mMail">Mail<input type="email" id="mMail" required value="${esc(m.email)}" ${id?"disabled":""}></label>
    <label class="f" for="mRol">Rol<select id="mRol" ${self?"disabled":""}>${Object.entries(ROLES).map(([k,v])=>`<option value="${k}" ${m.rol===k?"selected":""}>${v}</option>`).join("")}</select></label>
    <label class="f" for="mSede">Sede<select id="mSede"><option value="">Todas / remoto</option>${SEDES.map(s=>`<option ${m.sede===s?"selected":""}>${s}</option>`).join("")}</select></label>
    ${id&&!self?`<label class="f full" style="flex-direction:row;gap:8px;align-items:center"><input type="checkbox" id="mAct" ${m.activo?"checked":""}> Acceso activo</label>`:""}
    <div class="actions"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveMiembro(e,id){
  e.preventDefault();
  const data={nombre:$("#mNom").value.trim(),sede:$("#mSede").value};
  if(!(id&&id===S.me.id)) data.rol=$("#mRol").value;
  if($("#mAct")) data.activo=$("#mAct").checked;
  const ok = id ? await run(sb.from("miembros").update(data).eq("id",id),"Guardado")
                : await run(sb.from("miembros").insert(Object.assign({email:$("#mMail").value.trim().toLowerCase(),activo:true},data)),"Integrante sumado");
  if(ok) closeModal();
}

/* ---------- Prospectos ---------- */
const activeProsp = p => !["Ganado","Perdido"].includes(p.etapa);
function prospAtrasados(onlyMine){
  const t=today();
  return []; // sin alertas de seguimiento en prospectos
}
function prospRow(p){
  const late=p.proximo&&p.proximo<today();
  return `<div class="row"><div class="main"><div class="t" style="cursor:pointer" onclick="formProspecto('${p.id}')">${esc(p.nombre)}${p.negocio?" · "+esc(p.negocio):""}</div>
    <div class="s">${esc([p.etapa, p.sede, p.setter?memName(p.setter):""].filter(Boolean).join(" · "))}</div></div>
    <button class="btn sm wa" onclick="usarPlantilla(null,'${p.id}')">${icon("wa")}Escribir</button></div>`;
}
/* ---------- Resumen de prospectos (solo dirección) ----------
   Sigue a los prospectos cargados en el mes. Atendió y Honorarios salen de las fechas que guarda la base;
   si todavía no hay fecha, se deduce de la etapa. El valor por cliente vive en fin_config (solo admin). */
const RS={val:null,pide:false};
const MOTIVOS_P=["Le pareció caro","No contesta más","Eligió a otra agencia","No era para él","Desconfianza","Más adelante"];
const rsMotivo = m => { const n=norm(m); return !n.trim()?"":/no (responde|contesta)/.test(n)?"No contesta más":/agencia/.test(n)?"Eligió a otra agencia":/caro|precio/.test(n)?"Le pareció caro":m.trim()[0].toUpperCase()+m.trim().slice(1); };
const rsAtendio = p => !!p.llamada_el||["Llamada","Reunión","Pendiente avanzar","Ganado"].includes(p.etapa);
const rsHonor = p => !!p.honorarios_el||["Honorarios enviados","Pendiente avanzar","Ganado"].includes(p.etapa);
const pTabs = () => isAdmin()?`<div class="tabs rs-tabs"><button class="${S.pTab!=="res"?"on":""}" onclick="S.pTab='';render()">Lista</button><button class="${S.pTab==="res"?"on":""}" onclick="S.pTab='res';render()">${icon("lock")}Resumen</button></div>`:"";
async function rsCarga(){
  if(RS.pide||!isAdmin()) return; RS.pide=true;
  const {data,error}=await sb.from("fin_config").select("valor").eq("clave","valor_cliente").limit(1);
  if(error){ RS.pide=false; return; } RS.val=data&&data[0]?Number(data[0].valor)||0:0; if(S.view==="prospectos"&&S.pTab==="res") render();
}
function rsFormVal(){
  openModal(`<h2>Valor promedio por cliente</h2><form class="form" onsubmit="rsGuardaVal(event)"><label class="f full" for="rsV">Cuánto te paga un cliente por mes, en pesos<input type="text" inputmode="numeric" id="rsV" required value="${RS.val?RS.val.toLocaleString("es-AR"):""}" placeholder="Ej: 300.000"></label><div class="actions"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></form>`);
}
async function rsGuardaVal(e){
  e.preventDefault(); const n=parseInt(v("rsV").replace(/\D/g,""),10)||0; if(!n){ toast("Escribí un monto"); return; }
  const {error}=await sb.from("fin_config").upsert({clave:"valor_cliente",valor:String(n)},{onConflict:"clave"});
  if(error){ toast("No se pudo guardar: "+error.message); return; } RS.val=n; closeModal(); render(); toast("Valor guardado");
}
function vResumenProsp(){
  if(RS.val==null) rsCarga();
  const mesDe=p=>mtDiaDe(p.creado||p.actualizado).slice(0,7), hoy=today().slice(0,7), meses=[...new Set([hoy,...S.prospectos.map(mesDe)].filter(Boolean))].sort().reverse();
  if(S.f.rsMes==null) S.f.rsMes=meses.find(m=>S.prospectos.some(p=>mesDe(p)===m))||hoy;
  const m=S.f.rsMes, L=S.prospectos.filter(p=>!m||mesDe(p)===m), nm=x=>{ const t=mtMesNom(x); return t[0].toUpperCase()+t.slice(1)+" "+x.slice(0,4); };
  const G=MT_SEDES.map(s=>{ const l=L.filter(p=>mtSede(p)===s); return {s,v:[["Cargados",l.length],["Atendieron",l.filter(rsAtendio).length],["Honorarios",l.filter(rsHonor).length],["Clientes",l.filter(p=>p.etapa==="Ganado").length]]}; }), mx=Math.max(1,...G.map(g=>g.v[0][1]));
  const fila=(t,n,max,cls,pc)=>`<div class="rs-b ${cls||""}"><span>${esc(t)}</span><div><i style="width:${n?Math.max(n/max*100,2):0}%"></i></div><em>${n}</em>${pc!=null?`<small>${pc}</small>`:""}</div>`;
  const gan=L.filter(p=>p.etapa==="Ganado").length, perd=L.filter(p=>p.etapa==="Perdido"), mot={}; perd.forEach(p=>{ const k=rsMotivo(p.motivo_perdida||""); if(k) mot[k]=(mot[k]||0)+1; });
  const mo=Object.entries(mot).sort((a,b)=>b[1]-a[1]), sin=perd.length-mo.reduce((a,x)=>a+x[1],0);
  const J=["Honorarios enviados","Llamada","Reunión","Pendiente avanzar"].map(e=>[e,S.prospectos.filter(p=>p.etapa===e).length]), jt=J.reduce((a,x)=>a+x[1],0);
  return `<div class="head"><div><div class="eyebrow">Ventas</div><h1>Prospectos</h1></div><div class="acts"><select id="rsMes" aria-label="Mes" onchange="S.f.rsMes=this.value;render()">${meses.map(x=>`<option value="${x}" ${x===m?"selected":""}>${nm(x)}</option>`).join("")}<option value="" ${m?"":"selected"}>Todos los meses</option></select></div></div>
  ${pTabs()}
  <div class="rs-g"><section class="card"><h2>Resultado por sede</h2><p class="s">${L.length} prospecto${L.length===1?"":"s"} cargado${L.length===1?"":"s"}${m?" en "+mtMesNom(m):""} · ${gan} ya ${gan===1?"es cliente":"son clientes"}${L.length?` (${Math.round(gan/L.length*100)}%)`:""}</p>
    ${G.map(g=>`<div class="rs-s" style="--s:${sedeColor(g.s)}"><b>${esc(g.s)}</b>${g.v.map(([t,n],i)=>fila(t,n,mx,"pc",i&&g.v[0][1]?Math.round(n/g.v[0][1]*100)+"%":"")).join("")}</div>`).join("")}</section>
  <div class="rs-c"><section class="card"><h2>Monto en juego</h2>${RS.val==null?`<p class="s">Cargando…</p>`:!RS.val?`<p class="s">Cargá cuánto te paga en promedio un cliente por mes y calculo cuánto hay en cada etapa.</p><button class="btn pri" onclick="rsFormVal()">Cargar valor promedio</button>`
      :`<div class="rs-t"><b>${pesos(jt*RS.val)}</b><span>por mes si cerraran los ${jt}</span></div>${J.map(([e,n])=>`<div class="rs-m" style="--s:${ETAPA_C[e]}"><span>${esc(ETAPA_CORTA[e])} · ${n}</span><b>${pesos(n*RS.val)}</b></div>`).join("")}<p class="s">Los abiertos de hoy de todos los meses, sin contar “Contactado”, a ${pesos(RS.val)} cada uno. <button type="button" class="mt-lk" onclick="rsFormVal()">Cambiar</button></p>`}</section>
  <section class="card"><h2>Por qué se pierden</h2>${perd.length?`${mo.map(([t,n])=>fila(t,n,mo[0][1],"mo")).join("")}${sin?`<p class="s">${sin} de ${perd.length} no tiene${sin===1?"":"n"} motivo cargado. Se elige en la ficha del prospecto.</p>`:""}`:`<p class="s">No hay prospectos perdidos${m?" entre los cargados en "+mtMesNom(m):""}.</p>`}</section></div></div>`;
}

function vProspectos(){
  if(S.pTab==="res"&&isAdmin()) return vResumenProsp();
  const t=today(), q=S.f.pQ.toLowerCase();
  let list=S.prospectos.slice();
  // cada setter entra directo a su provincia (una sola vez; después puede cambiarla)
  if(!S._pSedeIni){ S._pSedeIni=true; if(!isAdmin() && SEDES.slice(0,3).includes(S.me.sede)) S.f.pSede=S.me.sede; }
  if(S.f.pSede) list=list.filter(p=>p.sede===S.f.pSede);
  if(q) list=list.filter(p=>[p.nombre,p.negocio,p.rubro,p.whatsapp,p.instagram].join(" ").toLowerCase().includes(q));
  const mesDe = p => String(p.creado||p.actualizado||"").slice(0,7);
  const meses=[...new Set(S.prospectos.map(mesDe).filter(Boolean))].sort().reverse();
  if(S.f.pMes) list=list.filter(p=>mesDe(p)===S.f.pMes);
  const act=list.filter(activeProsp), cargMes=list.filter(p=>String(p.creado||p.actualizado||"").slice(0,7)===t.slice(0,7)).length;
  const mes=t.slice(0,7), ganMes=list.filter(p=>p.etapa==="Ganado"&&String(p.actualizado).slice(0,7)===mes).length;
  const cerrados=list.filter(p=>!activeProsp(p)).length, ganTot=list.filter(p=>p.etapa==="Ganado").length;
  // como en el Excel: todos los prospectos, dentro de cada mes del primero que se anotó al último (el nuevo va abajo)
  const rows = list.slice().sort((a,b)=> String(a.creado||"").localeCompare(String(b.creado||"")));
  const mesNom = m => { const [y,mm]=m.split("-"), n=MESES[+mm-1]||mm; return `${n[0].toUpperCase()+n.slice(1)} ${y}`; };
  const grupos = meses.filter(m=>rows.some(p=>mesDe(p)===m)).map(m=>{ const all=list.filter(p=>mesDe(p)===m), r=rows.filter(p=>mesDe(p)===m), g=all.filter(p=>p.etapa==="Ganado").length;
    const ab=!!q||!!S.f.pMes||(S.pAbre&&m in S.pAbre?S.pAbre[m]:m===meses.find(x=>rows.some(p=>mesDe(p)===x)));
    return `<div class="pmes"><div class="pmes-h"><h2>${mesNom(m)}</h2><span class="pill">${all.length} prospecto${all.length!==1?"s":""}</span>${g?`<span class="pill ok">${g} cliente${g>1?"s":""} nuevo${g>1?"s":""} · ${Math.round(g/all.length*100)}%</span>`:""}${r.length!==all.length?`<span class="s">Mostrando ${r.length}</span>`:""}${q||S.f.pMes?"":`<button type="button" class="btn sm pmes-b" aria-expanded="${ab}" onclick="(S.pAbre=S.pAbre||{})['${m}']=${!ab};render()">${ab?"Ocultar":"Ver "+(r.length===1?"el prospecto":"los "+r.length)}</button>`}</div>${ab?`<div class="plist">${r.map(pRow).join("")}</div>`:""}</div>`; }).join("");
  const mesSel = `<select id="pMes" aria-label="Mes" onchange="S.f.pMes=this.value;render()"><option value="">Todos los meses</option>${meses.map(m=>`<option value="${m}" ${S.f.pMes===m?"selected":""}>${mesNom(m)}</option>`).join("")}</select>`;
  const body = rows.length ? grupos : `<div class="card">${emptyMsg(q||S.f.pSede||S.f.pMes?"No hay prospectos con ese filtro.":"Todavía no hay prospectos. Cargá el primero con “Nuevo prospecto”.","target")}</div>`;
  if(S.mobile){
    return `<div class="m-head"><div><div class="eyebrow">Ventas</div><h1>Prospectos</h1></div><a class="btn sm" href="#plantillas">${icon("message")}Plantillas</a></div>${pTabs()}
    <div class="p-fil"><div class="m-filters">
      <select id="pSedeM" aria-label="Sede" onchange="S.f.pSede=this.value;render()"><option value="">Todas las sedes</option>${SEDES.slice(0,3).map(x=>`<option ${S.f.pSede===x?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="p-mes">${mesSel}</div>
    <input type="search" id="pQ" placeholder="Buscar por nombre, negocio o número…" value="${esc(S.f.pQ)}" oninput="S.f.pQ=this.value;render()" style="margin-bottom:10px"></div>
    ${body}`;
  }
  return `${pageHead("Ventas","Prospectos","Los datos que ingresan de cada sede y en qué etapa está cada uno. Tocá la etapa para moverlo.",`<a class="btn" href="#plantillas">${icon("message")}Plantillas</a><button class="btn pri" onclick="formProspecto()">${icon("plus")}Nuevo prospecto</button>`)}
  ${pTabs()}<div class="toolbar">
    
    <div class="seg">${["",...SEDES.slice(0,3)].map(s=>`<button class="${S.f.pSede===s?"on":""}" onclick="S.f.pSede='${s}';render()">${s||"Todas las sedes"}</button>`).join("")}</div>
    ${mesSel}
    <input type="search" id="pQ" placeholder="Buscar por nombre, negocio o número…" value="${esc(S.f.pQ)}" oninput="S.f.pQ=this.value;render()">
  </div>
  ${body}`;
}
const ETAPA_CORTA = {"Contactado":"Contactado","Honorarios enviados":"Honorarios","Llamada":"Llamada","Reunión":"Reunión","Pendiente avanzar":"Pend. avanzar","Ganado":"Cliente nuevo","Perdido":"Perdido"};
function pRow(p){
  const wa=waNumber(p.whatsapp||""), idx=ETAPAS.indexOf(p.etapa);
  const steps=ETAPAS.map((e,i)=>`<button type="button" class="${e===p.etapa?"on":""} ${e!=="Perdido"&&i<idx&&p.etapa!=="Perdido"?"done":""} ${e==="Perdido"?"lost":""}" style="--c:${ETAPA_C[e]}" title="${e===p.etapa?"Etapa actual":"Mover a "+etapaL(e)}" onclick="moverEtapa('${p.id}','${e}')">${ETAPA_CORTA[e]}</button>`).join("");
  return `<div class="prow3">
    <div class="pr3-id"><button type="button" class="pr3-nom" onclick="formProspecto('${p.id}')" title="Ver / editar">${esc(p.nombre)}</button>
    <span class="pr3-neg" title="${esc([p.negocio,p.rubro].filter(Boolean).join(" · "))}">${p.negocio?esc(p.negocio):`<span class="nodata">Sin negocio</span>`}</span></div>
    <span class="pr3-tel">${wa?`<a href="https://wa.me/${wa}" target="_blank" rel="noopener" title="Abrir WhatsApp">${icon("wa")}${esc(p.whatsapp)}</a>`:`<span class="nodata">Sin número</span>`}</span>
    <span class="pr3-sede">${p.sede?`<span class="sede-dot" style="--sc:${sedeColor(p.sede)}"></span><span title="${esc(p.sede)}">${esc(p.sede==="Santiago del Estero"?"Sgo. del Estero":p.sede)}</span>`:`<span class="nodata">Sin provincia</span>`}</span>
    <div class="pr3-end"><div class="pr-steps">${steps}</div></div>
  </div>`;
}
function pCard(p){
  const t=today(), late=activeProsp(p)&&p.proximo&&p.proximo<t;
  const next=ETAPAS[ETAPAS.indexOf(p.etapa)+1];
  return `<div class="pcard ${late?"late":""}">
    <div class="t" onclick="formProspecto('${p.id}')">${esc(p.nombre)}</div>
    ${p.negocio||p.rubro?`<div class="s">${esc([p.negocio,p.rubro].filter(Boolean).join(" · "))}</div>`:""}
    <div class="s">${p.sede?`<span class="sede-dot" style="--sc:${sedeColor(p.sede)}"></span>${esc(p.sede)} · `:""}${esc(p.setter?memName(p.setter):"Sin setter")}${p.contactos?` · ${p.contactos} contacto${p.contactos>1?"s":""}`:""}</div>
    ${activeProsp(p)&&p.proximo?`<div><span class="pill ${late?"bad":p.proximo===t?"warn":""}">${icon("clock")}${late?"Atrasado · ":p.proximo===t?"Hoy · ":""}${fmtDate(p.proximo)}</span></div>`:""}

    ${p.etapa==="Perdido"&&p.motivo_perdida?`<div class="s">Motivo: ${esc(p.motivo_perdida)}</div>`:""}
    ${activeProsp(p)?`<div class="acts">${p.whatsapp?`<button class="btn sm wa" onclick="usarPlantilla(null,'${p.id}')">${icon("wa")}Escribir</button>`:`<button class="btn sm" onclick="usarPlantilla(null,'${p.id}')">${icon("message")}Mensaje</button>`}${next&&next!=="Perdido"?`<button class="btn sm" onclick="moverEtapa('${p.id}','${next}')">→ ${next}</button>`:""}</div>`:""}
  </div>`;
}
async function moverEtapa(id, etapa){
  const p=S.prospectos.find(x=>x.id===id); if(!p) return;
  if(etapa==="Perdido"){ formProspecto(id); return; }
  if(p.etapa===etapa) return;
  const data={etapa,actualizado:new Date().toISOString()};
  if(etapa==="Ganado") data.proximo=null;
  const prev={etapa:p.etapa,proximo:p.proximo,actualizado:p.actualizado}; Object.assign(p,data); render();
  if(!await run(sb.from("prospectos").update(data).eq("id",id), etapa==="Ganado"?"¡Cliente nuevo!":"Movido a "+etapaL(etapa))){ Object.assign(p,prev); render(); }
}
function formProspecto(id, ini){
  const p=id?S.prospectos.find(x=>x.id===id)||{}:{etapa:"Contactado",setter:S.me.id,sede:S.f.pSede||S.me.sede||"",...(ini||{})};
  openModal(`<h2>${id?esc(p.nombre):p.etapa==="Ganado"?"Nuevo cliente":"Nuevo prospecto"}</h2><form class="form" onsubmit="saveProspecto(event,'${id||""}')" oninput="if(event.target.id==='pWa'){S._pDupOk=null;const d=document.getElementById('pDup');if(d)d.hidden=true;}">
    <label class="f" for="pNom">Nombre del contacto<input type="text" id="pNom" required value="${esc(p.nombre)}"></label>
    <label class="f" for="pNeg">Negocio<input type="text" id="pNeg" value="${esc(p.negocio)}"></label>
    <label class="f" for="pWa">Número de contacto (WhatsApp)<input type="tel" id="pWa" value="${esc(p.whatsapp)}" placeholder="381 555 1234" inputmode="tel"></label>
    <label class="f" for="pRub">Rubro<input type="text" id="pRub" value="${esc(p.rubro)}"></label>
    <label class="f" for="pOri">Origen<select id="pOri"><option value="">—</option>${opts(ORIGENES,p.origen)}</select></label>
    <div class="sep">Seguimiento</div>
    <label class="f" for="pEt">Etapa<select id="pEt" onchange="document.getElementById('pMotL').hidden=this.value!=='Perdido'">${ETAPAS.map(e=>`<option value="${e}" ${p.etapa===e?"selected":""}>${esc(etapaL(e))}</option>`).join("")}</select></label>
    <label class="f" for="pSede">Sede<select id="pSede"><option value="">—</option>${opts(SEDES,p.sede)}</select></label>
    <label class="f" for="pPlan">Plan de interés<select id="pPlan"><option value="">—</option>${opts(PLANES,p.plan)}</select></label>
    <label class="f" for="pMot" id="pMotL" ${p.etapa==="Perdido"?"":"hidden"}>¿Por qué no avanzó?<select id="pMot"><option value="">—</option>${opts([...new Set([...MOTIVOS_P,...(p.motivo_perdida?[rsMotivo(p.motivo_perdida)]:[])])],rsMotivo(p.motivo_perdida||""))}</select></label>
    <label class="f full" for="pNot">Notas<textarea id="pNot" placeholder="Qué necesita, objeciones, presupuesto…">${esc(p.notas)}</textarea></label>
    <div class="f full fdup" id="pDup" hidden></div>
    ${id&&p.ultimo_contacto?`<p class="full s" style="margin:0">Último contacto: ${esc(new Date(p.ultimo_contacto).toLocaleString("es-AR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}))} · ${p.contactos} en total</p>`:""}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('prospectos','${id}','este prospecto')">Borrar</button>`:""}</div><div style="display:flex;gap:8px">${id?`<button type="button" class="btn wa" onclick="usarPlantilla(null,'${id}')">${icon("wa")}Escribir</button>`:""}<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveProspecto(e,id){
  e.preventDefault();
  const etapa=v("pEt");
  const data={nombre:v("pNom"),negocio:v("pNeg"),rubro:v("pRub"),whatsapp:v("pWa"),origen:v("pOri"),etapa,sede:v("pSede"),plan:v("pPlan"),notas:v("pNot"),motivo_perdida:etapa==="Perdido"?v("pMot"):"",actualizado:new Date().toISOString()};
  if(!id) data.setter=S.me.id; // quien lo carga queda como responsable (para el filtro "Míos")
  // aviso de repetido: mismo número de WhatsApp ya cargado (se puede cargar igual tocando de nuevo)
  const dig=String(data.whatsapp||"").replace(/\D/g,"").slice(-10);
  if(!id && dig.length>=8 && S._pDupOk!==dig){
    const ya=S.prospectos.find(p=>String(p.whatsapp||"").replace(/\D/g,"").slice(-10)===dig);
    if(ya){
      S._pDupOk=dig;
      const box=$("#pDup"); if(box){ box.hidden=false; box.innerHTML=`Ya está cargado <b>${esc(ya.nombre||"sin nombre")}</b>${ya.negocio?" · "+esc(ya.negocio):""} con este número (${esc(ya.etapa||"")}, ${esc(ya.sede||"")}). Si igual querés cargarlo, tocá Guardar de nuevo.`; box.scrollIntoView({block:"nearest"}); }
      else toast("Ese número ya está cargado. Tocá Guardar de nuevo para cargarlo igual.");
      return;
    }
  }
  S._pDupOk=null;
  const ok = id ? await run(sb.from("prospectos").update(data).eq("id",id),"Prospecto actualizado") : await run(sb.from("prospectos").insert(data),"Prospecto cargado");
  if(ok) closeModal();
}

/* ---------- Plantillas ---------- */
const tplHighlight = txt => esc(txt).replace(/\{(\w+)\}/g,'<mark>{$1}</mark>');
function fillTpl(txt, vars){ return String(txt).replace(/\{(\w+)\}/g,(m,k)=>vars[k]!=null&&vars[k]!==""?vars[k]:m); }
function vPlantillas(){
  const list=S.plantillas.filter(p=>!S.f.tplEt||p.etapa===S.f.tplEt);
  const etapas=ETAPAS_TPL.filter(e=>S.plantillas.some(p=>p.etapa===e));
  return `${pageHead("Ventas","Plantillas de mensajes","",isAdmin()?`<button class="btn pri" onclick="formPlantilla()">${icon("plus")}Nueva plantilla</button>`:"")}
  <div class="note">${icon("message")}<span>Las palabras entre llaves se completan solas: <b>{nombre}</b>, <b>{negocio}</b>, <b>{sede}</b> y <b>{setter}</b> (tu nombre).</span></div>
  <div class="toolbar"><div class="seg">${["",...etapas].map(e=>`<button class="${S.f.tplEt===e?"on":""}" onclick="S.f.tplEt='${e}';render()">${e||"Todas"}</button>`).join("")}</div></div>
  <div class="grid g3">${list.map(p=>`<div class="tpl">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><div class="t">${esc(p.titulo)}</div><div class="s">${esc(p.etapa)} · ${esc(p.canal)}</div></div>${isAdmin()?`<button class="btn sm ghost" onclick="formPlantilla('${p.id}')">Editar</button>`:""}</div>
    <div class="txt">${tplHighlight(p.texto)}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sm pri" onclick="usarPlantilla('${p.id}')">Usar</button><button class="btn sm" data-v="${esc(p.texto)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar</button></div>
  </div>`).join("")||emptyMsg("No hay plantillas en esta etapa.","message")}</div>`;
}
function usarPlantilla(tplId, prospId){
  const p=prospId?S.prospectos.find(x=>x.id===prospId):null;
  const tpls=S.plantillas;
  if(!tpls.length){ toast("Todavía no hay plantillas cargadas."); return; }
  let tpl=tplId?tpls.find(x=>x.id===tplId):null;
  if(!tpl){
    const sug={"Contactado":"Seguimiento","Honorarios enviados":"Propuesta","Llamada":"Seguimiento","Reunión":"Reunión"}[p?.etapa]||"Primer contacto";
    tpl=tpls.find(x=>x.etapa===sug)||tpls[0];
  }
  S.uso={tpl:tpl.id,prosp:prospId||""};
  openModal(`<h2>Enviar mensaje</h2>
    <div class="form">
      <label class="f full" for="uTpl">Plantilla<select id="uTpl" onchange="S.uso.tpl=this.value;refreshUso()">${ETAPAS_TPL.map(e=>{const g=tpls.filter(x=>x.etapa===e);return g.length?`<optgroup label="${e}">${g.map(x=>`<option value="${x.id}" ${x.id===tpl.id?"selected":""}>${esc(x.titulo)}</option>`).join("")}</optgroup>`:"";}).join("")}</select></label>
      <label class="f full" for="uPro">Prospecto<select id="uPro" onchange="S.uso.prosp=this.value;fillUsoFromProsp();refreshUso()"><option value="">— Escribir a mano —</option>${S.prospectos.filter(activeProsp).map(x=>`<option value="${x.id}" ${x.id===prospId?"selected":""}>${esc(x.nombre)}${x.negocio?" · "+esc(x.negocio):""}</option>`).join("")}</select></label>
      <label class="f" for="uNom">Nombre<input type="text" id="uNom" value="${esc(p?.nombre?.split(" ")[0]||"")}" oninput="refreshUso()"></label>
      <label class="f" for="uNeg">Negocio<input type="text" id="uNeg" value="${esc(p?.negocio||"tu negocio")}" oninput="refreshUso()"></label>
      <label class="f" for="uSede">Sede<input type="text" id="uSede" value="${esc(p?.sede||S.me.sede||"")}" oninput="refreshUso()"></label>
      <label class="f" for="uWa">WhatsApp<input type="tel" id="uWa" value="${esc(p?.whatsapp||"")}" oninput="refreshUso()"></label>
      <label class="f full" for="uTxt">Mensaje (lo podés retocar)<textarea id="uTxt" style="min-height:190px" oninput="refreshUso()"></textarea></label>
      <div class="full" id="uReg">${prospId?`<label class="check"><input type="checkbox" id="uLog" checked><span>Registrar el contacto en el prospecto</span></label>`:""}</div>
      <div class="actions"><button type="button" class="btn" onclick="closeModal()">Cerrar</button><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="enviarUso('copiar')">${icon("copy")}Copiar</button><a class="btn wa" id="uWaBtn" href="#" target="_blank" rel="noopener" onclick="enviarUso('wa')">${icon("wa")}Abrir WhatsApp</a></div></div>
    </div>`);
  refreshUso();
}
function fillUsoFromProsp(){
  const p=S.prospectos.find(x=>x.id===S.uso.prosp);
  $("#uNom").value=p?.nombre?.split(" ")[0]||""; $("#uNeg").value=p?.negocio||"tu negocio"; $("#uSede").value=p?.sede||S.me.sede||""; $("#uWa").value=p?.whatsapp||"";
  $("#uReg").innerHTML=p?`<label class="check"><input type="checkbox" id="uLog" checked><span>Registrar el contacto en el prospecto</span></label>`:"";
}
function waNumber(raw){
  let d=String(raw||"").replace(/\D/g,"");
  if(!d) return "";
  if(d.startsWith("00")) d=d.slice(2);
  if(d.startsWith("0")) d=d.slice(1);
  const pais=d.length>=12&&d.startsWith("54"); if(!pais&&d.length===12) d=d.replace(/^(\d{2,4})15(\d{6,8})$/,"$1$2"); // el "15" solo sobra si el número tiene 12 cifras (381 15 5551234)
  if(!d.startsWith("54")) d="549"+d; else if(!d.startsWith("549")) d="549"+d.slice(2);
  return d;
}
function refreshUso(){
  const tpl=S.plantillas.find(x=>x.id===S.uso.tpl); if(!tpl) return;
  const txt=fillTpl(tpl.texto,{nombre:v("uNom"),negocio:v("uNeg"),sede:v("uSede"),setter:(S.me.nombre||"").split(" ")[0]});
  const ta=$("#uTxt"); if(document.activeElement!==ta) ta.value=txt;
  const n=waNumber(v("uWa")), btn=$("#uWaBtn");
  btn.href = "https://wa.me/"+n+"?text="+encodeURIComponent(ta.value);
  btn.toggleAttribute("aria-disabled", !n); btn.style.opacity = n?1:.5;
}
async function enviarUso(modo){
  const txt=$("#uTxt").value;
  if(modo==="copiar") await copyText(txt);
  if(modo==="wa"){ const n=waNumber(v("uWa")); if(!n){ toast("Cargá el número de WhatsApp."); event.preventDefault(); return; } $("#uWaBtn").href="https://wa.me/"+n+"?text="+encodeURIComponent(txt); }
  const log=$("#uLog");
  if(log&&log.checked&&S.uso.prosp){
    const p=S.prospectos.find(x=>x.id===S.uso.prosp); if(!p) return;
    const data={contactos:(p.contactos||0)+1,ultimo_contacto:new Date().toISOString(),actualizado:new Date().toISOString()};
    if(activeProsp(p)) data.proximo=mtHabil(3); // vuelve a la lista de Metas
    if(p.etapa==="Nuevo") data.etapa="Contactado";
    await run(sb.from("prospectos").update(data).eq("id",p.id),"Contacto registrado");
    log.checked=false;
  }
}
function formPlantilla(id){
  const p=id?S.plantillas.find(x=>x.id===id)||{}:{etapa:"Seguimiento",canal:"WhatsApp",orden:100};
  openModal(`<h2>${id?"Editar plantilla":"Nueva plantilla"}</h2><form class="form" onsubmit="savePlantilla(event,'${id||""}')">
    <label class="f full" for="plTit">Título<input type="text" id="plTit" required value="${esc(p.titulo)}"></label>
    <label class="f" for="plEt">Etapa<select id="plEt">${opts(ETAPAS_TPL,p.etapa)}</select></label>
    <label class="f" for="plCan">Canal<select id="plCan">${opts(["WhatsApp","Instagram","Mail"],p.canal)}</select></label>
    <label class="f full" for="plTxt">Texto<textarea id="plTxt" required style="min-height:200px" placeholder="Hola {nombre}, soy {setter} de Furor…">${esc(p.texto)}</textarea></label>
    <label class="f" for="plOrd">Orden<input type="number" id="plOrd" value="${esc(p.orden)}"></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('plantillas','${id}','esta plantilla')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function savePlantilla(e,id){
  e.preventDefault();
  const data={titulo:v("plTit"),etapa:v("plEt"),canal:v("plCan"),texto:$("#plTxt").value.trim(),orden:Number(v("plOrd")||100)};
  const ok = id ? await run(sb.from("plantillas").update(data).eq("id",id),"Plantilla guardada") : await run(sb.from("plantillas").insert(Object.assign({autor:S.me.id},data)),"Plantilla creada");
  if(ok) closeModal();
}

/* ---------- Material ---------- */
// La pantalla de Material está en material.js
async function abrirMaterial(id, descargar){
  const m=S.material.find(x=>x.id===id); if(!m?.archivo) return;
  const w = descargar ? null : window.open("", "_blank");
  const { data, error } = await sb.storage.from("material").createSignedUrl(m.archivo.path, 3600, descargar?{download:m.archivo.nombre}:undefined);
  if(error){ if(w) w.close(); toast("No se pudo abrir el archivo."); return; }
  if(w) w.location=data.signedUrl; else window.location.href=data.signedUrl;
}
function formMaterial(id){
  const m=id?S.material.find(x=>x.id===id)||{}:{categoria:"Honorarios",vigente:true,servicio:S.f.matServ||"Sistemas MKT"};
  openModal(`<h2>${id?"Editar material":"Subir material"}</h2><form class="form" onsubmit="saveMaterial(event,'${id||""}')">
    <label class="f full" for="maTit">Título<input type="text" id="maTit" required value="${esc(m.titulo)}" placeholder="Ej: Honorarios Furor · Diciembre 2026"></label>
    <label class="f full" for="maServ">Servicio<select id="maServ">${opts(SERV_MAT.map(x=>x[0]),servMat(m))}</select></label>
    <label class="f" for="maCat">Categoría<select id="maCat">${opts(CAT_MAT,m.categoria)}</select></label>
    <label class="f" for="maSede">Sede<select id="maSede"><option value="">Todas las sedes</option>${opts(SEDES,m.sede)}</select></label>
    <label class="f full" for="maFile">Archivo (PDF, imagen, hasta 50 MB)${m.archivo?` <span class="s">Actual: ${esc(m.archivo.nombre)}. Elegí otro solo si querés reemplazarlo.</span>`:""}<input type="file" id="maFile" accept="application/pdf,image/*,.doc,.docx,.ppt,.pptx,.xls,.xlsx"></label>
    <label class="f full" for="maLink">O un link (Drive, Canva…)<input type="url" id="maLink" value="${esc(m.link)}"></label>
    <label class="f full" for="maDes">Descripción / cómo usarlo<textarea id="maDes" placeholder="Ej: Usar para prospectos de Salta y Santiago desde el 1/12.">${esc(m.descripcion)}</textarea></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('material','${id}','este material')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" id="maSave">Guardar</button></div></div></form>`);
}
async function saveMaterial(e,id){
  e.preventDefault();
  const prev=id?S.material.find(x=>x.id===id)||{}:{};
  const f=$("#maFile").files[0];
  if(!f && !v("maLink") && !prev.archivo){ toast("Subí un archivo o pegá un link."); return; }
  if(f && f.size>MAX_MB*1048576){ toast(`El archivo pesa más de ${MAX_MB} MB.`); return; }
  $("#maSave").disabled=true; $("#maSave").textContent="Guardando…";
  let archivo=prev.archivo||null;
  if(f){
    const safe=f.name.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^\w.-]+/g,"_");
    const path=`${Date.now()}_${safe}`;
    const up=await sb.storage.from("material").upload(path,f,{contentType:f.type||undefined});
    if(up.error){ toast("No se pudo subir: "+up.error.message); $("#maSave").disabled=false; $("#maSave").textContent="Guardar"; return; }
    if(prev.archivo) await sb.storage.from("material").remove([prev.archivo.path]);
    archivo={path,nombre:f.name,tipo:f.type,tam:f.size};
  }
  const data={titulo:v("maTit"),servicio:v("maServ")||"General",categoria:v("maCat"),sede:v("maSede"),link:v("maLink"),descripcion:v("maDes"),vigente:true,archivo,...(f?{portada:null}:{}),actualizado:new Date().toISOString()};
  const ok = id ? await run(sb.from("material").update(data).eq("id",id),"Material actualizado") : await run(sb.from("material").insert(Object.assign({autor:S.me.id},data)),"Material subido");
  if(ok) closeModal(); else { $("#maSave").disabled=false; $("#maSave").textContent="Guardar"; }
}

/* ---------- Publicados (links para enviar al cliente) ---------- */
const FMT_PUB = ["Reel","Post","Carrusel","Historia","Video","Otro"];
// las historias no se mandan al cliente: nunca quedan "sin enviar"
const porEnviar = p => !p.enviado && p.formato!=="Historia";
const REDES = ["Instagram","Facebook","TikTok","YouTube","Otra"];
const shortUrl = u => String(u).replace(/^https?:\/\/(www\.)?/,"").replace(/\/$/,"").slice(0,48)+(String(u).length>55?"…":"");
function vPublicadosCont(){
  const q=S.f.pubQ.toLowerCase();
  let list=S.publicados.filter(p=>(S.f.pubEst!=="pendientes"||porEnviar(p))&&(!S.f.pubCli||p.cliente_id===S.f.pubCli));
  if(q) list=list.filter(p=>[cliName(p.cliente_id),p.url,p.nota,p.formato].join(" ").toLowerCase().includes(q));
  const byCli={}; list.forEach(p=>(byCli[p.cliente_id]=byCli[p.cliente_id]||[]).push(p));
  const ids=Object.keys(byCli).sort((a,b)=>cliName(a).localeCompare(cliName(b)));
  const pend=S.publicados.filter(porEnviar).length;
  return `${pageHead("Cuentas","Contenido","La CM carga el link de cada publicación. Copiás el mensaje listo, lo pegás en el chat del cliente y tocás Enviado.",`<button class="btn pri" onclick="formPublicado()">${icon("plus")}Cargar link</button>`)}
  ${ctTabs()}
  <div class="toolbar">
    <div class="seg"><button class="${S.f.pubEst==="pendientes"?"on":""}" onclick="S.f.pubEst='pendientes';render()">Sin enviar <span class="count" style="margin-left:4px">${pend}</span></button><button class="${S.f.pubEst==="todos"?"on":""}" onclick="S.f.pubEst='todos';render()">Todos</button></div>
    <select id="pubCli" aria-label="Cliente" onchange="S.f.pubCli=this.value;render()"><option value="">Todos los clientes</option>${S.clientes.filter(c=>S.publicados.some(p=>p.cliente_id===c.id)).map(c=>`<option value="${c.id}" ${S.f.pubCli===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select>
    <input type="search" id="pubQ" placeholder="Buscar…" value="${esc(S.f.pubQ)}" oninput="S.f.pubQ=this.value;render()">
  </div>
  <div class="grid">${ids.map(id=>`<section class="card">${cardH(`<a href="#cliente-${id}" style="color:inherit;text-decoration:none">${esc(cliName(id))}</a> <span class="count">${byCli[id].length}</span>`, "")}${pubGroup(cli(id)||{id}, byCli[id], true)}</section>`).join("")
    || `<div class="card">${emptyMsg(S.f.pubEst==="pendientes"?"No hay links pendientes de enviar. Todo al día.":"Todavía no hay links cargados.","link")}</div>`}</div>`;
}
function msgPub(c, items){
  const saludo=(c.contacto||"").split(" ")[0];
  const uno=items.length===1, f=uno?items[0].fecha:null;
  const cuando = uno ? (f===today()?"de hoy":`del ${fmtDate(f)}`) : "";
  return `Hola${saludo?" "+saludo:""}! 👋\nTe adjuntamos ${uno?`link publicación ${cuando}`:"links de las publicaciones"}:\n${items.map(p=>p.url).join("\n")}`;
}
function pubGroup(c, items, inCard){
  items=items.slice().sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
  if(!items.length) return `<div class="${inCard?"":"card"}">${emptyMsg("Sin links cargados para este cliente.","link")}</div>`;
  const unsent=items.filter(porEnviar).sort((a,b)=>String(a.fecha).localeCompare(String(b.fecha)));
  const msg=unsent.length?msgPub(c||{},unsent):"";
  const ed=S.pubEdit&&S.pubEdit[c.id];
  const fila=p=>{ const u=safeUrl(p.url); return `<div class="plink ${porEnviar(p)?"":"sent"}">
    <div class="plink-m">${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(shortUrl(p.url))}</a>`:`<span>${esc(p.url)}</span>`}<span>${fmtDate(p.fecha)}</span></div>
    ${p.formato==="Historia"?`<span class="pill">No se envía</span>`:p.enviado?`<span class="plink-ok">${icon("ok")}Enviado</span>`:""}
    <button class="btn sm ghost ic" onclick="formPublicado('${p.id}')" title="Editar" aria-label="Editar">${icon("edit")}</button></div>`; };
  const resto=items.filter(p=>!porEnviar(p));
  return `${inCard?"":`<div class="card">`}
    ${unsent.length?`<div class="pmsg"><div class="pmsg-t">${esc(msg)}</div>
      <div class="pmsg-a"><button class="btn pri" data-v="${esc(msg)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar mensaje</button><button class="btn ok-btn" onclick="marcarTodosEnviados('${c.id}')">${icon("ok")}Enviado</button>
      <button class="btn ghost sm pmsg-ed" onclick="S.pubEdit=S.pubEdit||{};S.pubEdit['${c.id}']=!S.pubEdit['${c.id}'];render()">${ed?"Listo":"Corregir link"}</button></div>
      ${ed?`<div class="plinks" style="margin-top:8px">${unsent.map(fila).join("")}</div>`:""}</div>`:""}
    ${resto.length?`<div class="plinks">${resto.map(fila).join("")}</div>`:""}${inCard?"":"</div>"}`;
}
async function toggleEnviado(id){
  const p=S.publicados.find(x=>x.id===id); if(!p) return;
  const enviado=!p.enviado;
  Object.assign(p,{enviado,enviado_el:enviado?new Date().toISOString():null,enviado_por:enviado?S.me.id:null}); render();
  const { error } = await sb.from("publicados").update({enviado,enviado_el:p.enviado_el,enviado_por:p.enviado_por}).eq("id",id);
  if(error){ p.enviado=!enviado; render(); toast("No se pudo guardar."); }
  else if(enviado) toast("Marcado como enviado");
}
async function marcarTodosEnviados(cid){
  const ids=S.publicados.filter(p=>p.cliente_id===cid&&porEnviar(p)).map(p=>p.id); if(!ids.length) return;
  const now=new Date().toISOString();
  S.publicados.forEach(p=>{ if(ids.includes(p.id)) Object.assign(p,{enviado:true,enviado_el:now,enviado_por:S.me.id}); }); render();
  await run(sb.from("publicados").update({enviado:true,enviado_el:now,enviado_por:S.me.id}).in("id",ids), ids.length>1?ids.length+" links marcados como enviados":"Marcado como enviado");
}
function formPublicado(id, cid, fecha, formato, desdeCalendario){
  const p=id?S.publicados.find(x=>x.id===id)||{}:{cliente_id:cid||S.f.pubCli||"",fecha:fecha||today(),formato:{"Feed":"Post"}[formato]||formato||"Reel",red:"Instagram"};
  openModal(`<h2>${id?"Editar link":desdeCalendario?"¿Pegás el link de la publicación?":"Cargar link publicado"}</h2>
  ${desdeCalendario?`<p class="s" style="margin:-8px 0 14px">Marcaste ${esc(formato)} de ${esc(cliName(cid))} como publicado. Si pegás el link ahora, queda listo para mandárselo al cliente.</p>`:""}
  <form class="form" onsubmit="savePublicado(event,'${id||""}')">
    <label class="f full" for="puUrl">${id?"Link":"Link (podés pegar varios, uno por línea)"}${id?`<input type="url" id="puUrl" required value="${esc(p.url)}">`:`<textarea id="puUrl" required style="min-height:70px" placeholder="https://www.instagram.com/reel/…"></textarea>`}</label>
    <label class="f" for="puCli">Cliente<select id="puCli" required><option value="">Elegí el cliente</option>${S.clientes.filter(c=>c.estado!=="Baja"||c.id===p.cliente_id).map(c=>`<option value="${c.id}" ${p.cliente_id===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select></label>
    <label class="f" for="puFecha">Fecha de publicación<input type="date" id="puFecha" value="${esc(p.fecha)}"></label>
    <label class="f" for="puFmt">Formato<select id="puFmt">${opts(FMT_PUB,p.formato)}</select></label>
    <label class="f" for="puRed">Red<select id="puRed">${opts(REDES,p.red)}</select></label>
    <label class="f full" for="puNota">Nota (opcional)<input type="text" id="puNota" value="${esc(p.nota)}" placeholder="Ej: Promo Black Friday"></label>
    ${id?`<label class="check full"><input type="checkbox" id="puEnv" ${p.enviado?"checked":""}><span>Ya se envió al cliente</span></label>`:""}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('publicados','${id}','este link')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">${desdeCalendario?"Ahora no":"Cancelar"}</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function savePublicado(e,id){
  e.preventDefault();
  const base={cliente_id:v("puCli"),fecha:v("puFecha")||today(),formato:v("puFmt"),red:v("puRed"),nota:v("puNota")};
  if(!base.cliente_id){ toast("Elegí el cliente."); return; }
  if(id){
    const enviado=$("#puEnv").checked;
    if(await run(sb.from("publicados").update(Object.assign({url:v("puUrl"),enviado,enviado_el:enviado?(S.publicados.find(x=>x.id===id)?.enviado_el||new Date().toISOString()):null},base)).eq("id",id),"Link actualizado")) closeModal();
    return;
  }
  const urls=$("#puUrl").value.split(/\s+/).map(x=>x.trim()).filter(Boolean);
  if(!urls.length){ toast("Pegá al menos un link."); return; }
  const rows=urls.map(url=>Object.assign({url,autor:S.me.id},base));
  if(await run(sb.from("publicados").insert(rows), urls.length>1?urls.length+" links cargados":"Link cargado")) closeModal();
}

/* ---------- Modales y formularios ---------- */
function openModal(html){
  $("#modal").className="modal"; $("#modal").innerHTML=html; const bg=$("#modalBg"); bg.classList.add("open"); bg.scrollTop=0; document.body.classList.add("modal-open");
  // en el celular no se abre el teclado solo: eso hacía saltar la pantalla al abrir un formulario
  if(!S.mobile&&!S.tab){ const f=$("#modal input:not([type=checkbox]):not([disabled]), #modal select, #modal textarea"); if(f) f.focus(); }
}
function closeModal(){ $("#modalBg").classList.remove("open"); $("#modal").innerHTML=""; document.body.classList.remove("modal-open"); }
$("#modalBg").addEventListener("click",e=>{ if(e.target.id==="modalBg") closeModal(); });
document.addEventListener("keydown",e=>{ if(e.key==="Escape") closeModal(); });
const opts=(arr,sel)=>arr.map(a=>`<option ${sel===a?"selected":""}>${esc(a)}</option>`).join("");
const memOptions = sel => `<option value="">Sin asignar</option>`+S.miembros.filter(m=>m.activo||m.id===sel).map(m=>`<option value="${m.id}" ${sel===m.id?"selected":""}>${esc(memLabel(m.id))}${m.id===S.me.id?" (vos)":""}</option>`).join("");
const cliOptions = sel => `<option value="">Ninguno / interno</option>`+S.clientes.filter(c=>c.estado!=="Baja"||c.id===sel).map(c=>`<option value="${c.id}" ${sel===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("");
const v = id => { const el=document.getElementById(id); return el?el.value.trim():""; };
const nz = x => x===""?null:x;
// Montos: acepta "$1.575", "1575", "1.575,50", "1575.5"
const parseMonto = s => { let t=String(s??"").replace(/[^\d.,-]/g,""); if(!t) return 0;
  if(t.includes(",")) t=t.replace(/\./g,"").replace(",","."); else if(/^\d{1,3}(\.\d{3})+$/.test(t)) t=t.replace(/\./g,"");
  return Number(t)||0; };
const montoVal = n => (n===""||n==null) ? "" : (Number(n)||0).toLocaleString("es-AR",{maximumFractionDigits:2});
const MONTO_IN = 'type="text" inputmode="decimal" autocomplete="off" onfocus="this.select()" onblur="if(this.value.trim()) this.value=montoVal(parseMonto(this.value))"';
function askDel(table,id,what){
  openModal(`<h2>¿Borrar ${esc(what)}?</h2><p>Se borra para todo el equipo y no se puede deshacer.</p><div class="form"><div class="actions"><button class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri" style="background:var(--danger);border-color:var(--danger)" onclick="doDel('${table}','${id}')">Borrar</button></div></div>`);
}
async function doDel(table,id){
  if(table==="material"){ const m=S.material.find(x=>x.id===id); if(m?.archivo) await sb.storage.from("material").remove([m.archivo.path]); }
  if(table==="entregas"){ const e=S.entregas.find(x=>x.id===id); const paths=(e?.archivos||[]).map(f=>f.path); if(paths.length) await sb.storage.from("entregas").remove(paths); }
  if(await run(sb.from(table).delete().eq("id",id),"Borrado")){ closeModal(); if(table==="clientes") location.hash="clientes"; }
}

function pintarFotosForm(){ const el=$("#tFotos"); if(!el) return; el.innerHTML=(S.pendAtt["form-tarea"]||[]).map((p,i)=>`<div class="pthumb"><img src="${p.url}" alt=""><button type="button" onclick="S.pendAtt['form-tarea'].splice(${i},1);pintarFotosForm()" aria-label="Quitar">✕</button></div>`).join(""); }
function formTarea(id, cliId, vence){
  S.pendAtt["form-tarea"]=[];
  const t=id?S.tareas.find(x=>x.id===id)||{}:{asignado:S.me.id,cliente_id:cliId||"",area:"General"};
  S._tVence = id ? null : (vence||null); // si se abre desde la agenda, queda en ese día
  openModal(`<h2>${id?"Editar tarea":"Nueva tarea"}</h2><form class="form" onsubmit="saveTarea(event,'${id||""}')">
    <label class="f full" for="tTit">Tarea<input type="text" id="tTit" required value="${esc(t.titulo)}" placeholder="Ej: Diseñar 3 placas de feed para TANK"></label>
    <label class="f full" for="tDet">Detalle<textarea id="tDet" onpaste="pegarAdj(event,'form-tarea')" placeholder="Brief, links, referencias">${esc(t.detalle)}</textarea></label>
    <label class="f" for="tAsig">Responsable<select id="tAsig">${memOptions(t.asignado)}</select></label>
    <label class="f" for="tCli">Cliente<select id="tCli">${cliOptions(t.cliente_id)}</select></label>
    <label class="f" for="tArea2">Área<select id="tArea2">${opts(AREAS,t.area)}</select></label>
    <div class="full"><div class="f" style="margin-bottom:6px">Fotos de referencia</div>
      <div class="pend" id="tFotos" style="border:0;padding:0 0 8px"></div>
      <label class="btn" style="cursor:pointer">${icon("image")}Agregar fotos<input type="file" hidden accept="image/*" multiple onchange="agregarAdj('form-tarea',this.files);pintarFotosForm();this.value=''"></label>
      <span class="s" style="margin-left:8px">También podés pegar una captura acá (Ctrl+V).</span>
      ${id?`<div style="margin-top:10px"><a href="#tarea-${id}" onclick="closeModal()">${icon("chat")} Ver la conversación de la tarea (${S.mensajes.filter(m=>m.tarea_id===id).length} mensajes)</a></div>`:""}</div>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="borrarTarea('${id}')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveTarea(e,id){
  e.preventDefault();
  const prev=id?S.tareas.find(x=>x.id===id)||{}:{};
  const data={titulo:v("tTit"),detalle:v("tDet"),asignado:nz(v("tAsig")),cliente_id:nz(v("tCli")),area:v("tArea2")};
  if(!id){ data.estado="pendiente"; data.prioridad="media"; if(S._tVence) data.vence=S._tVence; }
  const btn=e.submitter||document.querySelector("#modal .btn.pri"); if(btn){ btn.disabled=true; btn.textContent="Guardando…"; }
  let tid=id;
  if(id){ if(!await run(sb.from("tareas").update(data).eq("id",id))){ if(btn){btn.disabled=false;btn.textContent="Guardar";} return; } Object.assign(prev,data); }
  else {
    const { data:row, error } = await sb.from("tareas").insert(Object.assign({creado_por:S.me.id},data)).select().single();
    if(error){ toast("No se pudo guardar: "+error.message); if(btn){btn.disabled=false;btn.textContent="Guardar";} return; }
    tid=row.id; applyChange("tareas",{eventType:"INSERT",new:row});
  }
  const fotos=S.pendAtt["form-tarea"]||[];
  if(fotos.length){
    const adjuntos=[];
    for(const p of fotos){
      const blob=await comprimirImagen(p.file);
      const path=`t-${tid}/${Date.now()}_${Math.random().toString(36).slice(2,7)}.${blob.type==="image/png"?"png":blob.type==="image/gif"?"gif":"jpg"}`;
      const up=await sb.storage.from("chat").upload(path,blob,{contentType:blob.type});
      if(!up.error) adjuntos.push({path,nombre:p.file.name,tipo:blob.type,tam:blob.size});
    }
    fotos.forEach(p=>URL.revokeObjectURL(p.url)); S.pendAtt["form-tarea"]=[];
    if(adjuntos.length) await run(sb.from("mensajes").insert({tarea_id:tid,autor:S.me.id,texto:"Fotos de referencia",adjuntos}));
  }
  toast(id?"Tarea actualizada":"Tarea creada"); closeModal();
}

function formEvento(id, fecha, cliId, fer){
  const ev=id?S.eventos.find(x=>x.id===id)||{}:fer?{fecha:fecha||today(),tipo:"Feriado",titulo:"Feriado",sede:"",participantes:[]}:{fecha:fecha||today(),cliente_id:cliId||"",participantes:[S.me.id],tipo:"Reunión",sede:S.me.sede||""};
  const parts=ev.participantes||[];
  openModal(`<h2>${id?"Editar":esFer(ev)?"Marcar feriado":"Agendar"}</h2><form class="form ${esFer(ev)?"es-fer":""}" id="evForm" onsubmit="saveEvento(event,'${id||""}')">
    <label class="f full" for="eTit">Título<input type="text" id="eTit" ${esFer(ev)?"":"required"} value="${esc(ev.titulo)}" placeholder="Ej: Presentación de propuesta a prospecto"></label>
    <label class="f" for="eTipo">Tipo<select id="eTipo" onchange="document.getElementById('evForm').classList.toggle('es-fer',this.value==='Feriado')">${opts(TIPOS_EV,ev.tipo)}</select></label>
    <label class="f" for="eSede">Sede<select id="eSede"><option value="">Todas las sedes</option>${opts(SEDES,ev.sede)}</select></label>
    <label class="f" for="eFecha">Fecha<input type="date" id="eFecha" required value="${esc(ev.fecha)}"></label>
    <label class="f nofer" for="eHora">Hora<input type="time" id="eHora" value="${esc(hhmm(ev.hora))}"></label>
    <label class="f nofer" for="eCli">Cliente<select id="eCli">${cliOptions(ev.cliente_id)}</select></label>
    <label class="f nofer" for="eCont">Prospecto / contacto<input type="text" id="eCont" value="${esc(ev.contacto)}" placeholder="Si no es cliente todavía"></label>
    <label class="f nofer" for="eLugar">Lugar<input type="text" id="eLugar" value="${esc(ev.lugar)}" placeholder="Oficina, local del cliente…"></label>
    <label class="f nofer" for="eLink">Link de videollamada<input type="url" id="eLink" value="${esc(ev.link)}" placeholder="https://meet.google.com/…"></label>
    <div class="full nofer"><div class="f" style="margin-bottom:6px">Participantes</div><div class="chips">${S.miembros.filter(m=>m.activo).map(m=>`<label><input type="checkbox" class="eP" value="${m.id}" ${parts.includes(m.id)?"checked":""}> ${esc(m.nombre||m.email)}</label>`).join("")}</div></div>
    <label class="f full" for="eNotas">Notas / minuta<textarea id="eNotas" placeholder="Temas, acuerdos, próximos pasos">${esc(ev.notas)}</textarea></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('eventos','${id}','este evento')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveEvento(e,id){
  e.preventDefault();
  const data={titulo:v("eTit"),tipo:v("eTipo"),sede:v("eSede"),fecha:v("eFecha"),hora:nz(v("eHora")),cliente_id:nz(v("eCli")),contacto:v("eCont"),lugar:v("eLugar"),link:v("eLink"),notas:v("eNotas"),participantes:[...document.querySelectorAll(".eP:checked")].map(x=>x.value)};
  if(data.tipo==="Feriado") Object.assign(data,{titulo:data.titulo||"Feriado",hora:null,cliente_id:null,contacto:"",lugar:"",link:"",participantes:[]});
  const ok = id ? await run(sb.from("eventos").update(data).eq("id",id),"Actualizado") : await run(sb.from("eventos").insert(Object.assign({creado_por:S.me.id},data)),"Agendado");
  if(ok) closeModal();
}

function formEntrega(id, cliId){
  const en=id?S.entregas.find(x=>x.id===id)||{}:{cliente_id:cliId,formato:"Reel",estado:"En edición",asignado:S.me.id};
  const files=en.archivos||[];
  openModal(`<h2>${id?"Editar pieza":"Nueva pieza"}</h2><form class="form" onsubmit="saveEntrega(event,'${id||""}')">
    <label class="f full" for="nTit">Título<input type="text" id="nTit" required value="${esc(en.titulo)}" placeholder="Ej: Reel promo Black Friday"></label>
    <label class="f" for="nCli">Cliente<select id="nCli" required>${S.clientes.map(c=>`<option value="${c.id}" ${en.cliente_id===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select></label>
    <label class="f" for="nFmt">Formato<select id="nFmt">${opts(FORMATOS,en.formato)}</select></label>
    <label class="f" for="nEst">Estado<select id="nEst">${opts(EST_ENT,en.estado)}</select></label>
    <label class="f" for="nFecha">Fecha de publicación<input type="date" id="nFecha" value="${esc(en.fecha_pub)}"></label>
    <label class="f" for="nAsig">Responsable<select id="nAsig">${memOptions(en.asignado)}</select></label>
    <label class="f" for="nLink">Link (Drive, Canva…)<input type="url" id="nLink" value="${esc(en.link)}" placeholder="https://drive.google.com/…"></label>
    <label class="f full" for="nCopy">Copy / descripción<textarea id="nCopy" placeholder="Texto para publicar, hashtags">${esc(en.copy)}</textarea></label>
    ${id?`<div class="full"><div class="f" style="margin-bottom:6px">Archivos</div><div class="files">${files.length?files.map((f,i)=>`<div class="file"><span>${esc(f.nombre)}</span><span><button type="button" class="btn sm" onclick="downloadFile('${id}',${i})">Descargar</button> <button type="button" class="btn sm ghost danger" onclick="removeFile('${id}',${i})">Quitar</button></span></div>`).join(""):`<span class="s">Sin archivos. Adjuntalos desde la tarjeta de la pieza (hasta ${MAX_MB} MB c/u).</span>`}</div></div>`:`<p class="full s" style="margin:0">Guardá la pieza y después adjuntá los archivos desde su tarjeta (hasta ${MAX_MB} MB c/u; para videos más pesados usá un link de Drive).</p>`}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('entregas','${id}','esta pieza')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveEntrega(e,id){
  e.preventDefault();
  const data={titulo:v("nTit"),cliente_id:v("nCli"),formato:v("nFmt"),estado:v("nEst"),fecha_pub:nz(v("nFecha")),asignado:nz(v("nAsig")),link:v("nLink"),copy:v("nCopy"),actualizado:new Date().toISOString()};
  const ok = id ? await run(sb.from("entregas").update(data).eq("id",id),"Pieza actualizada") : await run(sb.from("entregas").insert(Object.assign({creado_por:S.me.id},data)),"Pieza creada");
  if(ok) closeModal();
}

const dynRow = (cls, fields, a) => `<div class="dyn ${fields.length===2?"two":""} ${cls}">${fields.map(([k,ph])=>`<input type="text" data-k="${k}" placeholder="${ph}" value="${esc((a||{})[k])}" aria-label="${ph}">`).join("")}<button type="button" class="btn sm ghost danger" onclick="this.parentElement.remove()" aria-label="Quitar">✕</button></div>`;
const REC_F=[["nombre","Nombre (Drive creativos, Canva, logos…)"],["url","Link"]];
const ACC_F=[["plataforma","Plataforma (Meta, IG, Tiendanube…)"],["usuario","Usuario / mail"],["link","Link al ítem del gestor"]];
const collect = cls => [...document.querySelectorAll("."+cls)].map(r=>{ const o={}; r.querySelectorAll("input").forEach(i=>o[i.dataset.k]=i.value.trim()); return o; }).filter(o=>Object.values(o).some(Boolean));
function formCliente(id){
  const c=id?cli(id)||{}:{estado:"Alta pendiente",sede:S.me.sede||""};
  const mk=c.marca||{}, rec=(c.recursos||[]).length?c.recursos:[{}];
  openModal(`<h2>${id?"Editar ficha":"Nuevo cliente"}</h2><form class="form" onsubmit="saveCliente(event,'${id||""}')">
    <label class="f" for="cNom">Nombre del negocio<input type="text" id="cNom" required value="${esc(c.nombre)}"></label>
    <label class="f" for="cRub">Rubro<input type="text" id="cRub" value="${esc(c.rubro)}"></label>
    <label class="f" for="cSede">Sede<select id="cSede"><option value="">—</option>${opts(SEDES,c.sede)}</select></label>
    <label class="f" for="cEst">Estado<select id="cEst">${opts(ESTADOS_CLI,c.estado)}</select></label>
    <label class="f" for="cPlan">Servicio<select id="cPlan"><option value="">—</option>${opts(PLANES,c.plan)}</select></label>
    <label class="f" for="cResp">Responsable<select id="cResp">${memOptions(c.responsable)}</select></label>
    <label class="f" for="cCont">Titular / dueño<input type="text" id="cCont" value="${esc(c.contacto)}" placeholder="Nombre de quien decide"></label>
    <label class="f" for="cWa">WhatsApp<input type="text" id="cWa" value="${esc(c.whatsapp)}"></label>
    <label class="f" for="cIni">Cliente desde<input type="date" id="cIni" value="${esc(c.inicio)}"></label>
    <label class="f" for="cInv">Inversión en ads<input type="text" id="cInv" value="${esc(c.inversion)}" placeholder="Ej: $25.000/día"></label>
    <div class="full"><div class="f" style="margin-bottom:6px">Recursos y carpetas</div><div id="recList">${rec.map(r=>dynRow("rec",REC_F,r)).join("")}</div><button type="button" class="btn sm" onclick="document.getElementById('recList').insertAdjacentHTML('beforeend',dynRow('rec',REC_F))">+ Link</button></div>
    <div class="actions"><div>${id&&isAdmin()?`<button type="button" class="btn danger" onclick="askDel('clientes','${id}','la ficha de ${esc(c.nombre)} y todo su contenido')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveCliente(e,id){
  e.preventDefault();
  // ficha simple: solo lo necesario (lo que ya estaba cargado en los campos que se sacaron queda guardado)
  const data={nombre:v("cNom"),rubro:v("cRub"),sede:v("cSede"),estado:v("cEst"),plan:v("cPlan"),responsable:nz(v("cResp")),contacto:v("cCont"),whatsapp:v("cWa"),inicio:nz(v("cIni")),inversion:v("cInv"),
    recursos:collect("rec"),actualizado:new Date().toISOString()};
  const prevC=id?cli(id):null;
  if(prevC&&prevC.estado==="Alta pendiente"&&data.estado==="Activo"&&!isAdmin()){ toast("Solo Marcelo puede pasar un cliente de Alta pendiente a Activo."); return; }
  if(data.estado==="Alta pendiente"&&!(prevC&&prevC.alta_token)) data.alta_token=altaToken();
  if(id){ if(await run(sb.from("clientes").update(data).eq("id",id),"Ficha actualizada")) closeModal(); }
  else {
    const { data:row, error } = await sb.from("clientes").insert(data).select().single();
    if(error){ toast("No se pudo guardar: "+error.message); return; }
    toast("Cliente creado"); closeModal(); S.clientes.push(row); location.hash="cliente-"+row.id;
  }
}

function formEnfoque(){
  const e=cfg("enfoque")||{}, objs=(Array.isArray(e.objetivos)?e.objetivos:[]).map(o=>o.t).join("\n");
  openModal(`<h2>Enfoque de la semana</h2><form class="form" onsubmit="saveEnfoque(event)">
    <label class="f full" for="fTxt">Prioridad principal<textarea id="fTxt" placeholder="Ej: Cerrar 5 clientes nuevos en Salta y dejar listas las campañas de diciembre.">${esc(e.texto)}</textarea></label>
    <label class="f full" for="fObj">Objetivos (uno por línea)<textarea id="fObj">${esc(objs)}</textarea></label>
    <div class="actions"><span></span><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div></form>`);
}
async function saveEnfoque(ev){
  ev.preventDefault();
  const old=(cfg("enfoque")||{}).objetivos||[];
  const objetivos=v("fObj").split("\n").map(s=>s.trim()).filter(Boolean).map(t=>({t,hecho:!!(old.find(o=>o.t===t)||{}).hecho}));
  if(await run(sb.from("config").upsert({clave:"enfoque",valor:{texto:v("fTxt"),objetivos,por:S.me.id},actualizado:new Date().toISOString()}),"Enfoque guardado")) closeModal();
}
async function toggleObj(i){
  const e=cfg("enfoque"); if(!e) return;
  const valor=Object.assign({},e,{objetivos:e.objetivos.map((o,j)=>j===i?{t:o.t,hecho:!o.hecho}:o)});
  await run(sb.from("config").update({valor,actualizado:new Date().toISOString()}).eq("clave","enfoque"));
}

/* ---------- Arranque ---------- */
boot().then(handleRecovery);


/* =========================================================
   Ads clientes: campañas, inversión cargada por el cliente y reportes por WhatsApp
   ========================================================= */
const OBJ_ADS = ["Mensajes","Tráfico","Ventas","Alcance","Otro"];
const EST_ADS = [["Activa","ok"],["Pausada","warn"],["Terminada","bad"]];
const MET_ADS = {
  "Mensajes":[["prospectos","Prospectos (conversaciones)"]],
  "Tráfico":[["visitas","Visitas al perfil"],["seguidores","Seguidores nuevos"]],
  "Ventas":[["ventas","Ventas"],["prospectos","Prospectos"]],
  "Alcance":[["alcance","Personas alcanzadas"]],
  "Otro":[["resultado","Resultados"]]
};
const MET_TXT = {prospectos:"PROSPECTOS",visitas:"VISITAS AL PERFIL",seguidores:"SEGUIDORES NUEVOS",ventas:"VENTAS",alcance:"PERSONAS ALCANZADAS",resultado:"RESULTADOS"};
const OBJ_TXT = {
  "Mensajes":"",
  "Tráfico":"Con la campaña de tráfico se busca en puntual poder colocar datos orgánicos a través de Instagram, donde podamos aumentar la comunidad como así también la tasa de mensajes por ese medio.",
  "Ventas":"Con la campaña de ventas se busca generar compras directas en la tienda.",
  "Alcance":"Con la campaña de alcance se busca que más personas de la zona conozcan la marca.",
  "Otro":""
};
const pesos = n => "$"+(Math.round(Number(n)||0)).toLocaleString("es-AR");
const diasEntre = (a,b) => Math.round((parseYmd(b)-parseYmd(a))/864e5);
const fmtLargo = s => { const d=parseYmd(s); return d.getDate()+" "+MESES[d.getMonth()]; };
const campsDe = cid => S.ads_campanas.filter(c=>c.cliente_id===cid).sort((a,b)=>(a.estado==="Activa"?0:1)-(b.estado==="Activa"?0:1)||String(b.inicio).localeCompare(String(a.inicio)));
const saldosDe = cid => S.ads_saldos.filter(x=>x.cliente_id===cid).sort((a,b)=>String(b.fecha).localeCompare(String(a.fecha)));
const repsDe = cid => S.ads_reportes.filter(x=>x.cliente_id===cid).sort((a,b)=>String(b.hasta).localeCompare(String(a.hasta))||String(b.creado).localeCompare(String(a.creado)));
const invDiaActiva = cid => S.ads_campanas.filter(c=>c.cliente_id===cid&&c.estado==="Activa").reduce((a,c)=>a+Number(c.inversion_diaria||0),0);
/* Consumo estimado: inversión por día × días que la campaña estuvo activa.
   "acumulado" guarda lo ya cerrado (antes de una pausa o de un cambio de presupuesto);
   "tramo_desde" es desde cuándo corre el tramo actual (null = inicio). */
function consumoCamp(k, hasta){
  hasta=hasta||today();
  let dias=0;
  if(k.estado==="Activa"){
    const desde=k.tramo_desde||k.inicio, fin=k.fin&&k.fin<hasta?k.fin:hasta;
    if(desde&&desde<=fin) dias=diasEntre(desde,fin)+1;
  }
  return Number(k.acumulado||0)+dias*Number(k.inversion_diaria||0);
}
function plataCli(cid){
  const cargado=saldosDe(cid).reduce((a,x)=>a+Number(x.monto||0),0);
  const consumido=campsDe(cid).reduce((a,k)=>a+consumoCamp(k),0);
  const queda=cargado-consumido, porDia=invDiaActiva(cid);
  const dias=porDia>0&&queda>0?Math.floor(queda/porDia):(porDia>0?0:null);
  return {cargado,consumido,queda,porDia,dias,hasta:dias!=null?addDays(today(),dias):null,poco:porDia>0&&dias!=null&&dias<=5};
}
const saldoDisp = cid => Math.max(0,plataCli(cid).queda);

function periodoCamp(c){
  const t=today(), d=diasEntre(c.inicio,t)+1;
  if(c.fin){ const tot=diasEntre(c.inicio,c.fin)+1, falta=diasEntre(t,c.fin);
    return `${fmtDate(c.inicio)} → ${fmtDate(c.fin)} · ${c.inicio>t?"arranca "+fmtDate(c.inicio):falta<0?"terminó":`día ${Math.min(d,tot)} de ${tot}${falta>=0?` · faltan ${falta} día${falta===1?"":"s"}`:""}`}`; }
  return c.inicio>t ? `Arranca ${fmtDate(c.inicio)}` : `Desde ${fmtDate(c.inicio)} · día ${d}`;
}

function vAds(){
  const q=(S.adsQ||"").toLowerCase(), fil=S.adsFil||"activas";
  const act=S.ads_campanas.filter(c=>c.estado==="Activa");
  const todos=[...new Set([...S.ads_campanas.map(c=>c.cliente_id),...S.ads_saldos.map(x=>x.cliente_id)])].map(id=>cli(id)).filter(Boolean);
  const pocos=todos.filter(c=>plataCli(c.id).poco);
  const cids=todos.filter(c=>fil==="todos"||(fil==="poco"?plataCli(c.id).poco:act.some(k=>k.cliente_id===c.id)))
    .filter(c=>!q||[c.nombre,c.contacto].join(" ").toLowerCase().includes(q))
    .sort((a,b)=>a.nombre.localeCompare(b.nombre));
  const seg=`<div class="seg ads-fil"><button class="${fil==="activas"?"on":""}" onclick="S.adsFil='activas';render()">Activas</button><button class="${fil==="poco"?"on":""}" onclick="S.adsFil='poco';render()">Por agotarse${pocos.length?` (${pocos.length})`:""}</button><button class="${fil==="todos"?"on":""}" onclick="S.adsFil='todos';render()">Todas</button></div>`;
  return `<div class="eyebrow">Cuentas</div><div class="ads-top"><h1>Ads clientes</h1>${seg}${S.mobile?"":`<button class="btn sm ghost ads-nueva" onclick="formCampAds()">${icon("plus")}Nueva campaña</button>`}</div>
  ${cids.length?(S.mobile||innerWidth<=1250?adsMovil(cids,fil):adsTabla(cids,fil)):`<div class="card">${emptyMsg(fil==="poco"?"Ningún cliente está por quedarse sin saldo.":fil==="todos"?"Todavía no hay campañas cargadas.":"No hay campañas activas. Tocá “Nueva campaña” para cargar la primera.","mega")}</div>`}`;
}

/* ---------- Ads clientes · tabla estilo Administrador de anuncios ---------- */
/* Resultados y costo salen de los reportes guardados: cada reporte guarda, por campaña, la métrica y la inversión por día del período */
function campRes(k){
  const m=(MET_ADS[k.objetivo]||[["resultado","Resultados"]])[0];
  let res=null, gasto=0, ult=null;
  repsDe(k.cliente_id).forEach(r=>{ const v=(r.datos||{})[k.id]; if(!v||typeof v!=="object") return;
    const n=v[m[0]]; if(n===""||n==null||isNaN(Number(n))) return;
    res=(res||0)+Number(n); gasto+=(Number(v.inv)||0)*Math.max(1,diasEntre(r.desde,r.hasta)); if(!ult||r.hasta>ult) ult=r.hasta; });
  const uno={prospectos:"prospecto",visitas:"visita",seguidores:"seguidor",ventas:"venta",alcance:"persona",resultado:"resultado"}[m[0]]||"resultado";
  return {res, lab:m[1].replace(/\s*\(.*\)/,""), uno, cpr: res>0&&gasto>0 ? gasto/res : null, ult};
}
const ADS_COLS=`<th class="ad-ck"></th><th>NOMBRE</th><th class="num">Resultados</th><th>Entrega</th><th class="num">Costo por resultado</th><th class="num">Presupuesto</th><th class="num">Gastado</th><th>Saldo del cliente</th><th class="ad-acc"></th>`;
function adsEntrega(k,p){
  if(k.estado==="Activa" && p.porDia>0 && p.queda<=0) return `<span class="ad-st bad"><i></i>Sin saldo</span>`;
  if(k.estado==="Activa" && k.inicio>today()) return `<span class="ad-st pro"><i></i>Programada</span>`;
  return `<span class="ad-st ${k.estado==="Activa"?"ok":k.estado==="Pausada"?"pau":""}"><i></i>${k.estado==="Activa"?"Activa":k.estado==="Pausada"?"Pausada":"Terminada"}</span>`;
}
function adsSaldoCel(c){
  const p=plataCli(c.id), sal=saldosDe(c.id);
  if(!sal.length && !(p.consumido>0)) return `<span class="s">Sin carga</span>`;
  const q=Math.max(0,p.queda), pc=p.cargado>0?Math.min(100,q/p.cargado*100):0, cl=p.porDia>0&&p.queda<=0?"b":p.poco?"w":"";
  return `<div class="ad-sal"><b>${pesos(q)}</b>${p.porDia>0?`<small class="${cl?"bad":""}">${p.queda>0?(p.dias===0?"se termina hoy":p.dias+" día"+(p.dias===1?"":"s")):"sin saldo"}</small>`:""}<div class="ad-bar"><i class="${cl}" style="width:${Math.max(pc,q>0?3:0)}%"></i></div></div>`;
}
function adsFilaCamp(k,conCli){
  const c=cli(k.cliente_id), p=plataCli(k.cliente_id), r=campRes(k), on=k.estado==="Activa";
  return `<tr class="ad-camp ${conCli?"":"ind"}"><td class="ad-ck"></td>
    <td><button type="button" class="ad-nom" onclick="formCampAds('${k.id}')" title="Editar campaña">${esc(k.nombre||k.objetivo||"Campaña")}</button><small>${conCli&&c?esc(c.nombre)+" · ":""}${esc([k.plataforma,k.objetivo].filter(Boolean).join(" · "))}</small></td>
    <td class="num">${r.res!=null?`<b>${Number(r.res).toLocaleString("es-AR")}</b><small>${esc(r.lab)}</small>`:`<span class="s">—</span>`}</td>
    <td><div class="ad-ent"><button type="button" class="ad-sw ${on?"on":""}" role="switch" aria-checked="${on}" onclick="setCampAds('${k.id}','estado','${on?"Pausada":"Activa"}')" title="${on?"Pausar campaña":"Activar campaña"}" ${k.estado==="Terminada"?"disabled":""}></button>${adsEntrega(k,p)}</div></td>
    <td class="num">${r.cpr!=null?`<b>${pesos(Math.round(r.cpr))}</b><small>por ${r.uno}</small>`:`<span class="s">—</span>`}</td>
    <td class="num">${pesos(k.inversion_diaria)}<small>Diario</small></td>
    <td class="num">${pesos(consumoCamp(k))}</td>
    <td>${conCli&&c?adsSaldoCel(c):""}</td>
    <td class="ad-acc">${conCli?`<button class="btn sm ghost" onclick="abrirReporte('${k.cliente_id}')" title="Armar reporte">${icon("send")}</button>`:""}</td></tr>`;
}
function adsFilaCli(c){
  const camps=campsDe(c.id), open=!!S.adsOpen[c.id], p=plataCli(c.id), act=camps.filter(k=>k.estado==="Activa");
  let res=0,gasto=0,hay=false; camps.forEach(k=>{ const r=campRes(k); if(r.res!=null){ hay=true; res+=r.res; if(r.cpr!=null) gasto+=r.cpr*r.res; } });
  const ult=repsDe(c.id)[0], gast=camps.reduce((a,k)=>a+consumoCamp(k),0), sinSal=p.porDia>0&&p.queda<=0;
  return `<tr class="ad-cli ${open?"open":""} ${p.poco||sinSal?"alerta":""}"><td class="ad-ck"><button type="button" class="ad-exp" onclick="S.adsOpen['${c.id}']=!S.adsOpen['${c.id}'];render()" aria-expanded="${open}" aria-label="${open?"Cerrar":"Ver"} campañas de ${esc(c.nombre)}"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button></td>
    <td><a class="ad-cn" href="#cliente-${c.id}" onclick="S.cliTab='ads'">${esc(c.nombre)}</a><small>${camps.length} campaña${camps.length===1?"":"s"}${ult?` · último reporte ${fmtDate(ult.hasta)}`:""}</small></td>
    <td class="num">${hay?`<b>${res.toLocaleString("es-AR")}</b>`:`<span class="s">—</span>`}</td>
    <td>${sinSal?`<span class="ad-st bad"><i></i>Sin saldo</span>`:act.length?`<span class="ad-st ok"><i></i>${act.length} activa${act.length===1?"":"s"}</span>`:`<span class="ad-st"><i></i>Sin activas</span>`}</td>
    <td class="num">${hay&&res>0&&gasto>0?`<b>${pesos(Math.round(gasto/res))}</b><small>promedio</small>`:`<span class="s">—</span>`}</td>
    <td class="num">${p.porDia?pesos(p.porDia)+"<small>Diario</small>":`<span class="s">—</span>`}</td>
    <td class="num"><b>${pesos(gast)}</b></td>
    <td>${adsSaldoCel(c)}<button type="button" class="ad-inv" onclick="formSaldoAds('${c.id}')" title="Cargar inversión del cliente">+ Cargar inversión</button></td>
    <td class="ad-acc"><div class="ad-accs"><button class="btn sm" onclick="abrirReporte('${c.id}')" ${camps.length?"":"disabled"} title="Armar reporte">${icon("send")}Reporte</button></div></td></tr>
    ${open?camps.map(k=>adsFilaCamp(k,false)).join("")+`<tr class="ad-camp ind ad-addr"><td></td><td colspan="8"><button type="button" class="ad-add" onclick="formCampAds(null,'${c.id}')">${icon("plus")}Agregar campaña${camps.length?"":" · todavía no tiene"}</button></td></tr>`:""}`;
}
function adsTabla(cids,fil){
  const tab=S.adsTab||"cli", ids=new Set(cids.map(c=>c.id));
  let camps=S.ads_campanas.filter(k=>ids.has(k.cliente_id)&&(fil!=="activas"||k.estado==="Activa"));
  camps.sort((a,b)=>(a.estado!=="Activa")-(b.estado!=="Activa")||String(cli(a.cliente_id)?.nombre).localeCompare(String(cli(b.cliente_id)?.nombre)));
  const allC=cids.flatMap(c=>campsDe(c.id));
  let res=0,gas=0,cr=0; allC.forEach(k=>{ const r=campRes(k); if(r.res!=null){ res+=r.res; if(r.cpr!=null) cr+=r.cpr*r.res; } gas+=consumoCamp(k); });
  const abiertos=cids.filter(c=>S.adsOpen[c.id]).length;
  return `<div class="ad-wrap">
    <div class="ad-tabs"><button class="${tab==="cli"?"on":""}" onclick="S.adsTab='cli';render()">${icon("users")}Clientes <span>${cids.length}</span></button><button class="${tab==="camp"?"on":""}" onclick="S.adsTab='camp';render()">${icon("mega")}Campañas <span>${tab==="camp"?camps.length:allC.filter(k=>fil!=="activas"||k.estado==="Activa").length}</span></button>
      <span class="ad-sp"></span>${tab==="cli"?`<button class="btn sm ghost" onclick="${abiertos?`S.adsOpen={}`:`S.adsOpen=Object.fromEntries(${JSON.stringify(cids.map(c=>c.id)).replace(/"/g,"'")}.map(x=>[x,1]))`};render()">${abiertos?"Cerrar todos":"Desplegar todos"}</button>`:""}</div>
    <div class="ad-scroll"><table class="ad-t"><thead><tr>${ADS_COLS.replace("NOMBRE",tab==="cli"?"Cliente / campaña":"Campaña")}</tr></thead><tbody>
    ${tab==="cli"?cids.map(adsFilaCli).join(""):camps.map(k=>adsFilaCamp(k,true)).join("")||`<tr><td colspan="9" class="s">No hay campañas.</td></tr>`}
    </tbody><tfoot><tr><td></td><td>${tab==="cli"?cids.length+" cliente"+(cids.length===1?"":"s"):camps.length+" campaña"+(camps.length===1?"":"s")}</td><td class="num">${res?res.toLocaleString("es-AR"):"—"}<small>resultados</small></td><td></td><td class="num">${res>0&&cr>0?pesos(Math.round(cr/res)):"—"}<small>promedio</small></td><td class="num">${pesos(invDiaTot(cids))}<small>por día</small></td><td class="num">${pesos(gas)}</td><td></td><td></td></tr></tfoot></table></div>
    <p class="ad-nota s">Resultados y costo por resultado salen de los reportes que guardás. Gastado es el estimado de la app (inversión por día × días activa).</p>
  </div>`;
}
/* Celular: misma lógica que la tabla, en tarjetas por cliente desplegables */
function adsMovCamp(k,conCli){
  const c=cli(k.cliente_id), p=plataCli(k.cliente_id), r=campRes(k), on=k.estado==="Activa";
  return `<div class="amc">
    <div class="amc-h"><button type="button" class="ad-sw ${on?"on":""}" role="switch" aria-checked="${on}" onclick="setCampAds('${k.id}','estado','${on?"Pausada":"Activa"}')" aria-label="${on?"Pausar":"Activar"} campaña" ${k.estado==="Terminada"?"disabled":""}></button>
      <button type="button" class="amc-n" onclick="formCampAds('${k.id}')"><b>${esc(k.nombre||k.objetivo||"Campaña")}</b><small>${conCli&&c?esc(c.nombre)+" · ":""}${esc([k.plataforma,k.objetivo].filter(Boolean).join(" · "))}</small></button>
      ${adsEntrega(k,p)}</div>
    <div class="amc-m"><div><small>Resultados</small><b>${r.res!=null?Number(r.res).toLocaleString("es-AR"):"—"}</b></div><div><small>Costo c/u</small><b>${r.cpr!=null?pesos(Math.round(r.cpr)):"—"}</b></div><div><small>Por día</small><b>${pesos(k.inversion_diaria)}</b></div><div><small>Gastado</small><b>${pesos(consumoCamp(k))}</b></div></div>
  </div>`;
}
function adsMovCli(c){
  const camps=campsDe(c.id), open=!!S.adsOpen[c.id], p=plataCli(c.id), act=camps.filter(k=>k.estado==="Activa"), sal=saldosDe(c.id);
  let res=0,gasto=0,hay=false; camps.forEach(k=>{ const r=campRes(k); if(r.res!=null){ hay=true; res+=r.res; if(r.cpr!=null) gasto+=r.cpr*r.res; } });
  const ult=repsDe(c.id)[0], gast=camps.reduce((a,k)=>a+consumoCamp(k),0), sinSal=p.porDia>0&&p.queda<=0;
  const q=Math.max(0,p.queda), pc=p.cargado>0?Math.min(100,q/p.cargado*100):0, cl=sinSal?"b":p.poco?"w":"";
  return `<section class="amk ${open?"open":""} ${p.poco||sinSal?"alerta":""}">
    <div class="amk-h"><button type="button" class="amk-t" onclick="S.adsOpen['${c.id}']=!S.adsOpen['${c.id}'];render()" aria-expanded="${open}">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <span><b>${esc(c.nombre)}</b><small>${camps.length} campaña${camps.length===1?"":"s"}${ult?` · último reporte ${fmtDate(ult.hasta)}`:""}</small></span></button>
      ${sinSal?`<span class="ad-st bad"><i></i>Sin saldo</span>`:act.length?`<span class="ad-st ok"><i></i>${act.length} activa${act.length===1?"":"s"}</span>`:`<span class="ad-st"><i></i>Sin activas</span>`}</div>
    <div class="amc-m"><div><small>Resultados</small><b>${hay?res.toLocaleString("es-AR"):"—"}</b></div><div><small>Costo prom.</small><b>${hay&&res>0&&gasto>0?pesos(Math.round(gasto/res)):"—"}</b></div><div><small>Por día</small><b>${p.porDia?pesos(p.porDia):"—"}</b></div><div><small>Gastado</small><b>${pesos(gast)}</b></div></div>
    <div class="amk-sal"><div><small>Saldo del cliente</small><b>${sal.length||p.consumido>0?pesos(q):"Sin carga"}</b>${p.porDia>0&&(sal.length||p.consumido>0)?`<span class="${cl?"bad":""}">${p.queda>0?(p.dias===0?"se termina hoy":p.dias+" día"+(p.dias===1?"":"s")):"sin saldo"}</span>`:""}</div>${sal.length||p.consumido>0?`<div class="ad-bar"><i class="${cl}" style="width:${Math.max(pc,q>0?3:0)}%"></i></div>`:""}</div>
    <div class="amk-acts"><button class="btn sm" onclick="abrirReporte('${c.id}')" ${camps.length?"":"disabled"}>${icon("send")}Reporte</button><button class="btn sm ghost" onclick="formSaldoAds('${c.id}')">${icon("plus")}Inversión</button></div>
    ${open?`<div class="amk-camps">${camps.map(k=>adsMovCamp(k,false)).join("")}<button type="button" class="ad-add" onclick="formCampAds(null,'${c.id}')">${icon("plus")}Agregar campaña</button></div>`:""}
  </section>`;
}
function adsMovil(cids,fil){
  const tab=S.adsTab||"cli", ids=new Set(cids.map(c=>c.id));
  const camps=S.ads_campanas.filter(k=>ids.has(k.cliente_id)&&(fil!=="activas"||k.estado==="Activa"))
    .sort((a,b)=>(a.estado!=="Activa")-(b.estado!=="Activa")||String(cli(a.cliente_id)?.nombre).localeCompare(String(cli(b.cliente_id)?.nombre)));
  return `<div class="ad-tabs am-tabs"><button class="${tab==="cli"?"on":""}" onclick="S.adsTab='cli';render()">${icon("users")}Clientes <span>${cids.length}</span></button><button class="${tab==="camp"?"on":""}" onclick="S.adsTab='camp';render()">${icon("mega")}Campañas <span>${camps.length}</span></button></div>
    <div class="am-list">${tab==="cli"?cids.map(adsMovCli).join(""):(camps.map(k=>adsMovCamp(k,true)).join("")||`<div class="card s">No hay campañas.</div>`)}</div>`;
}
const invDiaTot = cids => cids.reduce((a,c)=>a+invDiaActiva(c.id),0);
function adsCampRow(k){
  const t=today(), act=k.estado==="Activa", gastado=consumoCamp(k);
  let info=[k.plataforma, k.objetivo].filter(Boolean).join(" · ");
  if(!act && k.tramo_desde && k.tramo_desde<=addDays(t,1)) info+=` · ${k.estado==="Pausada"?"pausada":"terminada"} el ${fmtDate(addDays(k.tramo_desde,-1))}`;
  else info+=" · "+periodoCamp(k).replace(/^Desde /,"desde ").replace(/^Arranca /,"arranca ");
  return `<div class="acamp ${act?"on":""} est-${esc((k.estado||"").toLowerCase())}">
    <div class="acamp-m"><div class="acamp-n">${esc(k.nombre||k.objetivo||"Campaña")}</div><div class="acamp-s">${esc(info)}${k.link?` · <a href="${esc(safeUrl(k.link)||"#")}" target="_blank" rel="noopener">Administrador</a>`:""}</div></div>
    <div class="acamp-inv"><b>${pesos(k.inversion_diaria)}</b><span>por día${gastado>0?` · lleva ${pesos(gastado)}`:""}</span></div>
    <div class="acamp-est" role="group" aria-label="Estado de la campaña">${EST_ADS.map(([e])=>`<button type="button" class="${k.estado===e?"on":""} e-${e.toLowerCase()}" onclick="setCampAds('${k.id}','estado','${e}')">${e}</button>`).join("")}</div>
    <button class="btn sm ghost ic acamp-ed" onclick="formCampAds('${k.id}')" title="Editar campaña" aria-label="Editar campaña">${icon("edit")}</button>
  </div>`;
}
function adsCard(c, enFicha){
  const camps=campsDe(c.id), sal=saldosDe(c.id), reps=repsDe(c.id), p=plataCli(c.id);
  const hist=S.adsHist[c.id];
  const ini=String(c.nombre||"?").replace(/[^\p{L}\p{N} ]/gu,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
  return `<section class="adsc2 ${p.poco?"poco":""}">
    <div class="adsc2-h">
      ${enFicha?`<div class="adsc2-cli"><b>Campañas y pauta</b></div>`:`<a class="adsc2-cli" href="#cliente-${c.id}" onclick="S.cliTab='ads'"><span class="adsc2-av">${esc(ini)}</span><b>${esc(c.nombre)}</b></a>`}
      <div class="adsc2-acts"><button class="btn adsc2-rep" onclick="abrirReporte('${c.id}')" ${camps.length?"":"disabled"}>${icon("send")}Armar reporte</button><button class="btn adsc2-b" onclick="formSaldoAds('${c.id}')">${icon("plus")}Inversión</button><button class="btn adsc2-b" onclick="formCampAds(null,'${c.id}')">${icon("plus")}Campaña</button></div>
    </div>
    <div class="adsc2-body">
      <div class="acamps">${camps.map(adsCampRow).join("")||`<div class="s" style="padding:4px 0 8px">Sin campañas cargadas. Tocá “Campaña” para sumar la primera.</div>`}</div>
      <div class="aplata ${p.poco?"poco":""}">
        <div class="aplata-t">Inversión del cliente</div>
        ${sal.length||p.consumido>0?`<div class="aplata-g">
          <div><small>Cargó</small><b>${pesos(p.cargado)}</b></div>
          <div><small>Consumido</small><b>${pesos(p.consumido)}</b></div>
          <div><small>Queda</small><b class="q">${pesos(Math.max(0,p.queda))}</b></div>
          <div><small>Alcanza hasta</small><b class="q">${p.porDia>0?(p.queda>0?fmtLargo(p.hasta):"Sin saldo"):"—"}</b></div>
        </div>
        <div class="aplata-n">${p.queda<0?`<span class="bad">Se consumió ${pesos(-p.queda)} más de lo cargado. </span>`:p.poco?`<span class="bad">${p.dias===0?"Hoy se termina el saldo. ":`Quedan ${p.dias} día${p.dias===1?"":"s"} de pauta. `}</span>`:p.porDia>0&&p.dias!=null?`A ${pesos(p.porDia)}/día quedan unos ${p.dias} días. `:p.porDia===0?"Sin campañas activas: no se descuenta. ":""}
          ${sal.length?`Cargas: ${sal.map(x=>`<button type="button" class="aplata-c" onclick="formSaldoAds('${c.id}','${x.id}')" title="Editar carga">${pesos(x.monto)}</button>`).join(" + ")}`:"Todavía no cargó inversión."}</div>`
        :`<div class="aplata-n">Todavía no cargó inversión. Tocá “Inversión” cuando te mande plata para la pauta.</div>`}
      </div>
      ${repsBloque(c.id,reps)}
    </div>
  </section>`;
}

/* Números de cada reporte: prospectos generados y $ por día (suma de las campañas del reporte) */
function repNums(r){
  const d=r.datos||{}; let prosp=null, inv=0;
  Object.values(d).forEach(x=>{ if(!x||typeof x!=="object") return; const p=Number(x.prospectos); if(!isNaN(p)&&x.prospectos!==""&&x.prospectos!=null) prosp=(prosp||0)+p; inv+=Number(x.inv)||0; });
  return {prosp,inv};
}
function repsBloque(cid,reps){
  if(!reps.length) return "";
  const open=!!S.adsHist[cid], r0=reps[0];
  return `<div class="areps ${open?"open":""}">
    <button type="button" class="areps-h" onclick="S.adsHist['${cid}']=!S.adsHist['${cid}'];render()" aria-expanded="${open}">
      <span>${icon("clock")}<b>Reportes</b>&nbsp;·&nbsp;último ${fmtDate(r0.desde)} – ${fmtDate(r0.hasta)}</span>
      <span class="areps-n">${reps.length>1?reps.length:""}<svg class="areps-ar" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    </button>
    ${open?`<div class="areps-l">${reps.map(r=>{ const k=repNums(r); return `<div class="rep"><div class="rpi"><b>${fmtDate(r.desde)} – ${fmtDate(r.hasta)}</b><span class="s">${diasEntre(r.desde,r.hasta)} días</span></div>
      <div class="rpn"><div><b>${k.prosp!=null?k.prosp:"—"}</b><small>prospectos</small></div><div><b>${k.inv?pesos(k.inv):"—"}</b><small>por día</small></div></div>
      <button class="btn sm ghost" onclick="verReporte('${r.id}')" title="Ver el mensaje del reporte">Ver</button></div>`; }).join("")}</div>`:""}
  </div>`;
}
/* Ads clientes: un cuadrado por cliente, todo a simple vista */
function adsTile(c){
  const camps=campsDe(c.id).slice().sort((a,b)=>(a.estado!=="Activa")-(b.estado!=="Activa")), sal=saldosDe(c.id), reps=repsDe(c.id), p=plataCli(c.id);
  const ini=String(c.nombre||"?").replace(/[^\p{L}\p{N} ]/gu,"").split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join("").toUpperCase()||"?";
  const hayPlata=sal.length||p.consumido>0, sinSaldo=p.porDia>0&&p.queda<=0;
  const estCls=k=>k.estado==="Activa"?"on":k.estado==="Pausada"?"pau":"fin";
  return `<section class="atile ${p.poco||sinSaldo?"poco":""}">
    <div class="atile-h"><a href="#cliente-${c.id}" onclick="S.cliTab='ads'"><span class="adsc2-av">${esc(ini)}</span><b>${esc(c.nombre)}</b></a>
      <button class="atile-rep" onclick="abrirReporte('${c.id}')" ${camps.length?"":"disabled"} title="Armar reporte">${icon("send")}Reporte</button></div>
    <div class="atile-camps">${camps.length?camps.map(k=>`<div class="atc ${estCls(k)}">
        <button type="button" class="atc-m" onclick="formCampAds('${k.id}')" title="Editar campaña"><b>${esc(k.objetivo||k.nombre||"Campaña")}</b><span>${pesos(k.inversion_diaria)}/día${consumoCamp(k)>0?" · lleva "+pesos(consumoCamp(k)):""}</span></button>
        <div class="atc-est" role="group" aria-label="Estado">${EST_ADS.map(([e])=>`<button type="button" class="${k.estado===e?"on":""} e-${e.toLowerCase()}" onclick="setCampAds('${k.id}','estado','${e}')" title="${e}">${e==="Pausada"?"Pausa":e==="Terminada"?"Fin":e}</button>`).join("")}</div>
      </div>`).join(""):`<div class="s atile-vacio">Sin campañas.</div>`}</div>
    <div class="atile-plata">
      ${hayPlata?`<div class="atp-big"><small>Queda</small><b>${pesos(Math.max(0,p.queda))}</b></div>
      <div class="atp-big"><small>Alcanza hasta</small><b>${p.porDia>0?(p.queda>0?fmtDate(p.hasta):"Sin saldo"):"—"}</b>${p.porDia>0&&p.queda>0&&p.dias!=null?`<span class="${p.poco?"bad":""}">${p.dias===0?"se termina hoy":p.dias+" día"+(p.dias===1?"":"s")}</span>`:""}</div>
      <div class="atp-sm">Cargó <b title="${esc(sal.map(x=>pesos(x.monto)).join(" + "))}">${pesos(p.cargado)}</b> · consumido <b>${pesos(p.consumido)}</b></div>`
      :`<div class="atp-sm">Todavía no cargó inversión.</div>`}
    </div>
    <div class="atile-acts"><button class="btn sm" onclick="formSaldoAds('${c.id}')">${icon("plus")}Inversión</button><button class="btn sm" onclick="formCampAds(null,'${c.id}')">${icon("plus")}Campaña</button></div>
    ${repsBloque(c.id,reps)}
  </section>`;
}

function cambioTramo(c, nuevo){
  // cierra lo consumido hasta hoy y arranca el tramo nuevo, para que pausas y cambios de presupuesto no reescriban lo ya gastado
  const t=today(), out={};
  if("estado" in nuevo && nuevo.estado!==c.estado){
    if(c.estado==="Activa"){ out.acumulado=consumoCamp(c); out.tramo_desde=addDays(t,1); }
    else if(nuevo.estado==="Activa"){ out.tramo_desde = c.tramo_desde&&c.tramo_desde>t ? c.tramo_desde : (c.inicio>t?c.inicio:t); }
  }
  if("inversion_diaria" in nuevo && Number(nuevo.inversion_diaria)!==Number(c.inversion_diaria) && c.estado==="Activa" && (nuevo.estado||c.estado)==="Activa" && c.inicio<=t){
    out.acumulado=consumoCamp(c); out.tramo_desde=addDays(t,1);
  }
  return out;
}
async function setCampAds(id,k,val){
  const c=S.ads_campanas.find(x=>x.id===id); if(!c||c[k]===val) return;
  const cambio=Object.assign({[k]:val},cambioTramo(c,{[k]:val}));
  const prev={}; Object.keys(cambio).forEach(x=>prev[x]=c[x]);
  Object.assign(c,cambio); render();
  const { error } = await sb.from("ads_campanas").update(Object.assign({actualizado:new Date().toISOString()},cambio)).eq("id",id);
  if(error){ Object.assign(c,prev); render(); toast("No se pudo guardar."); } else if(k==="estado") toast("Campaña "+val.toLowerCase());
}
function formCampAds(id, cid){
  const k=id?S.ads_campanas.find(x=>x.id===id)||{}:{cliente_id:cid||(S.view==="clientes"?S.cliId:"")||"",plataforma:"Meta",objetivo:"Mensajes",inicio:today(),estado:"Activa",texto_objetivo:OBJ_TXT["Mensajes"]};
  openModal(`<h2>${id?"Editar campaña":"Nueva campaña"}</h2><form class="form" onsubmit="saveCampAds(event,'${id||""}')">
    <label class="f full" for="caCli">Cliente<select id="caCli" required><option value="">Elegí el cliente</option>${S.clientes.filter(c=>c.estado!=="Baja"||c.id===k.cliente_id).map(c=>`<option value="${c.id}" ${k.cliente_id===c.id?"selected":""}>${esc(c.nombre)}</option>`).join("")}</select></label>
    <label class="f" for="caObj">Objetivo<select id="caObj">${opts(OBJ_ADS,k.objetivo)}</select></label>
    <label class="f" for="caPla">Plataforma<select id="caPla">${opts(["Meta","Google"],k.plataforma)}</select></label>
    <label class="f" for="caInv">Inversión por día<input ${MONTO_IN} id="caInv" value="${esc(montoVal(k.inversion_diaria||""))}" placeholder="$ 8.000" required></label>
    <label class="f" for="caEst">Estado<select id="caEst">${opts(EST_ADS.map(e=>e[0]),k.estado)}</select></label>
    <label class="f" for="caIni">Inicio<input type="date" id="caIni" value="${esc(k.inicio)}" required></label>
    <label class="f" for="caFin">Fin (opcional)<input type="date" id="caFin" value="${esc(k.fin||"")}"></label>
    ${id&&k.inicio&&k.inicio<=today()?`<label class="f full" for="caCons">Consumido hasta hoy<input ${MONTO_IN} id="caCons" value="${esc(montoVal(Math.round(consumoCamp(k))))}" data-orig="${Math.round(consumoCamp(k))}"><span class="s" style="font-weight:400">Lo calcula la app (inversión por día × días activa). Si en Meta gastó otra cifra, corregila acá.</span></label>`:""}
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('ads_campanas','${id}','esta campaña')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div>
  </form>`);
}
async function saveCampAds(e,id){
  e.preventDefault();
  const prevK=id?S.ads_campanas.find(x=>x.id===id)||{}:{}, obj=v("caObj");
  const data={cliente_id:v("caCli"),objetivo:obj,plataforma:v("caPla"),inversion_diaria:parseMonto(v("caInv")),estado:v("caEst"),inicio:v("caIni")||today(),fin:nz(v("caFin")),actualizado:new Date().toISOString()};
  // el texto del objetivo para el reporte sale solo según el objetivo elegido
  if(!id || obj!==prevK.objetivo || !prevK.texto_objetivo) data.texto_objetivo=OBJ_TXT[obj]||"";
  if(data.fin && data.fin<data.inicio){ toast("El fin no puede ser antes del inicio"); return; }
  if(id){ const prev=S.ads_campanas.find(x=>x.id===id);
    if(prev){ Object.assign(data,cambioTramo(prev,data));
      const ce=document.getElementById("caCons");
      if(ce && String(parseMonto(ce.value))!==ce.dataset.orig){ data.acumulado=parseMonto(ce.value)||0; data.tramo_desde=addDays(today(),1); } } }
  let res;
  if(id) res=await sb.from("ads_campanas").update(data).eq("id",id).select().single();
  else res=await sb.from("ads_campanas").insert(Object.assign({creado_por:S.me.id},data)).select().single();
  if(res.error){ toast("No se pudo guardar: "+res.error.message); return; }
  applyChange("ads_campanas",{eventType:id?"UPDATE":"INSERT",new:res.data});
  closeModal(); toast(id?"Campaña actualizada":"Campaña creada");
}

function formSaldoAds(cid, id){
  const x=id?S.ads_saldos.find(y=>y.id===id)||{}:{cliente_id:cid};
  openModal(`<h2>${id?"Editar inversión":"Cargar inversión del cliente"}</h2><p class="s" style="margin:-8px 0 14px">${esc(cliName(cid))}: plata que te mandó para la pauta.</p>
  <form class="form" onsubmit="saveSaldoAds(event,'${cid}','${id||""}')">
    <label class="f full" for="saMon">Monto<input ${MONTO_IN} id="saMon" value="${esc(montoVal(x.monto||""))}" required placeholder="$ 50.000"></label>
    <div class="actions"><div>${id?`<button type="button" class="btn danger" onclick="askDel('ads_saldos','${id}','esta carga')">Borrar</button>`:""}</div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="closeModal()">Cancelar</button><button class="btn pri">Guardar</button></div></div>
  </form>`);
}
async function saveSaldoAds(e,cid,id){
  e.preventDefault();
  const data={cliente_id:cid,monto:parseMonto(v("saMon"))};
  if(!id) data.fecha=today();
  let res;
  if(id) res=await sb.from("ads_saldos").update(data).eq("id",id).select().single();
  else res=await sb.from("ads_saldos").insert(Object.assign({creado_por:S.me.id},data)).select().single();
  if(res.error){ toast("No se pudo guardar: "+res.error.message); return; }
  applyChange("ads_saldos",{eventType:id?"UPDATE":"INSERT",new:res.data});
  closeModal(); toast(id?"Guardado":"Inversión cargada");
}

/* ---------- Reporte para WhatsApp ---------- */
function campsEnPeriodo(cid, desde, hasta){
  return campsDe(cid).filter(k=>k.inicio<=hasta && (!k.fin||k.fin>=desde) && (k.estado!=="Terminada"||(k.fin&&k.fin>=desde)||String(k.actualizado||"").slice(0,10)>=desde));
}
function abrirReporte(cid){
  const t=today(), last=repsDe(cid)[0], camps=campsDe(cid);
  let desde = last ? last.hasta : (camps.filter(k=>k.estado==="Activa").map(k=>k.inicio).sort()[0]||addDays(t,-7));
  if(desde>t) desde=t;
  S.rep={cid, desde, hasta:t, vals:{}, manual:false};
  pintarReporte();
}
function pintarReporte(){
  const r=S.rep, c=cli(r.cid), camps=campsEnPeriodo(r.cid,r.desde,r.hasta);
  camps.forEach(k=>{ if(!r.vals[k.id]) r.vals[k.id]={inv:Number(k.inversion_diaria)||0}; });
  openModal(`<h2>Reporte de campañas</h2><p class="s" style="margin:-8px 0 14px">${esc(c?.nombre||"")} · completá los números y mandalo por WhatsApp.</p>
  <div class="form rep-form">
    <label class="f" for="rDes">Desde<input type="date" id="rDes" value="${r.desde}" onchange="S.rep.desde=this.value;S.rep.manual=false;pintarReporte()"></label>
    <label class="f" for="rHas">Hasta<input type="date" id="rHas" value="${r.hasta}" onchange="S.rep.hasta=this.value;S.rep.manual=false;pintarReporte()"></label>
    ${camps.length?camps.map(k=>`<div class="full rep-camp"><div class="rep-camp-h"><b>${esc(k.nombre||k.objetivo)}</b><span class="pill">${esc(k.objetivo)}</span></div>
      <div class="rep-mets">${(MET_ADS[k.objetivo]||[]).map(([m,l])=>`<label class="f">${l}<input type="number" min="0" inputmode="numeric" value="${esc(r.vals[k.id][m]??"")}" oninput="repVal('${k.id}','${m}',this.value)"></label>`).join("")}
      <label class="f">Inversión por día<input ${MONTO_IN} value="${esc(montoVal(r.vals[k.id].inv??""))}" oninput="repVal('${k.id}','inv',parseMonto(this.value))"></label></div></div>`).join("")
      :`<div class="full s">No hay campañas en ese período.</div>`}
    ${waNumber(c?.whatsapp||"")?"":`<label class="f full" for="rWa">WhatsApp del cliente <span class="s">(no está cargado; se guarda en su ficha)</span><input type="tel" id="rWa" inputmode="tel" placeholder="381 555 1234"></label>`}
    <label class="f full" for="rMsg">Mensaje <span class="s" id="rMsgNota">${r.manual?"(editado a mano · <a href='#' onclick='S.rep.manual=false;refreshRepMsg();return false'>volver a armar</a>)":"(se arma solo; podés editarlo)"}</span><textarea id="rMsg" style="min-height:240px;font-family:inherit" oninput="S.rep.manual=true;S.rep.texto=this.value">${esc(r.manual?r.texto:armarMsg())}</textarea></label>
    <div class="actions full"><div><button type="button" class="btn" onclick="copiarReporte()">${icon("copy")}Copiar</button></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" onclick="guardarReporte(false)">Guardar</button><button type="button" class="btn wa" onclick="guardarReporte(true)">${icon("wa")}Enviar por WhatsApp</button></div></div>
  </div>`);
}
function repVal(kid,m,val){ S.rep.vals[kid]=S.rep.vals[kid]||{}; S.rep.vals[kid][m]= val===""?"":Number(val); if(!S.rep.manual) refreshRepMsg(); }
function refreshRepMsg(){ const t=document.getElementById("rMsg"); if(t) t.value=armarMsg(); const n=document.getElementById("rMsgNota"); if(n) n.textContent="(se arma solo; podés editarlo)"; }
function armarMsg(){
  const r=S.rep, camps=campsEnPeriodo(r.cid,r.desde,r.hasta);
  const plats=[...new Set(camps.map(k=>k.plataforma))];
  const tit = plats.length===1 ? (plats[0]==="Google"?"REPORTE GOOGLE ADS":"REPORTE META ADS") : "REPORTE ADS";
  const dias=Math.max(1,diasEntre(r.desde,r.hasta));
  const COSTO={prospectos:"COSTO X MENSAJE",ventas:"COSTO X VENTA",seguidores:"COSTO X SEGUIDOR",visitas:"COSTO X VISITA",resultado:"COSTO X RESULTADO"};
  const orden=["prospectos","ventas","seguidores","visitas","alcance","resultado"];
  const tot={}, invM={}; let inv=0;
  camps.forEach(k=>{ const vv=r.vals[k.id]||{}, i=Number(vv.inv)||0; (MET_ADS[k.objetivo]||[]).forEach(([m])=>{ if(vv[m]!==""&&vv[m]!=null){ tot[m]=(tot[m]||0)+Number(vv[m]); invM[m]=(invM[m]||0)+i; } }); inv+=i; });
  const mets=orden.filter(m=>tot[m]!=null);
  const lineas=[`PERÍODO: ${dias} DÍA${dias===1?"":"S"}`, `CAMPAÑA${camps.length===1?"":"S"}: ${camps.length}`];
  mets.forEach(m=>lineas.push(`${MET_TXT[m]}: ${Number(tot[m]).toLocaleString("es-AR")}`));
  const princ=mets.find(m=>COSTO[m]&&tot[m]>0);
  if(princ&&invM[princ]) lineas.push(`${COSTO[princ]}: ${pesos(Math.max(1,Math.round(invM[princ]*dias/tot[princ]/10)*10))} PESOS APROX`);
  if(inv) lineas.push(`INVERSIÓN X DÍA: ${pesos(inv)} PESOS`);
  const textos=[...new Set(camps.map(k=>(k.texto_objetivo||"").trim()).filter(x=>x&&!/^Con la campa[ñn]a de mensajes se busca que nuevos clientes potenciales/i.test(x)))];
  return `${tit} | Adjunto reporte de cómo van las campañas en el período del ${fmtDate(r.desde)} al ${fmtDate(r.hasta)}.\n\n${lineas.join("\n")}${textos.length?"\n\n"+textos.join("\n\n"):""}`;
}
function textoReporte(){ const t=document.getElementById("rMsg"); return t?t.value:armarMsg(); }
async function copiarReporte(){ try{ await navigator.clipboard.writeText(textoReporte()); toast("Mensaje copiado"); }catch(_){ toast("No se pudo copiar"); } }
async function guardarReporte(enviar){
  const r=S.rep, c=cli(r.cid), msg=textoReporte();
  if(r.hasta<r.desde){ toast("Revisá las fechas"); return; }
  const nuevoWa=(document.getElementById("rWa")?.value||"").trim();
  if(nuevoWa && c){ c.whatsapp=nuevoWa; sb.from("clientes").update({whatsapp:nuevoWa}).eq("id",c.id).then(({error})=>{ if(error) toast("No se pudo guardar el WhatsApp en la ficha."); }); }
  let w=null; if(enviar){ const n=waNumber(c?.whatsapp||""); w=window.open(`https://wa.me/${n}?text=${encodeURIComponent(msg)}`,"_blank"); }
  const { data, error } = await sb.from("ads_reportes").insert({cliente_id:r.cid,desde:r.desde,hasta:r.hasta,datos:r.vals,mensaje:msg,enviado_el:enviar?new Date().toISOString():null,creado_por:S.me.id}).select().single();
  if(error){ toast("No se pudo guardar el reporte: "+error.message); return; }
  applyChange("ads_reportes",{eventType:"INSERT",new:data});
  closeModal(); toast(enviar?(waNumber(c?.whatsapp||"")?"Reporte guardado · se abrió WhatsApp":"Reporte guardado · elegí el chat en WhatsApp"):"Reporte guardado");
}
function verReporte(id){
  const r=S.ads_reportes.find(x=>x.id===id); if(!r) return; const c=cli(r.cliente_id);
  openModal(`<h2>Reporte ${fmtDate(r.desde)} – ${fmtDate(r.hasta)}</h2><p class="s" style="margin:-8px 0 14px">${esc(c?.nombre||"")} · ${r.enviado_el?"enviado "+fmtDate(String(r.enviado_el).slice(0,10)):"guardado sin enviar"}</p>
    <div class="form"><label class="f full" for="rVer">Mensaje<textarea id="rVer" readonly style="min-height:240px">${esc(r.mensaje||"")}</textarea></label>
    <div class="actions full"><div><button type="button" class="btn danger" onclick="askDel('ads_reportes','${r.id}','este reporte')">Borrar</button></div><div style="display:flex;gap:8px"><button type="button" class="btn" onclick="navigator.clipboard.writeText(document.getElementById('rVer').value).then(()=>toast('Mensaje copiado'))">${icon("copy")}Copiar</button><button type="button" class="btn" onclick="closeModal()">Cerrar</button></div></div></div>`);
}

/* ---------- Aviso de versión nueva ---------- */
const APP_V = ((document.querySelector('script[src*="app.js?v="]')||{}).src||"").match(/v=(\d+)/)?.[1]||"";
async function chequearVersion(){
  if(!APP_V || document.getElementById("nuevaVersion")) return;
  try{
    const r=await fetch("./index.html?_="+Date.now(),{cache:"no-store"}); const h=await r.text();
    const v=(h.match(/app\.js\?v=(\d+)/)||[])[1];
    if(v && v!==APP_V){
      const d=document.createElement("div"); d.id="nuevaVersion"; d.className="nueva-v";
      d.innerHTML=`<span>Hay una versión nueva de la app.</span><button class="btn sm pri" onclick="location.reload()">Actualizar</button>`;
      document.body.appendChild(d);
    }
  }catch(_){}
}
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible") chequearVersion(); });
setInterval(chequearVersion, 3*60*1000);
setTimeout(chequearVersion, 15000);
