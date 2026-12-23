import {createRequire} from 'module';import fs from 'fs';import path from 'path';
const {chromium}=createRequire('/usr/lib/')('playwright');
import {dias} from './contenido.mjs';import {guias} from './guias.mjs';
const here=path.dirname(new URL(import.meta.url).pathname),root=path.join(here,'..');
const only=process.argv[2];
const b=await chromium.launch();
for(const d of ['guias/prev','stories'])fs.mkdirSync(path.join(root,d),{recursive:true});
const tmp=path.join(here,`_tmp-${process.pid}.html`);
// ---------- guías PDF ----------
const gcss=`@page{size:794px 1123px;margin:0}*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Inter Display';color:#111}
.p{width:794px;height:1123px;position:relative;overflow:hidden;background:#F4F3EE;padding:78px 72px;page-break-after:always;display:flex;flex-direction:column}
.p:last-child{page-break-after:auto}
.c{background:#0B231A;color:#fff;justify-content:flex-end;padding-bottom:210px}.c .ph{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.42}.c .sh{position:absolute;inset:0;background:linear-gradient(rgba(11,35,26,.25),#0B231A 78%)}
.c>*{position:relative}.c h1{font-size:82px;line-height:1;letter-spacing:-.04em;font-weight:800}.c h1 span{color:#37c983;display:block}.c .d{font-size:27px;line-height:1.3;margin-top:26px;color:#d3ddd8;max-width:540px;letter-spacing:-.01em}
.lg{position:absolute!important;left:72px;top:72px;width:96px}.ft{position:absolute;left:72px;right:72px;bottom:44px;display:flex;justify-content:space-between;font-size:15px;color:#6b746f;font-weight:600}.c .ft{color:#a9bab1}
h2{font-size:50px;letter-spacing:-.036em;line-height:1.03;font-weight:800;margin-bottom:34px}
.it{display:grid;grid-template-columns:50px 1fr;gap:22px;padding:21px 0;border-top:2px solid #dfe1da}.it b{width:46px;height:46px;border-radius:50%;background:#0FA958;color:#fff;display:grid;place-items:center;font-size:21px}.it h3{font-size:25px;letter-spacing:-.02em;margin-bottom:6px}.it p{font-size:19px;line-height:1.42;color:#3d4541}
.f{margin-bottom:24px}.f h3{font-size:20px;letter-spacing:-.015em;margin-bottom:8px}.f div{background:#fff;border:1.5px solid #dfe1da;border-radius:12px;height:50px}.big{flex:1;display:flex;flex-direction:column}.big div{flex:1}
table{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1.5px solid #dfe1da;border-radius:14px;overflow:hidden;margin-bottom:28px;table-layout:fixed}th{font-size:15px;text-align:left;background:#0F2E22;color:#fff;padding:12px;line-height:1.2;vertical-align:bottom}td{border-top:1.5px solid #e6e8e2;border-left:1.5px solid #eef0ea;padding:0 12px;font-size:17px;font-weight:600}td:first-child{border-left:0}
.k{display:flex;gap:16px;align-items:center;font-size:21px;font-weight:600;padding:11px 0}.k i{width:30px;height:30px;border:2.5px solid #0FA958;border-radius:8px;background:#fff}.ks{margin-bottom:26px}.m{flex:1;display:flex;flex-direction:column;padding-bottom:26px}`;
const fotos=['equipo1','equipo2','equipo3','equipo4'];
const campos=(q,big)=>q.map(x=>`<div class="f ${big?'big':''}"><h3>${x}</h3><div></div></div>`).join('');
function p3(o){let h='';if(o.ck)h+=`<div class="ks">${o.ck.map(x=>`<div class="k"><i></i>${x}</div>`).join('')}</div>`;
 if(o.q)h+=campos(o.q,o.big||o.ck&&0);
 if(o.cols){const rows=o.rows||Array(o.n).fill('');const free=790-(o.q?o.q.length*106:0);const rh=Math.min(120,Math.floor((free-50)/rows.length));
  h+=`<table><tr>${o.cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rows.map(r=>`<tr>${o.cols.map((c,i)=>`<td style="height:${rh}px">${i?'':r}</td>`).join('')}</tr>`).join('')}</table>`}
 return h}
if(!only||only==='guias')for(const [i,[id,t,ac,sub,t2,it,t3,o]] of guias.entries()){
 const ft=n=>`<div class="ft"><span>Furor Marketing</span><span>@furormarketing_</span><span>${n}</span></div>`;
 const html=`<meta charset=utf8><style>${gcss}</style><section class="p c"><div class="ph" style="background-image:url(img/bg-${fotos[i%4]}.jpg)"></div><div class="sh"></div><img class="lg" src="img/logo.png"><h1>${t}<span>${ac}</span></h1><p class="d">${sub}</p>${ft('')}</section>
 <section class="p"><h2>${t2}</h2>${it.map(([a,x],n)=>`<div class="it"><b>${n+1}</b><div><h3>${a}</h3><p>${x}</p></div></div>`).join('')}${ft(2)}</section>
 <section class="p"><h2>${t3}</h2><div class="m">${p3(o)}</div>${ft(3)}</section>`;
 fs.writeFileSync(tmp,html);const p=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:1.5});await p.goto('file://'+tmp,{waitUntil:'networkidle'});
 const ov=await p.evaluate(()=>[...document.querySelectorAll('.p')].map((s,i)=>{const f=s.querySelector('.ft').getBoundingClientRect().top;const m=Math.max(...[...s.querySelectorAll('.it,.f,table,.k')].map(e=>e.getBoundingClientRect().bottom),0);return m>f-8?i+1:0}).filter(Boolean));
 if(ov.length)console.log('DESBORDE guía',id,ov);
 const s=await p.$$('.p');for(let n=0;n<3;n++)await s[n].screenshot({path:`${root}/guias/prev/${id}-${n+1}.jpg`,type:'jpeg',quality:86});
 await p.pdf({path:`${root}/guias/${id.toUpperCase()}.pdf`,width:'794px',height:'1123px',printBackground:true});await p.close();}
// ---------- stories ----------
const css=fs.readFileSync(here+'/estilo.css','utf8');
const page=await b.newPage({viewport:{width:1080,height:1920}});
const DN=['dom','lun','mar','mie','jue','vie','sab'];
if(only!=='guias')for(const d of dias){
 const dd=new Date(d.f+'T12:00Z'),dir=`${d.f.slice(8)}-${DN[dd.getUTCDay()]}-${d.kw.toLowerCase()}`;
 if(only&&!only.split(',').some(o=>dir.startsWith(o)))continue;fs.mkdirSync(`${root}/stories/${dir}`,{recursive:true});
 for(const [i,s] of d.s.entries()){
  const [k,n,x]=s.bg.split(':');
  const bg=k==='photo'?`<div class="bg" style="background-image:url(img/bg-${n}.jpg);${x==='flip'?'transform:scale(-1.18,1.18)':''}"></div><div class="ov"></div>`:'';
  fs.writeFileSync(tmp,`<meta charset=utf8><style>${css}</style><div class="s ${k}">${bg}<div class="in"><h1>${s.t}</h1>${s.sub?`<p class="sub">${s.sub}</p>`:''}<div class="body">${s.b.html}</div>${s.pill?`<div class="pill">${s.pill}</div>`:''}</div></div>`);
  await page.goto('file://'+tmp,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  const w=await page.evaluate(()=>{const o=[];const I=document.querySelector('.in').getBoundingClientRect();const f=document.querySelector('.in').firstElementChild.getBoundingClientRect(),l=document.querySelector('.in').lastElementChild.getBoundingClientRect();
   if(f.top<I.top-2||l.bottom>I.bottom+2)o.push(`alto ${Math.round(f.top)}-${Math.round(l.bottom)}`);
   for(const e of document.querySelectorAll('.ad>div,.chat,.nota,.met,.cal>div,.im,.pill,.row,.flujo div'))if(e.scrollHeight>e.clientHeight+3||e.scrollWidth>e.clientWidth+3)o.push(e.className||e.parentNode.className+'>div '+e.textContent.slice(0,40));
   for(const e of document.querySelectorAll('.im h5'))if(e.offsetTop<0)o.push('h5');
   for(const e of document.querySelectorAll('img'))if(!e.naturalWidth)o.push('img '+e.src);
   const bod=document.querySelector('.pill');if(bod&&bod.getBoundingClientRect().height>110)o.push('pill 2 líneas');return o});
  if(w.length)console.log(dir,i+1,w.join(' || '));
  await page.screenshot({path:`${root}/stories/${dir}/${i+1}.jpg`,type:'jpeg',quality:92});
 }}
fs.rmSync(tmp,{force:true});await b.close();
