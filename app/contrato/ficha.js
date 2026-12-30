"use strict";
/* =========================================================
   Furor · Pestaña "Contrato" de la ficha del cliente
   Arma el contrato con la plantilla de la sede, lo guarda y genera el link de firma.
   Usa globales de app.js: S, sb, esc, icon, toast, copyText, waNumber, cli, today, render, isAdmin.
   ========================================================= */
(function(){
const K = window.CONTRATO;
const BORR = {};   // borradores por cliente, mientras se edita

function sisDePlan(p){ return /domin/i.test(p||"") ? "Dominio" : /expans/i.test(p||"") ? "Expansión" : /base/i.test(p||"") ? "Base" : ""; }
function inicial(c){
  if(c.contrato_datos) return JSON.parse(JSON.stringify(c.contrato_datos));
  const r = c.alta_respuestas || {};
  const pres = String(r.presupuesto || c.inversion || "").trim();
  return {
    sede: K.SEDES[c.sede] ? c.sede : "",
    sistema: sisDePlan(c.plan),
    periodo: 3,
    inicio: today(),
    pauta: pres && /^\d[\d.]*$/.test(pres) ? "$" + Number(pres.replace(/\./g,"")).toLocaleString("es-AR") : pres,
    cliente: {
      razon: c.nombre || "",
      titular: c.contacto && c.contacto !== c.nombre ? c.contacto : "",
      doc: r.cuit || "",
      domicilio: r.direccion || "",
      correo: r.mail || "",
      whatsapp: c.whatsapp || r.wa_consultas || ""
    }
  };
}
/* Datos de la agencia (DNI, domicilio, celular): viven en la base, no en el código público */
const datosAgencia = () => (typeof cfg === "function" && cfg("agencia")) || null;
const borr = c => BORR[c.id] || (BORR[c.id] = inicial(c));
const link = c => c.contrato_token ? new URL("contrato/?c=" + c.contrato_token, location.href.split("#")[0]).href : "";
function token(){ const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, b => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[b % 57]).join(""); }
const fh = t => new Date(t).toLocaleString("es-AR", { dateStyle:"medium", timeStyle:"short", hour12:false, timeZone:"America/Argentina/Buenos_Aires" });

function campo(id, k, lab, val, extra){ return `<label class="f" style="margin:0">${lab}<input id="ctr_${k}" ${/type=/.test(extra||"")?"":'type="text"'} value="${esc(val||"")}" oninput="CTR.set('${id}','${k}',this.value)" ${extra||""}></label>`; }

function bloqueAnticipo(c, d){
  const a = d.anticipo, hon = K.honDe(d);
  let aviso = "";
  if(a){
    const m = Number(a.monto) || 0;
    if(!hon) aviso = "Elegí el sistema para calcular el saldo.";
    else if(!(m > 0) || m >= hon) aviso = "El anticipo tiene que ser mayor a $0 y menor al honorario (" + K.pesos(hon) + ").";
    else if(!a.fecha) aviso = "Poné la fecha del anticipo.";
    else if(d.inicio && a.fecha > d.inicio) aviso = "El anticipo es posterior a la fecha de inicio: revisá las fechas.";
    else if(a.saldoFecha && a.saldoFecha < a.fecha) aviso = "La fecha del saldo no puede ser anterior a la del anticipo.";
    else aviso = "";
  }
  const saldo = a && hon && Number(a.monto) > 0 && Number(a.monto) < hon ? hon - Number(a.monto) : 0;
  return `<label class="ctr-chk"><input type="checkbox" ${a ? "checked" : ""} onchange="CTR.anticipo('${c.id}',this.checked)"> Hubo anticipo (el cliente paga una parte antes del inicio)</label>
    ${a ? `<div class="ctr-two">
      <label class="f" style="margin:0">Monto del anticipo<input id="ctr_ant_monto" type="text" inputmode="numeric" value="${esc(a.monto ? K.pesos(a.monto) : "")}" oninput="CTR.set('${c.id}','ant.monto',this.value)"></label>
      <label class="f" style="margin:0">Fecha del anticipo<input type="date" value="${esc(a.fecha||"")}" onchange="CTR.set('${c.id}','ant.fecha',this.value)"></label>
    </div>
    <label class="f" style="margin:10px 0 0">Fecha acordada para pagar el saldo<input type="date" value="${esc(a.saldoFecha||d.inicio||"")}" onchange="CTR.set('${c.id}','ant.saldoFecha',this.value)">
      <small class="s">La que elige el cliente para completar el pago. Puede ser distinta del inicio y vencimiento.</small></label>
    <p class="s" id="ctr_ant_info" style="margin:6px 0 0">${aviso ? `<span style="color:var(--warn)">${esc(aviso)}</span>` : `Saldo de ${K.pesos(saldo)} a pagar el ${esc(K.fecha(a.saldoFecha||d.inicio))}. El servicio inicia el ${esc(K.fecha(d.inicio))} y desde ahí vence cada mes ese día.`}</p>` : ""}`;
}
function tab(c){
  if(c.contrato_firmado_el) return firmado(c);
  const d = borr(c), cl = d.cliente || {};
  const faltan = [!d.sede && "sede", !d.sistema && "sistema", !d.inicio && "fecha de inicio", !cl.razon && "razón social", !cl.titular && "titular", !cl.doc && "DNI/CUIT"].filter(Boolean);
  const lk = link(c), guardado = !!c.contrato_datos;
  return `<div class="ctr-grid">
  <div class="ctr-form">
    <section class="card"><h2>${icon("file")}Contrato del cliente</h2>
      <p class="s" style="margin:-4px 0 12px">Plantilla según la sede. Los datos vienen del formulario de alta: revisalos antes de enviar.</p>
      <label class="f" style="margin:0 0 10px">Sede (plantilla)<select onchange="CTR.set('${c.id}','sede',this.value)"><option value="">Elegir…</option>${Object.keys(K.SEDES).map(s => `<option ${d.sede===s?"selected":""}>${s}</option>`).join("")}</select></label>
      <div class="ctr-sub">DATOS DEL CLIENTE</div>
      ${campo(c.id,"c.razon","Razón social o nombre",cl.razon)}
      <div class="ctr-two">${campo(c.id,"c.titular","Titular",cl.titular)}${campo(c.id,"c.doc","DNI / CUIT",cl.doc)}</div>
      ${campo(c.id,"c.domicilio","Domicilio",cl.domicilio)}
      <div class="ctr-two">${campo(c.id,"c.correo","Correo",cl.correo,'type="email"')}${campo(c.id,"c.whatsapp","WhatsApp",cl.whatsapp,'type="tel"')}</div>
      <div class="ctr-sub">SERVICIO CONTRATADO</div>
      <label class="f" style="margin:0">Sistema<select onchange="CTR.set('${c.id}','sistema',this.value)"><option value="">Elegir…</option>${Object.keys(K.SISTEMAS).map(s => `<option value="${s}" ${d.sistema===s?"selected":""}>Sistema ${s} · ${K.pesos(K.SISTEMAS[s])}</option>`).join("")}</select></label>
      <label class="f" style="margin:0">Honorario mensual acordado<input id="ctr_honorario" type="text" inputmode="numeric" value="${Number(d.honorario) > 0 ? K.pesos(Number(d.honorario)) : ""}" placeholder="${d.sistema ? K.pesos(K.SISTEMAS[d.sistema]) + " (valor de lista)" : "Elegí el sistema"}" oninput="CTR.set('${c.id}','honorario',this.value)" onblur="if(this.value)this.value=CTR.fmt(this.value)">
        <small class="s" id="ctr_hon_info">${Number(d.honorario) > 0 && d.sistema && Number(d.honorario) < K.SISTEMAS[d.sistema] ? "Con descuento: " + K.pesos(K.SISTEMAS[d.sistema] - Number(d.honorario)) + " menos que el valor de lista" : "Dejalo vacío para usar el valor de lista del sistema"}</small></label>
      <div class="ctr-two">
        <label class="f" style="margin:0">Período<select onchange="CTR.set('${c.id}','periodo',Number(this.value))">${K.PERIODOS.map(p => `<option value="${p}" ${Number(d.periodo)===p?"selected":""}>${p} meses</option>`).join("")}</select></label>
        <label class="f" style="margin:0">Inicio y vencimiento<input type="date" value="${esc(d.inicio||"")}" onchange="CTR.set('${c.id}','inicio',this.value)"></label>
      </div>
      ${campo(c.id,"pauta","Presupuesto de pauta mensual",d.pauta,'placeholder="$"')}
      ${bloqueAnticipo(c, d)}
      ${c.calendario && c.calendario.celdas ? `<p class="s" style="margin:10px 0 0">${icon("cal")}Se adjunta el calendario de trabajo de la ficha.</p>` : `<p class="s" style="margin:10px 0 0">${icon("cal")}Sin calendario de trabajo: si lo armás en la ficha, se adjunta al contrato.</p>`}
      ${faltan.length ? `<div class="note" style="margin-top:12px">Falta completar: ${faltan.join(", ")}.</div>` : ""}
      <div class="ctr-acts">
        <button class="btn pri" onclick="CTR.guardar('${c.id}',true)">${icon("wa")}${guardado ? "Guardar y enviar para firmar" : "Generar y enviar para firmar"}</button>
        <div class="ctr-two">
          <button class="btn" onclick="CTR.guardar('${c.id}',false)">${guardado ? "Guardar cambios" : "Generar link"}</button>
          ${lk ? `<button class="btn" data-v="${esc(lk)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar link</button>` : `<span></span>`}
        </div>
        <button class="btn" onclick="CTR.copia('${c.id}',this)">${icon("download")}Guardar copia en PDF</button>
        ${lk ? `<a class="btn ghost" href="${esc(lk)}" target="_blank" rel="noopener">${icon("eye")}Ver como lo ve el cliente</a>` : ""}
      </div>
      <p class="s" style="margin:10px 0 0">${c.contrato_enviado_el ? `Enviado el ${fh(c.contrato_enviado_el)}. ` : ""}El cliente abre el link, lo lee y firma con el dedo. Al firmar se tilda solo "Contrato firmado" y el link queda cerrado.</p>
    </section>
  </div>
  <div class="ctr-prev"><div class="ctr-prev-h">Vista previa${guardado && JSON.stringify(d) !== JSON.stringify(c.contrato_datos) ? ` · <span style="color:var(--warn)">con cambios sin guardar</span>` : ""}</div>
    <div class="ctr-paper" id="ctrPrev">${prev(c)}</div></div>
  </div>`;
}
function prev(c){ const d = Object.assign({}, borr(c), { logo: "img/logo-furor.png", agencia: datosAgencia() }); return K.html(d, null) + K.calendario(c.calendario); }

/* "Mozilla/5.0 (iPhone; …) CriOS/…" → "iPhone · Chrome" (el dato completo sigue guardado) */
const equipo = u => { u = String(u||""); if(!u) return "—";
  const eq = /iphone/i.test(u) ? "iPhone" : /ipad/i.test(u) ? "iPad" : /android/i.test(u) ? "Android" : /windows/i.test(u) ? "Windows" : /mac os/i.test(u) ? "Mac" : "Dispositivo";
  const nav = /edg/i.test(u) ? "Edge" : /crios|chrome/i.test(u) ? "Chrome" : /fxios|firefox/i.test(u) ? "Firefox" : /safari/i.test(u) ? "Safari" : ""; return eq + (nav ? " · " + nav : ""); };
/* Contrato tal como se firmó: sus datos, su calendario y la firma del cliente */
function docFirmado(c){
  const d = Object.assign({}, c.contrato_datos || {}, { logo: "img/logo-furor.png" });
  return K.html(d, Object.assign({ firmado_el: c.contrato_firmado_el }, c.contrato_firma || {})) + K.calendario(d.calendario);
}
function firmado(c){
  const f = c.contrato_firma || {}, lk = link(c);
  return `<section class="card ctr-ok"><h2>${icon("ok")}Contrato firmado</h2>
    <div class="ctr-okgrid">
      <dl class="ficha">
        <div><dt>Firmado el</dt><dd>${fh(c.contrato_firmado_el)}</dd></div>
        <div><dt>Firmó</dt><dd>${esc(f.nombre||"—")} · DNI ${esc(f.dni||"—")}</dd></div>
        <div><dt>Sistema</dt><dd>${esc((c.contrato_datos||{}).sistema||"—")} · ${esc(String((c.contrato_datos||{}).periodo||"—"))} meses · ${K.pesos(K.honDe(c.contrato_datos||{}))}/mes</dd></div>
        <div><dt>Inicio</dt><dd>${esc(K.fecha((c.contrato_datos||{}).inicio))}</dd></div>
        ${(c.contrato_datos||{}).anticipo ? `<div><dt>Anticipo</dt><dd>${esc(K.pesos(c.contrato_datos.anticipo.monto))} el ${esc(K.fecha(c.contrato_datos.anticipo.fecha))}</dd></div>` : ""}
        <div><dt>Registro</dt><dd style="overflow-wrap:anywhere" title="${esc(f.dispositivo||"")}">${f.ip ? "IP " + esc(f.ip) + " · " : ""}${esc(equipo(f.dispositivo))}</dd></div>
      </dl>
      ${f.imagen ? `<div class="ctr-firma"><img src="${esc(f.imagen)}" alt="Firma de ${esc(f.nombre||"")}"></div>` : ""}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn pri" onclick="CTR.copia('${c.id}',this)">${icon("download")}Guardar copia en PDF</button>
      ${lk ? `<button class="btn" data-v="${esc(lk)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar link</button>` : ""}
    </div>
    <p class="s" style="margin:10px 0 0">Un contrato firmado no se puede modificar.</p>
  </section>
  <div class="ctr-prev-h" style="margin-top:18px">Contrato firmado completo</div>
  <div class="ctr-paper ctr-full" id="ctrFirmado">${docFirmado(c)}</div>`;
}

window.tabContrato = tab;
window.CTR = {
  async copia(id, boton){
    const c = cli(id); if(!c) return;
    const fir = !!c.contrato_firmado_el, d = fir ? c.contrato_datos || {} : borr(c);
    try{ const r = await COPIA.contrato(fir ? docFirmado(c) : prev(c), (d.cliente && d.cliente.razon) || c.nombre, fir, boton); if(r === "bajado") toast("Copia guardada en Descargas"); }
    catch(e){ console.error(e); toast("No se pudo generar la copia. Revisá la conexión y probá de nuevo."); }
  },
  fmt(v){ const n = Number(String(v).replace(/\D/g, "")) || 0; return n ? K.pesos(n) : ""; },
  set(id, k, val){
    const c = cli(id); if(!c) return; const d = borr(c);
    if(k.startsWith("c.")){ d.cliente = d.cliente || {}; d.cliente[k.slice(2)] = val; }
    else if(k === "honorario"){ d.honorario = Number(String(val).replace(/\D/g, "")) || 0; if(!d.honorario) delete d.honorario;
      const p = document.getElementById("ctrPrev"); if(p) p.innerHTML = prev(c);
      const inf = document.getElementById("ctr_hon_info"), lista = K.SISTEMAS[d.sistema] || 0;
      if(inf) inf.textContent = d.honorario && lista && d.honorario < lista ? "Con descuento: " + K.pesos(lista - d.honorario) + " menos que el valor de lista" : d.honorario ? "Honorario acordado" : "Dejalo vacío para usar el valor de lista del sistema";
      const info = document.getElementById("ctr_ant_info"); if(info && d.anticipo){ const box = document.createElement("div"); box.innerHTML = bloqueAnticipo(c, d); const ni = box.querySelector("#ctr_ant_info"); if(ni) info.innerHTML = ni.innerHTML; }
      return; }
    else if(k.startsWith("ant.")){ d.anticipo = d.anticipo || {}; d.anticipo[k.slice(4)] = k === "ant.monto" ? Number(String(val).replace(/\D/g, "")) || 0 : val; }
    else { d[k] = val; if(k === "sistema") delete d.honorario; }
    const p = document.getElementById("ctrPrev");
    if(p && (k.startsWith("c.") || k === "pauta")) p.innerHTML = prev(c);
    else if(p && k === "ant.monto"){ p.innerHTML = prev(c); const info = document.getElementById("ctr_ant_info"), box = document.createElement("div"); box.innerHTML = bloqueAnticipo(c, d); const ni = box.querySelector("#ctr_ant_info"); if(info && ni) info.innerHTML = ni.innerHTML; }
    else render();
  },
  anticipo(id, on){
    const c = cli(id); if(!c) return; const d = borr(c);
    if(on){ const hon = K.honDe(d); d.anticipo = { monto: hon ? Math.round(hon / 2) : 0, fecha: today() }; }
    else delete d.anticipo;
    render();
  },
  async guardar(id, enviar){
    const c = cli(id); if(!c) return;
    const d = borr(c), cl = d.cliente || {};
    if(!d.sede || !d.sistema || !d.inicio || !cl.razon || !cl.titular){ toast("Completá sede, sistema, fecha de inicio, razón social y titular."); return; }
    if(d.anticipo){
      const hon = K.honDe(d), m = Number(d.anticipo.monto) || 0;
      if(!(m > 0) || m >= hon || !d.anticipo.fecha){ toast("Revisá el anticipo: monto menor al honorario y con fecha."); return; }
      if(d.anticipo.fecha > d.inicio){ toast("La fecha del anticipo no puede ser posterior a la fecha de inicio."); return; }
      if(!d.anticipo.saldoFecha) d.anticipo.saldoFecha = d.inicio;
      if(d.anticipo.saldoFecha < d.anticipo.fecha){ toast("La fecha del saldo no puede ser anterior a la del anticipo."); return; }
    }
    const datos = JSON.parse(JSON.stringify(d)); delete datos.logo;
    datos.emitido = today();
    const ag = datosAgencia(); if(ag) datos.agencia = ag;
    if(c.calendario && c.calendario.celdas) datos.calendario = c.calendario;
    const upd = { contrato_datos: datos };
    if(!c.contrato_token) upd.contrato_token = token();
    if(enviar) upd.contrato_enviado_el = new Date().toISOString();
    let win = null;
    const tel = waNumber(cl.whatsapp || c.whatsapp || "");
    if(enviar) win = window.open("", "_blank");   // se abre ya, para que el navegador no lo bloquee
    const { error } = await sb.from("clientes").update(upd).eq("id", id);
    if(error){ if(win) win.close(); toast(/CONTRATO_FIRMADO/.test(error.message||"") ? "El contrato ya fue firmado y no se puede modificar." : "No se pudo guardar el contrato."); return; }
    Object.assign(c, upd); BORR[id] = JSON.parse(JSON.stringify(datos));
    if(enviar){
      const nom = String(cl.titular || "").trim().split(" ")[0];
      const txt = `¡Hola${nom ? " " + nom : ""}! Te comparto el contrato de servicio de ${cl.razon} con Furor Marketing, junto con el calendario de trabajo y los términos y condiciones. Podés leerlo y firmarlo desde el celular en este link:\n${link(c)}`;
      const url = `https://wa.me/${tel || ""}?text=${encodeURIComponent(txt)}`;
      if(win) win.location.href = url; else window.open(url, "_blank", "noopener");
      toast("Contrato guardado. Mandá el mensaje en WhatsApp.");
    } else toast(upd.contrato_token ? "Link de firma generado" : "Contrato guardado");
    render();
  }
};
})();
