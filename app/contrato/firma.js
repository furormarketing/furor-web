/* Página pública de firma del contrato — Furor Marketing
   El cliente entra con su link único (?c=TOKEN). No hay login ni acceso al resto de la app:
   solo puede ver y firmar SU contrato, a través de contrato_ver / contrato_firmar.
   Una vez firmado, el link queda cerrado: solo muestra la confirmación y la copia. */
(function(){
const CFG = window.FUROR_CONFIG;
const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth:{ persistSession:false, autoRefreshToken:false } });
const TOKEN = new URLSearchParams(location.search).get("c") || "";
const WA_MARCELO = "5493816851576";
const LOGO = "../img/logo-furor.png";
const K = window.CONTRATO;
const $app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

let D = null, paso = 0, tab = "contrato", nombre = "", dni = "", acepta = false, firmando = false, errorMsg = "";
let pad = null;

const head = n => `<div class="top"><div class="row"><div class="brand"><img src="${LOGO}" alt="Furor">Contrato de servicio</div>${n ? `<div class="paso">Paso ${n} de 2</div>` : ""}</div>${n ? `<div class="bar"><i class="on"></i><i class="${n>1?"on":""}"></i></div>` : ""}</div>`;
const firmaObj = () => D && D.firmado_el ? Object.assign({ firmado_el: D.firmado_el }, D.firma || {}) : null;
const docHTML = () => K.html(D.datos, firmaObj());
const calHTML = () => K.calendario(D.datos && D.datos.calendario);
const resumen = () => { const d = D.datos || {}; return `<div class="res">
  <div><span>SISTEMA</span><b>${esc(d.sistema || "—")}</b></div>
  <div><span>HONORARIO</span><b>${K.honDe(d) ? K.pesos(K.honDe(d)) + " / mes" : "—"}</b></div>
  <div><span>INICIO Y VENCIMIENTO</span><b>${d.inicio ? "Día " + Number(String(d.inicio).slice(8,10)) + " de cada mes" : "—"}</b></div>
  <div><span>PERÍODO</span><b>${d.periodo ? esc(d.periodo) + " meses" : "—"}</b></div></div>`; };

function render(){
  if(!D){ $app.innerHTML = `<div class="centro tc"><img src="${LOGO}" alt="Furor" style="width:48px;height:48px;border-radius:8px;margin:0 auto"><h1>Este link no es válido</h1><p>Revisá que esté completo o pedile uno nuevo a Furor Marketing.</p></div>`; return; }
  document.getElementById("imprimir").innerHTML = docHTML() + calHTML();
  if(D.firmado_el) return firmado(paso === 3);
  if(paso === 0) return leer();
  return firmar();
}

function leer(){
  const d = D.datos || {}, hayCal = !!(d.calendario && d.calendario.celdas);
  $app.innerHTML = `${head(1)}<div class="body">
    <div><h1 class="t">Revisá tu contrato</h1><p class="sub">${esc((d.cliente && d.cliente.razon) || "Hola")}, este es el contrato de tu sistema de trabajo con Furor Marketing.</p></div>
    ${resumen()}
    ${hayCal ? `<div class="tabs"><button type="button" class="${tab==="contrato"?"on":""}" onclick="FIRMA.tab('contrato')">Contrato y términos</button><button type="button" class="${tab==="cal"?"on":""}" onclick="FIRMA.tab('cal')">Calendario de trabajo</button></div>` : ""}
    <div class="docbox">${tab === "cal" && hayCal ? calHTML() : docHTML()}</div>
  </div>
  <div class="foot"><button type="button" class="btn pri" onclick="FIRMA.ir(1)">Continuar para firmar</button></div>`;
}

function firmar(){
  const c = (D.datos && D.datos.cliente) || {};
  if(!nombre) nombre = c.titular || "";
  $app.innerHTML = `${head(2)}<div class="body" style="max-width:560px;margin:0 auto;width:100%">
    <div><h1 class="t">Firmá el contrato</h1><p class="sub">Confirmá tus datos y firmá con el dedo en el recuadro.</p></div>
    <label class="f"><span>Nombre y apellido</span><input type="text" id="fNombre" autocomplete="name" value="${esc(nombre)}"></label>
    <label class="f"><span>DNI</span><input type="text" id="fDni" inputmode="numeric" value="${esc(dni)}"></label>
    <div class="f"><div class="padh"><span style="font-size:13px;font-weight:700">Tu firma</span><button type="button" class="link" onclick="FIRMA.borrar()">Borrar</button></div>
      <div class="pad" id="pad"><canvas id="cv" aria-label="Recuadro para firmar"></canvas><div class="linea"></div><div class="ph">Firmá sobre la línea</div></div></div>
    <label class="chk"><input type="checkbox" id="fAcepta" ${acepta?"checked":""}><span>Leí y acepto el contrato, el calendario de trabajo y los términos y condiciones de Furor Marketing.</span></label>
    <div class="nota">Junto con tu firma se registran la fecha, la hora y el dispositivo desde el que firmás.</div>
    ${errorMsg ? `<div class="err" role="alert">${esc(errorMsg)}</div>` : ""}
  </div>
  <div class="foot"><button type="button" class="btn" onclick="FIRMA.ir(0)">Atrás</button><button type="button" class="btn pri" id="btnFirmar" onclick="FIRMA.enviar()" ${firmando?"disabled":""}>${firmando?"Firmando…":"Firmar contrato"}</button></div>`;
  iniciarPad();
  window.scrollTo(0,0);
}

function firmado(recien){
  const d = D.datos || {}, f = D.firma || {};
  const cuando = new Date(D.firmado_el).toLocaleString("es-AR", { dateStyle:"long", timeStyle:"short", hour12:false, timeZone:"America/Argentina/Buenos_Aires" });
  const nom = String(f.nombre || "").trim().split(" ")[0];
  const wa = encodeURIComponent(`Marcelo, acabo de firmar el contrato de servicio con Furor Marketing${d.cliente && d.cliente.razon ? " (" + d.cliente.razon + ")" : ""}.`);
  $app.innerHTML = `${head(0)}<div class="centro">
    <div class="tc"><div class="okc"><svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
      <h1>${recien ? "Contrato firmado" : "Este contrato ya fue firmado"}</h1>
      <p>${recien ? `Gracias${nom ? ", " + esc(nom) : ""}. Ya sos parte de Furor Marketing.` : `Se firmó el ${esc(cuando)} hs. Ya no se puede modificar.`}</p></div>
    <div class="card"><div class="r"><span>Sistema</span><b>${esc(d.sistema||"—")}</b></div><div class="r"><span>Inicio</span><b>${esc(K.fecha(d.inicio))}</b></div><div class="r"><span>Firmado por</span><b>${esc(f.nombre||"—")}</b></div><div class="r"><span>Fecha</span><b>${esc(cuando)} hs</b></div></div>
    <button type="button" class="btn sec" style="flex:none" onclick="FIRMA.copia(this)">Guardar mi copia en PDF</button>
    <button type="button" class="btn" style="flex:none" onclick="FIRMA.ver(this)">Leer el contrato</button>
    <div class="docbox" id="docFirmado" hidden></div>
    ${recien ? `<a class="btn pri" style="flex:none" href="https://wa.me/${WA_MARCELO}?text=${wa}" target="_blank" rel="noopener">Avisar a Marcelo por WhatsApp</a>` : ""}
  </div>`;
  window.scrollTo(0,0);
}

/* ---------- recuadro de firma ---------- */
function iniciarPad(){
  const cv = document.getElementById("cv"); if(!cv) return;
  const r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
  const ctx = cv.getContext("2d"); ctx.scale(dpr, dpr);
  ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#17211C";
  pad = { cv, ctx, trazos: pad && pad.cv === cv ? pad.trazos : 0, dibujando: false, last: null };
  const pos = ev => { const b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
  cv.onpointerdown = ev => { ev.preventDefault(); cv.setPointerCapture(ev.pointerId); pad.dibujando = true; pad.last = pos(ev); ctx.beginPath(); ctx.arc(pad.last[0], pad.last[1], 1.1, 0, Math.PI*2); ctx.fillStyle = "#17211C"; ctx.fill(); pad.trazos++; const ph = document.querySelector(".pad .ph"); if(ph) ph.style.display = "none"; };
  cv.onpointermove = ev => { if(!pad.dibujando) return; ev.preventDefault(); const p = pos(ev); ctx.beginPath(); ctx.moveTo(pad.last[0], pad.last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); pad.last = p; };
  cv.onpointerup = cv.onpointercancel = () => { pad.dibujando = false; };
}
function imagenFirma(){
  // recorta a lo dibujado y achica para que el archivo sea liviano
  const { cv } = pad, ctx = cv.getContext("2d");
  const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
  let x0 = cv.width, y0 = cv.height, x1 = 0, y1 = 0;
  for(let y = 0; y < cv.height; y += 2) for(let x = 0; x < cv.width; x += 2){ if(img[(y*cv.width + x)*4 + 3] > 20){ if(x<x0)x0=x; if(y<y0)y0=y; if(x>x1)x1=x; if(y>y1)y1=y; } }
  if(x1 <= x0 || y1 <= y0) return null;
  const m = 12; x0 = Math.max(0, x0-m); y0 = Math.max(0, y0-m); x1 = Math.min(cv.width, x1+m); y1 = Math.min(cv.height, y1+m);
  const w = x1-x0, h = y1-y0, k = Math.min(1, 600 / w, 240 / h);
  const out = document.createElement("canvas"); out.width = Math.max(1, Math.round(w*k)); out.height = Math.max(1, Math.round(h*k));
  out.getContext("2d").drawImage(cv, x0, y0, w, h, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}

window.FIRMA = {
  async copia(b){
    try{ await COPIA.contrato(docHTML() + calHTML(), D.datos && D.datos.cliente && D.datos.cliente.razon, true, b); }
    catch(e){ console.error(e); alert("No se pudo generar la copia. Revisá tu conexión y probá de nuevo."); }
  },
  ver(b){ const x = document.getElementById("docFirmado"); if(!x) return; x.hidden = !x.hidden; x.innerHTML = x.hidden ? "" : docHTML() + calHTML(); b.textContent = x.hidden ? "Leer el contrato" : "Ocultar el contrato"; if(!x.hidden) x.scrollIntoView({ behavior:"smooth", block:"start" }); },
  tab(t){ tab = t; render(); },
  ir(n){ if(paso === 1) leerCampos(); errorMsg = ""; paso = n; render(); },
  borrar(){ if(!pad) return; pad.ctx.clearRect(0, 0, pad.cv.width, pad.cv.height); pad.trazos = 0; const ph = document.querySelector(".pad .ph"); if(ph) ph.style.display = ""; },
  async enviar(){
    if(firmando) return;
    leerCampos(); errorMsg = "";
    const imagen = pad && pad.trazos ? imagenFirma() : null;
    if(nombre.trim().length < 3) errorMsg = "Escribí tu nombre y apellido.";
    else if(dni.replace(/\D/g,"").length < 6) errorMsg = "Escribí tu DNI.";
    else if(!imagen) errorMsg = "Firmá en el recuadro.";
    else if(!acepta) errorMsg = "Tenés que aceptar el contrato para firmarlo.";
    if(errorMsg){ mostrarError(); return; }
    firmando = true; const b = document.getElementById("btnFirmar"); if(b){ b.disabled = true; b.textContent = "Firmando…"; }
    const { data, error } = await sb.rpc("contrato_firmar", { p_token: TOKEN, p_nombre: nombre.trim(), p_dni: dni.trim(), p_imagen: imagen, p_acepta: true, p_dispositivo: navigator.userAgent.slice(0,300) });
    firmando = false;
    if(error){
      const m = String(error.message || "");
      if(m.includes("YA_FIRMADO")){ await cargar(); return; }
      errorMsg = "No se pudo firmar. Revisá tu conexión y probá de nuevo.";
      if(b){ b.disabled = false; b.textContent = "Firmar contrato"; }
      mostrarError(); return;
    }
    D.firmado_el = (data && data.firmado_el) || new Date().toISOString();
    D.firma = { nombre: nombre.trim(), dni: dni.trim(), imagen };
    paso = 3; render();
  }
};
function leerCampos(){
  const n = document.getElementById("fNombre"), d = document.getElementById("fDni"), a = document.getElementById("fAcepta");
  if(n) nombre = n.value; if(d) dni = d.value; if(a) acepta = a.checked;
}
function mostrarError(){
  // muestra el error sin redibujar, para no perder la firma
  let el = document.querySelector(".err");
  if(!el){ el = document.createElement("div"); el.className = "err"; el.setAttribute("role","alert"); document.querySelector(".body").appendChild(el); }
  el.textContent = errorMsg; el.scrollIntoView({ block:"nearest", behavior:"smooth" });
}

async function cargar(){
  if(TOKEN.length < 16){ D = null; render(); return; }
  const { data, error } = await sb.rpc("contrato_ver", { p_token: TOKEN });
  if(error){ $app.innerHTML = `<div class="centro tc"><h1>No pudimos abrir el contrato</h1><p>Revisá tu conexión y volvé a abrir el link.</p></div>`; return; }
  D = data || null;
  if(D && D.datos) D.datos.logo = LOGO;
  render();
}
cargar();
})();
