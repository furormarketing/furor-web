"use strict";
/* =========================================================
   Furor · Plantilla del contrato de servicios (Base / Expansión / Dominio)
   La usan la ficha del cliente (vista previa) y la página pública de firma.
   Un modelo por sede: cambian la ciudad, la provincia y los tribunales.
   ========================================================= */
(function(){
const SEDES = {
  "Tucumán": { ciudad:"San Miguel de Tucumán", provincia:"Tucumán" },
  "Salta": { ciudad:"Salta", provincia:"Salta" },
  "Santiago del Estero": { ciudad:"Santiago del Estero", provincia:"Santiago del Estero" }
};
const SISTEMAS = { "Base":330000, "Expansión":430000, "Dominio":650000 };
/* Honorario del contrato: el acordado (si se le hizo descuento) o el de lista del sistema */
const honDe = d => Number(d && d.honorario) > 0 ? Number(d.honorario) : (SISTEMAS[d && d.sistema] || 0);
const PERIODOS = [3, 6, 12];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];

const e = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const pesos = n => "$" + Math.round(Number(n)||0).toLocaleString("es-AR");
const fecha = iso => { if(!iso) return "[fecha]"; const [y,m,d] = String(iso).slice(0,10).split("-").map(Number); return `${d} de ${MESES[m-1]} de ${y}`; };
const dia = iso => iso ? Number(String(iso).slice(8,10)) : "[día]";
const v = (x, ph) => (x && String(x).trim()) ? e(x) : `<span class="ct-falta">${e(ph)}</span>`;

const SI = "Sí", NO = "—";
const ANEXO = [
  ["Dirección estratégica del marketing", SI, SI, SI],
  ["Planificación y ejecución de contenido", SI, SI, SI],
  ["Gestión de campañas en Meta Ads", SI, SI, SI],
  ["Reporte mensual de resultados", SI, SI, SI],
  ["Jornadas de grabación de contenido por mes", NO, "1", "2"],
  ["Piezas de venta y posicionamiento (landing pages, funnels y secuencias)", NO, SI, SI],
  ["Contenido multiplataforma (Facebook, Instagram y WhatsApp)", NO, SI, SI],
  ["Gestión de Google Ads", NO, NO, SI],
  ["Asesoría mensual 1 a 1 (reunión o videollamada)", NO, NO, SI]
];

/* d = { sede, sistema, periodo, inicio (AAAA-MM-DD), pauta, emitido (AAAA-MM-DD),
         anticipo: { monto, fecha } (opcional: parte del primer mes pagada antes del inicio),
         cliente: { razon, titular, doc, domicilio, correo, whatsapp } }
   firma = { nombre, dni, imagen, firmado_el } o null */
function html(d, firma){
  d = d || {}; const c = d.cliente || {};
  const s = SEDES[d.sede] || { ciudad:"[ciudad]", provincia:"[provincia]" };
  const ag = d.agencia || {};
  const hon = honDe(d), lista = SISTEMAS[d.sistema] || 0, desc = hon && lista && hon < lista;
  const emit = d.emitido || d.inicio;
  const ant = d.anticipo && Number(d.anticipo.monto) > 0 && hon && Number(d.anticipo.monto) < hon && d.anticipo.fecha ? { monto: Number(d.anticipo.monto), fecha: d.anticipo.fecha, saldo: d.anticipo.saldoFecha || d.inicio } : null;
  const antPct = ant && Number.isInteger(ant.monto * 100 / hon) ? ant.monto * 100 / hon : 0;
  const [ey, em, ed] = emit ? String(emit).slice(0,10).split("-").map(Number) : [];
  const fFirma = firma && firma.firmado_el ? new Date(firma.firmado_el) : null;
  const fFirmaTxt = fFirma ? fFirma.toLocaleString("es-AR", { dateStyle:"long", timeStyle:"short", hour12:false, timeZone:"America/Argentina/Buenos_Aires" }) + " hs" : "";
  return `<article class="ct-doc">
  <img class="ct-logo" src="${d.logo || "../img/logo-furor.png"}" alt="Furor Marketing">
  <h1 class="ct-tit">CONTRATO DE PRESTACIÓN DE SERVICIOS DE MARKETING DIGITAL</h1>
  <p>En la ciudad de ${e(s.ciudad)}, provincia de ${e(s.provincia)}, a los ${emit ? ed : "[día]"} días del mes de ${emit ? MESES[em-1] : "[mes]"} de ${emit ? ey : "[año]"}, se celebra el presente contrato entre:</p>
  <p><b>FUROR MARKETING</b>, representada por su titular, <b>Marcelo Isaías Carrizo</b>${ag.dni ? `, DNI/CUIT ${e(ag.dni)}` : ""}${ag.domicilio ? `, con domicilio en ${e(ag.domicilio)}` : ""}${ag.celular ? `, celular ${e(ag.celular)}` : ""}, correo furoragencia@gmail.com, en adelante <b>"LA AGENCIA"</b>; y</p>
  <p><b>${v(c.razon && String(c.razon).toUpperCase(), "[razón social o nombre del cliente]")}</b>, representada por ${v(c.titular, "[nombre y apellido]")}, DNI/CUIT ${v(c.doc, "[número]")}, con domicilio en ${v(c.domicilio, "[dirección]")}, correo ${v(c.correo, "[email]")} y WhatsApp ${v(c.whatsapp, "[número]")}, en adelante <b>"EL CLIENTE"</b>.</p>
  <p>Ambas partes, en conjunto "LAS PARTES", acuerdan celebrar el presente contrato sujeto a las siguientes cláusulas:</p>

  <h2>PRIMERA — Objeto</h2>
  <p>LA AGENCIA prestará a EL CLIENTE servicios de marketing digital bajo el <b>Sistema ${v(d.sistema, "[sistema]")}</b>, cuyo alcance se detalla en el <b>Anexo I</b>, que forma parte de este contrato. LA AGENCIA se encarga de la planificación, producción y publicación del contenido y de la gestión de las campañas, sin instancias de revisión o aprobación por parte de EL CLIENTE. Todo servicio solicitado que no esté incluido en el sistema contratado se considera un servicio adicional: tiene un costo aparte y se presupuesta por separado.</p>

  <h2>SEGUNDA — Plazo y renovación</h2>
  <p>El servicio comienza el <b>${fecha(d.inicio)}</b> y tiene una duración mínima de <b>3 (tres) meses</b>. Vencido ese plazo, se renueva automáticamente por períodos mensuales, salvo que EL CLIENTE comunique por escrito su decisión de no renovar con al menos <b>14 (catorce) días de anticipación al vencimiento</b> del período en curso.</p>
  <p>El trabajo comienza una vez acreditado el primer pago y recibidos la ficha del cliente completa (formulario de alta) y los accesos a las cuentas. La fecha de inicio define el ciclo mensual del servicio.</p>

  <h2>TERCERA — Honorarios y forma de pago</h2>
  <p>EL CLIENTE abonará a LA AGENCIA un honorario mensual de <b>${hon ? pesos(hon) : "[monto]"}</b> por el Sistema ${v(d.sistema, "[sistema]")}${desc ? `, con un descuento acordado sobre su valor de lista de ${pesos(lista)}` : ""}.</p>
  <ul>
    <li><b>Los honorarios no tienen aumentos:</b> se respeta el mismo valor que EL CLIENTE contrata al inicio durante toda la relación comercial, sin incrementos mensuales, bimestrales, trimestrales, semestrales ni anuales.</li>
    <li>El pago es <b>por adelantado</b> y vence el día <b>${dia(d.inicio)}</b> de cada mes, coincidente con la fecha de inicio del servicio.</li>
    <li>Período de contratación elegido: <b>${d.periodo ? e(d.periodo) + " meses" : "[período]"}</b>.</li>
    <li>Medios de pago: transferencia bancaria, Mercado Pago o tarjeta. Con tarjeta de crédito, hasta 12 cuotas sin interés; con tarjeta de débito, en un solo pago.</li>
    <li>La publicidad en Meta y Google no está incluida en los honorarios (ver cláusula QUINTA).</li>
  </ul>
  ${ant ? `<p><b>Anticipo.</b> EL CLIENTE abona en concepto de anticipo la suma de <b>${pesos(ant.monto)}</b>${antPct ? ` (${antPct}% del primer honorario mensual)` : ""} el <b>${fecha(ant.fecha)}</b>. El saldo de <b>${pesos(hon - ant.monto)}</b> será abonado por EL CLIENTE el <b>${fecha(ant.saldo)}</b>, fecha acordada entre LAS PARTES. ${!ant.saldo || !d.inicio || ant.saldo <= d.inicio ? `El servicio comienza el <b>${fecha(d.inicio)}</b>, fecha a partir de la cual se computan los vencimientos mensuales. Si el saldo no se abona en la fecha acordada, el inicio del servicio queda postergado hasta su pago.` : `El servicio comienza igualmente el <b>${fecha(d.inicio)}</b>, fecha a partir de la cual se computan los vencimientos mensuales. Si el saldo no se abona en la fecha acordada, se aplican los recargos de la cláusula CUARTA y LA AGENCIA podrá suspender el servicio hasta su pago.`} El anticipo no es reintegrable en ningún caso.</p>` : ""}

  <h2>CUARTA — Atraso en los pagos</h2>
  <p>Si el pago de los honorarios se atrasa, el monto adeudado tendrá un recargo por mora según los días de atraso contados desde el vencimiento:</p>
  <ul>
    <li>Desde <b>10 días</b> de atraso: <b>5%</b> del honorario adeudado.</li>
    <li>Desde <b>15 días</b> de atraso: <b>7%</b> del honorario adeudado.</li>
    <li>Desde <b>20 días</b> de atraso: <b>10%</b> del honorario adeudado.</li>
  </ul>
  <p>Los porcentajes no se suman entre sí: se aplica el del tramo alcanzado al momento del pago. Además, si el pago se atrasa más de 5 días, LA AGENCIA podrá suspender el servicio, incluida la pausa de campañas publicitarias, sin responsabilidad por los resultados que esa pausa genere. El servicio se reactiva al regularizar el pago.</p>

  <h2>QUINTA — Inversión publicitaria (pauta)</h2>
  <p>Los honorarios <b>no incluyen</b> la inversión en anuncios. La pauta es a cargo de EL CLIENTE y se abona directamente a Meta (Facebook/Instagram) mediante el medio de pago cargado en su propia cuenta publicitaria.</p>
  <ul>
    <li>Presupuesto de pauta acordado: <b>${d.pauta ? e(/^\$?\s*\d[\d.]*$/.test(String(d.pauta).trim()) ? "$" + Number(String(d.pauta).replace(/[^\d]/g,"")).toLocaleString("es-AR") : d.pauta) + " mensuales" : "[monto] mensuales"}</b>, distribuidos según la estrategia propuesta por LA AGENCIA.</li>
    <li>Los impuestos y percepciones que apliquen sobre la pauta (IVA, percepciones de ingresos brutos, etc.) son a cargo de EL CLIENTE.</li>
    <li>LA AGENCIA no es responsable por rechazos de anuncios, restricciones o bloqueos de cuentas, ni por cambios en las políticas o el funcionamiento de las plataformas, aunque realizará las gestiones y apelaciones que estén a su alcance.</li>
  </ul>

  <h2>SEXTA — Obligaciones de LA AGENCIA</h2>
  <ul>
    <li>Prestar los servicios del sistema contratado con profesionalismo.</li>
    <li>Planificar cada mes el contenido, las campañas y las fechas clave, y medir los resultados al cierre de cada ciclo para ajustar la estrategia del mes siguiente.</li>
    <li>Crear, gestionar y optimizar las campañas publicitarias.</li>
    <li>Entregar un <b>reporte mensual</b> de resultados. En el Sistema Dominio, además, una reunión o videollamada mensual de asesoría 1 a 1.</li>
    <li>Atender a EL CLIENTE de <b>lunes a viernes, de 8 a 13 hs</b>, por el canal de contacto asignado. No se presta atención sábados, domingos ni feriados, y los mensajes recibidos fuera de ese horario se responden el siguiente día hábil.</li>
  </ul>

  <h2>SÉPTIMA — Obligaciones de EL CLIENTE</h2>
  <ul>
    <li>Completar la ficha del cliente (formulario de alta) y entregar el material solicitado: logo, colores, fotos, videos, productos y servicios.</li>
    <li>Otorgar a LA AGENCIA los accesos necesarios (Instagram, Facebook, portafolio comercial de Meta y cuenta publicitaria) y mantenerlos activos durante el contrato.</li>
    <li>Enviar con la mayor anticipación posible los pedidos y novedades que quiera incluir en la planificación del mes.</li>
    <li>Atender con rapidez las consultas y mensajes que generen las campañas. La respuesta y el cierre de la venta dependen de EL CLIENTE.</li>
    <li>Abonar los honorarios y la publicidad en tiempo y forma.</li>
  </ul>
  <p>Las demoras de EL CLIENTE en entregar material o accesos no suspenden ni reducen los honorarios del período.</p>

  <h2>OCTAVA — Resultados</h2>
  <p>LA AGENCIA asume una <b>obligación de medios y no de resultados</b>: aplicará su experiencia y las mejores prácticas para alcanzar los objetivos acordados, pero no garantiza una cantidad determinada de ventas, mensajes, seguidores o facturación, ya que estos dependen también de factores ajenos a ella (precio, producto, stock, atención al cliente, competencia y funcionamiento de las plataformas). Las proyecciones o métricas estimadas que se compartan son referenciales.</p>

  <h2>NOVENA — Cuentas, material y propiedad</h2>
  <ul>
    <li>Las cuentas de redes sociales, la cuenta publicitaria y los perfiles del negocio <b>son propiedad de EL CLIENTE</b>.</li>
    <li>El material que EL CLIENTE entrega sigue siendo suyo, y EL CLIENTE garantiza tener los derechos para usarlo.</li>
    <li>Las piezas producidas por LA AGENCIA pasan a ser de EL CLIENTE una vez abonados los honorarios del período en que fueron realizadas. Los archivos editables, plantillas y métodos de trabajo de LA AGENCIA quedan en su poder, salvo acuerdo distinto.</li>
    <li>LA AGENCIA podrá mostrar los trabajos realizados y sus resultados en su portafolio y redes, salvo que EL CLIENTE se oponga por escrito.</li>
  </ul>

  <h2>DÉCIMA — Confidencialidad y datos</h2>
  <p>LAS PARTES mantendrán en reserva la información comercial a la que accedan (precios, costos, métricas, base de clientes, estrategias) durante el contrato y por 2 (dos) años posteriores. Los datos personales de prospectos y clientes se usarán únicamente para la prestación del servicio, conforme a la Ley 25.326 de Protección de Datos Personales.</p>

  <h2>UNDÉCIMA — Responsabilidad sobre lo publicado</h2>
  <p>EL CLIENTE es responsable por la veracidad de la información, precios, ofertas, promociones y características de los productos o servicios que se publiciten, y por cumplir las normas que le correspondan (Defensa del Consumidor, habilitaciones, regulaciones de su rubro).</p>

  <h2>DUODÉCIMA — Rescisión</h2>
  <ul>
    <li>Cumplido el plazo mínimo, EL CLIENTE puede finalizar el contrato avisando por escrito con <b>14 (catorce) días de anticipación al vencimiento</b> del período en curso.</li>
    <li>Si EL CLIENTE finaliza el servicio sin respetar ese aviso de 14 días, deberá abonar el <b>50% del honorario mensual vigente</b> para dar por cerrada la relación comercial.</li>
    <li>Si EL CLIENTE rescinde antes del plazo mínimo de 3 meses, deberá abonar únicamente el 50% de un honorario mensual del plan contratado, y no los meses restantes.</li>
    <li>Los pagos realizados no se reintegran en ningún caso, incluidos los pagos adelantados de períodos que todavía no hayan comenzado.</li>
    <li>Ante un incumplimiento grave de cualquiera de LAS PARTES, la otra podrá rescindir de inmediato.</li>
    <li>Al finalizar, y con los pagos al día, LA AGENCIA entregará el material del último período y retirará sus permisos de las cuentas de EL CLIENTE.</li>
  </ul>

  <h2>DECIMOTERCERA — Comunicaciones</h2>
  <p>LAS PARTES aceptan como válidas las notificaciones enviadas a los correos electrónicos y números de WhatsApp consignados en este contrato.</p>

  <h2>DECIMOCUARTA — Jurisdicción y domicilios</h2>
  <p>Para cualquier controversia, LAS PARTES se someten a los Tribunales Ordinarios de la ciudad de ${e(s.ciudad)}, provincia de ${e(s.provincia)}, renunciando a cualquier otro fuero, y constituyen domicilio en los indicados al inicio.</p>

  <h2>Firmas</h2>
  <p>En prueba de conformidad, EL CLIENTE firma digitalmente el presente contrato. Junto con su firma quedan registrados la fecha, la hora y el dispositivo desde el que firmó.</p>
  <div class="ct-firmas">
    <div class="ct-fbox"><div class="ct-flab">LA AGENCIA</div><div class="ct-fimg"><img class="ct-fimg-ag" src="${(d.logo || "../img/logo-furor.png").replace(/logo-furor\.png.*$/, "")}firma-marcelo.png" alt="Firma de Marcelo Isaías Carrizo"></div><div class="ct-fname">Marcelo Isaías Carrizo</div><div class="ct-fsub">Furor Marketing</div></div>
    <div class="ct-fbox"><div class="ct-flab">EL CLIENTE</div><div class="ct-fimg">${firma && firma.imagen ? `<img src="${e(firma.imagen)}" alt="Firma de ${e(firma.nombre)}">` : ""}</div>
      <div class="ct-fname">${firma ? e(firma.nombre) : v(c.titular, "[nombre y apellido]")}</div><div class="ct-fsub">${firma ? "DNI " + e(firma.dni) : "DNI [número]"}</div>
      ${fFirmaTxt ? `<div class="ct-fsub">Firmado el ${e(fFirmaTxt)}</div>` : ""}</div>
  </div>

  <h2 class="ct-anexo">Anexo I — Detalle del plan contratado</h2>
  <p>Sistema contratado: <b>${v(d.sistema, "[sistema]")}</b> · Sede: <b>${v(d.sede, "[sede]")}</b></p>
  <table class="ct-tab"><thead><tr><th>Incluye</th><th>Base</th><th>Expansión</th><th>Dominio</th></tr></thead><tbody>
    ${ANEXO.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map((x,i) => `<td class="${["Base","Expansión","Dominio"][i]===d.sistema ? "ct-sel" : ""}">${x}</td>`).join("")}</tr>`).join("")}
    <tr><td><b>Honorario mensual</b></td>${["Base","Expansión","Dominio"].map(k => `<td class="${k===d.sistema ? "ct-sel" : ""}">${k===d.sistema && desc ? `<s style="font-weight:400;opacity:.7">${pesos(SISTEMAS[k])}</s><br><b>${pesos(hon)}</b>` : `<b>${pesos(SISTEMAS[k])}</b>`}</td>`).join("")}</tr>
  </tbody></table>
  <p class="ct-nota">Valores en pesos argentinos. La publicidad en Meta y Google se abona aparte.</p>
</article>`;
}

/* Calendario de trabajo (copia del de la ficha al momento de enviar el contrato) */
const NOM = {g:"Armado gráfico",s:"Stories",p:"Publicación",a:"Ads",v:"Visita",r:"Reunión de asesoría",ga:"Google Ads",x:"Libre"};
const COL = {g:"#5ecde0",s:"#fddc5c",p:"#b5ea3c",a:"#4f6cff",v:"#ff3b3b",r:"#b07cff",ga:"#ff9a2e",x:"#d5ddd9"};
function calendario(cal){
  if(!cal || !Array.isArray(cal.celdas)) return "";
  const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes"];
  return `<section class="ct-cal"><h2>Calendario de trabajo</h2>
    <p class="ct-nota">Sistema ${e(cal.sis||"")}${cal.dias ? " · " + e(cal.dias) : ""}${cal.horario ? " · " + e(cal.horario) : ""}</p>
    <div class="ct-calscroll"><table class="ct-caltab"><thead><tr><th></th>${DIAS.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>
    ${cal.celdas.map((sem,i) => `<tr><th>Semana ${i+1}</th>${sem.map(cel => { const k = cel.t || "x"; return `<td style="border-top:3px solid ${COL[k]||"#d5ddd9"}"><b>${NOM[k]||""}</b>${(cel.x||[]).map(x => `<span>${NOM[x]||""}</span>`).join("")}</td>`; }).join("")}</tr>`).join("")}
    </tbody></table></div></section>`;
}

window.CONTRATO = { html, calendario, SEDES, SISTEMAS, PERIODOS, pesos, fecha, honDe };
})();
