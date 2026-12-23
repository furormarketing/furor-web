// Piezas visuales reutilizables (todo HTML simple)
export const ACC='#0FA958';
const esc=s=>s;
const bubble=m=>{ if(m[0]==='#')return `<i class="day">${m.slice(1)}</i>`;
  const [t,h]=m.slice(1).split('|'); return `<p class="${m[0]==='>'?'me':'el'}">${t}${h?`<small>${h}</small>`:''}</p>`; };
export const chat=(...ms)=>{const h=ms[0][0]==='@'?ms.shift().slice(1):'Cliente';return `<div class="v chat"><header><b></b>${h}</header><div>${ms.map(bubble).join('')}</div></div>`};
export const ad=(txt,c='#14382A',cta='Enviar mensaje',sub='')=>`<div class="v ad"><header><b></b><span>Tu negocio<small>Publicidad</small></span></header><div style="background:${c}" class="${c==='#F4F3EE'||c==='#fff'?'lt':''}"><h4>${txt}</h4>${sub?`<p>${sub}</p>`:''}</div><footer>${cta}<em>›</em></footer></div>`;
export const met=(n,l,s='')=>`<div class="v met"><small>${l}</small><strong>${n}</strong>${s?`<p>${s}</p>`:''}<svg viewBox="0 0 100 40"><path d="M0 34 L18 28 L34 31 L52 18 L70 21 L100 5" fill="none" stroke="currentColor" stroke-width="3"/></svg></div>`;
export const img=(f,cap='',pos='')=>`<div class="v im" style="background-image:url(img/${f}.jpg);${pos?`background-position:${pos}`:''}">${cap?`<h5>${cap}</h5>`:''}</div>`;
export const com=(f,...ts)=>`<div class="v im com" style="background-image:url(img/${f}.jpg)"><div>${ts.map(t=>`<p><b></b><span>${t}</span></p>`).join('')}</div></div>`;
export const nota=(h,...ls)=>`<div class="v nota"><h4>${h}</h4>${ls.map(l=>`<p>${l}</p>`).join('')}</div>`;
// Cuerpos
export const cards=(list,alto=520)=>({html:`<div class="cards n${list.length}" style="--h:${list.length>3?333:alto}px">${list.map(([v,l,d,a])=>`<div class="card ${a?'acc':''}"><div class="th">${v}</div><h3>${l}</h3>${d?`<p>${d}</p>`:''}</div>`).join('')}</div>`});
export const steps=(list,compact)=>({cls:'left',html:`<div class="steps ${compact?'comp':''}">${list.map(([t,m,a],i)=>`<div class="st ${a?'acc':''}"><b>${i+1}</b><h3>${t}</h3>${m?`<div class="mini">${m}</div>`:''}</div>`).join('')}</div>`});
export const q=t=>`<span class="q">“${t}”</span>`;
export const tag=t=>`<span class="q">${t}</span>`;
export const ab=(a,b)=>`<span class="q sm">${a}</span><span class="q sm ac">${b}</span>`;
export const ths=(...v)=>`<div class="ths">${v.map(x=>`<div class="th">${x}</div>`).join('')}</div>`;
export const wide=(h,cls='')=>({html:`<div class="wide ${cls}">${h}</div>`});
export const wchat=(...ms)=>wide(ms.map(bubble).join(''),'wchat');
export const tabla=(rows,cls='')=>wide(rows.map(([a,b,x])=>`<div class="row ${x?'acc':''}"><span>${a}</span><strong>${b}</strong></div>`).join(''),'tabla '+cls);
export const checks=(rows)=>wide(rows.map(([a,ok])=>`<div class="ck ${ok===0?'no':''}"><b>${ok===0?'':'✓'}</b>${a}</div>`).join(''),'cks');
export const cal=(mes,first,days,ev)=>{ let c='LUN MAR MIÉ JUE VIE SÁB DOM'.split(' ').map(d=>`<i>${d}</i>`).join('');
  for(let i=0;i<first;i++)c+='<div class="off"></div>';
  for(let d=1;d<=days;d++){const e=ev[d];c+=`<div class="${e&&e[1]?'hi':''}"><u>${d}</u>${e?`<span class="${e[1]?'a':''}">${e[0]}</span>`:''}</div>`}
  return wide(`<div class="cal">${c}</div>`,'wcal')};
export const guia=(id)=>({html:`<div class="guia"><img src="../guias/prev/${id}-1.jpg"><img src="../guias/prev/${id}-2.jpg"></div>`});
