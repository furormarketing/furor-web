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
const borr = c => BORR[c.id] || (BORR[c.id] = inicial(c));
const link = c => c.contrato_token ? new URL("contrato/?c=" + c.contrato_token, location.href.split("#")[0]).href : "";
function token(){ const a = new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a, b => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"[b % 57]).join(""); }
const fh = t => new Date(t).toLocaleString("es-AR", { dateStyle:"medium", timeStyle:"short", hour12:false, timeZone:"America/Argentina/Buenos_Aires" });

function campo(id, k, lab, val, extra){ return `<label class="f" style="margin:0">${lab}<input id="ctr_${k}" ${/type=/.test(extra||"")?"":'type="text"'} value="${esc(val||"")}" oninput="CTR.set('${id}','${k}',this.value)" ${extra||""}></label>`; }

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
      <div class="ctr-two">
        <label class="f" style="margin:0">Período<select onchange="CTR.set('${c.id}','periodo',Number(this.value))">${K.PERIODOS.map(p => `<option value="${p}" ${Number(d.periodo)===p?"selected":""}>${p} meses</option>`).join("")}</select></label>
        <label class="f" style="margin:0">Inicio y vencimiento<input type="date" value="${esc(d.inicio||"")}" onchange="CTR.set('${c.id}','inicio',this.value)"></label>
      </div>
      ${campo(c.id,"pauta","Presupuesto de pauta mensual",d.pauta,'placeholder="$"')}
      ${c.calendario && c.calendario.celdas ? `<p class="s" style="margin:10px 0 0">${icon("cal")}Se adjunta el calendario de trabajo de la ficha.</p>` : `<p class="s" style="margin:10px 0 0">${icon("cal")}Sin calendario de trabajo: si lo armás en la ficha, se adjunta al contrato.</p>`}
      ${faltan.length ? `<div class="note" style="margin-top:12px">Falta completar: ${faltan.join(", ")}.</div>` : ""}
      <div class="ctr-acts">
        <button class="btn pri" onclick="CTR.guardar('${c.id}',true)">${icon("wa")}${guardado ? "Guardar y enviar para firmar" : "Generar y enviar para firmar"}</button>
        <div class="ctr-two">
          <button class="btn" onclick="CTR.guardar('${c.id}',false)">${guardado ? "Guardar cambios" : "Generar link"}</button>
          ${lk ? `<button class="btn" data-v="${esc(lk)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar link</button>` : `<span></span>`}
        </div>
        ${lk ? `<a class="btn ghost" href="${esc(lk)}" target="_blank" rel="noopener">${icon("eye")}Ver como lo ve el cliente</a>` : ""}
      </div>
      <p class="s" style="margin:10px 0 0">${c.contrato_enviado_el ? `Enviado el ${fh(c.contrato_enviado_el)}. ` : ""}El cliente abre el link, lo lee y firma con el dedo. Al firmar se tilda solo "Contrato firmado" y el link queda cerrado.</p>
    </section>
  </div>
  <div class="ctr-prev"><div class="ctr-prev-h">Vista previa${guardado && JSON.stringify(d) !== JSON.stringify(c.contrato_datos) ? ` · <span style="color:var(--warn)">con cambios sin guardar</span>` : ""}</div>
    <div class="ctr-paper" id="ctrPrev">${prev(c)}</div></div>
  </div>`;
}
function prev(c){ const d = Object.assign({}, borr(c), { logo: "img/logo-furor.png" }); return K.html(d, null) + K.calendario(c.calendario); }

function firmado(c){
  const f = c.contrato_firma || {}, lk = link(c);
  return `<section class="card ctr-ok"><h2>${icon("ok")}Contrato firmado</h2>
    <div class="ctr-okgrid">
      <dl class="ficha">
        <div><dt>Firmado el</dt><dd>${fh(c.contrato_firmado_el)}</dd></div>
        <div><dt>Firmó</dt><dd>${esc(f.nombre||"—")} · DNI ${esc(f.dni||"—")}</dd></div>
        <div><dt>Sistema</dt><dd>${esc((c.contrato_datos||{}).sistema||"—")} · ${esc(String((c.contrato_datos||{}).periodo||"—"))} meses</dd></div>
        <div><dt>Inicio</dt><dd>${esc(K.fecha((c.contrato_datos||{}).inicio))}</dd></div>
        <div><dt>Registro</dt><dd class="s" style="overflow-wrap:anywhere">${f.ip ? "IP " + esc(f.ip) + " · " : ""}${esc(String(f.dispositivo||"").slice(0,120))}</dd></div>
      </dl>
      ${f.imagen ? `<div class="ctr-firma"><img src="${esc(f.imagen)}" alt="Firma de ${esc(f.nombre||"")}"></div>` : ""}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
      ${lk ? `<a class="btn pri" href="${esc(lk)}" target="_blank" rel="noopener">${icon("file")}Ver y descargar el contrato firmado</a><button class="btn" data-v="${esc(lk)}" onclick="copyText(this.dataset.v)">${icon("copy")}Copiar link</button>` : ""}
    </div>
    <p class="s" style="margin:10px 0 0">Un contrato firmado no se puede modificar.</p>
  </section>`;
}

window.tabContrato = tab;
window.CTR = {
  set(id, k, val){
    const c = cli(id); if(!c) return; const d = borr(c);
    if(k.startsWith("c.")){ d.cliente = d.cliente || {}; d.cliente[k.slice(2)] = val; } else d[k] = val;
    const p = document.getElementById("ctrPrev");
    if(p && k.startsWith("c.") || p && k === "pauta") p.innerHTML = prev(c); else render();
  },
  async guardar(id, enviar){
    const c = cli(id); if(!c) return;
    const d = borr(c), cl = d.cliente || {};
    if(!d.sede || !d.sistema || !d.inicio || !cl.razon || !cl.titular){ toast("Completá sede, sistema, fecha de inicio, razón social y titular."); return; }
    const datos = JSON.parse(JSON.stringify(d)); delete datos.logo;
    datos.emitido = today();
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
