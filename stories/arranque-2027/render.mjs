// Stories solo texto: node render.mjs  (los textos se cambian acá)
import {createRequire} from 'module';import fs from 'fs';
const {chromium}=createRequire('/usr/lib/')('playwright');
// t título · s bajada · l lista · c cierre (<em> = verde)
const S={
'1-lun28dic-2027':[
 {t:'¿Tu 2027 va a arrancar igual que tu 2026?'},
 {t:'Si en enero hacés lo mismo, en marzo vas a vender lo mismo',s:'Cambiar de año no cambia tus ventas. Cambiar lo que hacés, sí.'},
 {t:'Estamos armando la agenda de enero',s:'Anuncios, contenido y atención por WhatsApp para arrancar el año vendiendo',c:'Respondé <em>2027</em> y te contamos'}],
'2-mar29dic-cupo':[
 {t:'En enero no tomamos a todos los que nos escriben'},
 {t:'Cada negocio nuevo nos lleva trabajo de verdad',l:['Entender cómo vendés hoy','Armar tu oferta','Grabar y diseñar tus anuncios','Contestar tus mensajes']},
 {t:'Por eso los cupos de enero son limitados',s:'Preferimos pocos negocios nuevos y bien atendidos',c:'Respondé <em>CUPO</em> y vemos si queda lugar'}],
'3-mie30dic-hoy':[
 {t:'“Arranco en marzo, cuando se acomode todo”'},
 {t:'En marzo arrancan todos',s:'El que empieza en enero llega con esto hecho',l:['Anuncios ya probados','Mensajes entrando','Números para decidir']},
 {t:'No esperes a marzo para empezar tu año',c:'Respondé <em>HOY</em> y lo arrancamos'}],
'4-jue31dic-agendar':[
 {t:'Hoy cierra la reserva de cupos para enero'},
 {t:'Agendar es simple',l:['Respondés esta historia','Nos contás qué vendés','Te decimos por dónde empezar']},
 {t:'Terminá el año con enero agendado',s:'Mañana brindás tranquilo',c:'Respondé <em>AGENDAR</em> antes de las 00'}],
'5-lun04ene-arranco':[
 {t:'Primer lunes del 2027'},
 {t:'¿Ya sabés de dónde van a salir tus clientes este mes?',s:'Si la respuesta es “de los que pasen por la puerta”, sigamos hablando'},
 {t:'Que este año te escriban a vos',s:'Hacemos que tu publicidad termine en mensajes de WhatsApp',c:'Respondé <em>ARRANCO</em> y empezamos'}],
'6-mar05ene-lugar':[
 {t:'Así arranca un negocio con nosotros'},
 {t:'En este orden',l:['Miramos cómo vendés hoy','Armamos tu oferta','Creamos tus anuncios','Prendemos la campaña','Contestamos y seguimos cada mensaje']},
 {t:'¿Arrancamos con el tuyo?',s:'Tucumán, Salta, Santiago del Estero y todo el país',c:'Respondé <em>LUGAR</em> y coordinamos'}],
};
const css=`*{box-sizing:border-box;margin:0}body{width:1080px;height:1920px;background:#060707;color:#fff;font-family:'Inter Display';position:relative;overflow:hidden}
.g{position:absolute;border-radius:50%;filter:blur(150px)}.n{position:absolute;inset:0;width:100%;height:100%;opacity:.07;mix-blend-mode:screen}
main{position:absolute;inset:250px 72px 340px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center}
h1{font-size:108px;line-height:1.02;letter-spacing:-.038em;font-weight:800;text-transform:uppercase;text-wrap:balance}h1.m{font-size:90px}
.s{font-size:47px;line-height:1.24;letter-spacing:-.02em;font-weight:500;color:#b9bdbb;margin-top:38px;text-wrap:balance}
ul{list-style:none;padding:0;margin-top:60px}li{font-size:55px;line-height:1.15;letter-spacing:-.028em;font-weight:700;padding:17px 0;text-wrap:balance}
.c{font-size:58px;line-height:1.15;letter-spacing:-.03em;font-weight:700;margin-top:84px;text-wrap:balance}em{font-style:normal;font-weight:800;color:#25cf78}`;
const pos=[['-10%','4%','72%','64%'],['48%','30%','-22%','70%'],['12%','-14%','40%','74%']];
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});
for(const [d,a] of Object.entries(S)){fs.mkdirSync(d,{recursive:true});for(const [i,x] of a.entries()){const g=pos[i];
 await p.setContent(`<style>${css}</style><i class="g" style="left:${g[0]};top:${g[1]};width:760px;height:620px;background:#3b403e"></i><i class="g" style="left:${g[2]};top:${g[3]};width:680px;height:560px;background:#272c2a"></i><svg class="n"><filter id="f"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%" height="100%" filter="url(#f)"/></svg><main><h1 class="${x.t.length>38||x.l?'m':''}">${x.t}</h1>${x.s?`<p class="s">${x.s}</p>`:''}${x.l?`<ul>${x.l.map(t=>`<li>${t}</li>`).join('')}</ul>`:''}${x.c?`<p class="c">${x.c}</p>`:''}</main>`);
 const o=await p.evaluate(()=>{const m=document.querySelector('main');return m.scrollHeight>m.clientHeight||m.scrollWidth>m.clientWidth});if(o)console.log('DESBORDE',d,i+1);
 await p.screenshot({path:`${d}/${i+1}.jpg`,type:'jpeg',quality:94});}}
await b.close();
