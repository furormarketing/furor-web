/* Formulario público de alta de clientes — Furor Marketing
   El cliente entra con su link único (?c=TOKEN). No hay login ni acceso al resto de la app:
   solo puede leer y guardar SU formulario a través de las funciones alta_ver / alta_guardar. */
(function(){
const CFG = window.FUROR_CONFIG;
const sb = supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth:{ persistSession:false, autoRefreshToken:false } });
const TOKEN = new URLSearchParams(location.search).get("c") || "";
// WhatsApp personal de Marcelo: ahí sigue el cierre y la contratación con cada cliente
const WA_CIERRE = "5493816851576";
const LOGO = "../img/logo-furor.png";
const $app = document.getElementById("app");

// Mismos campos que muestra la ficha del cliente en la app (ALTA_CAMPOS en app.js)
const PASOS = [
  { t:"Tu negocio", s:"Datos para conocerte y para facturarte.", c:[
    ["g","El negocio"],
    ["rubro","¿Qué vende tu negocio?",{req:1,ph:"Ej.: ropa, hornos industriales, odontología"}],
    ["horarios","Días y horarios de atención",{ph:"Ej.: lunes a sábado de 9 a 20"}],
    ["direccion","Dirección del local",{opt:1}],
    ["2",[["instagram","Instagram",{ph:"@tunegocio"}],["web","Web",{opt:1,ph:"tunegocio.com"}]]],
    ["2",[["razon","Razón social",{opt:1}],["cuit","CUIT",{opt:1,mode:"numeric"}]]],
    ["g","Contacto del negocio"],
    ["wa_consultas","WhatsApp donde recibís las consultas de tus clientes",{req:1,type:"tel",ph:"Ej.: 381 555-1234",help:"A este número van a llegar los mensajes de los anuncios."}],
    ["mail","Mail del negocio",{opt:1,type:"email"}]
  ]},
  { t:"Tu marca", s:"Con esto el diseñador arma tus piezas respetando tu identidad.", c:[
    ["logo","Logo (archivo original)"],
    ["colores","Colores de tu marca",{opt:1,ph:"Ej.: azul marino y amarillo, o los códigos #1F3A5F"}],
    ["drive","Carpeta con fotos y videos",{opt:1,type:"url",ph:"Pegá el link de Drive"}],
    ["referencias","Cuentas que te gustan como referencia",{opt:1,ph:"@cuenta1, @cuenta2"}],
    ["no_mostrar","¿Algo que no quieras que se muestre o se diga?",{opt:1,area:1,ph:"Ej.: no mostrar precios"}]
  ]},
  { t:"Tus objetivos", s:"Para enfocar los anuncios en lo que más te conviene vender.", c:[
    ["productos","¿Qué productos o servicios querés vender más?",{req:1,area:1,ph:"Hasta 3"}],
    ["ticket","Precio o ticket promedio de esos productos",{opt:1}],
    ["cliente_ideal","¿Quién es tu cliente ideal?",{area:1,ph:"Edad, zona, qué busca"}],
    ["competidores","Tus principales competidores",{opt:1}],
    ["diferencial","¿Qué te diferencia de ellos?",{opt:1,area:1}],
    ["2",[["presupuesto","Presupuesto mensual para anuncios",{ph:"$"}],["consultas_hoy","Consultas por mes hoy",{opt:1,mode:"numeric"}]]],
    ["objetivo","Tu objetivo para los próximos 3 meses",{req:1,area:1}]
  ]},
  { t:"Últimos detalles", s:"Para planificar tus anuncios desde el primer día.", c:[
    ["opc","meta_cuenta","¿Tenés cuenta publicitaria de Meta (Facebook / Instagram)?",["Sí","No","No sé"]],
    ["opc","publicidad_antes","¿Hiciste publicidad paga antes?",["Sí","No"]],
    ["experiencia","Si hiciste, ¿cómo te fue?",{opt:1,area:1,ph:"Qué funcionó y qué no"}],
    ["fechas","Fechas o promociones importantes de los próximos meses",{opt:1,area:1,ph:"Ej.: aniversario en marzo, Día de la Madre"}],
    ["comentarios","¿Algo más que quieras contarnos?",{opt:1,area:1}],
    ["nota","Los accesos a tus redes (Instagram, Facebook y Meta) los coordinamos por WhatsApp privado. No cargues usuarios ni contraseñas en este formulario."]
  ]}
];

let D = null, R = {}, paso = -1, guardando = false, errorMsg = "";

const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[ch]));
const top = n => `<div class="top"><div class="row"><div class="brand"><img src="${LOGO}" alt="Furor">Alta de cliente</div><div class="paso">Paso ${n+1} de ${PASOS.length}</div></div><div class="bar">${PASOS.map((_,i)=>`<i class="${i<=n?"on":""}"></i>`).join("")}</div></div>`;

function campo(k, label, o){
  o = o || {};
  const v = esc(R[k]), lab = `<span>${esc(label)}${o.opt?" <em>(opcional)</em>":""}${o.req?" *":""}</span>`;
  const attrs = `id="f_${k}" data-k="${k}" ${o.req?"required":""} ${o.ph?`placeholder="${esc(o.ph)}"`:""} ${o.mode?`inputmode="${o.mode}"`:""}`;
  return `<label class="f" for="f_${k}">${lab}${o.help?`<small>${esc(o.help)}</small>`:""}${o.area?`<textarea ${attrs} rows="2">${v}</textarea>`:`<input type="${o.type||"text"}" ${attrs} value="${v}">`}</label>`;
}
function bloque(x){
  if(x[0]==="g") return `<div class="grupo">${esc(x[1].toUpperCase())}</div>`;
  if(x[0]==="2") return `<div class="two">${x[1].map(y=>campo(...y)).join("")}</div>`;
  if(x[0]==="nota") return `<div class="nota">${esc(x[1])}</div>`;
  if(x[0]==="opc") return `<fieldset class="f opc"><legend>${esc(x[2])}</legend><div class="opcs">${x[3].map(v=>`<label><input type="radio" name="r_${x[1]}" data-k="${x[1]}" value="${esc(v)}" ${R[x[1]]===v?"checked":""}><span>${esc(v)}</span></label>`).join("")}</div></fieldset>`;
  if(x[0]==="chk") return `<label class="chk"><input type="checkbox" data-k="${x[1]}" ${R[x[1]]?"checked":""}><div><b>${esc(x[2])}</b><span>${esc(x[3])}</span></div></label>`;
  if(x[0]==="logo"){
    const l = R.logo;
    return `<div class="f"><span>${esc(x[1])}</span><label class="up ${l?"ok":""}" id="upBox">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#185638" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${l?'<path d="M5 12.5l4.5 4.5L19 7.5"/>':'<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M4 20h16"/>'}</svg>
      <b id="upTxt">${l?esc(l.nombre)+" · cambiar":"Subir archivo"}</b><span>PNG sin fondo, JPG, SVG o PDF · hasta 20 MB</span>
      <input type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml,application/pdf" onchange="ALTA.subir(this.files[0])"></label></div>`;
  }
  return campo(x[0], x[1], x[2]);
}

function render(){
  if(!D){ $app.innerHTML = `<div class="centro tc"><img src="${LOGO}" alt="Furor" style="width:48px;height:48px;border-radius:8px;margin:0 auto"><h1>Este link no es válido</h1><p>Revisá que esté completo o pedile uno nuevo a tu asesora de Furor.</p></div>`; return; }
  if(!D.abierto && !D.completo){ $app.innerHTML = `<div class="centro tc"><img src="${LOGO}" alt="Furor" style="width:48px;height:48px;border-radius:8px;margin:0 auto"><h1>Este formulario ya está cerrado</h1><p>Si necesitás cambiar algún dato, escribinos por WhatsApp.</p></div>`; return; }
  if(paso === -1) return bienvenida();
  if(paso === PASOS.length) return listo();
  const P = PASOS[paso];
  $app.innerHTML = `${top(paso)}<form class="body" id="frm" novalidate>
    <div><h2>${esc(P.t)}</h2><p class="sub">${esc(P.s)}</p></div>
    ${P.c.map(bloque).join("")}
    ${errorMsg?`<div class="err" role="alert">${esc(errorMsg)}</div>`:""}
  </form>
  <div class="foot"><button type="button" class="btn" onclick="ALTA.atras()">Atrás</button><button type="button" class="btn pri" id="sig" onclick="ALTA.siguiente()" ${guardando?"disabled":""}>${guardando?"Guardando…":paso===PASOS.length-1?"Enviar":"Siguiente"}</button></div>`;
  window.scrollTo(0,0);
}
function bienvenida(){
  $app.innerHTML = `<div class="hero"><div class="brand"><img src="${LOGO}" alt="Furor">Furor Marketing</div>
    <div><div class="eyebrow">ALTA DE CLIENTE</div><h1>Bienvenido a Furor, ${esc(D.nombre)}</h1><p>Completá este formulario para que podamos arrancar a trabajar. Te va a llevar unos 5 minutos.</p></div></div>
    <div class="body"><div class="grupo" style="color:#4F5C55">SON ${PASOS.length} PASOS</div>
    <div class="pasos">${PASOS.map((p,i)=>`<div><i>${i+1}</i><span><b>${esc(p.t)}</b>${esc(["Datos, horarios y contactos","Logo, colores y referencias","Qué querés vender y a quién","Publicidad y fechas clave"][i])}</span></div>`).join("")}</div>
    <p class="sub">Tus respuestas se guardan en cada paso: podés cortar y seguir después desde este mismo link.</p></div>
    <div class="foot"><button type="button" class="btn pri" onclick="ALTA.ir(0)">${Object.keys(R).length?"Seguir donde quedé":"Empezar"}</button></div>`;
}
function listo(){
  const waTxt = encodeURIComponent(`Hola Marcelo, ya completé el formulario de alta de ${D.nombre}.`);
  $app.innerHTML = `<div class="centro"><div class="brand" style="color:#185638"><img src="${LOGO}" alt="Furor" style="width:26px;height:26px;border-radius:5px">Furor Marketing</div>
    <div class="tc" style="display:flex;flex-direction:column;gap:14px"><div class="okc"><svg aria-hidden="true" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>
    <h1 style="margin:0">¡Listo! Recibimos tu información</h1><p>Con esto se inicia la parte administrativa y damos de alta tu ficha de cliente en Furor.</p></div>
    <div class="card"><div class="t">PRÓXIMOS PASOS</div>
      <div class="p"><b>1</b><span>Damos de alta tu ficha de cliente con la información que cargaste.</span></div>
      <div class="p"><b>2</b><span>Con todo confirmado, te avisamos por WhatsApp y arrancamos a trabajar.</span></div></div>
    <a class="btn pri" style="flex:none" href="https://wa.me/${WA_CIERRE}?text=${waTxt}" target="_blank" rel="noopener">Seguir por WhatsApp</a>
    ${D.abierto?`<div class="tc"><button type="button" class="link" onclick="ALTA.ir(0)">Revisar o corregir mis respuestas</button></div>`:""}</div>`;
  window.scrollTo(0,0);
}

function leer(){
  document.querySelectorAll("#frm [data-k]").forEach(el => {
    if(el.type === "radio"){ if(el.checked) R[el.dataset.k] = el.value; }
    else R[el.dataset.k] = el.type === "checkbox" ? el.checked : el.value.trim();
  });
}
function validar(){
  const falta = [...document.querySelectorAll("#frm [required]")].find(el => !el.value.trim());
  if(falta){ errorMsg = "Completá los campos marcados con *."; render(); const el = document.getElementById(falta.id); if(el) el.focus(); return false; }
  const mail = document.getElementById("f_mail");
  if(mail && mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())){ errorMsg = "Revisá el mail."; render(); return false; }
  return true;
}
async function guardar(final){
  const { error } = await sb.rpc("alta_guardar", { p_token: TOKEN, p_resp: R, p_final: !!final });
  if(error){
    const m = String(error.message||"");
    if(m.includes("ALTA_CERRADA")){ D.abierto = false; return "Este formulario ya fue cerrado por Furor."; }
    return "No se pudo guardar. Revisá tu conexión y probá de nuevo.";
  }
  return "";
}

window.ALTA = {
  ir(n){ errorMsg = ""; paso = n; render(); },
  atras(){ leer(); errorMsg = ""; paso -= 1; render(); },
  async siguiente(){
    if(guardando) return;
    leer(); errorMsg = "";
    if(!validar()) return;
    const final = paso === PASOS.length - 1;
    R._pasos = Math.max(Number(R._pasos)||0, paso + 1); // pasos completos, para el seguimiento en el portal
    guardando = true; render();
    errorMsg = await guardar(final);
    guardando = false;
    if(!errorMsg){ if(final) D.completo = true; paso += 1; }
    render();
  },
  async subir(file){
    if(!file) return;
    leer();
    const txt = document.getElementById("upTxt");
    if(file.size > 20*1024*1024){ errorMsg = "El archivo pesa más de 20 MB."; render(); return; }
    if(txt) txt.textContent = "Subiendo…";
    const limpio = file.name.normalize("NFD").replace(/[^\w.\-]+/g,"_").slice(-80);
    const path = `${TOKEN}/${Date.now()}-${limpio}`;
    const { error } = await sb.storage.from("altas").upload(path, file, { contentType: file.type || undefined, upsert:false });
    if(error){ errorMsg = "No se pudo subir el archivo. Probá con PNG, JPG o PDF."; render(); return; }
    R.logo = { path, nombre: file.name.slice(0,120) };
    errorMsg = await guardar(false);
    render();
  }
};

(async function init(){
  if(TOKEN.length < 16){ render(); return; }
  const { data, error } = await sb.rpc("alta_ver", { p_token: TOKEN });
  if(error){ $app.innerHTML = `<div class="centro tc"><h1>No pudimos abrir el formulario</h1><p>Revisá tu conexión y volvé a abrir el link.</p></div>`; return; }
  D = data || null;
  if(D && D.abierto) sb.rpc("alta_abrir", { p_token: TOKEN }).then(()=>{}, ()=>{});
  if(D){ R = (D.respuestas && typeof D.respuestas === "object") ? D.respuestas : {}; paso = D.completo ? PASOS.length : -1; }
  render();
})();
})();
