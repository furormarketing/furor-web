"use strict";
/* =========================================================
   Furor · Copia del contrato en PDF (A4, varias páginas)
   La usan la ficha del cliente y la página pública de firma.
   No usa la impresión del navegador: en iPad y iPhone, con la app instalada, no funciona.
   ========================================================= */
(function(){
const W = 794, H = 1123, MX = 62, MY = 54, PIE = 30;   // A4 a 96 dpi
const cargar = src => new Promise((ok, mal) => {
  if([...document.scripts].some(s => s.src === src && s.dataset.ok)) return ok();
  const s = document.createElement("script"); s.src = src; s.onload = () => { s.dataset.ok = "1"; ok(); }; s.onerror = () => { s.remove(); mal(new Error("Sin conexión")); };
  document.head.appendChild(s);
});
const esIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const tactil = esIOS || /android/i.test(navigator.userAgent);

/* Separa el documento en bloques que no se cortan: títulos, párrafos, ítems y tablas */
function bloques(html){
  const t = document.createElement("div"); t.innerHTML = html;
  const out = [];
  t.querySelectorAll(".ct-doc,.ct-cal").forEach((doc, i) => {
    let primero = i > 0;
    [...doc.children].forEach(el => {
      if(el.tagName === "UL"){ [...el.children].forEach(li => { const u = document.createElement("ul"), pt = document.createElement("i"); pt.className = "ct-pt"; pt.textContent = "•"; li.prepend(pt); u.appendChild(li); out.push({ el: u, cls: doc.className }); }); return; }
      out.push({ el, cls: doc.className, salto: primero || el.classList.contains("ct-anexo"), titulo: el.tagName === "H2" }); primero = false;
    });
  });
  return out;
}
async function pdf(html, titulo){
  await cargar("https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js");
  await cargar("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
  const caja = document.createElement("div"); caja.className = "ct-pdf"; caja.style.cssText = "position:fixed;left:-10000px;top:0;width:" + W + "px;background:#fff";
  document.body.appendChild(caja);
  try{
    const pags = []; let cont = null;
    const nueva = () => { const p = document.createElement("div"); p.style.cssText = `position:relative;width:${W}px;height:${H}px;background:#fff;overflow:hidden`;
      cont = document.createElement("div"); cont.style.cssText = `position:absolute;left:${MX}px;top:${MY}px;width:${W - MX*2}px`; p.appendChild(cont); caja.appendChild(p); pags.push(p); };
    nueva();
    const max = H - MY*2 - PIE + 12;
    const listos = bloques(html);
    await Promise.all(listos.flatMap(b => [...(b.el.tagName === "IMG" ? [b.el] : b.el.querySelectorAll("img"))]).map(im => im.decode ? im.decode().catch(() => {}) : null));
    if(document.fonts && document.fonts.ready) await document.fonts.ready;
    listos.forEach(b => {
      const env = document.createElement("div"); env.className = b.cls; env.appendChild(b.el); if(b.titulo) env.dataset.t = "1";
      if(b.salto && cont.children.length) nueva();
      cont.appendChild(env);
      if(cont.offsetHeight > max && cont.children.length > 1){
        const ant = env.previousElementSibling; nueva();
        if(ant && ant.dataset.t) cont.appendChild(ant);   // un título nunca queda solo al pie
        cont.appendChild(env);
      }
    });
    pags.forEach((p, i) => { const f = document.createElement("div"); f.style.cssText = `position:absolute;left:${MX}px;right:${MX}px;bottom:26px;display:flex;justify-content:space-between;font:500 10px Montserrat,system-ui,sans-serif;color:#7A867F`;
      const a = document.createElement("span"), b = document.createElement("span"); a.textContent = titulo; b.textContent = `Página ${i+1} de ${pags.length}`; f.append(a, b); p.appendChild(f); });
    const doc = new window.jspdf.jsPDF({ unit: "pt", format: "a4", compress: true });
    for(let i = 0; i < pags.length; i++){
      const c = await window.html2canvas(pags[i], { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false, width: W, height: H });
      if(i) doc.addPage("a4");
      doc.addImage(c.toDataURL("image/jpeg", 0.9), "JPEG", 0, 0, 595.28, 841.89);
      c.width = c.height = 0;   // libera memoria (iPad)
    }
    return doc.output("blob");
  } finally { caja.remove(); }
}

function bajar(blob, nombre){ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 20000); }

/* Entrega un archivo ya generado. En tablet y celular abre el menú de compartir (Guardar en Archivos, WhatsApp…).
   Si el sistema pide un toque nuevo, muestra un botón. Devuelve "ok", "cancelado" o "bajado". */
async function entregar(blob, nombre, texto){
  const file = new File([blob], nombre, { type: blob.type || "application/pdf" });
  const datos = Object.assign({ files: [file] }, texto ? { text: texto } : {});
  if(!(tactil && navigator.canShare && navigator.canShare({ files: [file] }))){ bajar(blob, nombre); return "bajado"; }
  try{ await navigator.share(datos); return "ok"; }catch(e){ if(e && e.name === "AbortError") return "cancelado"; }
  return new Promise(fin => {
    const f = document.createElement("div"); f.className = "copia-bg";
    f.innerHTML = `<div class="copia-box" role="dialog" aria-label="Archivo listo"><b>Tu copia está lista</b><p></p><button type="button" class="copia-ok">Guardar o enviar</button><button type="button" class="copia-no">Cerrar</button></div>`;
    f.querySelector("p").textContent = nombre;
    const cerrar = r => { f.remove(); fin(r); };
    f.querySelector(".copia-ok").onclick = async () => { try{ await navigator.share(datos); cerrar("ok"); }catch(e){ if(e && e.name === "AbortError") return; bajar(blob, nombre); cerrar("bajado"); } };
    f.querySelector(".copia-no").onclick = () => cerrar("cancelado");
    f.onclick = e => { if(e.target === f) cerrar("cancelado"); };
    document.body.appendChild(f);
  });
}
const limpio = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
/* Guarda la copia del contrato; el botón muestra el avance y se vuelve a habilitar solo */
async function contrato(html, cliente, firmado, boton){
  const antes = boton ? boton.innerHTML : "";
  if(boton){ boton.disabled = true; boton.textContent = "Preparando la copia…"; }
  try{
    const b = await pdf(html, `Contrato de servicio · Furor Marketing · ${cliente || ""}`);
    if(boton){ boton.disabled = false; boton.innerHTML = antes; }
    return await entregar(b, `Contrato-Furor-${limpio(cliente) || "cliente"}${firmado ? "-firmado" : ""}.pdf`);
  } finally { if(boton){ boton.disabled = false; boton.innerHTML = antes; } }
}
window.COPIA = { pdf, entregar, bajar, contrato, esIOS, tactil };
})();
