/* Panel de Recaudación · Formulario Digital Envíos (tesoreria.ipue.app). Viene del artefacto de Claude del 01-12-2026;
   los datos se leen y escriben a través del servicio (servicio.js). */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const r2=n=>Math.round(n*100)/100;
const eur=n=>r2(+n||0).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const eur0=n=>Math.round(+n||0).toLocaleString('es-ES')+' €';
const pct=(a,b)=>b?Math.round(100*a/b):0;
const fd=d=>d.toLocaleDateString('es-ES',{day:'2-digit',month:'2-digit'});
const fdh=d=>fd(d)+' '+d.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
const hace=d=>{if(!d)return 'nunca';const m=Math.round((HOY-d)/6e4);return m<60?`hace ${m} min`:m<1440?`hace ${Math.round(m/60)} h`:m<2880?'ayer':`hace ${Math.round(m/1440)} días`};
const toast=t=>{const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(e._t);e._t=setTimeout(()=>e.classList.remove('on'),2400)};
async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch(e){return false}}
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const HOY=new Date(),ANIO=HOY.getFullYear();
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],M3=['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);

const C={OT:'Otros conceptos',OD:'Otros conceptos distritales',OM:'Ofrenda Misionera',OS:'Ofrenda Obra Social',SU:'Suministros',VC:'Voto Convención',EV:'Espigas de Vida',GC:'Gavillas para Cristo',SM:'Socios Misioneros',HT:'Hucha Traslados',FE:'Ferede',RC:'Seg. Responsabilidad Civil',SV:'Seguro de Vida',DP:'Deudas Personales',DC:'Deuda Congregación',AC:'Ahorro Congregación',VS:'Voto Pastoral Pro-Sede',AP:'Ahorro Apoyo Pastoral',AS:'Aporte Solidario',CO:'Seguro Compliance',DI:'Diezmos',AL:'Voto Pro Alquiler',PDM:'P.D.M.',VP:'Voto Pastoral (distrital)',CF:'Confraternidad'};
const LIB={OT:'VARIOS',OD:'APORTE PARA LA EVANGELIZACION DISTRITAL',OM:'APORTE OFRENDAS MISIONERAS',OS:'OFRENDA OBRA SOCIAL',SU:'SUMINISTROS CONGREGACIONES',VC:'VOTO CONVENCIÓN',EV:'APORTE MUJERES DEL BIEN',GC:'APORTE DE JOVENES NACIONAL',SM:'SOCIOS MISIONEROS',HT:'APORTE PARA MUDANZAS (HUCHAS)',FE:'FEREDE',RC:'SEGURO RESPONSABILIDAD CIVIL',SV:'SEGURO DE VIDA PASTORES',DP:'ABONO DEUDAS PERSONALES Y DE IGLESIAS',DC:'ABONO DEUDAS PERSONALES Y DE IGLESIAS',AC:'AHORRO CONGREGACIONES',VS:'VOTO PRO SEDE',AP:'AHORRO APOYO PASTORAL',AS:'AHORRO APOYO PASTORAL',CO:'SEGURO COMPLIENCE Y POLIZA GENERAL',AL:'ALQUILER DE LOCALES',PDM:'APORTE PARA LA EVANGELIZACION DISTRITAL',VP:'APORTE PARA LA EVANGELIZACION DISTRITAL',CF:'APORTE PARA LA EVANGELIZACION DISTRITAL'};
const DUDA={};
const TIPO={gen:'Ofrendas generales',sum:'Suministros',alq:'Alquiler',die:'Diezmos',tpv:'TPV',biz:'Bizum'};
const INC={importe:'El justificante no cuadra',concepto:'Concepto del cajero incorrecto',mixto:'Ingreso mixto'};
const EST={recibido:['Recibido','p-re'],conciliado:['Conciliado','p-ok'],exportado:['Exportado','p-ex'],incidencia:['Incidencia','p-in']};
const MET={ef:'Cajero',tpv:'TPV',biz:'Bizum'},MI={ef:'€',tpv:'TPV',biz:'Bz'};

let CONGS=[],BYC={},LIBRO=null,D=[],MSGS=[],USERS=[],MES=HOY.getMonth()+1,F={q:'',dist:'',met:'',est:'',per:'',lim:80};
let FC={q:'',dist:'',seg:'',ord:'salud',dir:1,vista:'tabla'},FT={dist:'',cong:'',grupo:'',met:'',m1:1,m2:11},FE={q:'',dist:'',met:'',lib:'',d1:'',d2:'',est:'pend'},FU={q:'',rol:'',est:'',dist:'',seg:'',lim:100},FM={q:'',est:'',sel:null};
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261126),ri=(a,b)=>a+Math.floor(R()*(b-a+1)),rp=p=>R()<p,am=(a,b,s=1)=>Math.round((a+R()*(b-a))/s)*s;
const conc=(c,t)=>t==='gen'?'Donativos '+c.cod.toLowerCase():t==='sum'?'Donativo SU'+c.cod.toLowerCase():t==='alq'?'Donativo A'+c.cod.toLowerCase():t==='die'?'Donativos '+(c.lic||'MC'):'';

const mesD=()=>D.filter(o=>o.f.getMonth()+1===MES&&o.f.getFullYear()===ANIO);
// Periodo de Formularios: el mes elegido, el año entero o un semestre. Cada envío cuenta siempre en el mes
// del ingreso en el banco, aunque el formulario llegue más tarde.
const PER={anio:['Todo el año',1,12],s1:['Primer semestre',1,6],s2:['Segundo semestre',7,12]};
const mesesConDatos=()=>{const hay=new Set(D.filter(o=>o.f.getFullYear()===ANIO).map(o=>o.f.getMonth()+1));if(HOY.getFullYear()===ANIO)hay.add(HOY.getMonth()+1);return[...hay].sort((a,b)=>b-a)};
const incAbiertas=()=>D.filter(o=>o.inc&&o.inc.est!=='resuelta');
const metN=o=>o.met==='ef'?'Cajero · '+TIPO[o.t]:o.met==='tpv'?'TPV':'Bizum';
const nomC=cod=>BYC[cod]?.nombre||cod;
const pill=o=>{const [t,c]=EST[o.est];return `<span class="pill ${c}">${t}</span>${o.fuera?' <span class="pill p-fp">Fuera de plazo</span>':''}`};
const ICO={ahorro:'<ellipse cx="12" cy="6.5" rx="7" ry="3"/><path d="M5 6.5v5.5c0 1.7 3.1 3 7 3s7-1.3 7-3V6.5"/><path d="M5 12v5.5c0 1.7 3.1 3 7 3s7-1.3 7-3V12"/>',revision:'<path d="M9 4h6v3H9z"/><path d="M15 5.5h3v15H6v-15h3"/><path d="M9 13.5l2 2 4-4.5"/>',accesos:'<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M16.5 6.5l3 3M14 9l2.5 2.5"/>',inicio:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',formularios:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7M9 8h3"/>',incidencias:'<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',mensajes:'<path d="M4 5h16v11H9l-5 4z"/>',congregaciones:'<path d="M12 3l3 3v3h4v12H5V9h4V6z"/><path d="M12 13v8"/>',tendencias:'<path d="M3 20h18"/><path d="M5 16l5-5 4 3 6-7"/>',exportar:'<path d="M5 4h11l3 3v13H5z"/><path d="M12 9v7M9 13l3 3 3-3"/>',lectura:'<path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3"/><path d="M8 12h8"/>',usuarios:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c1.8.8 3 2.6 3.5 5.2"/>'};
const SECS=[['Operación',[['inicio','Inicio'],['formularios','Formularios'],['incidencias','Incidencias'],['mensajes','Mensajes'],['accesos','Accesos']]],['Análisis',[['congregaciones','Congregaciones'],['tendencias','Tendencias']]],['Libro diario',[['revision','Revisión 2026'],['ahorro','Ahorro'],['exportar','Exportar al libro']]],['Ajustes',[['usuarios','Usuarios'],['lectura','Probar lectura IA']]]];
const TODAS=SECS.flatMap(g=>g[1]);
function ruta(){if(!CARGADO){if(!CARGANDO)pantallaSinDatos(ERR0);return}ESTC=null;const h=location.hash.slice(1),s=TODAS.some(x=>x[0]===h)?h:'inicio';$('#mes').hidden=s==='formularios'||s==='ahorro';
 const badge={incidencias:incAbiertas().length,mensajes:MSGS.reduce((n,m)=>n+m.resp.filter(r=>!r.vista).length,0),accesos:accPend().length};
 $('#nav').innerHTML=SECS.map(([g,L])=>`<div class="g">${g}</div>`+L.map(([k,n])=>`<a href="#${k}" title="${n}" ${k===s?'aria-current="page"':''}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg><span class="nl">${n}</span>${badge[k]?`<i>${badge[k]}</i>`:''}</a>`).join('')).join('');
 pintaCampana();
 V[s]();window.scrollTo(0,0)}
const V={};
// ── Campana: desplegable con las incidencias ────────────────────
function pintaCampana(){const nI=incAbiertas().filter(o=>o.inc.nuevos||o.inc.est==='abierta'||o.inc.est==='respondida').length,nM=MSGS.reduce((n,m)=>n+m.resp.filter(r=>!r.vista).length,0),nA=accPend().length,pend=nI+nM+nA,cn=$('#campn');
 if(cn){cn.hidden=!pend;cn.textContent=pend>99?'99+':pend}const p=$('#pop');if(p){p.remove();abrirCampana()}}
function abrirCampana(){const b=$('#campana').getBoundingClientRect(),L=incAbiertas().slice().sort((a,b)=>ORD_INC(a)-ORD_INC(b)||actividad(b)-actividad(a)),nM=MSGS.reduce((n,m)=>n+m.resp.filter(r=>!r.vista).length,0),nA=accPend().length;
 const p=document.createElement('div');p.id='pop';p.className='pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','Incidencias');
 p.style.top=(b.bottom+10)+'px';p.style.right=Math.max(12,innerWidth-b.right-14)+'px';
 p.innerHTML=`<div class="pop-cab"><b>Incidencias</b><span class="nota">${L.length?L.length+' abiertas':'al día'}</span></div>
<div class="pop-l">${L.length?L.slice(0,8).map(o=>{const u=ultimoMsj(o),e=EST_INC[o.inc.est];return `<button class="pop-i" data-io="${esc(o.id)}"><span class="pdot ${o.inc.nuevos||o.inc.est==='respondida'?'r':o.inc.est==='abierta'?'a':'b'}" aria-hidden="true"></span><span class="pt"><span class="r1"><b>${esc(nomC(o.c))}</b><small>${hace(actividad(o))}</small></span><small>${esc(INC[o.inc.tipo])} · ${o.inc.nuevos?`<b style="color:var(--bad)">${o.inc.nuevos} mensaje${o.inc.nuevos>1?'s':''} nuevo${o.inc.nuevos>1?'s':''}</b>`:esc(e[0])}</small>${u?`<span class="ult">${u.de==='adm'?'Tú: ':''}${esc(u.texto.replace(/\s+/g,' ').slice(0,90))}</span>`:''}</span></button>`}).join(''):'<p class="nota" style="padding:14px 16px;margin:0">No hay incidencias abiertas.</p>'}</div>
${nA||nM?`<div class="pop-otros">${nA?`<a href="#accesos" data-cp>${nA} aviso${nA>1?'s':''} de acceso</a>`:''}${nM?`<a href="#mensajes" data-cp>${nM} respuesta${nM>1?'s':''} a mensajes</a>`:''}</div>`:''}
<button class="btn full" id="vtodas">Ver todas las incidencias</button>`;
 document.body.appendChild(p);
 p.querySelectorAll('[data-io]').forEach(x=>x.onclick=()=>{p.remove();detalle(x.dataset.io)});
 p.querySelectorAll('[data-cp]').forEach(x=>x.onclick=()=>p.remove());
 p.querySelector('#vtodas').onclick=()=>{p.remove();location.hash='incidencias'};
 (p.querySelector('[data-io]')||p.querySelector('#vtodas')).focus()}
const busc=(id,val,ph)=>`<div class="bus"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input class="in" id="${id}" type="search" placeholder="${esc(ph)}" value="${esc(val)}" aria-label="${esc(ph)}" autocomplete="off"></div>`;
const selDist=(v,id='fd')=>`<select class="in" id="${id}" aria-label="Distrito"><option value="">Todos los distritos</option>${[...Array(16)].map((_,i)=>`<option ${v==i+1?'selected':''} value="${i+1}">Distrito ${i+1}</option>`).join('')}</select>`;
// Repinta la vista conservando el foco y el cursor de la búsqueda.
function repinta(fn,id){const y=window.scrollY;fn();window.scrollTo(0,y);if(id){const q=$('#'+id);if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length)}}}

// ── Gráficos ───────────────────────────────────────────────────
function niceTop(max){const p=Math.pow(10,Math.floor(Math.log10(max||1)));const s=[1,2,2.5,5,10].map(k=>k*p).find(v=>v*4>=max)||10*p;return{st:s,top:Math.ceil(max/s)*s}}
const kfmt=v=>v>=1e6?(v/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+'M':v>=1000?(v/1000).toLocaleString('es-ES',{maximumFractionDigits:1})+'k':String(Math.round(v));
// Barras apiladas con tooltip. S=[{k,n,c,v:[]}]
function barras(el,labels,S,{H=240,full=labels,onClick}={}){const draw=()=>{
 const W=Math.max(300,el.clientWidth),pl=44,pr=6,pt=8,pb=24,ih=H-pt-pb,tot=i=>S.reduce((s,x)=>s+(x.v[i]||0),0),mx=Math.max(1,...labels.map((_,i)=>tot(i))),nt=niceTop(mx);
 const bw=(W-pl-pr)/labels.length,w=Math.max(3,Math.min(40,bw*.66));let g='';
 for(let v=0;v<=nt.top+.001;v+=nt.st){const y=H-pb-ih*v/nt.top;g+=`<line x1="${pl}" x2="${W}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--muted)">${kfmt(v)}</text>`}
 const cada=Math.ceil(labels.length/(W<560?8:16));
 labels.forEach((l,i)=>{const x=pl+i*bw+(bw-w)/2;let y=H-pb;const vis=S.filter(s=>(s.v[i]||0)>0);
  vis.forEach((s,j)=>{const h=ih*s.v[i]/nt.top,hh=Math.max(1,h-(j>0?2:0)),y0=y-h,top=j===vis.length-1,r=top?Math.min(4,w/2,hh):0;
   g+=top?`<path d="M${x},${y0+hh}V${y0+r}Q${x},${y0} ${x+r},${y0}H${x+w-r}Q${x+w},${y0} ${x+w},${y0+r}V${y0+hh}Z" fill="${s.c}"/>`:`<rect x="${x}" y="${y0}" width="${w}" height="${hh}" fill="${s.c}"/>`;y-=h});
  if(i%cada===0)g+=`<text x="${pl+i*bw+bw/2}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(l)}</text>`;
  g+=`<rect x="${pl+i*bw}" y="0" width="${bw}" height="${H-pb}" fill="transparent" data-i="${i}" ${onClick?'style="cursor:pointer"':''}/>`});
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Gráfico de barras">${g}</svg><div class="tip" hidden></div>`;
 const tip=el.querySelector('.tip'),svg=el.querySelector('svg');
 const ver=e=>{const t=e.target;if(t.dataset?.i==null){tip.hidden=true;return}const i=+t.dataset.i,sc=svg.getBoundingClientRect().width/W;
  tip.innerHTML=`<b>${esc(full[i])}</b>${S.filter(s=>s.v[i]).map(s=>`<span><em style="font-style:normal">${esc(s.n)}</em>${eur0(s.v[i])}</span>`).join('')}${S.length>1?`<span><em style="font-style:normal">Total</em><strong>${eur0(tot(i))}</strong></span>`:''}`;
  tip.hidden=false;tip.style.left=Math.min(Math.max((pl+i*bw+bw/2)*sc,90),svg.getBoundingClientRect().width-90)+'px';tip.style.top='0px'};
 svg.addEventListener('pointermove',ver);svg.addEventListener('pointerleave',()=>tip.hidden=true);if(onClick)svg.addEventListener('click',e=>{if(e.target.dataset?.i!=null)onClick(+e.target.dataset.i)})};
 draw();let w0=el.clientWidth;new ResizeObserver(()=>{if(Math.abs(el.clientWidth-w0)>4){w0=el.clientWidth;draw()}}).observe(el)}
// Líneas con cruz y etiqueta final. S=[{n,c,v:[] (null = sin dato), dash}]
function grafLineas(el,labels,S,{H=200}={}){const draw=()=>{
 const W=Math.max(300,el.clientWidth),pl=44,pr=70,pt=10,pb=24,ih=H-pt-pb,mx=Math.max(1,...S.flatMap(s=>s.v.filter(v=>v!=null))),nt=niceTop(mx),dx=(W-pl-pr)/Math.max(1,labels.length-1);let g='';
 for(let v=0;v<=nt.top+.001;v+=nt.st){const y=H-pb-ih*v/nt.top;g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${pl-6}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--muted)">${kfmt(v)}</text>`}
 const cada=Math.ceil(labels.length/(W<560?6:12));labels.forEach((l,i)=>{if(i%cada===0)g+=`<text x="${pl+i*dx}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--muted)">${esc(l)}</text>`});
 const fins=[];S.forEach(s=>{const pts=s.v.map((v,i)=>v==null?null:[pl+i*dx,H-pb-ih*v/nt.top]).filter(Boolean);if(!pts.length)return;
  g+=`<polyline fill="none" stroke="${s.c}" stroke-width="2" stroke-linejoin="round" ${s.dash?'stroke-dasharray="5 4"':''} points="${pts.map(p=>p.join(',')).join(' ')}"/>`;const L=pts[pts.length-1];
  g+=`<circle cx="${L[0]}" cy="${L[1]}" r="4" fill="${s.c}" stroke="var(--card)" stroke-width="2"/>`;fins.push({x:W-pr+8,y:L[1]+4,n:s.n,c:s.c})});
 fins.sort((a,b)=>a.y-b.y).forEach((f,i,A)=>{if(i&&f.y-A[i-1].y<15)f.y=A[i-1].y+15;g+=`<text x="${f.x}" y="${f.y}" font-size="12" font-weight="600" fill="var(--ink)">${esc(f.n)}</text>`});
 g+=`<line class="cx" x1="0" x2="0" y1="${pt}" y2="${H-pb}" stroke="var(--muted)" stroke-dasharray="3 3" visibility="hidden"/><rect x="${pl}" y="0" width="${W-pl-pr}" height="${H-pb}" fill="transparent" class="hit"/>`;
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Gráfico de líneas">${g}</svg><div class="tip" hidden></div>`;
 const svg=el.querySelector('svg'),tip=el.querySelector('.tip'),cx=svg.querySelector('.cx');
 svg.addEventListener('pointermove',e=>{const r=svg.getBoundingClientRect(),sc=r.width/W,x=(e.clientX-r.left)/sc,i=Math.max(0,Math.min(labels.length-1,Math.round((x-pl)/dx)));
  cx.setAttribute('x1',pl+i*dx);cx.setAttribute('x2',pl+i*dx);cx.setAttribute('visibility','visible');
  tip.innerHTML=`<b>Día ${esc(labels[i])}</b>${S.filter(s=>s.v[i]!=null).map(s=>`<span><em style="font-style:normal">${esc(s.n)}</em>${eur0(s.v[i])}</span>`).join('')}`;tip.hidden=false;tip.style.left=Math.min(Math.max((pl+i*dx)*sc,90),r.width-90)+'px';tip.style.top='0px'});
 svg.addEventListener('pointerleave',()=>{tip.hidden=true;cx.setAttribute('visibility','hidden')})};
 draw();let w0=el.clientWidth;new ResizeObserver(()=>{if(Math.abs(el.clientWidth-w0)>4){w0=el.clientWidth;draw()}}).observe(el)}
const spark=(v,w=110,h=26,c='var(--bar)')=>{const mx=Math.max(1,...v);return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round" points="${v.map((x,i)=>`${(i*(w-4)/Math.max(1,v.length-1)+2).toFixed(1)},${(h-3-(h-6)*x/mx).toFixed(1)}`).join(' ')}"/></svg>`};
const hbars=(L,{fmt=eur0,tot,attr}={})=>{const mx=Math.max(1,...L.map(x=>x[1])),T=tot??L.reduce((s,x)=>s+x[1],0);return L.map(([n,v,k])=>`<div class="hb ${attr?'cl':''}" ${attr&&k!=null?`${attr}="${esc(k)}" role="button" tabindex="0"`:''}><span>${esc(n)}</span><b>${fmt(v)}<em>${pct(v,T)} %</em></b><span class="t"><i style="width:${Math.max(1,100*v/mx)}%"></i></span></div>`).join('')};
const SALUD=s=>s>=80?['var(--st-good)','✓','Buena']:s>=60?['var(--st-warn)','!','Atención']:['var(--st-crit)','✕','Revisar'];
const saludH=s=>{const [c,i,t]=SALUD(s);return `<span class="salud"><i style="background:${c}">${i}</i>${s} · ${t}</span>`};

// ── Datos derivados ─────────────────────────────────────────────
// Libro 2026 real: filas [mes, congregación, grupo, tpv(1)/otros(0), importe].
function libroCong(cod){const ci=LIBRO.idx[cod],v=Array(11).fill(0);if(ci==null)return v;for(const r of LIBRO.porC[ci]||[])v[r[0]-1]+=r[4];return v}
function estadoC(c){const M=mesD().filter(o=>o.c===c.cod),H=libroCong(c.cod),reg=H.slice(0,10).filter(x=>x>0).length/10,ult=D.filter(o=>o.c===c.cod).reduce((m,o)=>o.f>m?o.f:m,null);
 const inc=M.filter(o=>o.inc&&o.inc.est!=='resuelta').length,plazo=M.length?M.filter(o=>!o.fuera).length/M.length:0,fp=M.filter(o=>o.fuera).length;
 const s=Math.round(40*reg+(M.length?20:0)+20*plazo+Math.max(0,20-10*inc));
 return{n:M.length,t:M.reduce((s,o)=>s+o.tot,0),inc,fp,salud:s,ult,dias:ult?Math.floor((HOY-ult)/864e5):null,hist:H,media:H.slice(0,10).reduce((a,b)=>a+b,0)/10,alq:M.some(o=>o.L.AL)}}
let ESTC=null;const estC=()=>ESTC||(ESTC=Object.fromEntries(CONGS.map(c=>[c.cod,estadoC(c)])));
const SEGS={'':'Todas',ok:'Al día',falta:'Sin envíos este mes',inc:'Con incidencia',fp:'Con fuera de plazo',alq:'Con alquiler este mes',tpv:'Con datáfono',sintpv:'Sin datáfono',revisar:'Salud: revisar'};
const enSeg=(c,e,s)=>!s||(s==='ok'?e.n&&!e.inc:s==='falta'?!e.n:s==='inc'?e.inc>0:s==='fp'?e.fp>0:s==='alq'?e.alq:s==='tpv'?c.tpv.length>0:s==='sintpv'?!c.tpv.length:s==='revisar'?e.salud<60:true);

// ── Inicio ──────────────────────────────────────────────────────
V.inicio=()=>{const M=mesD(),cong=new Set(M.map(o=>o.c)),ia=incAbiertas(),fp=M.filter(o=>o.fuera),pend=M.filter(o=>o.est==='recibido'),E=estC();
 const finMes=new Date(ANIO,MES,0).getDate(),last=MES===HOY.getMonth()+1?HOY.getDate():finMes,dPrevMes=new Date(ANIO,MES-1,0).getDate(),Mp=D.filter(o=>o.f.getMonth()+1===MES-1&&o.f.getFullYear()===ANIO);
 const tot=M.reduce((s,o)=>s+o.tot,0),Mph=Mp.filter(o=>o.f.getDate()<=last),totP=Mph.reduce((s,o)=>s+o.tot,0),dp=totP?Math.round(100*(tot-totP)/totP):null;
 const dias=[...Array(last)].map((_,i)=>String(i+1)),porDia=(L,m)=>dias.map((_,i)=>L.filter(o=>o.met===m&&o.f.getDate()===i+1).reduce((s,o)=>s+o.tot,0));
 const ser=[['ef','Cajero','var(--m-ef)'],['tpv','TPV','var(--m-tpv)'],['biz','Bizum','var(--m-biz)']].map(([k,n,c])=>({k,n,c,v:porDia(M,k)}));
 const acum=(L,n)=>{let a=0;return[...Array(n)].map((_,i)=>a+=L.filter(o=>o.f.getDate()===i+1).reduce((s,o)=>s+o.tot,0))};
 const ac=acum(M,last),acp=acum(Mp,dPrevMes);const dsp=[...Array(Math.max(last,acp.length))].map((_,i)=>String(i+1));
 const porM={ef:0,tpv:0,biz:0};M.forEach(o=>porM[o.met]+=o.tot);
 const porC={};M.forEach(o=>Object.entries(o.L).forEach(([k,v])=>porC[k]=(porC[k]||0)+v));const topC=Object.entries(porC).map(([k,v])=>[C[k],v,k]).sort((a,b)=>b[1]-a[1]).slice(0,7);
 const dist=[...Array(16)].map((_,i)=>{const cs=CONGS.filter(c=>c.dist==i+1);return[`Distrito ${i+1}`,cs.length?Math.round(100*cs.filter(c=>E[c.cod].n).length/cs.length):0,i+1,cs.length]}).sort((a,b)=>a[1]-b[1]);
 const sinEnv=CONGS.filter(c=>!E[c.cod].n).map(c=>({c,e:E[c.cod]})).sort((a,b)=>b.e.media-a.e.media);
 const alqPrim={};M.filter(o=>o.L.AL).sort((a,b)=>a.f-b.f).forEach(o=>{alqPrim[o.c]??=o});
 const cuadra=M.length?pct(M.filter(o=>r2(o.j.imp)===r2(o.tot)).length,M.length):0;
 const ultMsg=MSGS.filter(m=>m.estado==='Activo')[0];
 const kp=(t,b,s,extra='',cls='')=>`<div class="kpi ${cls}"><span>${t}</span><b>${b}</b>${s?`<small>${s}</small>`:''}${extra}</div>`;
 const delta=(a,b,inv)=>{if(!b)return '';const d=Math.round(100*(a-b)/b),up=inv?d<0:d>0;return `<small class="${d?up?'up':'down':''}">${d>0?'▲':d<0?'▼':''} ${Math.abs(d)} % vs ${MESES[MES-2]}</small>`};
 const cal=(()=>{const off=(new Date(ANIO,MES-1,1).getDay()+6)%7,n=new Date(ANIO,MES,0).getDate(),cnt=[...Array(n)].map((_,i)=>M.filter(o=>o.f.getDate()===i+1).length),mx=Math.max(1,...cnt);
  return `<div class="cal">${['L','M','X','J','V','S','D'].map(d=>`<div class="hd">${d}</div>`).join('')}${'<div class="vac"></div>'.repeat(off)}${cnt.map((c,i)=>{const lvl=i+1>last?0:Math.ceil(5*c/mx);return `<div title="${i+1} de ${MESES[MES-1]}: ${c} formularios" style="background:${i+1>last?'var(--soft)':`var(--h${Math.max(1,lvl)})`};color:${lvl>=4?'#fff':'var(--ink)'};${i+1>last?'opacity:.5':''}">${i+1}</div>`}).join('')}</div>`})();
 $('#v').innerHTML=`<div class="tit"><div><p class="nota" style="margin:0">${last<finMes?`Hasta el ${last} de ${MESES[MES-1]} · día ${last} de ${finMes}`:`${cap(MESES[MES-1])} completo`}</p><h1>${cap(MESES[MES-1])} ${ANIO}: ${eur0(tot)} declarados</h1></div>
<div class="acciones" style="margin:0"><button class="btn" data-go="mensajes">Nuevo mensaje</button><button class="btn" data-go="incidencias">Incidencias abiertas (${ia.length})</button><button class="btn pri" data-go="exportar">Exportar al libro</button></div></div>
<div class="kpis">${kp('Declarado',eur0(tot),'',delta(tot,totP)+spark(ac,140,26))}
${kp('Formularios',M.length,'',delta(M.length,Mph.length)+spark(dias.map((_,i)=>M.filter(o=>o.f.getDate()===i+1).length),140,26,'var(--m-tpv)'))}
${kp('Congregaciones al día',`${cong.size}<span style="font-size:15px;color:var(--muted);font-weight:600"> / ${CONGS.length}</span>`,`${CONGS.length-cong.size} sin envíos este mes`,`<div class="prog"><i style="width:${pct(cong.size,CONGS.length)}%"></i></div>`)}
${kp('Pendientes de conciliar',pend.length,`${eur0(pend.reduce((s,o)=>s+o.tot,0))} por revisar`)}
${kp('Incidencias abiertas',ia.length,`${ia.filter(o=>o.inc.est==='abierta').length} sin notificar · ${ia.filter(o=>o.inc.est==='respondida').length} respondidas`,'','r')}
${kp('Fuera de plazo',`${pct(fp.length,M.length)} %`,`${fp.length} envíos · justificante cuadra en el ${cuadra} %`,'','a')}</div>
<div class="g2"><div class="gg"><section class="card"><div class="ch"><h2>Declarado cada día</h2><p class="nota">por método</p></div><div class="fig" id="g1"></div>
<div class="ley">${ser.map(s=>`<span><i style="background:${s.c}"></i>${s.n} <em>${eur0(porM[s.k])} · ${pct(porM[s.k],tot)} %</em></span>`).join('')}</div></section>
<section class="card"><div class="ch"><h2>Acumulado del mes</h2><p class="nota">${dp==null?'':`${dp>0?'+':''}${dp} % frente a ${MESES[MES-2]} el mismo día`}</p></div><div class="fig" id="g2"></div>
<div class="ley"><span><i style="background:var(--bar)"></i>${cap(MESES[MES-1])}</span><span><i style="background:var(--prev)"></i>${cap(MESES[MES-2])}</span></div></section>
<div class="g2" style="grid-template-columns:1fr 1fr"><section class="card"><div class="ch"><h2>Conceptos del mes</h2></div>${hbars(topC,{tot})}</section>
<section class="card"><div class="ch"><h2>Formularios por día</h2><p class="nota">más oscuro, más envíos</p></div>${cal}</section></div>
<div class="g2" style="grid-template-columns:1fr 1fr"><section class="card"><div class="ch"><h2>Actividad reciente</h2><a class="lnk" href="#formularios">Todos</a></div><div class="feed">${D.filter(o=>o.f<=HOY).sort((a,b)=>b.env-a.env).slice(0,7).map(o=>`<div class="it" data-ver="${esc(o.id)}" role="button" tabindex="0"><span class="mi ${o.met}">${MI[o.met]}</span><span class="tx">${esc(nomC(o.c))}<small>${hace(o.env)} · ${metN(o)}</small></span><span class="im">${eur(o.tot)}<br>${o.inc?'<span class="pill p-in">Incidencia</span>':o.fuera?'<span class="pill p-fp">Fuera de plazo</span>':''}</span></div>`).join('')}</div></section>
${ultMsg?`<section class="card"><div class="ch"><h2>Último mensaje</h2><a class="lnk" href="#mensajes">Mensajes</a></div><p style="margin:0 0 4px"><b>${esc(ultMsg.a)}</b></p><p class="nota" style="margin:0">${esc(ultMsg.paraTxt)} · ${fd(ultMsg.f)}</p><div class="prog"><i style="width:${pct(ultMsg.lei.length,ultMsg.dest.length)}%"></i></div><p class="nota" style="margin:4px 0 0">Leído por ${ultMsg.lei.length} de ${ultMsg.dest.length}${ultMsg.conf?` · confirmado por ${ultMsg.confirmados.length}`:''} · ${ultMsg.resp.length} respuestas</p></section>`:''}</div></div>
<div class="gg"><section class="card"><div class="ch"><h2>Requiere atención</h2></div>
${AJ.acceso==='Cerrado'?`<div class="alerta"><span class="ic r">✕</span><div><p><b>El acceso a la web está cerrado</b></p><small>Nadie puede entrar ni declarar${AJ.cambiado?' desde el '+fdh(AJ.cambiado):''}.</small><br><a class="lnk" href="#accesos">Abrir el acceso</a></div></div>`:''}${accSeg().length?`<div class="alerta"><span class="ic r">!</span><div><p><b>${accSeg().length===1?'Alerta de seguridad':accSeg().length+' alertas de seguridad'}</b> · ${esc(accSeg()[0].nombre)}</p><small>${esc(accSeg()[0].msg)}</small><br><a class="lnk" href="#accesos">Revisar</a></div></div>`:''}${accPers().length?`<div class="alerta"><span class="ic r">?</span><div><p><b>${accPers().length} ${accPers().length===1?'persona no puede':'personas no pueden'} entrar</b>${accPers().some(x=>x.bloq)?` · ${accPers().filter(x=>x.bloq).length} bloqueada${accPers().filter(x=>x.bloq).length===1?'':'s'}`:''}</p><small>${esc(accPers().slice(0,3).map(x=>x.nombre.split(' ').slice(0,2).join(' ')).join(', '))} · el más antiguo, ${hace(accPers().reduce((m,x)=>x.f<m.f?x:m).f)}</small><br><a class="lnk" href="#accesos">Resolver</a></div></div>`:''}
${ia.filter(o=>o.inc.est==='abierta').slice(0,3).map(o=>`<div class="alerta"><span class="ic r">!</span><div><p><b>${esc(nomC(o.c))}</b> · ${esc(INC[o.inc.tipo])}</p><small>${esc(o.id)} · ${fd(o.f)} · ${metN(o)} · ${eur(o.tot)}</small><br><button class="lnk" data-ver="${esc(o.id)}">Revisar y notificar</button></div></div>`).join('')}
${ia.filter(o=>o.inc.est==='respondida').length?`<div class="alerta"><span class="ic b">↩</span><div><p><b>${ia.filter(o=>o.inc.est==='respondida').length} pastores han respondido</b> a una incidencia</p><small>Lee la conversación, contesta o dala por resuelta.</small><br><a class="lnk" href="#incidencias">Ver respuestas</a></div></div>`:''}
<div class="alerta"><span class="ic a">⏱</span><div><p><b>${fp.length} ${fp.length===1?'envío':'envíos'} fuera de plazo</b> este mes</p><small>Se admitieron, se avisó al pastor y quedan registrados.</small><br><button class="lnk" data-fuera>Ver lista</button></div></div>
<div class="alerta"><span class="ic b">€</span><div><p><b>IRPF pendiente en ${Object.keys(alqPrim).length} congregaciones</b></p><small>Primer alquiler del mes: hacer la partida de salida del IRPF.</small><br><a class="lnk" href="#exportar">Ver lista</a></div></div></section>
<section class="card"><div class="ch"><h2>Sin envíos este mes</h2><button class="lnk" data-seg="falta">Escribirles (${sinEnv.length})</button></div>
${sinEnv.slice(0,6).map(({c,e})=>`<div class="hb cl" data-ficha="${esc(c.cod)}" role="button" tabindex="0"><span>${esc(c.nombre)} <em style="font-style:normal;color:var(--muted)">· D${c.dist}</em></span><b>${eur0(e.media)}/mes${e.dias==null?'':`<em>último hace ${e.dias} d</em>`}</b></div>`).join('')}
${sinEnv.length>6?`<button class="lnk mas" data-congs="falta">Ver las ${sinEnv.length}</button>`:''}</section>
<section class="card"><div class="ch"><h2>Cumplimiento por distrito</h2><p class="nota">% con envíos</p></div>${dist.slice(0,8).map(([n,v,d,k])=>`<div class="hb cl" data-dist="${d}" role="button" tabindex="0"><span>${n} <em style="font-style:normal;color:var(--muted)">· ${k} cong.</em></span><b>${v} %</b><span class="t"><i style="width:${v}%;background:${v>=80?'var(--st-good)':v>=60?'var(--st-warn)':'var(--st-crit)'}"></i></span></div>`).join('')}<p class="nota" style="margin:6px 0 0">Los 8 distritos con menos cumplimiento.</p></section>
</div></div>
<p class="proto">Datos de la hoja «Tesorería IPUE — Base de datos»${CARGADO?`, leídos a las ${CARGADO.toLocaleTimeString("es-ES",{hour:"2-digit",minute:"2-digit"})}`:""}. Medias e históricos: libro diario 2026. <button class="lnk" data-recargar>Actualizar</button></p>`;
 barras($('#g1'),dias,ser,{full:dias.map(d=>`${d} de ${MESES[MES-1]}`)});
 grafLineas($('#g2'),dsp,[{n:cap(MESES[MES-2]),c:'var(--prev)',v:acp,dash:true},{n:cap(MESES[MES-1]),c:'var(--bar)',v:ac}]);
 $$('[data-ver]').forEach(b=>b.onclick=()=>detalle(b.dataset.ver));$$('[data-recargar]').forEach(b=>b.onclick=recargar);
 $$('[data-go]').forEach(b=>b.onclick=()=>{location.hash=b.dataset.go;if(b.dataset.go==='mensajes')setTimeout(()=>componer({}),0)});
 $$('[data-fuera]').forEach(b=>b.onclick=()=>{F={...F,est:'fuera',per:''};location.hash='formularios'});
 $$('[data-ficha]').forEach(b=>b.onclick=()=>ficha(b.dataset.ficha));
 $$('[data-dist]').forEach(b=>b.onclick=()=>{FC={...FC,dist:b.dataset.dist,seg:''};location.hash='congregaciones'});
 $$('[data-congs]').forEach(b=>b.onclick=()=>{FC={...FC,seg:b.dataset.congs,dist:''};location.hash='congregaciones'});
 $$('[data-seg]').forEach(b=>b.onclick=()=>{location.hash='mensajes';setTimeout(()=>componer({aud:'seg',seg:b.dataset.seg}),0)})};

// ── Formularios ─────────────────────────────────────────────────
function filtrar(){const q=norm(F.q),p=PER[F.per],enP=p?o=>o.f.getFullYear()===ANIO&&o.f.getMonth()+1>=p[1]&&o.f.getMonth()+1<=p[2]:o=>o.f.getMonth()+1===MES&&o.f.getFullYear()===ANIO;
 return D.filter(o=>enP(o)&&(!q||norm(o.id).includes(q)||norm(nomC(o.c)).includes(q))&&(!F.dist||BYC[o.c]?.dist==F.dist)&&(!F.met||o.met===F.met)&&(!F.est||(F.est==='fuera'?o.fuera:o.est===F.est))).sort((a,b)=>b.env-a.env||b.f-a.f)}
const selPer=()=>`<select class="in" id="fp" aria-label="Periodo">${Object.entries(PER).map(([k,[n]])=>`<option value="${k}" ${F.per===k?'selected':''}>${n} ${ANIO}</option>`).join('')}<optgroup label="Un mes">${mesesConDatos().map(m=>`<option value="${m}" ${!PER[F.per]&&m===MES?'selected':''}>${cap(MESES[m-1])} ${ANIO}</option>`).join('')}</optgroup></select>`;
V.formularios=()=>{const L=filtrar(),p=PER[F.per],perTxt=F.per==='anio'?`de ${ANIO}`:p?`${F.per==='s1'?'del primer':'del segundo'} semestre de ${ANIO}`:`de ${MESES[MES-1]} de ${ANIO}`;
 $('#v').innerHTML=`<div class="tit"><div><h1>Formularios recibidos</h1><p class="lead">${L.length} formulario${L.length===1?'':'s'} · ${eur(L.reduce((s,o)=>s+o.tot,0))} · ingresos ${perTxt} · los últimos recibidos, arriba</p></div></div>
<div class="barra">${busc('fq',F.q,'Buscar congregación o nº')}${selPer()}${selDist(F.dist)}
<select class="in" id="fm" aria-label="Método"><option value="">Todos los métodos</option>${[['ef','Cajero'],['tpv','TPV'],['biz','Bizum']].map(([k,n])=>`<option value="${k}" ${F.met===k?'selected':''}>${n}</option>`).join('')}</select>
<select class="in" id="fe" aria-label="Estado"><option value="">Todos los estados</option>${[['recibido','Recibido'],['conciliado','Conciliado'],['exportado','Exportado'],['incidencia','Incidencia'],['fuera','Fuera de plazo']].map(([k,n])=>`<option value="${k}" ${F.est===k?'selected':''}>${n}</option>`).join('')}</select></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Nº</th><th>Recibido</th><th>Ingreso</th><th>Congregación</th><th>Dist.</th><th>Método</th><th class="n">Total</th><th>Justificante</th><th>Estado</th></tr></thead><tbody>
${L.slice(0,F.lim).map(o=>`<tr class="cl" data-id="${esc(o.id)}"><td>${esc(o.id)}</td><td>${fdh(o.env)}</td><td>${fdh(o.f)}</td><td>${esc(nomC(o.c))}</td><td>${BYC[o.c]?.dist}</td><td>${metN(o)}</td><td class="n">${eur(o.tot)}</td><td>${o.j.imp===o.tot?'✓ cuadra':'≠ '+eur(o.j.imp)}</td><td>${pill(o)}</td></tr>`).join('')}</tbody></table>
${L.length>F.lim?`<button class="btn mas" id="mas">Ver ${Math.min(80,L.length-F.lim)} más</button>`:''}</div>`;
 const up=id=>{F.q=$('#fq').value;F.dist=$('#fd').value;F.met=$('#fm').value;F.est=$('#fe').value;const pv=$('#fp').value;if(PER[pv])F.per=pv;else{F.per='';MES=+pv;$('#mes').value=String(MES)}F.lim=80;repinta(V.formularios,id)};
 $('#fq').oninput=()=>up('fq');['#fp','#fd','#fm','#fe'].forEach(s=>$(s).onchange=()=>up());const m=$('#mas');if(m)m.onclick=()=>{F.lim+=80;repinta(V.formularios)};
 $$('tbody tr').forEach(tr=>tr.onclick=()=>detalle(tr.dataset.id))};

function ticket(o){const L=[o.j.imp?`Importe leído: <b>${eur(o.j.imp)}</b>`:'Importe del justificante: sin indicar',o.j.conc?`Concepto: «${esc(o.j.conc)}»`:'',o.j.fecha?`Fecha: ${fdh(o.j.fecha)}`:''].filter(Boolean);
 return `<div class="ticket" style="font:14px/1.5 var(--font)">${L.join('<br>')}</div>${o.just&&o.just.length?`<div class="acciones" style="margin-top:8px">${o.just.map((u,i)=>`<a class="btn sm" href="${esc(u)}" target="_blank" rel="noopener">Ver justificante${o.just.length>1?' '+(i+1):''}</a>`).join('')}</div>`:'<p class="nota">Sin justificante adjunto.</p>'}${o.expl?`<div class="resp"><small>Explicación de quien envió</small>${esc(o.expl)}</div>`:''}`}
function checks(o){if(o.comp&&o.comp.length)return o.comp.map(t=>[t.startsWith('✓')?'ok':t.startsWith('✕')?'no':'av',t.replace(/^[✓✕!]\s*/,'')]);const R=[],d=r2(o.j.imp-o.tot);R.push(d?['no',`El justificante muestra ${eur(o.j.imp)} y el desglose suma ${eur(o.tot)} (diferencia de ${eur(Math.abs(d))}).`]:['ok','El justificante coincide con el desglose.']);
 if(o.met==='ef'){const esp=conc(BYC[o.c],o.t);R.push(o.j.conc.toUpperCase()===esp.toUpperCase()?['ok',`Concepto del cajero correcto: ${esp}.`]:['no',`Concepto del cajero «${o.j.conc}»; para ${TIPO[o.t].toLowerCase()} debía ser «${esp}».`])}
 if(o.mixto)R.push(['no','Ingreso mixto: el alquiler fue junto con las ofrendas generales.']);
 R.push(o.fuera?['av',`Enviado fuera de plazo: ${fdh(o.env)}, ${Math.round((o.env-o.f)/36e5)} horas después del ingreso.`]:['ok',`Enviado en plazo (${fdh(o.env)}).`]);return R}
function modal(h){const v=document.createElement('div');v.className='velo';v.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${h}</div>`;document.body.appendChild(v);
 const cerrar=()=>{v.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',k);v.onclick=e=>{if(e.target===v)cerrar()};v.querySelectorAll('[data-cerrar]').forEach(b=>b.onclick=cerrar);v.querySelector('button,a,input,textarea')?.focus();return{v,cerrar}}
function detalle(id){const o=D.find(x=>x.id===id),c=BYC[o.c];
 const L=(o.Ld&&o.Ld.length?o.Ld.map(l=>[l.k,l.imp,l]):Object.entries(o.L)).map(([k,v,l])=>`<div class="rl"><span>${esc((C[k]||k)+(l&&l.desc?' · '+l.desc:''))}<small>${k==='DI'?(c.lic?.startsWith('MPFM')?'APORTE DIEZMOS MPFM':'APORTE DE DIEZMOS MINISTROS')+' 90 % + DIEZMO DE DIEZMO 10 %':esc(LIB[k]||'VARIOS')}${DUDA[k]?' (a confirmar)':''}</small></span><span>${eur(v)}</span></div>`).join('');
 const m=modal(`<div class="modal-cab"><div><h2 style="margin:0">${esc(nomC(o.c))} · ${esc(o.id)}</h2><p class="nota" style="margin:2px 0 0">${metN(o)}${o.tpv?' · '+esc(o.tpv):''} · ingreso ${fdh(o.f)} · ${esc(o.cta)} · enviado por el ${esc(o.por)}</p></div><button class="btn sm" data-cerrar>Cerrar</button></div>
<div class="dos"><div><h3 class="nota" style="margin:0 0 4px">Desglose → concepto del libro</h3>${L}<div class="rl tot"><span>Total</span><span>${eur(o.tot)}</span></div>
${o.biz?`<h3 class="nota" style="margin:14px 0 4px">Bizum</h3>${o.biz.map(b=>`<div class="rl"><span>${esc(b.n)}<small>${esc(b.dni)}</small></span><span>${eur(b.imp)}</span></div>`).join('')}`:''}</div>
<div><h3 class="nota" style="margin:0 0 6px">Justificante y lectura</h3>${ticket(o)}<div style="margin-top:10px">${checks(o).map(([k,t])=>`<div class="chk ${k}"><b>${k==='ok'?'✓':k==='no'?'✕':'!'}</b><span>${esc(t)}</span></div>`).join('')}</div>
${o.inc?`<p><span class="pill ${EST_INC[o.inc.est][1]}">${esc(INC[o.inc.tipo])} · ${esc(EST_INC[o.inc.est][0])}</span></p>`:''}</div></div>
${o.inc&&(o.inc.est!=='abierta'||o.inc.hilo.length)?chatPanel(o):''}
<div class="acciones">${o.est==='recibido'?'<button class="btn pri" data-a="conc">Conciliar</button><button class="btn bad" data-a="abrir">Abrir incidencia</button>':''}
${o.inc&&o.inc.est==='abierta'?'<button class="btn pri" data-a="notif">Notificar incidencia</button>':''}${o.inc&&o.inc.est!=='resuelta'?'<button class="btn" data-a="resol">Dar por resuelta</button>':''}</div>`);
 if(o.inc){const h=m.v.querySelector('.chatp .hilo');if(h)h.scrollTop=h.scrollHeight;marcarVistos(o);
  const be=m.v.querySelector('#chenv'),tx=m.v.querySelector('#chx');
  if(be){tx.onkeydown=e=>{if(e.key==='Enter'&&(e.metaKey||e.ctrlKey))be.click()};
   be.onclick=async()=>{const t=tx.value.trim();if(!t){tx.focus();return}be.disabled=true;
    if(await enviarChat(o,t,m.v.querySelector('#chmail').checked)){m.v.querySelector('.chatp .hilo').innerHTML=burbujasP(o);tx.value='';const h2=m.v.querySelector('.chatp .hilo');h2.scrollTop=h2.scrollHeight;pintaCampana()}be.disabled=false}}}
 m.v.querySelectorAll('[data-a]').forEach(b=>b.onclick=async()=>{const a=b.dataset.a;b.disabled=true;
  if(a==='conc'){if(await guardar(()=>escribir('Envíos',o.fila,{'Estado':'Conciliado'}),'Conciliado con el banco')){o.est='conciliado';ESTC=null;m.cerrar();ruta()}}
  if(a==='abrir'){const tipo=r2(o.j.imp-o.tot)?'importe':'concepto',obj={'ID':o.id+'-R'+(o.incs.length+1),'ID envío':o.id,'Congregación':o.c,'Tipo':tipo,'Detalle':'Abierta por Recaudación desde el panel.','Estado':'Abierta','Creada':new Date()};
   if(await guardar(async()=>{await anadir('Incidencias',[obj]);await escribir('Envíos',o.fila,{'Estado':'Incidencia'})})){await refrescar();m.cerrar();const o2=D.find(x=>x.id===o.id);if(o2&&o2.inc)notificar(o2);ruta()}}
  if(a==='notif'){m.cerrar();notificar(o)}
  if(a==='resol'){if(await guardar(async()=>{await escribir('Incidencias',o.inc.fila,{'Estado':'Resuelta','Resuelta':new Date()});await escribir('Envíos',o.fila,{'Estado':'Conciliado'})},'Incidencia resuelta')){o.inc.est='resuelta';o.est='conciliado';ESTC=null;m.cerrar();ruta()}}
  b.disabled=false})}


// ── Conversación de una incidencia ──────────────────────────────
// Filas de «Conversaciones»; las incidencias anteriores se muestran con su texto notificado y su respuesta única.
function hiloDe(ii,CVX){const H=(CVX[ii['ID']]||[]).map(r=>({de:r['De']==='Recaudación'?'adm':'cong',nombre:r['Nombre']||'',texto:String(r['Texto']||''),f:pF(r['Fecha']),visto:pF(r['Visto'])||(String(r['Visto']||'').trim()?true:null),fila:r._fila})).sort((a,b)=>(a.f||0)-(b.f||0));
 if(!H.some(m=>m.de==='adm')&&ii['Texto enviado'])H.unshift({de:'adm',nombre:'Recaudación General',texto:String(ii['Texto enviado']),f:pF(ii['Notificada']),visto:true});
 if(!H.some(m=>m.de==='cong')&&String(ii['Respuesta']||'').trim())H.push({de:'cong',nombre:'',texto:String(ii['Respuesta']).replace(/^[a-z0-9ñ.]+: /,''),f:null,visto:true});
 return H}
const EST_INC={abierta:['Sin notificar','p-in'],notificada:['Esperando a la congregación','p-re'],respondida:['Le toca a Recaudación','p-fp'],resuelta:['Resuelta','p-ok']};
const ultimoMsj=o=>o.inc.hilo&&o.inc.hilo.length?o.inc.hilo[o.inc.hilo.length-1]:null;
const actividad=o=>{const u=ultimoMsj(o);return (u&&u.f)||o.inc.notif||o.inc.creada||o.f};
function burbujasP(o){const c=BYC[o.c]||{};
 return o.inc.hilo.length?o.inc.hilo.map(m=>{const mia=m.de==='adm';return `<div class="msj ${mia?'mia':'suya'}"><div class="bur">${esc(m.texto)}</div><small>${mia?'Recaudación':esc((m.nombre||c.pastor||'Congregación').replace(/\s*\(.*\)$/,'').split(' ').slice(0,2).join(' '))}${m.f?' · '+fdh(m.f):''}${mia&&m.visto&&m.fila?' · visto':''}${!mia&&!m.visto&&m.fila?' · <b style="color:var(--bad)">nuevo</b>':''}</small></div>`}).join(''):'<p class="nota" style="margin:0">Todavía no hay mensajes. El primero sale al notificar la incidencia.</p>'}
function chatPanel(o){const c=BYC[o.c]||{},res=o.inc.est==='resuelta';
 return `<section class="chatp"><h3 class="nota" style="margin:0 0 6px">Conversación con ${esc(nomC(o.c))}</h3><div class="hilo">${burbujasP(o)}</div>
${res?'<p class="nota" style="margin:8px 0 0">Incidencia resuelta: ya no admite mensajes.</p>':`<div class="caja"><textarea class="in" id="chx" rows="2" placeholder="Escribe a ${esc((c.pastor||'la congregación').split(' ')[0])}…" aria-label="Mensaje para la congregación"></textarea><button class="btn pri" id="chenv">Enviar</button></div>
<label class="op" style="margin-top:6px"><input type="checkbox" id="chmail" ${c.correo?'checked':'disabled'}> Avisar también por correo${c.correo?' a '+esc(c.correo):' (sin correo en FileMaker)'}</label>`}</section>`}
async function marcarVistos(o){const L=o.inc.hilo.filter(m=>m.de==='cong'&&!m.visto&&m.fila);if(!L.length)return;const f=new Date();
 try{for(const m of L){await escribir('Conversaciones',m.fila,{'Visto':f});m.visto=f}o.inc.nuevos=0;pintaCampana()}catch(e){console.error(e)}}
async function enviarChat(o,texto,mail){const c=BYC[o.c]||{},f=new Date();
 const fila={'ID':'C'+idCorto(),'Incidencia':o.inc.id,'Envío':o.id,'Congregación':o.c,'Fecha':f,'De':'Recaudación','Nombre':'Recaudación General','Usuario':'','Texto':texto,'Visto':''};
 const cor=mail&&c.correo?[correoCola(c.correo,'Mensaje de Recaudación · envío '+o.id+' · '+c.nombre,texto+'\n\nPuede responder en recaudacion.ipue.app (Inicio).','mensaje '+o.inc.id)]:[];
 const ok=await guardar(async()=>{await anadir('Conversaciones',[fila]);await escribir('Incidencias',o.inc.fila,o.inc.notif?{'Estado':'Notificada'}:{'Estado':'Notificada','Notificada':f,'Texto enviado':texto});if(cor.length)await anadir('Correos',cor)},cor.length?'Mensaje enviado y aviso por correo en cola':'Mensaje enviado');
 if(ok){o.inc.hilo.push({de:'adm',nombre:'Recaudación General',texto,f,visto:null,fila:-1});o.inc.est='notificada';if(!o.inc.notif)o.inc.notif=f;ESTC=null}return ok}
function textoInc(o){const c=BYC[o.c],d=r2(o.j.imp-o.tot);
 const det=o.inc.tipo==='importe'?`El desglose suma ${eur(o.tot)} y el justificante muestra ${eur(o.j.imp)} (${eur(Math.abs(d))} ${d<0?'menos':'más'} en el justificante).`:o.inc.tipo==='concepto'?`En el cajero se escribió «${o.j.conc}», pero para ${TIPO[o.t].toLowerCase()} debía ser «${conc(c,o.t)}».`:`En este ingreso se incluyeron ${eur(o.L.AL||o.L.DI||0)} de ${o.L.AL?'alquiler':'diezmos'} junto con las ofrendas generales. Recuerde que el alquiler y los diezmos se ingresan siempre solos.`;
 const acc=o.inc.tipo==='importe'?'Por favor, revise el desglose y respóndanos indicando el motivo.':o.inc.tipo==='concepto'?'No hace falta repetir el ingreso; en los próximos, use el concepto indicado.':'Lo separamos desde Recaudación; en los próximos ingresos, hágalos por separado.';
 return `Bendiciones, hno. ${c.pastor.split(' ')[0]}.\n\nLe escribimos de Recaudación sobre su envío ${o.id} del ${fd(o.f)} (${metN(o)}) de la congregación ${c.nombre}.\n\n${det}\n\n${acc} Puede responder desde recaudacion.ipue.app.\n\nRecaudación General · IPUE`}
function notificar(o){const c=BYC[o.c],t=textoInc(o);
 const m=modal(`<div class="modal-cab"><div><h2 style="margin:0">Notificar incidencia</h2><p class="nota" style="margin:2px 0 0">Para: ${esc(c.pastor)} · correo corporativo y móvil del pastor en FileMaker</p></div><button class="btn sm" data-cerrar>Cerrar</button></div>
<label class="nota" for="tx">Mensaje (puedes retocarlo)</label><textarea class="in" id="tx" style="min-height:220px">${esc(t)}</textarea>
<div class="acciones"><button class="btn pri" id="env">Enviar por correo y copiar</button><a class="btn" id="wa" target="_blank" rel="noopener" hidden>Abrir WhatsApp</a></div>
<p class="nota" id="res">El correo sale desde recaudacion@ipue.es en menos de un minuto, y el pastor también la verá al entrar en recaudacion.ipue.app.</p>`);
 m.v.querySelector('#env').onclick=async()=>{const x=m.v.querySelector('#tx').value,bt=m.v.querySelector('#env');bt.disabled=true;const cor=c.correo?[correoCola(c.correo,'Incidencia en su envío '+o.id+' · '+c.nombre,x,'incidencia '+o.inc.id)]:[];
  if(!await guardar(async()=>{await escribir('Incidencias',o.inc.fila,{'Estado':'Notificada','Notificada':new Date(),'Texto enviado':x});if(cor.length)await anadir('Correos',cor)})){bt.disabled=false;return}
  try{await anadir('Conversaciones',[{'ID':'C'+idCorto(),'Incidencia':o.inc.id,'Envío':o.id,'Congregación':o.c,'Fecha':new Date(),'De':'Recaudación','Nombre':'Recaudación General','Usuario':'','Texto':x,'Visto':''}]);o.inc.hilo=[{de:'adm',nombre:'Recaudación General',texto:x,f:new Date(),visto:null,fila:-1}]}catch(e){console.error(e)}
  o.inc.est='notificada';o.inc.txt=x;o.inc.notif=new Date();ESTC=null;const ok=await copiar(x);
  const wa=m.v.querySelector('#wa');wa.href='https://wa.me/'+(c.movil?waNum(c.movil):'')+'?text='+encodeURIComponent(x);wa.hidden=false;
  m.v.querySelector('#res').textContent=(ok?'Copiado al portapapeles. ':'No se pudo copiar automáticamente: selecciona el texto y cópialo. ')+(cor.length?'Correo en cola para '+c.correo+'. ':'El pastor no tiene correo en FileMaker. ')+'Incidencia notificada. Con «Abrir WhatsApp» se abre el chat del pastor con el mensaje escrito.';toast('Incidencia notificada')}}


// ── Mensajes ────────────────────────────────────────────────────
const estM=m=>!m.activo?'Archivado':m.desde&&m.desde>HOY?'Programado':m.hasta&&m.hasta<HOY?'Caducado':'Activo';
const personas=(cods,rol)=>cods.reduce((n,c)=>n+(rol!=='Recaudadores'?1:0)+(rol!=='Pastores'?USERS.filter(u=>u.rol==='Recaudador local'&&u.cods.includes(c)&&u.activo).length:0),0);
// El estado de las congregaciones (que sale del libro diario) solo hace falta para los segmentos. Al cargar el panel se llama aquí
// con los mensajes de la hoja, y entonces no debe depender de él.
function destDe(a){if(a.tipo==='todas')return CONGS.map(c=>c.cod);if(a.tipo==='dist')return CONGS.filter(c=>a.dists.includes(+c.dist)).map(c=>c.cod);if(a.tipo==='cong')return a.cods.slice();
 const E=estC();return CONGS.filter(c=>enSeg(c,E[c.cod],a.seg)).map(c=>c.cod)}
function paraTxt(a,n){return a.tipo==='todas'?'Todas las congregaciones':a.tipo==='dist'?(a.dists.length===1?'Distrito '+a.dists[0]:'Distritos '+a.dists.join(', ')):a.tipo==='cong'?(n===1?nomC(a.cods[0]):n+' congregaciones'):'Segmento: '+SEGS[a.seg]+` (${n})`}
const PLANT=[['','Sin plantilla'],['plazo','Recordatorio de plazo','Recuerde declarar sus ingresos','Bendiciones, hno. {pastor}.\n\nLe recordamos que cada ingreso al fondo nacional se declara en recaudacion.ipue.app como tarde 24 horas después de hacerlo y siempre dentro del mismo mes.\n\nEn {mes} aún no hemos recibido declaraciones de {congregacion} ({codigo}). Si ya hizo ingresos, por favor, declárelos hoy.\n\nRecaudación General · IPUE'],
 ['cierre','Cierre de mes','Cierre de {mes}','Bendiciones, hno. {pastor}.\n\nEl último día de {mes} cerramos el mes en el libro diario. Revise que todos los ingresos de {congregacion} estén declarados y que no quede ninguna incidencia sin responder.\n\nGracias por su fidelidad.\n\nRecaudación General · IPUE'],
 ['concepto','Concepto del cajero','Concepto correcto en el cajero','Bendiciones, hno. {pastor}.\n\nAl ingresar en el cajero, escriba siempre el concepto correcto. Para las ofrendas generales de {congregacion} es «{concepto_cajero}». El alquiler y los diezmos van siempre en ingresos aparte, con su propio concepto.\n\nRecaudación General · IPUE'],
 ['tpv','Nuevo datáfono','Nuevo datáfono en su congregación','Bendiciones, hno. {pastor}.\n\nYa está activo el nuevo datáfono de {congregacion}. Al declarar los cobros por TPV, elija el terminal correcto en la lista.\n\nRecaudación General · IPUE'],
 ['gracias','Agradecimiento','Gracias por su fidelidad','Bendiciones, hno. {pastor}.\n\nQueremos agradecerle a usted y a {congregacion} la puntualidad en las declaraciones de {mes}. ¡Dios les bendiga!\n\nRecaudación General · IPUE']];
const VARS=['pastor','congregacion','codigo','distrito','mes','concepto_cajero'];
const rellenar=(t,cod)=>{const c=BYC[cod]||CONGS[0];return String(t).replace(/\{(\w+)\}/g,(m,k)=>({pastor:cap((c.pastor||'').split(' ')[0].toLowerCase()),congregacion:c.nombre,codigo:c.cod,distrito:'Distrito '+c.dist,mes:MESES[MES-1],concepto_cajero:'Donativos '+c.cod.toLowerCase()})[k]??m)};
function crearMensajes(){const sub=(L,p)=>L.filter(()=>R()<p),r=c=>({c,de:BYC[c]?.pastor||c,f:new Date(HOY-R()*5*864e5),vista:R()<.5});
 const mk=(o)=>{const dest=destDe(o.aud),lei=o.desde&&o.desde>HOY?[]:sub(dest,o.pl);return{id:o.id,a:o.a,x:o.x,f:o.f,de:'Recaudación General',aud:o.aud,dest,paraTxt:paraTxt(o.aud,dest.length),rol:o.rol||'Todos',prio:o.prio||'Normal',conf:!!o.conf,correo:!!o.correo,desde:o.desde||null,hasta:o.hasta||null,activo:true,lei,confirmados:o.conf?sub(lei,.8):[],resp:(o.resp||[]).map((x,i)=>({...r(lei[i*7]||dest[i]),x}))}};
 MSGS=[mk({id:5,a:'Votos para la Convención Nacional 2027',x:'Bendiciones, hno. {pastor}.\n\nA partir de diciembre puede declarar los votos para la Convención Nacional 2027 con el concepto «Voto Convención».\n\nRecaudación General · IPUE',f:new Date(2026,10,25,17),aud:{tipo:'todas'},desde:new Date(2026,11,1,8),pl:0}),
  mk({id:4,a:'Concepto correcto en el cajero',x:PLANT[3][3],f:new Date(2026,10,20,9,30),aud:{tipo:'seg',seg:'inc'},prio:'Urgente',conf:true,correo:true,pl:.7,resp:['Entendido, el próximo lo pongo bien.','Gracias por avisar, ya se lo dije al recaudador.']}),
  mk({id:3,a:'Cierre de noviembre',x:PLANT[2][3],f:new Date(2026,10,24,10),aud:{tipo:'todas'},prio:'Importante',conf:true,pl:.72,resp:['Recibido, gracias.','Todo declarado por nuestra parte.','Mañana declaro el último ingreso.']}),
  mk({id:2,a:'Nuevo datáfono en Valencia 2',x:PLANT[4][3],f:new Date(2026,10,18,9),aud:{tipo:'dist',dists:[7]},pl:.83}),
  mk({id:1,a:'Horario de Recaudación en agosto',x:'Durante agosto Recaudación atiende por las mañanas. Los envíos se siguen recibiendo con normalidad.',f:new Date(2026,6,25,12),aud:{tipo:'todas'},hasta:new Date(2026,7,31,23),pl:.9})];
 MSGS.forEach(m=>m.paraTxt=paraTxt(m.aud,m.dest.length))}
V.mensajes=()=>{const q=norm(FM.q),cnt=k=>MSGS.filter(m=>k==='resp'?m.resp.length:estM(m)===k).length;
 const L=MSGS.filter(m=>(!FM.est||(FM.est==='resp'?m.resp.length:estM(m)===FM.est))&&(!q||norm(m.a+' '+m.x+' '+m.paraTxt).includes(q))).sort((a,b)=>b.f-a.f);
 if(!L.some(m=>m.id===FM.sel))FM.sel=L[0]?.id??null;const m=MSGS.find(x=>x.id===FM.sel);
 const act=MSGS.filter(x=>estM(x)==='Activo'),lect=act.length?Math.round(act.reduce((s,x)=>s+pct(x.lei.length,x.dest.length),0)/act.length):0,pendConf=act.filter(x=>x.conf).reduce((s,x)=>s+x.dest.length-x.confirmados.length,0),sinVer=MSGS.reduce((n,x)=>n+x.resp.filter(r=>!r.vista).length,0);
 $('#v').innerHTML=`<div class="tit"><div><h1>Mensajes a las congregaciones</h1><p class="lead">Aparecen en recaudacion.ipue.app cuando el pastor o el recaudador local entran a declarar.</p></div><button class="btn pri" id="nuevo">Nuevo mensaje</button></div>
<div class="kpis"><div class="kpi"><span>Activos</span><b>${act.length}</b><small>${cnt('Programado')} programados</small></div><div class="kpi"><span>Lectura media</span><b>${lect} %</b><small>de los mensajes activos</small></div>
<div class="kpi a"><span>Sin confirmar</span><b>${pendConf}</b><small>congregaciones con confirmación pendiente</small></div><div class="kpi"><span>Respuestas nuevas</span><b>${sinVer}</b><small>${MSGS.reduce((n,x)=>n+x.resp.length,0)} en total</small></div></div>
<div class="msgs"><div><div class="barra">${busc('mq',FM.q,'Buscar en los mensajes')}</div>
<div class="chips">${[['','Todos'],['Activo','Activos'],['Programado','Programados'],['Caducado','Caducados'],['Archivado','Archivados'],['resp','Con respuestas']].map(([k,n])=>`<button class="chip" data-me="${k}" aria-pressed="${FM.est===k}">${n} <em>${k?cnt(k):MSGS.length}</em></button>`).join('')}</div>
<div class="ml">${L.map(x=>{const e=estM(x);return `<button class="mc" data-m="${x.id}" aria-current="${x.id===FM.sel}"><span class="r1"><b>${esc(x.a)}</b><span class="prio ${e==='Activo'?x.prio:'Prog'}">${e==='Activo'?x.prio:e}</span></span><small>${esc(x.paraTxt)} · ${fd(x.f)}${x.conf?' · pide confirmación':''}</small>
<span class="prog"><i style="width:${pct(x.lei.length,x.dest.length)}%"></i></span><small>${e==='Programado'?'Se publicará el '+fdh(x.desde):`Leído ${pct(x.lei.length,x.dest.length)} % · ${x.resp.length} respuestas${x.resp.some(r=>!r.vista)?' · <b style="color:var(--bad)">nuevas</b>':''}`}</small></button>`}).join('')||'<p class="nota">No hay mensajes con estos filtros.</p>'}</div></div>
<section class="card" id="md">${m?detalleMsg(m):'<p class="nota">Elige un mensaje.</p>'}</section></div>`;
 $('#nuevo').onclick=()=>componer({});$('#mq').oninput=()=>{FM.q=$('#mq').value;repinta(V.mensajes,'mq')};
 $$('[data-me]').forEach(b=>b.onclick=()=>{FM.est=b.dataset.me;repinta(V.mensajes)});$$('[data-m]').forEach(b=>b.onclick=()=>{FM.sel=+b.dataset.m;repinta(V.mensajes)});
 if(m)conectarMsg(m)};
function detalleMsg(m){const e=estM(m),sin=m.dest.filter(c=>!m.lei.includes(c)),sinC=m.conf?m.lei.filter(c=>!m.confirmados.includes(c)):[];
 return `<div class="ch" style="align-items:flex-start"><div><span class="prio ${e==='Activo'?m.prio:'Prog'}">${e==='Activo'?m.prio:e}</span><h2 style="margin-top:6px;font-size:21px">${esc(m.a)}</h2>
<p class="nota" style="margin:2px 0 0">Para ${esc(m.paraTxt)} · ${m.rol==='Todos'?'pastores y recaudadores':m.rol.toLowerCase()} · ${fdh(m.f)}${m.desde?` · publica ${fdh(m.desde)}`:''}${m.hasta?` · visible hasta ${fd(m.hasta)}`:''}${m.correo?' · también por correo':''}</p></div></div>
<div style="white-space:pre-line;background:var(--soft);border-radius:12px;padding:12px 14px;margin:8px 0 14px">${esc(rellenar(m.x,m.dest[0]))}</div>
<div class="kpis" style="grid-template-columns:repeat(3,1fr);margin-bottom:10px"><div class="kpi"><span>Leído</span><b>${m.lei.length}<span style="font-size:14px;color:var(--muted)"> / ${m.dest.length}</span></b><div class="prog"><i style="width:${pct(m.lei.length,m.dest.length)}%"></i></div></div>
<div class="kpi"><span>Confirmado</span><b>${m.conf?m.confirmados.length:'—'}</b><small>${m.conf?pct(m.confirmados.length,m.dest.length)+' %':'no se pidió'}</small></div><div class="kpi"><span>Respuestas</span><b>${m.resp.length}</b><small>${m.resp.filter(r=>!r.vista).length} sin leer</small></div></div>
${m.resp.length?`<h3 style="margin:14px 0 4px">Respuestas</h3>${m.resp.map((r,i)=>`<div class="resp"><small>${esc(nomC(r.c))} (${esc(r.c)}) · ${esc(r.de)} · ${hace(r.f)}${r.vista?'':' · <b style="color:var(--bad)">nueva</b>'}</small>${esc(r.x)}<div style="margin-top:6px"><button class="lnk" data-rr="${i}">Contestar</button>${r.vista?'':` · <button class="lnk" data-rv="${i}">Marcar como leída</button>`}</div></div>`).join('')}`:''}
${e!=='Programado'&&sin.length?`<h3 style="margin:16px 0 6px">Sin leer (${sin.length})</h3><p class="nota" style="margin:0 0 8px">${sin.slice(0,14).map(c=>esc(nomC(c))).join(' · ')}${sin.length>14?` y ${sin.length-14} más`:''}</p>`:''}
<div class="acciones">${e!=='Programado'&&sin.length?`<button class="btn pri" id="rec">Recordar a los ${sin.length} que no lo han leído</button>`:''}${sinC.length?`<button class="btn" id="recc">Pedir confirmación a ${sinC.length}</button>`:''}
<button class="btn" id="dup">Duplicar</button><button class="btn" id="cpm">Copiar texto</button><button class="btn ${m.activo?'bad':''}" id="arc">${m.activo?'Archivar':'Reactivar'}</button></div>`}
function conectarMsg(m){const on=(id,f)=>{const b=$('#'+id);if(b)b.onclick=f};
 on('rec',()=>componer({aud:'cong',cods:m.dest.filter(c=>!m.lei.includes(c)),a:'Recordatorio: '+m.a,x:m.x,prio:m.prio,conf:m.conf}));
 on('recc',()=>componer({aud:'cong',cods:m.lei.filter(c=>!m.confirmados.includes(c)),a:'Confirme la lectura: '+m.a,x:m.x,prio:m.prio,conf:true}));
 on('dup',()=>componer({aud:m.aud.tipo,dists:m.aud.dists,cods:m.aud.cods,seg:m.aud.seg,a:m.a,x:m.x,prio:m.prio,conf:m.conf,rol:m.rol}));
 on('cpm',async()=>toast(await copiar(rellenar(m.x,m.dest[0]))?'Texto copiado':'No se pudo copiar'));
 on('arc',async()=>{const v=!m.activo;if(await guardar(()=>escribir('Mensajes',m.fila,{'Activo':v?'Sí':'No'}),v?'Mensaje reactivado':'Mensaje archivado: ya no se muestra')){m.activo=v;m.estado=estM(m);V.mensajes()}});
 $$('[data-rv]').forEach(b=>b.onclick=()=>{const r=m.resp[+b.dataset.rv];r.vista=true;marcarVista(r.k);ruta()});
 $$('[data-rr]').forEach(b=>b.onclick=()=>{const r=m.resp[+b.dataset.rr];r.vista=true;marcarVista(r.k);componer({aud:'cong',cods:[r.c],a:'Re: '+m.a,x:`Bendiciones, hno. {pastor}.\n\nGracias por su respuesta: «${r.x}»\n\n\n\nRecaudación General · IPUE`})})}
function componer(o){const A={tipo:o.aud||'todas',dists:o.dists?.slice()||[],cods:o.cods?.slice()||[],seg:o.seg||'falta'},st={rol:o.rol||'Todos',prio:o.prio||'Normal'};
 const v=document.createElement('div');v.className='velo';v.innerHTML=`<div class="modal xl" role="dialog" aria-modal="true" aria-label="Nuevo mensaje"><div class="modal-cab"><h2 style="font-size:22px">Nuevo mensaje</h2><button class="btn sm" data-x>Cerrar</button></div>
<div class="cmp"><div><span class="lab" style="margin-top:0">Para</span><div class="aud">${[['todas','Todas','las 256 congregaciones'],['dist','Distritos','uno o varios'],['cong','Congregaciones','elegidas una a una'],['seg','Segmento','según su situación']].map(([k,n,s])=>`<button data-aud="${k}" aria-pressed="${A.tipo===k}"><b>${n}</b><small>${s}</small></button>`).join('')}</div>
<div id="audx" style="margin-top:10px"></div>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label class="lab" for="crol">Destinatarios</label><select class="in" id="crol" style="width:100%">${['Todos','Pastores','Recaudadores'].map(r=>`<option ${st.rol===r?'selected':''} value="${r}">${r==='Todos'?'Pastores y recaudadores':r==='Pastores'?'Solo pastores':'Solo recaudadores locales'}</option>`).join('')}</select></div>
<div><label class="lab" for="cpl">Plantilla</label><select class="in" id="cpl" style="width:100%">${PLANT.map(p=>`<option value="${p[0]}">${p[1]}</option>`).join('')}</select></div></div>
<label class="lab" for="ca">Asunto</label><input class="in" id="ca" style="width:100%" value="${esc(o.a||'')}">
<label class="lab" for="cx">Mensaje</label><textarea class="in" id="cx" style="min-height:190px">${esc(o.x||'')}</textarea>
<div class="vars" style="margin-top:6px"><span class="nota">Insertar:</span>${VARS.map(k=>`<button data-var="${k}">{${k}}</button>`).join('')}</div>
<span class="lab">Prioridad</span><div class="vista">${['Normal','Importante','Urgente'].map(p=>`<button data-prio="${p}" aria-pressed="${st.prio===p}">${p}</button>`).join('')}</div>
<label class="op"><input type="checkbox" id="cconf" ${o.conf?'checked':''}> Pedir confirmación de lectura («Confirmo que lo he leído»)</label>
<label class="op"><input type="checkbox" id="ccor"> Enviar también por correo desde recaudacion@ipue.es</label>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label class="lab" for="cdes">Publicar</label><input class="in" type="datetime-local" id="cdes" style="width:100%" min="${isoL(HOY)}"><small class="nota">Vacío: ahora mismo</small></div>
<div><label class="lab" for="chas">Visible hasta</label><input class="in" type="date" id="chas" style="width:100%" min="${isoL(HOY).slice(0,10)}"><small class="nota">Vacío: hasta que lo leyeron</small></div></div></div>
<div><div class="card" style="box-shadow:none;background:var(--soft);border:0"><p class="nota" style="margin:0">Llegará a</p><p style="margin:0;font-size:28px;font-weight:700;line-height:1.1" id="ccnt"></p><p class="nota" style="margin:2px 0 0" id="cper"></p></div>
<span class="lab">Así lo verá <span id="cmuestra"></span></span><div class="movil"><div class="av" id="cprev"></div></div>
<div class="acciones"><button class="btn pri" id="cenv">Enviar</button><button class="btn" data-x>Cancelar</button></div><p class="nota" id="cerr" role="alert"></p></div></div></div>`;
 document.body.appendChild(v);const q=s=>v.querySelector(s),qq=s=>[...v.querySelectorAll(s)];
 const cerrar=()=>{v.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',k);qq('[data-x]').forEach(b=>b.onclick=cerrar);v.onclick=e=>{if(e.target===v)cerrar()};
 const pintaAud=()=>{const x=q('#audx');qq('[data-aud]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.aud===A.tipo));
  if(A.tipo==='todas')x.innerHTML='';
  if(A.tipo==='dist')x.innerHTML=`<div class="chips" style="margin:0">${[...Array(16)].map((_,i)=>`<button class="chip" data-di="${i+1}" aria-pressed="${A.dists.includes(i+1)}">D${i+1} <em>${CONGS.filter(c=>c.dist==i+1).length}</em></button>`).join('')}</div>`;
  if(A.tipo==='seg')x.innerHTML=`<select class="in" id="cseg" style="width:100%">${Object.entries(SEGS).filter(([k])=>k).map(([k,n])=>`<option value="${k}" ${A.seg===k?'selected':''}>${n} (${CONGS.filter(c=>enSeg(c,estC()[c.cod],k)).length})</option>`).join('')}</select><p class="nota" style="margin:4px 0 0">El segmento se calcula ahora; las congregaciones quedan fijadas al enviar.</p>`;
  if(A.tipo==='cong')x.innerHTML=`<div class="bus" style="max-width:none"><input class="in" id="cbus" placeholder="Buscar congregación, código o pastor" style="padding-left:12px" autocomplete="off"></div><div id="cres"></div><div class="tokens">${A.cods.slice(0,40).map(c=>`<span>${esc(nomC(c))}<button data-rm="${esc(c)}" aria-label="Quitar ${esc(nomC(c))}">✕</button></span>`).join('')}${A.cods.length>40?`<span>y ${A.cods.length-40} más</span>`:''}</div>`;
  qq('[data-di]').forEach(b=>b.onclick=()=>{const d=+b.dataset.di;A.dists=A.dists.includes(d)?A.dists.filter(z=>z!==d):[...A.dists,d];pintaAud()});
  const sg=q('#cseg');if(sg)sg.onchange=()=>{A.seg=sg.value;cuenta()};
  qq('[data-rm]').forEach(b=>b.onclick=()=>{A.cods=A.cods.filter(c=>c!==b.dataset.rm);pintaAud()});
  const cb=q('#cbus');if(cb)cb.oninput=()=>{const t=norm(cb.value),R2=t?CONGS.filter(c=>!A.cods.includes(c.cod)&&norm(c.nombre+' '+c.cod+' '+c.pastor).includes(t)).slice(0,6):[];
   q('#cres').innerHTML=R2.map(c=>`<button class="hb cl" style="width:100%;border:0;background:none;text-align:left" data-add="${esc(c.cod)}"><span>${esc(c.nombre)} · ${esc(c.cod)} · D${c.dist}</span><b>${esc(c.pastor)}</b></button>`).join('');
   qq('[data-add]').forEach(b=>b.onclick=()=>{A.cods.push(b.dataset.add);pintaAud();q('#cbus').focus()})};
  cuenta()};
 const cuenta=()=>{const d=destDe(A),r=q('#crol').value;q('#ccnt').textContent=d.length===1?'1 congregación':d.length+' congregaciones';q('#cper').textContent=`≈ ${personas(d,r)} personas · ${r==='Todos'?'pastores y recaudadores':r==='Pastores'?'solo pastores':'solo recaudadores'}`;prev()};
 const prev=()=>{const d=destDe(A),c=d[0];q('#cmuestra').textContent=c?`(${nomC(c)})`:'';const p=st.prio,conf=q('#cconf').checked;
  q('#cprev').className='av '+p;q('#cprev').innerHTML=`<p class="et">${p==='Normal'?'Mensaje de Recaudación':p}</p><b>${esc(rellenar(q('#ca').value||'(sin asunto)',c))}</b><div style="white-space:pre-line;margin:6px 0 10px">${esc(rellenar(q('#cx').value||'(sin texto)',c))}</div><span class="btn sm ${conf?'pri':''}">${conf?'Confirmo que lo he leído':'Marcar como leído'}</span> <span class="btn sm">Responder</span>`};
 qq('[data-aud]').forEach(b=>b.onclick=()=>{A.tipo=b.dataset.aud;pintaAud()});
 qq('[data-prio]').forEach(b=>b.onclick=()=>{st.prio=b.dataset.prio;qq('[data-prio]').forEach(x=>x.setAttribute('aria-pressed',x===b));prev()});
 q('#crol').onchange=cuenta;['#ca','#cx'].forEach(s=>q(s).oninput=prev);q('#cconf').onchange=prev;
 q('#cpl').onchange=()=>{const p=PLANT.find(x=>x[0]===q('#cpl').value);if(p&&p[2]){if((q('#ca').value||q('#cx').value)&&!confirm('¿Sustituir el asunto y el texto por la plantilla?'))return;q('#ca').value=p[2];q('#cx').value=p[3];prev()}};
 qq('[data-var]').forEach(b=>b.onclick=()=>{const t=q('#cx'),s=t.selectionStart??t.value.length;t.value=t.value.slice(0,s)+`{${b.dataset.var}}`+t.value.slice(t.selectionEnd??s);t.focus();t.selectionStart=t.selectionEnd=s+b.dataset.var.length+2;prev()});
 q('#cdes').onchange=()=>{q('#cenv').textContent=q('#cdes').value?'Programar':'Enviar'};
 q('#cenv').onclick=async()=>{const d=destDe(A),a=q('#ca').value.trim(),x=q('#cx').value.trim();if(!d.length){q('#cerr').textContent='Elige al menos una congregación.';return}if(!a||!x){q('#cerr').textContent='Escribe el asunto y el mensaje.';return}
  const desde=q('#cdes').value?new Date(q('#cdes').value):null,hasta=q('#chas').value?new Date(q('#chas').value+'T23:59'):null,cor=q('#ccor').checked;
  const para=A.tipo==='todas'?'todas':A.tipo==='dist'?A.dists.map(n=>'D'+n).join(','):d.join(','),rol=q('#crol').value,id='M'+idCorto().toUpperCase();
  const fila={'ID':id,'Fecha':new Date(),'De':'Recaudación General','Para':para,'Asunto':a,'Texto':x,'Activo':'Sí','Prioridad':st.prio,'Confirmar':q('#cconf').checked?'Sí':'No','Desde':desde||'','Hasta':hasta||'','Destinatarios':rol};
  const correos=cor&&rol!=='Recaudadores'?d.filter(c=>BYC[c]?.correo).map(c=>correoCola(BYC[c].correo,a,rellenar(x,c),'mensaje '+id)):[];
  q('#cenv').disabled=true;if(!await guardar(async()=>{await anadir('Mensajes',[fila]);if(correos.length)await anadir('Correos',correos)})){q('#cenv').disabled=false;return}
  await refrescar();FM={q:'',est:'',sel:id};cerrar();toast(desde?`Programado para el ${fdh(desde)}`:`Publicado para ${d.length} congregaciones${correos.length?' · '+correos.length+' correos en cola':''}`);
  if(location.hash==='#mensajes')V.mensajes();else location.hash='mensajes'};
 pintaAud();q('#ca').focus()}

// ── Incidencias ─────────────────────────────────────────────────
const ORD_INC=o=>o.inc.nuevos?0:{respondida:1,abierta:2,notificada:3,resuelta:4}[o.inc.est];
V.incidencias=()=>{const L=D.filter(o=>o.inc).sort((a,b)=>ORD_INC(a)-ORD_INC(b)||actividad(b)-actividad(a));
 $('#v').innerHTML=`<div class="tit"><div><h1>Incidencias</h1><p class="lead">${incAbiertas().length} abiertas · ${L.filter(o=>o.inc.est==='resuelta').length} resueltas</p></div></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Estado</th><th>Congregación</th><th>Tipo</th><th>Último mensaje</th><th>Envío</th><th class="n">Desglose</th><th class="n">Justificante</th><th></th></tr></thead><tbody>
${L.map(o=>{const u=ultimoMsj(o);return `<tr class="cl" data-id="${esc(o.id)}"><td><span class="pill ${EST_INC[o.inc.est][1]}">${esc(EST_INC[o.inc.est][0])}</span>${o.inc.nuevos?` <span class="pill p-in">${o.inc.nuevos} nuevo${o.inc.nuevos>1?'s':''}</span>`:''}</td><td>${esc(nomC(o.c))}</td><td>${esc(INC[o.inc.tipo])}</td><td style="max-width:280px">${u?`<small class="nota">${u.de==='adm'?'Recaudación':'Congregación'}${u.f?' · '+hace(u.f):''}</small><br><span style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(u.texto)}</span>`:'<small class="nota">—</small>'}</td><td>${esc(o.id)} · ${fd(o.f)}</td><td class="n">${eur(o.tot)}</td><td class="n">${eur(o.j.imp)}</td><td>${o.inc.est==='abierta'?`<button class="btn sm" data-n="${esc(o.id)}">Notificar</button>`:o.inc.est!=='resuelta'?`<button class="btn sm" data-ch="${esc(o.id)}">Abrir chat</button>`:''}</td></tr>`}).join('')}</tbody></table></div>`;
 $$('tbody tr').forEach(tr=>tr.onclick=e=>{if(e.target.dataset.n){e.stopPropagation();notificar(D.find(o=>o.id===e.target.dataset.n));return}detalle(tr.dataset.id)})};

// ── Congregaciones ──────────────────────────────────────────────
const ORDS={salud:['Salud (peor primero)',(a,b)=>a.e.salud-b.e.salud],decl:['Declarado este mes',(a,b)=>b.e.t-a.e.t],media:['Media mensual 2026',(a,b)=>b.e.media-a.e.media],dias:['Días sin enviar',(a,b)=>(b.e.dias??999)-(a.e.dias??999)],nombre:['Nombre',(a,b)=>a.c.nombre.localeCompare(b.c.nombre,'es')],cod:['Código',(a,b)=>parseInt(a.c.cod.slice(1))-parseInt(b.c.cod.slice(1))],dist:['Distrito',(a,b)=>a.c.dist-b.c.dist]};
V.congregaciones=()=>{const E=estC(),q=norm(FC.q),base=CONGS.map(c=>({c,e:E[c.cod]})).filter(({c})=>(!q||norm(c.nombre+' '+c.cod+' '+c.pastor).includes(q))&&(!FC.dist||c.dist==FC.dist));
 const L=base.filter(({c,e})=>enSeg(c,e,FC.seg)).sort((a,b)=>FC.dir*ORDS[FC.ord][1](a,b)),lim=FC.lim||120;
 const mx=Math.max(1,...L.flatMap(x=>x.e.hist));
 $('#v').innerHTML=`<div class="tit"><div><h1>Congregaciones</h1><p class="lead">${L.length} de ${CONGS.length} · ${cap(MESES[MES-1])}: ${eur0(L.reduce((s,x)=>s+x.e.t,0))} declarados · media 2026 ${eur0(L.reduce((s,x)=>s+x.e.media,0))}/mes</p></div>
<button class="btn pri" id="esc" ${L.length?'':'disabled'}>Escribir a estas ${L.length}</button></div>
<div class="chips">${Object.entries(SEGS).map(([k,n])=>`<button class="chip" data-sg="${k}" aria-pressed="${FC.seg===k}">${n} <em>${base.filter(({c,e})=>enSeg(c,e,k)).length}</em></button>`).join('')}</div>
<div class="barra">${busc('cq',FC.q,'Buscar congregación, código o pastor')}${selDist(FC.dist)}
<select class="in" id="cord" aria-label="Ordenar por">${Object.entries(ORDS).map(([k,[n]])=>`<option value="${k}" ${FC.ord===k?'selected':''}>Ordenar: ${n}</option>`).join('')}</select>
<div class="vista" role="group" aria-label="Vista">${[['tabla','Tabla'],['tarjetas','Tarjetas'],['calor','Mapa de calor']].map(([k,n])=>`<button data-vi="${k}" aria-pressed="${FC.vista===k}">${n}</button>`).join('')}</div></div>
${FC.vista==='tabla'?`<div class="card scroll"><table class="stack"><thead><tr><th data-ord="cod">Código</th><th data-ord="nombre">Congregación</th><th data-ord="dist">D.</th><th>Pastor</th><th>TPV</th><th class="n">Envíos</th><th class="n" data-ord="decl">Declarado</th><th>Ene–Nov 2026</th><th class="n" data-ord="media">Media/mes</th><th data-ord="dias">Último envío</th><th data-ord="salud">Salud</th></tr></thead><tbody>
${L.slice(0,lim).map(({c,e})=>`<tr class="cl" data-c="${esc(c.cod)}"><td>${esc(c.cod)}</td><td><b style="font-weight:600">${esc(c.nombre)}</b></td><td>${esc(c.dist)}</td><td>${esc(c.pastor)}</td><td>${c.tpv.length||''}</td><td class="n">${e.n||''}</td><td class="n">${e.t?eur0(e.t):'<span class="pill p-fp">Sin envíos</span>'}</td><td>${spark(e.hist,96,24)}</td><td class="n">${eur0(e.media)}</td><td>${e.dias==null?'—':e.dias===0?'hoy':`hace ${e.dias} d`}</td><td>${saludH(e.salud)}</td></tr>`).join('')}</tbody></table>`
:FC.vista==='tarjetas'?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px">${L.slice(0,lim).map(({c,e})=>{const d=e.media?Math.round(100*(e.t-e.media)/e.media):null;return `<button class="card" data-c="${esc(c.cod)}" style="text-align:left;cursor:pointer;display:grid;gap:6px;padding:14px"><span style="display:flex;justify-content:space-between;gap:8px"><b>${esc(c.nombre)}</b><span class="nota">${esc(c.cod)} · D${c.dist}</span></span><span class="nota">${esc(c.pastor)}</span>
<span style="display:flex;justify-content:space-between;align-items:end;gap:8px"><span><b style="font-size:22px">${eur0(e.t)}</b><br><small class="nota">${e.n} envíos · ${d==null?'sin media':`${d>0?'+':''}${d} % vs media`}</small></span>${spark(e.hist,100,34)}</span>${saludH(e.salud)}</button>`}).join('')}</div>`
:`<div class="card scroll"><p class="nota" style="margin:0 0 8px">Donativos de cada mes de 2026 (libro diario real), relativos al mayor importe de la congregación. Más oscuro, más alto.</p><table class="heat"><thead><tr><th style="text-align:left">Congregación</th>${M3.slice(0,11).map(m=>`<th>${m}</th>`).join('')}<th class="n">Total</th></tr></thead><tbody>
${L.slice(0,lim).map(({c,e})=>{const m=Math.max(1,...e.hist);return `<tr class="cl" data-c="${esc(c.cod)}"><td style="white-space:nowrap;padding-right:10px">${esc(c.nombre)} <span class="nota">D${c.dist}</span></td>${e.hist.map((v,i)=>{const l=v?Math.max(1,Math.ceil(6*v/m)):0;return `<td class="c" title="${esc(c.nombre)} · ${M3[i]}: ${eur0(v)}" style="background:${l?`var(--h${l})`:'var(--soft)'}"></td>`}).join('')}<td class="n" style="padding-left:10px">${eur0(e.hist.reduce((a,b)=>a+b,0))}</td></tr>`}).join('')}</tbody></table>`}
${L.length>lim?`<button class="btn mas" id="cmas">Ver ${Math.min(120,L.length-lim)} más</button>`:''}</div>`;
 const up=id=>{FC={...FC,q:$('#cq').value,dist:$('#fd').value,ord:$('#cord').value,lim:120};repinta(V.congregaciones,id)};
 $('#cq').oninput=()=>up('cq');$('#fd').onchange=()=>up();$('#cord').onchange=()=>{FC.dir=1;up()};
 $$('[data-sg]').forEach(b=>b.onclick=()=>{FC.seg=b.dataset.sg;FC.lim=120;repinta(V.congregaciones)});
 $$('[data-vi]').forEach(b=>b.onclick=()=>{FC.vista=b.dataset.vi;repinta(V.congregaciones)});
 $$('th[data-ord]').forEach(t=>t.onclick=()=>{FC.dir=FC.ord===t.dataset.ord?-FC.dir:1;FC.ord=t.dataset.ord;repinta(V.congregaciones)});
 const cm=$('#cmas');if(cm)cm.onclick=()=>{FC.lim=lim+120;repinta(V.congregaciones)};
 $('#esc').onclick=()=>componer({aud:'cong',cods:L.map(x=>x.c.cod)});
 $$('[data-c]').forEach(tr=>tr.onclick=()=>ficha(tr.dataset.c))};
function ficha(cod){const c=BYC[cod],e=estC()[cod],H=D.filter(o=>o.c===cod),M=H.filter(o=>o.f.getMonth()+1===MES&&o.f.getFullYear()===ANIO),ci=LIBRO.idx[cod];
 const tpv=Array(11).fill(0),otr=Array(11).fill(0),gr={};for(const r of LIBRO.porC[ci]||[]){(r[3]?tpv:otr)[r[0]-1]+=r[4];gr[r[2]]=(gr[r[2]]||0)+r[4]}
 const t26=e.hist.reduce((a,b)=>a+b,0),us=USERS.filter(u=>u.cods.includes(cod));
 const v=document.createElement('div');v.className='velo lado';v.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="${esc(c.nombre)}"><div class="modal-cab"><div><p class="nota" style="margin:0">${esc(c.cod)} · Distrito ${esc(c.dist)}</p><h2 style="font-size:24px">${esc(c.nombre)}</h2>
<p class="nota" style="margin:2px 0 0">${esc(c.pastor)} · ${esc(c.lic||'sin licencia')} · usuario ${esc(c.usuario)}</p><div style="margin-top:6px">${saludH(e.salud)}</div></div><button class="btn sm" data-x>Cerrar</button></div>
<div class="kpis" style="grid-template-columns:repeat(4,1fr)"><div class="kpi"><span>${cap(MESES[MES-1])}</span><b>${eur0(e.t)}</b><small>${e.n} envíos</small></div><div class="kpi"><span>Media 2026</span><b>${eur0(e.media)}</b><small>al mes (ene–oct)</small></div><div class="kpi"><span>Total 2026</span><b>${eur0(t26)}</b><small>libro diario</small></div><div class="kpi"><span>Último envío</span><b>${e.dias==null?'—':e.dias===0?'hoy':e.dias+' d'}</b><small>${e.ult?fd(e.ult):'sin envíos'}</small></div></div>
<section class="card" style="box-shadow:none"><div class="ch"><h2>Donativos 2026 por mes</h2><p class="nota">libro diario</p></div><div class="fig" id="gf"></div><div class="ley"><span><i style="background:var(--m-tpv)"></i>TPV <em>${eur0(tpv.reduce((a,b)=>a+b,0))}</em></span><span><i style="background:var(--m-ef)"></i>Cajero, Bizum y otros <em>${eur0(otr.reduce((a,b)=>a+b,0))}</em></span></div></section>
<div class="g2" style="grid-template-columns:1fr 1fr;margin-top:16px"><section><h3 style="margin-bottom:6px">Conceptos 2026</h3>${hbars(Object.entries(gr).map(([g,v])=>[LIBRO.grupos[g],v]).sort((a,b)=>b[1]-a[1]).slice(0,7),{tot:t26})}</section>
<section><h3 style="margin-bottom:6px">Usuarios</h3>${us.map(u=>`<div class="rl"><span>${esc(u.n)}<small>${esc(u.u)} · ${esc(u.rol)}</small></span><span class="nota">${hace(u.acc)}</span></div>`).join('')||'<p class="nota">Sin usuarios.</p>'}
<h3 style="margin:14px 0 6px">Datáfonos</h3><p class="nota" style="margin:0">${c.tpv.map(t=>esc(t)+' · '+esc(c.tpvCta?.[t]||'')).join('<br>')||'Ninguno'}</p></section></div>
<h3 style="margin:18px 0 6px">Envíos de ${MESES[MES-1]}</h3><div class="scroll"><table><thead><tr><th>Nº</th><th>Fecha</th><th>Método</th><th class="n">Total</th><th>Estado</th></tr></thead><tbody>${M.map(o=>`<tr class="cl" data-id="${esc(o.id)}"><td>${esc(o.id)}</td><td>${fd(o.f)}</td><td>${metN(o)}</td><td class="n">${eur(o.tot)}</td><td>${pill(o)}</td></tr>`).join('')||'<tr><td colspan="5" class="nota">Sin envíos este mes.</td></tr>'}</tbody></table></div>
<div class="acciones"><button class="btn pri" id="fesc">Escribir mensaje</button><button class="btn" id="fform">Ver sus formularios</button><button class="btn" id="ften">Ver en Tendencias</button><button class="btn" id="frev">Revisión 2026</button><button class="btn" id="fah">Ahorro</button></div></div>`;
 document.body.appendChild(v);const cerrar=()=>{v.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',k);v.onclick=e=>{if(e.target===v)cerrar()};v.querySelector('[data-x]').onclick=cerrar;
 barras(v.querySelector('#gf'),M3.slice(0,11),[{n:'TPV',c:'var(--m-tpv)',v:tpv},{n:'Cajero, Bizum y otros',c:'var(--m-ef)',v:otr}],{H:200,full:MESES.slice(0,11).map(cap)});
 v.querySelectorAll('tbody tr[data-id]').forEach(tr=>tr.onclick=()=>{cerrar();detalle(tr.dataset.id)});
 v.querySelector('#fesc').onclick=()=>{cerrar();componer({aud:'cong',cods:[cod]})};
 v.querySelector('#fform').onclick=()=>{cerrar();F={...F,q:c.nombre,dist:'',met:'',est:''};location.hash='formularios';V.formularios()};
 v.querySelector('#ften').onclick=()=>{cerrar();FT={...FT,cong:cod,dist:''};location.hash='tendencias';V.tendencias()};
 v.querySelector('#frev').onclick=()=>{cerrar();fichaRev(cod)};
 v.querySelector('#fah').onclick=()=>{cerrar();fichaAhorroCod(cod)};
 v.querySelector('[data-x]').focus()}

// ── Tendencias (libro diario real 2026) ─────────────────────────
function aggT(excl){const f=FT,out=[];for(const r of LIBRO.r){const c=CONGS[r[1]];if(!c)continue;
 if(excl!=='mes'&&(r[0]<f.m1||r[0]>f.m2))continue;if(excl!=='dist'&&f.dist&&c.dist!=f.dist)continue;if(excl!=='cong'&&f.cong&&c.cod!==f.cong)continue;
 if(excl!=='grupo'&&f.grupo!==''&&r[2]!=f.grupo)continue;if(excl!=='met'&&f.met!==''&&r[3]!=f.met)continue;out.push(r)}return out}
V.tendencias=()=>{const f=FT,R0=aggT(),meses=M3.slice(0,11);
 const tot=R0.reduce((s,r)=>s+r[4],0),nM=f.m2-f.m1+1,tpv=R0.filter(r=>r[3]).reduce((s,r)=>s+r[4],0),congs=new Set(R0.filter(r=>r[4]>0).map(r=>r[1]));
 const RM=aggT('mes'),serT=Array(11).fill(0),serO=Array(11).fill(0);RM.forEach(r=>(r[3]?serT:serO)[r[0]-1]+=r[4]);
 const mt=i=>serT[i]+serO[i],ult=Math.min(f.m2,10),var1=mt(ult-2)?Math.round(100*(mt(ult-1)-mt(ult-2))/mt(ult-2)):null;
 const RG=aggT('grupo'),gs={};RG.forEach(r=>gs[r[2]]=(gs[r[2]]||0)+r[4]);const gL=Object.entries(gs).map(([g,v])=>[LIBRO.grupos[g],v,g]).sort((a,b)=>b[1]-a[1]);
 const RD=aggT('dist'),ds={};RD.forEach(r=>{const d=CONGS[r[1]].dist;ds[d]=(ds[d]||0)+r[4]});const dL=Object.entries(ds).map(([d,v])=>['Distrito '+d,v,d]).sort((a,b)=>b[1]-a[1]);
 const cs={},csm={};R0.forEach(r=>{cs[r[1]]=(cs[r[1]]||0)+r[4];(csm[r[1]]??=Array(11).fill(0))[r[0]-1]+=r[4]});const cL=Object.entries(cs).sort((a,b)=>b[1]-a[1]).slice(0,15);
 const activos=[f.dist&&['dist','Distrito '+f.dist],f.cong&&['cong',nomC(f.cong)],f.grupo!==''&&['grupo',LIBRO.grupos[f.grupo]],f.met!==''&&['met',f.met==1?'Solo TPV':'Sin TPV'],(f.m1!==1||f.m2!==11)&&['mes',`${M3[f.m1-1]}–${M3[f.m2-1]}`]].filter(Boolean);
 $('#v').innerHTML=`<div class="tit"><div><h1>Tendencias 2026</h1><p class="lead">Donativos de las congregaciones en el libro diario real, de enero al 25 de noviembre. Pulsa una barra, un concepto o un distrito para filtrar.</p></div></div>
<div class="barra">${selDist(f.dist,'td')}<div class="bus" style="flex:1 1 220px"><input class="in" id="tc" list="tcl" placeholder="Congregación (todas)" value="${esc(f.cong?nomC(f.cong)+' · '+f.cong:'')}" style="padding-left:12px" autocomplete="off"><datalist id="tcl">${CONGS.map(c=>`<option value="${esc(c.nombre+' · '+c.cod)}">`).join('')}</datalist></div>
<select class="in" id="tg" aria-label="Concepto"><option value="">Todos los conceptos</option>${LIBRO.grupos.map((g,i)=>`<option value="${i}" ${String(f.grupo)===String(i)?'selected':''}>${esc(g)}</option>`).join('')}</select>
<select class="in" id="tm" aria-label="Método"><option value="">TPV y resto</option><option value="1" ${f.met==1?'selected':''}>Solo TPV</option><option value="0" ${f.met==='0'||f.met===0?'selected':''}>Sin TPV</option></select>
<select class="in" id="t1" aria-label="Desde">${meses.map((m,i)=>`<option value="${i+1}" ${f.m1===i+1?'selected':''}>Desde ${m}</option>`).join('')}</select><select class="in" id="t2" aria-label="Hasta">${meses.map((m,i)=>`<option value="${i+1}" ${f.m2===i+1?'selected':''}>Hasta ${m}</option>`).join('')}</select></div>
${activos.length?`<div class="chips">${activos.map(([k,n])=>`<button class="chip" aria-pressed="true" data-qt="${k}">${esc(n)} ✕</button>`).join('')}<button class="lnk" id="tlim">Quitar todos</button></div>`:''}
<div class="kpis"><div class="kpi"><span>Total del periodo</span><b>${eur0(tot)}</b><small>${M3[f.m1-1]}–${M3[f.m2-1]}${f.m2===11?' (nov. hasta el 25)':''}</small></div><div class="kpi"><span>Media mensual</span><b>${eur0(tot/nM)}</b><small>${nM} meses</small></div>
<div class="kpi"><span>${M3[ult-1]} frente a ${M3[ult-2]||''}</span><b class="${var1>0?'up':var1<0?'down':''}" style="color:${var1>0?'var(--ok)':var1<0?'var(--bad)':'inherit'}">${var1==null?'—':(var1>0?'+':'')+var1+' %'}</b><small>último mes completo</small></div>
<div class="kpi"><span>Por TPV</span><b>${pct(tpv,tot)} %</b><small>${eur0(tpv)}</small></div><div class="kpi"><span>Congregaciones que aportan</span><b>${congs.size}</b><small>media ${eur0(congs.size?tot/congs.size/nM:0)} al mes</small></div></div>
<section class="card"><div class="ch"><h2>Cada mes</h2><p class="nota">pulsa un mes para verlo solo</p></div><div class="fig" id="gt"></div><div class="ley"><span><i style="background:var(--m-tpv)"></i>TPV</span><span><i style="background:var(--m-ef)"></i>Cajero, Bizum y otros</span></div></section>
<div class="g3" style="margin-top:16px"><section class="card"><div class="ch"><h2>Conceptos</h2></div>${hbars(gL.slice(0,10),{attr:'data-tg'})}</section>
<section class="card"><div class="ch"><h2>Distritos</h2></div>${hbars(dL,{attr:'data-td'})}</section>
<section class="card"><div class="ch"><h2>Mayores aportes</h2></div><table><tbody>${cL.map(([ci,v])=>{const c=CONGS[ci];return `<tr class="cl" data-tf="${esc(c.cod)}"><td style="padding-left:0">${esc(c.nombre)}<br><small class="nota">D${c.dist} · ${pct(v,tot)} %</small></td><td>${spark(csm[ci],70,22)}</td><td class="n">${eur0(v)}</td></tr>`}).join('')}</tbody></table></section></div>`;
 barras($('#gt'),meses,[{n:'TPV',c:'var(--m-tpv)',v:serT},{n:'Cajero, Bizum y otros',c:'var(--m-ef)',v:serO}],{H:250,full:MESES.slice(0,11).map(cap),onClick:i=>{FT={...FT,m1:i+1,m2:i+1};repinta(V.tendencias)}});
 const up=()=>{const t=$('#tc').value,cc=CONGS.find(c=>t&&(c.nombre+' · '+c.cod===t||c.cod.toLowerCase()===t.trim().toLowerCase()));
  FT={...FT,dist:$('#td').value,cong:cc?cc.cod:'',grupo:$('#tg').value,met:$('#tm').value,m1:+$('#t1').value,m2:Math.max(+$('#t1').value,+$('#t2').value)};repinta(V.tendencias)};
 ['#td','#tg','#tm','#t1','#t2'].forEach(s=>$(s).onchange=up);$('#tc').onchange=up;
 $$('[data-tg]').forEach(b=>b.onclick=()=>{FT={...FT,grupo:b.dataset.tg};repinta(V.tendencias)});$$('[data-td]').forEach(b=>b.onclick=()=>{FT={...FT,dist:b.dataset.td};repinta(V.tendencias)});
 $$('[data-tf]').forEach(b=>b.onclick=()=>ficha(b.dataset.tf));
 $$('[data-qt]').forEach(b=>b.onclick=()=>{const k=b.dataset.qt;FT=k==='mes'?{...FT,m1:1,m2:11}:{...FT,[k]:''};repinta(V.tendencias)});
 const tl=$('#tlim');if(tl)tl.onclick=()=>{FT={dist:'',cong:'',grupo:'',met:'',m1:1,m2:11};repinta(V.tendencias)}};

function filasLibro(L){const rows=[];for(const o of L){const c=BYC[o.c],cli=o.met==='tpv'?o.tpv:o.t==='die'?(c.lic||'').replace(/^(MC|MPFM)/,'$1-'):o.c.toLowerCase();
 const base=(conc,v,desc='')=>rows.push(['',fd(o.f)+'/2026','DONATIVO',cli,'CONG. '+(c.nombreLibro||c.nombre).replace(/^CONG\.\s*/,''),conc,desc,c.dist,o.met==='biz'?(o.biz?.[0]?.n||c.pastorLibro):c.pastorLibro,'','',r2(v).toFixed(2).replace('.',','),'',o.cta,o.id]);
 for(const[k,v]of Object.entries(o.L)){if(k==='DI'){const a=r2(v*.9);base(c.lic?.startsWith('MPFM')?'APORTE DIEZMOS MPFM':'APORTE DE DIEZMOS MINISTROS',a);base('APORTE DIEZMO DE DIEZMO',r2(v-a))}
  else base(LIB[k],v,k==='DC'?'DEUDA CONGREGACION':k==='DP'?'DEUDA PERSONAL':['PDM','VP','CF'].includes(k)?C[k].toUpperCase():'')}}return rows}
V.lectura=()=>{$('#v').innerHTML=`<h1>Probar la lectura del justificante</h1><p class="lead">Sube una foto real de un recibo de cajero, un cierre de TPV o una captura de Bizum. Claude la lee y la compara con el importe que indiques. Así probamos la opción B antes de decidir.</p>
<div class="dos"><form class="card" id="fl" style="display:grid;gap:10px"><label class="nota" for="lf">Justificante</label><input class="in" id="lf" type="file" accept="image/*" required>
<label class="nota" for="lt">Tipo</label><select class="in" id="lt"><option value="cajero">Recibo de cajero</option><option value="tpv">Cierre de TPV</option><option value="bizum">Bizum</option></select>
<label class="nota" for="li">Importe del desglose (opcional)</label><input class="in" id="li" inputmode="decimal" placeholder="185,50">
<label class="nota" for="lc">Concepto esperado (opcional)</label><input class="in" id="lc" placeholder="Donativos i137"><button class="btn pri">Leer con Claude</button></form>
<section class="card" id="lr"><h2>Resultado</h2><p class="nota">Aún no has leído ningún justificante.</p></section></div>`;
 $('#fl').onsubmit=async e=>{e.preventDefault();const f=$('#lf').files[0],out=$('#lr');if(!f)return;out.innerHTML='<h2>Resultado</h2><p>Leyendo…</p>';
  try{const j=await leerIA(f,$('#lt').value);if(!j.disponible){out.innerHTML='<h2>Resultado</h2><p class="nota">La lectura con Claude necesita la clave <code>ANTHROPIC_KEY</code> en el servicio «Tesorería IPUE» (lectura A). Mientras no esté, las congregaciones usan la lectura en el móvil.</p>';return}
   const exp=parseFloat(($('#li').value||'').replace(/\./g,'').replace(',','.')),ce=$('#lc').value.trim();
   const filas=[['Legible',j.legible?'Sí':'No'],['Importe',j.importe!=null?eur(j.importe):'—'],['Fecha',[j.fecha,j.hora].filter(Boolean).join(' ')||'—'],['Concepto',j.concepto||'—'],['Cuenta',j.cuenta_destino||'—'],['Terminal',j.terminal||'—'],['Ordenante',j.ordenante||'—'],['Observaciones',j.observaciones||'—']];
   const ck=[];if(isFinite(exp))ck.push(r2(exp)===r2(+j.importe||0)?['ok',`Coincide con el desglose (${eur(exp)}).`]:['no',`El desglose dice ${eur(exp)} y el justificante ${j.importe!=null?eur(j.importe):'no muestra importe'}.`]);
   if(ce)ck.push(String(j.concepto||'').toUpperCase().replace(/\s+/g,' ').includes(ce.toUpperCase())?['ok','El concepto coincide.']:['no',`El concepto leído no es «${ce}».`]);
   out.innerHTML=`<h2>Resultado</h2>${filas.map(([k,v])=>`<div class="rl"><span>${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}<div style="margin-top:10px">${ck.map(([k,t])=>`<div class="chk ${k}"><b>${k==='ok'?'✓':'✕'}</b><span>${esc(t)}</span></div>`).join('')}</div>`}
  catch(err){out.innerHTML=`<h2>Resultado</h2><p class="nota">No se pudo leer: ${esc(err?.message||err?.code||'error')}.</p>`}}};


// ── Exportar al libro (con búsqueda y filtros) ──────────────────
V.exportar=()=>{const f=FE,q=norm(f.q),est=f.est==='pend'?['conciliado']:f.est==='exp'?['exportado']:['conciliado','exportado'];
 const envs=mesD().filter(o=>est.includes(o.est)&&(!f.dist||BYC[o.c]?.dist==f.dist)&&(!f.met||o.met===f.met)&&(!f.d1||o.f>=new Date(f.d1+'T00:00'))&&(!f.d2||o.f<=new Date(f.d2+'T23:59'))&&(!q||norm(o.id+' '+nomC(o.c)+' '+o.c).includes(q)||Object.keys(o.L).some(k=>norm(C[k]+' '+LIB[k]).includes(q))));
 let rows=filasLibro(envs);if(f.lib)rows=rows.filter(r=>r[5]===f.lib);
 const L=f.lib?envs.filter(o=>rows.some(r=>r[14]===o.id)):envs,tot=rows.reduce((s,r)=>s+parseFloat(String(r[11]).replace(',','.')),0);
 const libs=[...new Set(Object.values(LIB).concat(['APORTE DE DIEZMOS MINISTROS','APORTE DIEZMOS MPFM','APORTE DIEZMO DE DIEZMO']))].sort();
 const alq={};mesD().filter(o=>o.L.AL&&(!f.dist||BYC[o.c]?.dist==f.dist)&&(!q||norm(nomC(o.c)+' '+o.c).includes(q))).sort((a,b)=>a.f-b.f).forEach(o=>{alq[o.c]??=o});
 const H=['Nº Mov.','FECHA','TIPO MOVIMIENTO','CLIENTE/PROVEEDOR','CONGREGACION','CONCEPTO PRESUPUESTO','DESCRIPCIÓN','DISTRITO','BENEFICIARIO/ORDENANTE','RECIBO','SALIDA','ENTRADA','SALDO','CUENTA'],lim=f.lim||80;
 $('#v').innerHTML=`<div class="tit"><div><h1>Exportar al libro diario</h1><p class="lead">${L.length} envíos → ${rows.length} filas con las columnas de la hoja «Mayor» · ${eur(tot)}</p></div>
<div class="acciones" style="margin:0"><button class="btn pri" id="cp" ${rows.length?'':'disabled'}>Copiar ${rows.length} filas para Excel</button>${f.est==='pend'?`<button class="btn" id="mk" ${L.length?'':'disabled'}>Marcar ${L.length} como exportados</button>`:''}</div></div>
<div class="chips">${[['pend','Conciliados sin exportar'],['exp','Ya exportados'],['todos','Todos']].map(([k,n])=>`<button class="chip" data-xe="${k}" aria-pressed="${f.est===k}">${n}</button>`).join('')}</div>
<div class="barra">${busc('xq',f.q,'Buscar congregación, nº o concepto')}${selDist(f.dist,'xd')}
<select class="in" id="xm" aria-label="Método"><option value="">Todos los métodos</option>${[['ef','Cajero'],['tpv','TPV'],['biz','Bizum']].map(([k,n])=>`<option value="${k}" ${f.met===k?'selected':''}>${n}</option>`).join('')}</select>
<select class="in" id="xl" aria-label="Concepto del libro" style="max-width:280px"><option value="">Todos los conceptos del libro</option>${libs.map(l=>`<option ${f.lib===l?'selected':''}>${esc(l)}</option>`).join('')}</select>
<input class="in" type="date" id="x1" value="${esc(f.d1)}" aria-label="Desde" min="${ANIO}-${String(MES).padStart(2,'0')}-01" max="${ANIO}-${String(MES).padStart(2,'0')}-31"><input class="in" type="date" id="x2" value="${esc(f.d2)}" aria-label="Hasta" min="${ANIO}-${String(MES).padStart(2,'0')}-01" max="${ANIO}-${String(MES).padStart(2,'0')}-31">
${f.q||f.dist||f.met||f.lib||f.d1||f.d2?'<button class="lnk" id="xlim">Quitar filtros</button>':''}</div>
<p class="nota" style="margin:0 0 10px">Copia y pega en Excel a partir de la columna A. Diezmos: 90 % a Aporte de Diezmos Ministros o MPFM según la licencia y 10 % a Diezmo de Diezmo. Cuenta propuesta según el método y el banco: revisarla al pegar.</p>
<div class="card scroll"><table><thead><tr>${H.slice(1,12).concat(['CUENTA','ENVÍO']).map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.slice(0,lim).map(r=>`<tr>${r.slice(1,12).concat([r[13],r[14]]).map((v,i)=>`<td class="${i===10?'n':''}">${esc(v)}</td>`).join('')}</tr>`).join('')||'<tr><td colspan="13" class="nota">No hay filas con estos filtros.</td></tr>'}</tbody></table>
${rows.length>lim?`<button class="btn mas" id="xmas">Ver ${Math.min(80,rows.length-lim)} filas más</button> <span class="nota">Se copian todas (${rows.length}).</span>`:''}</div>
<section class="card" style="margin-top:16px"><div class="ch"><h2>Partida de IRPF pendiente (${Object.keys(alq).length})</h2><p class="nota">primer alquiler del mes de cada congregación</p></div>
${Object.values(alq).map(o=>`<div class="rl"><span>${esc(nomC(o.c))} (${esc(o.c)})<small>${esc(o.id)} · ${fd(o.f)}</small></span><span>${eur(o.L.AL)}</span></div>`).join('')||'<p class="nota">Ninguna con estos filtros.</p>'}</section>`;
 const up=id=>{FE={...FE,q:$('#xq').value,dist:$('#xd').value,met:$('#xm').value,lib:$('#xl').value,d1:$('#x1').value,d2:$('#x2').value,lim:80};repinta(V.exportar,id)};
 $('#xq').oninput=()=>up('xq');['#xd','#xm','#xl','#x1','#x2'].forEach(s=>$(s).onchange=()=>up());
 $$('[data-xe]').forEach(b=>b.onclick=()=>{FE={...FE,est:b.dataset.xe,lim:80};repinta(V.exportar)});
 const xl=$('#xlim');if(xl)xl.onclick=()=>{FE={...FE,q:'',dist:'',met:'',lib:'',d1:'',d2:''};repinta(V.exportar)};
 const xm=$('#xmas');if(xm)xm.onclick=()=>{FE.lim=lim+80;repinta(V.exportar)};
 $('#cp').onclick=async()=>{const ok=await copiar(rows.map(r=>r.slice(0,14).join('\t')).join('\n'));toast(ok?`Copiadas ${rows.length} filas: pégalas en Excel`:'No se pudo copiar')};
 const mk=$('#mk');if(mk)mk.onclick=async()=>{mk.disabled=true;let n=0;for(const o of L){if(!await guardar(()=>escribir('Envíos',o.fila,{'Estado':'Exportado','Exportado':new Date()})))break;o.est='exportado';n++;if(n%10===0)toast(`Marcando… ${n} de ${L.length}`)}ESTC=null;toast(n+' envíos marcados como exportados');repinta(V.exportar)}};

// ── Usuarios (con búsqueda y segmentos) ─────────────────────────
const usuarioDe=n=>{const p=norm(n).replace(/[^a-z ]/g,'').split(' ').filter(x=>x&&!['de','del','la','las','los','y'].includes(x));return p.length>2?p[0]+'.'+p[p.length-2]:p[0]+'.'+(p[1]||'')};
const SEGU={'':'Todos',nunca:'Nunca han entrado',mes:'Entraron este mes',v30:'Más de 30 días sin entrar',sincorreo:'Sin correo',fijado:'Usuario fijado',panel:'Alta desde el panel',varias:'Con varias congregaciones'};
const enSegU=(u,s)=>!s||(s==='nunca'?!u.acc:s==='mes'?u.acc&&u.acc.getMonth()===HOY.getMonth():s==='v30'?u.acc&&(HOY-u.acc)>30*864e5:s==='sincorreo'?!u.correo:s==='fijado'?u.fijado:s==='panel'?u.origen==='Panel':s==='varias'?u.cods.length>1:true);
V.usuarios=()=>{const f=FU,q=norm(f.q),base=USERS.filter(u=>(!q||norm(u.u+' '+u.n+' '+u.correo+' '+u.cods.join(' ')+' '+u.cods.map(nomC).join(' ')).includes(q))&&(!f.rol||u.rol===f.rol)&&(!f.est||(f.est==='si'?u.activo:!u.activo))&&(!f.dist||u.cods.some(c=>BYC[c]?.dist==f.dist)));
 const L=base.filter(u=>enSegU(u,f.seg)).sort((a,b)=>a.rol.localeCompare(b.rol)||a.n.localeCompare(b.n,'es')),k=r=>USERS.filter(u=>u.rol===r).length;
 $('#v').innerHTML=`<div class="tit"><div><h1>Usuarios</h1><p class="lead">Usuario nombre.primerapellido; la contraseña es la de pastor o de recaudador de la congregación en FileMaker. Los cambios de usuario quedan fijados.</p></div>
<div class="acciones" style="margin:0"><button class="btn" id="ucsv">Descargar (CSV)</button><button class="btn pri" id="uadd">Añadir recaudador</button></div></div>
<div class="kpis"><div class="kpi"><span>Usuarios</span><b>${USERS.length}</b><small>${USERS.filter(u=>u.activo).length} activos</small></div><div class="kpi"><span>Pastores</span><b>${k('Pastor')}</b><small>de FileMaker</small></div><div class="kpi"><span>Recaudadores locales</span><b>${k('Recaudador local')}</b><small>${USERS.filter(u=>u.rol==='Recaudador local'&&u.origen==='Panel').length} dados de alta aquí</small></div>
<div class="kpi a"><span>Nunca han entrado</span><b>${USERS.filter(u=>!u.acc).length}</b><small>${USERS.filter(u=>u.acc&&(HOY-u.acc)>30*864e5).length} llevan más de 30 días</small></div><div class="kpi"><span>Sin correo</span><b>${USERS.filter(u=>!u.correo).length}</b><small>no recibirán resguardos</small></div></div>
<div class="chips">${Object.entries(SEGU).map(([s,n])=>`<button class="chip" data-us="${s}" aria-pressed="${f.seg===s}">${n} <em>${base.filter(u=>enSegU(u,s)).length}</em></button>`).join('')}</div>
<div class="barra">${busc('uq',f.q,'Buscar usuario, nombre, correo o congregación')}
<select class="in" id="ur" aria-label="Rol"><option value="">Todos los roles</option>${['Pastor','Recaudador local','Gestor'].map(r=>`<option ${f.rol===r?'selected':''}>${r}</option>`).join('')}</select>
<select class="in" id="ue" aria-label="Estado"><option value="">Activos e inactivos</option><option value="si" ${f.est==='si'?'selected':''}>Solo activos</option><option value="no" ${f.est==='no'?'selected':''}>Solo inactivos</option></select>${selDist(f.dist,'ud')}
<span class="nota">${L.length} usuarios</span></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Congregación</th><th>D.</th><th>Correo</th><th>Último acceso</th><th>Origen</th><th>Activo</th></tr></thead><tbody>
${L.slice(0,f.lim).map((u,i)=>`<tr><td><input class="in" data-u="${esc(u.u)}" value="${esc(u.u)}" aria-label="Usuario de ${esc(u.n)}" style="width:190px;min-height:34px"></td><td>${esc(u.n)}${u.fijado?' <span class="pill p-ex">fijado</span>':''}</td><td><span class="pill ${u.rol==='Pastor'?'p-re':u.rol==='Gestor'?'p-ok':'p-fp'}">${esc(u.rol)}</span></td>
<td>${u.cods.map(c=>`<button class="lnk" data-fc="${esc(c)}">${esc(nomC(c))}</button>`).join(', ')||'<span class="nota">Panel</span>'}</td><td>${[...new Set(u.cods.map(c=>BYC[c]?.dist))].join(', ')}</td><td>${u.correo?esc(u.correo):'<span class="pill p-fp">sin correo</span>'}</td><td>${u.acc?hace(u.acc):'<span class="nota">nunca</span>'}</td><td><span class="nota">${esc(u.origen)}</span></td>
<td><button class="btn sm ${u.activo?'':'bad'}" data-act="${esc(u.u)}" aria-pressed="${u.activo}">${u.activo?'Sí':'No'}</button></td></tr>`).join('')}</tbody></table>
${L.length>f.lim?`<button class="btn mas" id="umas">Ver ${Math.min(100,L.length-f.lim)} más</button>`:''}</div>`;
 const up=id=>{FU={...FU,q:$('#uq').value,rol:$('#ur').value,est:$('#ue').value,dist:$('#ud').value,lim:100};repinta(V.usuarios,id)};
 $('#uq').oninput=()=>up('uq');['#ur','#ue','#ud'].forEach(s=>$(s).onchange=()=>up());$$('[data-us]').forEach(b=>b.onclick=()=>{FU={...FU,seg:b.dataset.us};repinta(V.usuarios)});
 const um=$('#umas');if(um)um.onclick=()=>{FU.lim+=100;repinta(V.usuarios)};
 $$('[data-fc]').forEach(b=>b.onclick=()=>ficha(b.dataset.fc));
 $$('[data-act]').forEach(b=>b.onclick=async()=>{const u=USERS.find(x=>x.u===b.dataset.act),v=!u.activo;b.disabled=true;if(await guardar(async()=>{for(const f of u.filas)await escribir('Usuarios',f,{'Activo':v?'Sí':'No'})},`${u.u}: ${v?'activado':'desactivado'}`))u.activo=v;repinta(V.usuarios)});
 $$('[data-u]').forEach(i=>i.onchange=async()=>{const v=i.value.trim().toLowerCase();if(!/^[a-zñ]+\.[a-zñ]+\d*$/.test(v)){toast('Formato: nombre.primerapellido');i.value=i.dataset.u;return}
  if(USERS.some(u=>u.u===v)){toast('Ese usuario ya existe');i.value=i.dataset.u;return}const u=USERS.find(x=>x.u===i.dataset.u);if(!await guardar(async()=>{for(const f of u.filas)await escribir('Usuarios',f,{'Usuario':v,'Usuario fijado':'Sí'})},'Usuario cambiado a '+v+' (queda fijado)')){i.value=i.dataset.u;return}u.u=v;u.fijado=true;CONGS.filter(c=>c.usuario===i.dataset.u).forEach(c=>c.usuario=v);repinta(V.usuarios)});
 $('#ucsv').onclick=()=>{const t=[['Usuario','Nombre','Rol','Congregaciones','Correo','Último acceso','Origen','Activo']].concat(L.map(u=>[u.u,u.n,u.rol,u.cods.join(' '),u.correo,u.acc?u.acc.toISOString().slice(0,10):'',u.origen,u.activo?'Sí':'No'])).map(r=>r.map(x=>/[;"\n]/.test(x)?`"${String(x).replace(/"/g,'""')}"`:x).join(';')).join('\r\n');
  guardarArchivo('usuarios-tesoreria.csv','\ufeff'+t)};
 $('#uadd').onclick=altaRecaudador};
// Descarga de archivos (CSV y PDF) con un enlace normal.
const leerIA=(f,tipo)=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=()=>ko(new Error('No se pudo leer el archivo.'));r.readAsDataURL(f)}).then(b=>PANEL.api('panel.leerImagen',{tipo:f.type,datos:b,metodo:{cajero:'ef',tpv:'tpv',bizum:'biz'}[tipo]||'ef'})).then(j=>Object.assign(j,{cuenta_destino:j.cuenta_destino||j.cuenta}));
async function guardarArchivo(nombre,texto){let dl=null;try{dl=typeof claude!=='undefined'?await claude.use('downloads'):null}catch(e){}
 if(dl){try{await dl.save({filename:nombre,data:new Blob([texto],{type:'text/csv'})});toast('Archivo guardado')}catch(e){toast(e?.code==='declined'?'Descarga cancelada':'No se pudo guardar el archivo')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([texto],{type:'text/csv;charset=utf-8'}));a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500)}
function altaRecaudador(){const m=modal(`<div class="modal-cab"><h2>Añadir recaudador local</h2><button class="btn sm" data-cerrar>Cerrar</button></div><form id="fa" style="display:grid;gap:4px">
<label class="lab" for="an">Nombre y apellidos</label><input class="in" id="an" required>
<label class="lab" for="ac">Congregación</label><input class="in" id="ac" list="acl" required placeholder="Nombre o código"><datalist id="acl">${CONGS.map(c=>`<option value="${esc(c.nombre+' · '+c.cod)}">`).join('')}</datalist>
<label class="lab" for="au">Usuario</label><input class="in" id="au" required pattern="[a-zñ]+\\.[a-zñ]+\\d*" placeholder="nombre.primerapellido">
<label class="lab" for="ae">Correo</label><input class="in" id="ae" type="email">
<p class="nota">Recibirá la «Contraseña Recaudador» de su congregación en menos de diez minutos. Si FileMaker ya tiene su nombramiento, se cargará solo esta noche.</p>
<div class="acciones"><button class="btn pri">Añadir</button></div></form>`);
 const q=s=>m.v.querySelector(s);q('#an').oninput=()=>{if(!q('#au').dataset.toc)q('#au').value=usuarioDe(q('#an').value)};q('#au').oninput=()=>q('#au').dataset.toc=1;
 q('#fa').onsubmit=async e=>{e.preventDefault();const c=CONGS.find(x=>q('#ac').value===x.nombre+' · '+x.cod||q('#ac').value.trim().toLowerCase()===x.cod.toLowerCase());if(!c){toast('Elige una congregación de la lista');return}
  const u=q('#au').value.trim().toLowerCase();if(USERS.some(x=>x.u===u)){toast('Ese usuario ya existe');return}
  if(!await guardar(()=>anadir('Usuarios',[{'Usuario':u,'Nombre':q('#an').value.trim(),'Rol':'Recaudador local','Congregación':c.cod,'Correo':q('#ae').value.trim(),'Activo':'Sí','Origen':'Panel','Usuario fijado':'No'}]),'Recaudador añadido: '+u))return;await refrescar();m.cerrar();FU={...FU,q:'',seg:'',rol:''};V.usuarios()}}

// ── Arranque ────────────────────────────────────────────────────
function prepLibro(l){l.idx={};l.cods.forEach((c,i)=>l.idx[c]=i);const ci=Object.fromEntries(CONGS.map((c,i)=>[c.cod,i]));
 l.r=l.r.map(r=>[r[0],ci[l.cods[r[1]]]??-1,r[2],r[3],r[4]]).filter(r=>r[1]>=0);l.idx={};CONGS.forEach((c,i)=>l.idx[c.cod]=i);l.porC=[];l.r.forEach(r=>(l.porC[r[1]]??=[]).push(r));return l}
$('#mes').onchange=e=>{MES=+e.target.value;ruta()};
// ── Marco EDEM: plegar el menú, modo día/noche y campana ──
const temaAct=()=>document.documentElement.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
const SOL='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',LUNA='<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
const pintaTema=()=>{const n=temaAct()==='dark';$('#tema svg').innerHTML=n?SOL:LUNA;$('#temat').textContent=n?'Modo día':'Modo noche';$('#tema').title=n?'Pasar a modo día':'Pasar a modo noche'};pintaTema();
$('#tema').onclick=()=>{const t=temaAct()==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('rec.tema',t)}catch(e){}pintaTema();ruta()};
$('#plegar').onclick=()=>{const p=document.documentElement.classList.toggle('plegado');$('#plegar').setAttribute('aria-label',p?'Desplegar el menú':'Plegar el menú');try{localStorage.setItem('rec.plegado',p?'1':'0')}catch(e){}setTimeout(()=>window.dispatchEvent(new Event('resize')),300)};
$('#recarga').onclick=recargar;
$('#campana').onclick=e=>{e.stopPropagation();const p=$('#pop');if(p){p.remove();return}abrirCampana()};
document.addEventListener('click',e=>{const p=$('#pop');if(p&&!p.contains(e.target))p.remove()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const p=$('#pop');if(p){p.remove();$('#campana').focus()}}});window.addEventListener('hashchange',()=>ruta());
// ── Accesos: avisos «¿No puedes entrar?» de recaudacion.ipue.app ───────────────
// Llegan a la pestaña «Accesos» de la hoja con un diagnóstico automático del servicio. «Desbloquear» deja la
// acción escrita en la hoja y la cola del servicio la ejecuta en menos de un minuto.
let ACCS=[],AJ={acceso:'Abierto',fila:null,cambiado:null,por:''},FA={est:'Pendiente',q:'',sel:null};
const accPers=()=>accPend().filter(a=>!a.seg),accSeg=()=>accPend().filter(a=>a.seg);
const PROB={seguridad:'Alerta de seguridad',clave:'No recuerda la contraseña',incorrecto:'Usuario o contraseña incorrectos',bloqueado:'Demasiados intentos',usuario:'No sabe cuál es su usuario',otro:'Otro'};
const accPend=()=>ACCS.filter(a=>a.est==='Pendiente');
function textoAcc(a){const usu=a.sug,cl=a.rol==='Pastor'?'«Contraseña Pastor»':'«Contraseña Recaudador»';
 const cuerpo={bloqueado:`Ya hemos quitado el bloqueo por intentos. Su usuario es «${usu}». Escriba la contraseña despacio: distingue mayúsculas y minúsculas.`,
  incorrecto:`Su usuario es «${usu}» (nombre y primer apellido, sin tildes). La contraseña es la ${cl} de su congregación y distingue mayúsculas y minúsculas. Si sigue sin poder entrar, respóndanos y le llamamos.`,
  clave:`La contraseña es la ${cl} de su congregación. Se la facilitamos por teléfono.`,
  usuario:`Su usuario es «${usu}» (nombre y primer apellido, sin tildes). La contraseña es la ${cl} de su congregación.`,
  otro:'[Escriba aquí la solución]'}[a.prob];
 return `Bendiciones, ${a.nombre.split(' ')[0]}.\n\nLe escribimos de Recaudación por su aviso ${a.id}.\n\n${cuerpo}\n\nPuede entrar en recaudacion.ipue.app.\n\nRecaudación General · IPUE`}
const waNum=t=>{const d=String(t||'').replace(/\D/g,'');return d.length===9?'34'+d:d};
function responderAcc(a){const t=textoAcc(a);
 const m=modal(`<div class="modal-cab"><div><h2 style="margin:0">Responder a ${esc(a.nombre)}</h2><p class="nota" style="margin:2px 0 0">${esc(a.id)} · ${esc(PROB[a.prob])}${a.tel?' · '+esc(a.tel):''}${a.correo?' · '+esc(a.correo):''}</p></div><button class="btn sm" data-cerrar>Cerrar</button></div>
<label class="nota" for="tx">Mensaje (puedes retocarlo)</label><textarea class="in" id="tx" style="min-height:220px">${esc(t)}</textarea>
<label class="op"><input type="checkbox" id="yr" checked> Marcar el aviso como resuelto</label>
<div class="acciones">${a.correo?'<button class="btn pri" id="ec">Enviar por correo</button>':''}${a.tel?`<a class="btn ${a.correo?'':'pri'}" id="wa" target="_blank" rel="noopener" href="#">Abrir WhatsApp</a>`:''}<button class="btn" id="cp">Copiar</button></div>
<p class="nota" id="res">${a.correo?'El correo sale desde recaudacion@ipue.es en menos de un minuto. ':''}La respuesta queda guardada en el aviso.</p>`);
 const fin=async(como,mail)=>{const x=m.v.querySelector('#tx').value,res=m.v.querySelector('#yr').checked,ch={'Respuesta':x};if(res)Object.assign(ch,{'Estado':'Resuelta','Resuelta por':'Recaudación General','Resuelta':new Date()});
  if(!await guardar(async()=>{await escribir('Accesos',a.fila,ch);if(mail)await anadir('Correos',[correoCola(a.correo,'Su aviso '+a.id+' · Tesorería IPUE',x,'acceso '+a.id)])},'Respuesta '+como))return false;
  a.resp=x;if(res){a.est='Resuelta';a.resPor='Recaudación General';a.resF=new Date()}ruta();return true};
 m.v.querySelector('#cp').onclick=async()=>{const ok=await copiar(m.v.querySelector('#tx').value);toast(ok?'Copiado':'No se pudo copiar')};
 const ec=m.v.querySelector('#ec');if(ec)ec.onclick=async()=>{ec.disabled=true;if(await fin('enviada por correo',true))m.cerrar();else ec.disabled=false};
 const wa=m.v.querySelector('#wa');if(wa)wa.onclick=()=>{wa.href='https://wa.me/'+waNum(a.tel)+'?text='+encodeURIComponent(m.v.querySelector('#tx').value);fin('preparada en WhatsApp',false).then(ok=>{if(ok)m.cerrar()})}}
function interruptorAcceso(){const cerrar=AJ.acceso!=='Cerrado';
 const m=modal(`<div class="modal-cab"><div><h2 style="margin:0">${cerrar?'Cerrar el acceso a la web':'Abrir el acceso a la web'}</h2><p class="nota" style="margin:2px 0 0">recaudacion.ipue.app</p></div><button class="btn sm" data-cerrar>Cerrar</button></div>
<p>${cerrar?'Mientras esté cerrado, nadie podrá entrar ni declarar, y quien ya esté dentro verá un aviso de cierre. «¿No puedes entrar?» sigue funcionando. Úsalo si hay un ataque (muchos usuarios distintos fallando a la vez).':'Pastores y recaudadores podrán volver a entrar y declarar.'}</p>
<p class="nota">El cambio llega a la web en menos de un minuto.</p><div class="acciones"><button class="btn ${cerrar?'bad':'pri'}" id="ok">${cerrar?'Cerrar el acceso':'Abrir el acceso'}</button></div>`);
 m.v.querySelector('#ok').onclick=async()=>{const v=cerrar?'Cerrado':'Abierto',f=new Date(),ch={'Valor':v,'Cambiado':f,'Por':'Panel de Recaudación'};
  if(!await guardar(()=>AJ.fila?escribir('Ajustes',AJ.fila,ch):anadir('Ajustes',[{'Ajuste':'Acceso',...ch}]),cerrar?'Acceso cerrado':'Acceso abierto'))return;
  if(!AJ.fila)await refrescar();else Object.assign(AJ,{acceso:v,cambiado:f,por:ch.Por});m.cerrar();ruta()}}
V.accesos=()=>{const q=norm(FA.q),n=k=>k?ACCS.filter(a=>a.est===k).length:ACCS.length;
 const L=ACCS.filter(a=>(!FA.est||a.est===FA.est)&&(!q||norm([a.nombre,a.cod,a.ct,a.usuario,a.tel,a.correo,a.id,PROB[a.prob]].join(' ')).includes(q))).sort((a,b)=>(a.est===b.est?0:a.est==='Pendiente'?-1:1)||(a.bloq===b.bloq?0:a.bloq?-1:1)||b.f-a.f);
 if(!L.some(a=>a.id===FA.sel))FA.sel=L[0]?.id??null;const a=ACCS.find(x=>x.id===FA.sel);
 const P=accPend(),R7=ACCS.filter(x=>x.est==='Resuelta'&&HOY-x.resF<7*864e5),tm=R7.length?R7.reduce((s,x)=>s+(x.resF-x.f),0)/R7.length/36e5:0,mas=P.reduce((m,x)=>!m||x.f<m.f?x:m,null);
 const ico={ok:['✓','ok'],no:['✕','no'],av:['!','av']};
 $('#v').innerHTML=`<div class="tit"><div><h1>Notificaciones de acceso</h1><p class="lead">Personas que no han podido entrar en recaudacion.ipue.app y han pulsado «¿No puedes entrar?», y alertas de seguridad del sistema.</p></div></div>
<div class="card" style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-bottom:14px;${AJ.acceso==='Cerrado'?'border:2px solid var(--bad)':''}"><span class="ic ${AJ.acceso==='Cerrado'?'r':'g'}" style="width:28px;height:28px" aria-hidden="true">${AJ.acceso==='Cerrado'?'✕':'✓'}</span><div style="flex:1;min-width:220px"><b>Acceso a la web: ${AJ.acceso==='Cerrado'?'cerrado':'abierto'}</b><br><small class="nota">${AJ.acceso==='Cerrado'?'Nadie puede entrar ni declarar'+(AJ.cambiado?' desde el '+fdh(AJ.cambiado):'')+'. «¿No puedes entrar?» sigue funcionando.':'Pastores y recaudadores pueden entrar y declarar.'}</small></div><button class="btn ${AJ.acceso==='Cerrado'?'pri':'bad'} sm" id="aint">${AJ.acceso==='Cerrado'?'Abrir el acceso':'Cerrar el acceso'}</button></div>
<div class="kpis"><div class="kpi ${P.length?'r':''}"><span>Pendientes</span><b>${P.length}</b><small>${mas?'la más antigua, '+hace(mas.f):'todo al día'}</small></div>
<div class="kpi ${P.some(x=>x.bloq)?'a':''}"><span>Bloqueados ahora</span><b>${P.filter(x=>x.bloq).length}</b><small>por demasiados intentos</small></div>
<div class="kpi"><span>Resueltos en 7 días</span><b>${R7.length}</b><small>de ${ACCS.length} avisos</small></div>
<div class="kpi"><span>Tiempo de respuesta</span><b>${R7.length?(tm<1?Math.round(tm*60)+' min':tm.toLocaleString('es-ES',{maximumFractionDigits:1})+' h'):'—'}</b><small>media de los resueltos</small></div></div>
<div class="msgs"><div><div class="barra" style="margin-bottom:10px">${busc('qa',FA.q,'Buscar nombre, congregación, usuario o teléfono')}</div>
<div class="chips">${[['Pendiente','Pendientes'],['Resuelta','Resueltos'],['','Todos']].map(([k,t])=>`<button class="chip" data-fa="${k}" aria-pressed="${FA.est===k}">${t} <em>${n(k)}</em></button>`).join('')}</div>
<div class="ml">${L.length?L.map(x=>`<button class="mc" data-a="${x.id}" aria-current="${x.id===FA.sel}"><span class="r1"><b>${esc(x.nombre)}</b><span class="prio ${x.est==='Resuelta'?'Prog':x.seg||x.bloq||x.prob==='bloqueado'?'Urgente':x.prob==='otro'?'Importante':'Normal'}">${x.est==='Resuelta'?'Resuelto':esc(PROB[x.prob])}</span></span><small>${x.seg?'Sistema':esc(x.cod?x.cod+' '+nomC(x.cod):x.ct)+' · '+esc(x.rol)} · ${hace(x.f)}</small>${x.msg?`<small style="color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">«${esc(x.msg)}»</small>`:''}</button>`).join(''):'<p class="nota card">No hay avisos con este filtro.</p>'}</div></div>
${a?`<section class="card"><div class="ch" style="align-items:flex-start"><div><p class="nota" style="margin:0">${esc(a.id)} · ${fdh(a.f)} · ${hace(a.f)}</p><h2 style="font-size:21px">${esc(a.nombre)}</h2><p class="nota" style="margin:2px 0 0">${a.seg?'Aviso automático del servicio':`${esc(a.rol)} · ${a.cod?`<button class="lnk" data-fic="${esc(a.cod)}">${esc(a.cod)} ${esc(nomC(a.cod))}</button>`:esc(a.ct)}`}</p></div><span class="pill ${a.est==='Resuelta'?'p-ok':'p-in'}">${a.est==='Resuelta'?'Resuelto':'Pendiente'}</span></div>
${a.seg?`<div class="g2" style="grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><div class="kpi" style="box-shadow:none;background:var(--card2)"><span>Qué pasa</span><b style="font-size:17px;white-space:normal">${esc(a.nombre)}</b><small>Aviso automático del servicio</small></div><div class="kpi" style="box-shadow:none;background:var(--card2)"><span>Acceso a la web</span><b style="font-size:17px">${AJ.acceso==='Cerrado'?'Cerrado':'Abierto'}</b><small>${AJ.acceso==='Cerrado'?'nadie puede entrar':'se puede cerrar aquí abajo'}</small></div></div>`:`<div class="g2" style="grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><div class="kpi" style="box-shadow:none;background:var(--card2)"><span>Qué le pasa</span><b style="font-size:17px;white-space:normal">${esc(PROB[a.prob])}</b><small>${a.usuario?'Usuario que intenta: <span style="font-weight:600;color:var(--navy)">'+esc(a.usuario)+'</span>':'No indicó usuario'}</small></div>
<div class="kpi" style="box-shadow:none;background:var(--card2)"><span>Contacto</span><b style="font-size:17px;white-space:normal">${esc(a.tel||'—')}</b><small>${esc(a.correo||'sin correo')}</small></div></div>`}
${a.msg?`<div class="resp"><small>Mensaje</small>${esc(a.msg)}</div>`:''}
<h3 style="margin:14px 0 6px">${a.seg?'Detalle':'Diagnóstico automático'}</h3><div>${a.diag.map(([k,t])=>`<div class="chk ${ico[k][1]}"><b>${ico[k][0]}</b><span>${esc(t)}</span></div>`).join('')}</div>
${a.resp?`<div class="resp" style="border-left-color:var(--ok)"><small>Respuesta · ${esc(a.resPor||'Recaudación General')}${a.resF?' · '+fdh(a.resF):''}</small><span style="white-space:pre-line">${esc(a.resp)}</span></div>`:''}
<div class="acciones">${a.seg?(a.est==='Pendiente'?`<button class="btn ${AJ.acceso==='Cerrado'?'pri':'bad'}" id="aint2">${AJ.acceso==='Cerrado'?'Abrir el acceso':'Cerrar el acceso'}</button><button class="btn" id="ares">Marcar como resuelto</button>`:'<button class="btn" id="areab">Reabrir</button>'):a.est==='Pendiente'?`<button class="btn pri" id="aresp">Responder</button>${a.bloq?'<button class="btn" id="adesb">Desbloquear</button>':''}<button class="btn" id="ares">Marcar como resuelto</button>`:'<button class="btn" id="areab">Reabrir</button>'}${!a.seg&&USERS.some(u=>u.u===a.sug)?'<button class="btn" id="ausu">Ver usuario</button>':''}</div>
${a.accion?`<p class="nota" style="margin:10px 0 0">${esc(a.accion)}</p>`:''}</section>`:'<section class="card"><p class="nota" style="margin:0">Elige un aviso para ver el detalle.</p></section>'}</div>
<p class="proto">Llegan de la pestaña «Accesos» de la hoja. «Desbloquear» lo hace el servicio en menos de un minuto.</p>`;
 $('#qa').oninput=e=>{FA.q=e.target.value;repinta(V.accesos,'qa')};
 $$('[data-fa]').forEach(b=>b.onclick=()=>{FA.est=b.dataset.fa;FA.sel=null;V.accesos()});
 $$('[data-a]').forEach(b=>b.onclick=()=>{FA.sel=b.dataset.a;repinta(V.accesos)});
 $$('[data-fic]').forEach(b=>b.onclick=()=>ficha(b.dataset.fic));
 $('#aint').onclick=interruptorAcceso;
 if(!a)return;
 const g=id=>$('#'+id);
 if(g('aresp'))g('aresp').onclick=()=>responderAcc(a);
 if(g('aint2'))g('aint2').onclick=interruptorAcceso;
 if(g('adesb'))g('adesb').onclick=async()=>{if(!await guardar(()=>escribir('Accesos',a.fila,{'Acción':'Desbloquear'}),'Desbloqueo pedido'))return;a.accion='Desbloqueo pedido: el servicio lo hace en menos de un minuto.';a.bloq=false;a.diag=a.diag.map(d=>/^Bloqueado/.test(d[1])?['ok','Desbloqueo pedido desde el panel']:d);ruta()};
 if(g('ares'))g('ares').onclick=async()=>{const f=new Date();if(!await guardar(()=>escribir('Accesos',a.fila,{'Estado':'Resuelta','Resuelta por':'Recaudación General','Resuelta':f}),'Aviso resuelto'))return;a.est='Resuelta';a.resPor='Recaudación General';a.resF=f;ruta()};
 if(g('areab'))g('areab').onclick=async()=>{if(!await guardar(()=>escribir('Accesos',a.fila,{'Estado':'Pendiente','Resuelta por':'','Resuelta':''}),'Aviso reabierto'))return;a.est='Pendiente';a.resF=null;ruta()};
 if(g('ausu'))g('ausu').onclick=()=>{FU={...FU,q:a.sug,rol:'',est:'',dist:'',seg:''};location.hash='usuarios'}};

// ── Datos reales ────────────────────────────────────────────────
// La hoja «Tesorería IPUE — Base de datos» se lee y se escribe con la conexión Google Sheets de quien abre
// el panel (su cuenta de Google tiene que tener acceso a la hoja). Sin conexión no se muestra nada inventado.
const SS='1d6cKSK1LKnjXpiphdURxkanapoP4WTkZW5ne4XttAJk',GS='Google Sheets';
const HCAB={
 'Congregaciones':['Código','Congregación','Nombre en el libro','Distrito','Pastor','Licencia','Correo del pastor','Móvil del pastor','Actualizado'],
 'Usuarios':['Usuario','Nombre','Rol','Congregación','Correo','Móvil','Licencia','Clave','Activo','Origen','Usuario fijado','Último acceso'],
 'Datáfonos':['Terminal','Congregación','Cuenta','Activo'],
 'Envíos':['ID','Recibido','Usuario','Rol','Congregación','Nombre congregación','Distrito','Método','Tipo','Fecha del ingreso','Banco','Cuenta','Datáfono','Concepto esperado','Total desglose','Importe justificante','Concepto leído','Fecha leída','Lectura A','Lectura B','Comprobación','Fuera de plazo','Ingreso mixto','Explicación','Justificantes','Estado','Observaciones','Exportado'],
 'Líneas':['ID envío','Fecha del ingreso','Congregación','Código','Concepto','Concepto del libro','Descripción','Importe'],
 'Bizum':['ID envío','Nombre','DNI','Importe'],
 'Incidencias':['ID','ID envío','Congregación','Tipo','Detalle','Estado','Creada','Notificada','Texto enviado','Respuesta','Resuelta'],
 'Mensajes':['ID','Fecha','De','Para','Asunto','Texto','Activo','Prioridad','Confirmar','Desde','Hasta','Destinatarios'],
 'Lecturas':['ID mensaje','Usuario','Congregación','Leído','Respuesta'],
 'Correos':['ID','Creado','Para','Asunto','Cuerpo','Estado','Enviado','Intentos','Error','Origen'],
 'Accesos':['ID','Recibida','Nombre','Congregación','Rol','Usuario','Problema','Mensaje','Teléfono','Correo','Diagnóstico','Estado','Acción','Respuesta','Resuelta por','Resuelta'],
 'Ajustes':['Ajuste','Valor','Cambiado','Por'],
 'Conversaciones':['ID','Incidencia','Envío','Congregación','Fecha','De','Nombre','Usuario','Texto','Visto'],
 'Registro':['Fecha','Usuario','Acción','Detalle']};
let MCP=null,CJ=[],LIBRO_RAW=null,CARGADO=null,CARGANDO=false,ERR0=null;
const p2=n=>String(n).padStart(2,'0');
const pN=v=>{if(typeof v==='number')return v;const s=String(v??'').replace(/[€\s]/g,'');if(!s)return 0;const n=+(/,/.test(s)?s.replace(/\./g,'').replace(',','.'):s);return isNaN(n)?0:n};
const pF=v=>{const m=String(v??'').match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?/);return m?new Date(+m[3],m[2]-1,+m[1],+(m[4]||0),+(m[5]||0)):null};
const isoL=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
const fS=d=>d?`${p2(d.getDate())}/${p2(d.getMonth()+1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`:'';
const COL=n=>{let s='';n++;while(n>0){const m=(n-1)%26;s=String.fromCharCode(65+m)+s;n=Math.floor((n-1-m)/26)}return s};
// Valor para la hoja (se interpreta como si se escribiera a mano: fechas dd/mm/aaaa hh:mm y números con coma).
const aCelda=v=>v instanceof Date?fS(v):typeof v==='number'?String(r2(v)).replace('.',','):v==null?'':/^[=+\-@]/.test(String(v))?"'"+v:String(v);
const carga=r=>{const p=r&&r.payload;return(p&&(p.values||(p.content&&p.content.values)))||[]};
async function leerT(t,rango){const r=await MCP.callTool(GS,'get_values',{spreadsheetId:SS,range:`'${t}'!${rango||'A1:AF'}`},{cache:false});
 const v=carga(r),cab=(v[0]||[]).map(String);
 return v.slice(1).map((row,i)=>{const o={_fila:i+2};cab.forEach((c,j)=>o[c]=row[j]??'');return o}).filter(o=>cab.some(c=>String(o[c]).trim()!==''))}
async function escribir(t,fila,cambios){const cab=HCAB[t],ks=Object.keys(cambios),ix=ks.map(k=>cab.indexOf(k));
 if(ix.some(i=>i<0))throw new Error('Columna desconocida en '+t);const a=Math.min(...ix),b=Math.max(...ix),row=[];
 for(let j=a;j<=b;j++)row.push(cab[j] in cambios?aCelda(cambios[cab[j]]):null);
 await MCP.callTool(GS,'update_values',{spreadsheetId:SS,range:`'${t}'!${COL(a)}${fila}:${COL(b)}${fila}`,values:[row]})}
async function anadir(t,objs){if(!objs.length)return;await MCP.callTool(GS,'append_values',{spreadsheetId:SS,range:`'${t}'!A1`,values:objs.map(o=>HCAB[t].map(c=>aCelda(o[c])))})}
const idCorto=()=>Date.now().toString(36).slice(-5)+Math.random().toString(36).slice(2,5);
function correoCola(para,asunto,texto,origen){return{'ID':idCorto(),'Creado':new Date(),'Para':para,'Asunto':asunto,'Cuerpo':texto,'Estado':'Pendiente','Intentos':0,'Origen':origen}}
// Ejecuta una escritura en la hoja; si falla, avisa y no cambia nada en pantalla.
async function guardar(fn,ok){try{await fn();if(ok)toast(ok);return true}catch(e){toast(msgErr(e,true));console.error(e);return false}}
function msgErr(e,escritura){const c=e?.code;return c==='needs_reauth'?'Tu sesión ha caducado: vuelve a entrar.':c==='red'?'No hay conexión con el servicio. Comprueba internet y vuelve a intentarlo.':(escritura?'No se pudo guardar: ':'No se pudo leer: ')+(e?.message||e)}

const VISTAS=(()=>{try{return new Set(JSON.parse(localStorage.getItem('rec.vistas')||'[]'))}catch(e){return new Set()}})();
const marcarVista=k=>{VISTAS.add(k);try{localStorage.setItem('rec.vistas',JSON.stringify([...VISTAS].slice(-3000)))}catch(e){}};
const MET_K={Cajero:'ef',TPV:'tpv',Bizum:'biz'},TIPO_K={'Ofrendas generales':'gen',Suministros:'sum',Alquiler:'alq',Diezmos:'die',TPV:'tpv',Bizum:'biz'};
const EST_K={Recibido:'recibido',Incidencia:'incidencia',Conciliado:'conciliado',Exportado:'exportado'},INC_K={Abierta:'abierta',Notificada:'notificada',Leída:'notificada',Respondida:'respondida',Resuelta:'resuelta'};
const PROB_K={'Alerta de seguridad':'seguridad','No recuerda la contraseña':'clave','Usuario o contraseña incorrectos':'incorrecto','Demasiados intentos':'bloqueado','No sabe cuál es su usuario':'usuario'};

async function cargarDatos(){
 const [cs,ua,ub,da,en,li,bz,ic,ms,lc,ac,aj,cv]=await Promise.all([leerT('Congregaciones'),leerT('Usuarios','A1:G'),leerT('Usuarios','I1:L'),leerT('Datáfonos'),leerT('Envíos'),leerT('Líneas'),leerT('Bizum'),leerT('Incidencias'),leerT('Mensajes'),leerT('Lecturas'),leerT('Accesos').catch(()=>[]),leerT('Ajustes').catch(()=>[]),leerT('Conversaciones').catch(()=>[])]);
 // Usuarios (sin la columna de huellas de contraseña)
 const extra=Object.fromEntries(ub.map(r=>[r._fila,r])),P={};
 ua.forEach(r=>{const x=extra[r._fila]||{},k=String(r['Usuario']).toLowerCase();if(!k)return;
  const u=P[k]??={u:k,n:r['Nombre'],rol:r['Rol'],cods:[],correo:r['Correo'],movil:r['Móvil'],acc:null,activo:true,origen:x['Origen']||'FileMaker',fijado:false,filas:[]};
  if(r['Congregación']&&!u.cods.includes(r['Congregación']))u.cods.push(r['Congregación']);u.filas.push(r._fila);
  u.activo=u.activo&&x['Activo']!=='No';u.fijado=u.fijado||x['Usuario fijado']==='Sí';const a=pF(x['Último acceso']);if(a&&(!u.acc||a>u.acc))u.acc=a;if(!u.correo&&r['Correo'])u.correo=r['Correo']});
 USERS=Object.values(P);
 // Congregaciones: hoja + datos fijos (nombre del pastor en el libro)
 const fijo=Object.fromEntries(CJ.map(c=>[c.cod,c])),pastorDe={};USERS.forEach(u=>{if(u.rol==='Pastor')u.cods.forEach(c=>pastorDe[c]=u.u)});
 CONGS=cs.map(r=>{const f=fijo[r['Código']]||{};return{cod:r['Código'],nombre:r['Congregación'],nombreLibro:r['Nombre en el libro']||f.nombreLibro||'CONG. '+String(r['Congregación']).toUpperCase(),dist:+r['Distrito']||0,
  pastor:r['Pastor']||'',pastorLibro:f.pastorLibro||String(r['Pastor']||'').toUpperCase(),lic:r['Licencia']||'',correo:r['Correo del pastor']||'',movil:r['Móvil del pastor']||'',usuario:pastorDe[r['Código']]||'',tpv:[],tpvCta:{}}});
 BYC={};CONGS.forEach(c=>BYC[c.cod]=c);
 da.forEach(r=>{const c=BYC[r['Congregación']];if(c&&r['Activo']!=='No'&&r['Terminal']){c.tpv.push(r['Terminal']);c.tpvCta[r['Terminal']]=r['Cuenta']||''}});
 // Envíos con su desglose, Bizum e incidencia
 const lin={},biz={},inc={};li.forEach(r=>(lin[r['ID envío']]??=[]).push(r));bz.forEach(r=>(biz[r['ID envío']]??=[]).push(r));ic.forEach(r=>(inc[r['ID envío']]??=[]).push(r));
 const CVX={};cv.forEach(r=>{(CVX[r['Incidencia']]||=[]).push(r)});
 D=en.map(r=>{const id=r['ID'],L={},Ld=(lin[id]||[]).map(l=>({k:l['Código'],n:l['Concepto'],lib:l['Concepto del libro'],desc:l['Descripción'],imp:pN(l['Importe'])}));
  Ld.forEach(l=>{const k=l.k||'OT';L[k]=r2((L[k]||0)+l.imp)});
  const f=pF(r['Fecha del ingreso'])||pF(r['Recibido'])||new Date(),met=MET_K[r['Método']]||'ef',I=(inc[id]||[]).slice().sort((a,b)=>a._fila-b._fila);
  const ia=I.filter(x=>x['Estado']!=='Resuelta'),ii=ia[ia.length-1]||I[I.length-1];
  const o={id,c:r['Congregación'],f,env:pF(r['Recibido'])||f,met,t:TIPO_K[r['Tipo']]||(met==='ef'?'gen':met),L,Ld,tot:pN(r['Total desglose']),banco:r['Banco'],cta:r['Cuenta']||'',tpv:r['Datáfono']||'',
   j:{imp:pN(r['Importe justificante']),conc:r['Concepto leído']||'',fecha:pF(r['Fecha leída'])||f},esperado:r['Concepto esperado']||'',comp:String(r['Comprobación']||'').split('\n').filter(Boolean),
   fuera:r['Fuera de plazo']==='Sí',mixto:r['Ingreso mixto']==='Sí',expl:r['Explicación']||'',just:String(r['Justificantes']||'').split('\n').filter(x=>/^https:\/\//.test(x)),
   est:EST_K[r['Estado']]||'recibido',obs:r['Observaciones']||'',exp:pF(r['Exportado']),por:r['Rol']==='Recaudador local'?'recaudador local':'pastor',usuario:r['Usuario'],fila:r._fila,
   biz:biz[id]?biz[id].map(b=>({n:b['Nombre'],dni:b['DNI'],imp:pN(b['Importe'])})):null,inc:null,incs:I};
  if(ii){const t=String(ii['Tipo']||'').toLowerCase();o.inc={id:ii['ID'],fila:ii._fila,tipo:INC[t]?t:/concepto/.test(t)?'concepto':/mixto/.test(t)?'mixto':'importe',est:INC_K[ii['Estado']]||'abierta',leida:ii['Estado']==='Leída',det:ii['Detalle']||'',txt:ii['Texto enviado']||'',resp:ii['Respuesta']||'',creada:pF(ii['Creada']),notif:pF(ii['Notificada']),hilo:hiloDe(ii,CVX)};o.inc.nuevos=o.inc.hilo.filter(m=>m.de==='cong'&&!m.visto&&m.fila).length;
   if(o.inc.est!=='resuelta'&&o.est==='recibido')o.est='incidencia'}
  return o}).sort((a,b)=>b.f-a.f);
 // El libro diario y el estado de las congregaciones, listos antes de lo que viene después (los mensajes calculan destinatarios).
 LIBRO=prepLibro(structuredClone(LIBRO_RAW));ESTC=null;
 // Mensajes y lecturas
 const lec={};lc.forEach(r=>(lec[r['ID mensaje']]??=[]).push(r));const nomU=Object.fromEntries(USERS.map(u=>[u.u,u.n]));
 MSGS=ms.map(r=>{const para=String(r['Para']||'todas').trim(),aud=/^todas$/i.test(para)?{tipo:'todas'}:/^D\d+(\s*,\s*D\d+)*$/i.test(para)?{tipo:'dist',dists:para.split(',').map(x=>+x.trim().slice(1))}:{tipo:'cong',cods:para.split(',').map(x=>x.trim()).filter(Boolean)};
  const dest=destDe(aud),R=lec[r['ID']]||[],lei=[...new Set(R.map(x=>x['Congregación']))],conf=r['Confirmar']==='Sí',id=String(r['ID']);
  const m={id,a:r['Asunto'],x:r['Texto'],f:pF(r['Fecha'])||new Date(),de:r['De']||'Recaudación General',aud,dest,paraTxt:paraTxt(aud,dest.length),rol:r['Destinatarios']||'Todos',prio:r['Prioridad']||'Normal',conf,correo:false,
   desde:pF(r['Desde']),hasta:pF(r['Hasta']),activo:r['Activo']!=='No',lei,confirmados:conf?lei:[],fila:r._fila,
   resp:R.filter(x=>String(x['Respuesta']).trim()).map(x=>({c:x['Congregación'],de:nomU[x['Usuario']]||x['Usuario'],x:x['Respuesta'],f:pF(x['Leído']),vista:VISTAS.has(id+'|'+x._fila),k:id+'|'+x._fila}))};
  m.estado=estM(m);return m}).sort((a,b)=>b.f-a.f);
 // Avisos de acceso
 ACCS=ac.map(r=>{const dg=String(r['Diagnóstico']||'').split('\n').filter(Boolean),ac2=String(r['Acción']||'');
  const seg=r['Problema']==='Alerta de seguridad';
  const diag=dg.map(t=>[seg?'av':/no existe|DESACTIVADO|SIN CONTRASEÑA|Bloqueado ahora: sí/.test(t)?'no':/no se reconoce|No indicó|No hay ningún|fallidos en 24 h: ([3-9]|\d\d)/.test(t)?'av':'ok',t]);
  const s1=dg.join('\n').match(/Con ese nombre[^:]*: ([a-z0-9ñ.]+) \(/),s2=dg.join('\n').match(/Sugerido: ([a-z0-9ñ.]+)/),cod=/^I\d+$/.test(r['Congregación'])?r['Congregación']:'';
  return{id:r['ID'],f:pF(r['Recibida'])||new Date(),nombre:r['Nombre'],cod,ct:r['Congregación'],rol:r['Rol']||'Pastor',usuario:r['Usuario']||'',sug:(s1&&s1[1])||(s2&&s2[1])||r['Usuario']||'',prob:PROB_K[r['Problema']]||'otro',seg,
   msg:r['Mensaje']||'',tel:r['Teléfono']||'',correo:r['Correo']||'',diag,bloq:/Bloqueado ahora: sí/.test(r['Diagnóstico'])&&!/^Desbloque/i.test(ac2),est:r['Estado']||'Pendiente',accion:/^desbloquear$/i.test(ac2)?'Desbloqueo pedido: el servicio lo hace en menos de un minuto.':ac2,
   resp:r['Respuesta']||'',resPor:r['Resuelta por']||'',resF:pF(r['Resuelta']),fila:r._fila}}).sort((a,b)=>b.f-a.f);
 const aa=aj.find(r=>String(r['Ajuste']).trim()==='Acceso');AJ={acceso:aa&&/^cerrado$/i.test(String(aa['Valor']).trim())?'Cerrado':'Abierto',fila:aa?aa._fila:null,cambiado:aa?pF(aa['Cambiado']):null,por:aa?aa['Por']||'':''};
 ESTC=null;CARGADO=new Date()}

// Meses con datos (y el actual) en el selector de la cabecera.
function pintaMeses(){const s=$('#mes'),hay=new Set(D.map(o=>o.f.getFullYear()*100+o.f.getMonth()+1));hay.add(ANIO*100+HOY.getMonth()+1);
 const L=[...hay].filter(k=>Math.floor(k/100)===ANIO).sort((a,b)=>b-a);s.innerHTML=L.map(k=>`<option value="${k%100}" ${k%100===MES?'selected':''}>${cap(MESES[k%100-1])} ${ANIO}</option>`).join('')}

function pantallaSinDatos(e){ERR0=e||null;$('#mes').hidden=true;const c=e?.code,fix=c==='needs_reauth'?'Tu sesión ha caducado. Vuelve a entrar con tu cuenta de Google.':c==='red'?'No hay conexión con el servicio «Tesorería IPUE». Comprueba internet y pulsa «Reintentar».':!MCP?'Entra con tu cuenta de Google de la IPUE para ver los datos.':c==='tool_error'?'El servicio respondió: '+esc(e?.message||e||'error')+'.':'El panel no pudo preparar los datos: '+esc(e?.message||e||'error')+'. Es un fallo del propio panel, no del servicio ni de la hoja: avisa a quien lo mantiene.';
 $('#nav').innerHTML='';$('#v').innerHTML=`<div class="card" style="max-width:640px;margin:40px auto;text-align:center;padding:32px"><h1 style="font-size:24px">No se pueden mostrar los datos</h1><p class="lead" style="margin:10px 0 18px">${fix}</p><button class="btn pri" id="reint">Reintentar</button><p class="nota" style="margin:14px 0 0">Los datos están en la hoja «Tesorería IPUE — Base de datos» (Sede Administrativa › Tesorería General › Formulario Digital Envíos).</p></div>`;
 $('#reint').onclick=arrancar}
// ── Revisión 2026 (libro diario frente a los tres formularios) ──────
let REV=null,REVP=null,FR={q:'',dist:'',niv:'',tipo:'',ord:'avisos',lim:120};
const NIV={revisar:['Revisar','p-fp'],pendiente:['Pendiente','p-re'],aviso:['Aviso','p-ex']},NIVO={revisar:0,pendiente:1,aviso:2};
const MET_R=[['Cajero','Cajero (ofrendas)'],['Cajero (diezmos)','Cajero con licencia (diezmos)'],['TPV','TPV'],['Bizum o transferencia','Bizum o transferencia']];
function cargarRev(){if(!REVP)REVP=PANEL.archivo('revision2026').then(j=>{
 for(const c of j.congregaciones){c.n={revisar:0,pendiente:0,aviso:0};for(const i of c.incidencias)c.n[i.grav]++;c.caj=(c.met.Cajero||0)+(c.met['Cajero (diezmos)']||0)}
 j.porCod=Object.fromEntries(j.congregaciones.map(c=>[c.cod,c]));REV=j;return j}).catch(e=>{REVP=null;throw e});return REVP}
const conceptoR=s=>{s=String(s).toLowerCase().replace(/\b(mpfm|pafim|ibp|ipue|ipuc|rc|pdm|cgv|mdb|tpv|edem)\b/g,m=>m.toUpperCase());return s.charAt(0).toUpperCase()+s.slice(1)};
const SINC={COLOMBIA:'Colombia',INT_SEDE:'Sede (INT_SEDE)',IPUE:'IPUE, sin congregación (personas)',PAFIM:'PAFIM',MISIONERO:'Misionero'};
const nomSinC=n=>SINC[n]||String(n).toLowerCase().replace(/(^|[\s.])([a-záéíóúñ])/g,(m,a,b)=>a+b.toUpperCase());
const fdR=s=>s?s.slice(8,10)+'/'+s.slice(5,7):'';
const numCsv=v=>v==null||v===''?'':String(Math.round(v*100)/100).replace('.',',');
const csvTxt=t=>t.map(r=>r.map(x=>x==null?'':/[;"\n\r]/.test(String(x))?`"${String(x).replace(/"/g,'""')}"`:x).join(';')).join('\r\n');
const avisosH=c=>Object.keys(NIV).filter(k=>c.n[k]).map(k=>`<span class="pill ${NIV[k][1]}">${c.n[k]} ${k==='aviso'?(c.n[k]>1?'avisos':'aviso'):NIV[k][0].toLowerCase()}</span>`).join(' ')||'<span class="nota">—</span>';
function filasAvisos(L,tipo,niv){const out=[['Código','Congregación','Distrito','Nivel','Tipo','Fecha','Forma de ingreso','Importe','Mov.','Detalle']];
 for(const c of L)for(const i of c.incidencias){if(tipo&&i.tipo!==tipo)continue;if(niv&&niv!=='limpia'&&i.grav!==niv)continue;
  out.push([c.cod,c.nombre,c.dist,NIV[i.grav][0],i.tipo,i.fecha?i.fecha.split('-').reverse().join('/'):'',i.metodo,numCsv(i.importe),i.mov??'',i.texto])}return out}
V.revision=()=>{if(!REV){$('#v').innerHTML='<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><p class="lead" style="margin:0">Cargando la revisión…</p></div>';
  cargarRev().then(()=>{if(location.hash.slice(1)==='revision')V.revision()}).catch(()=>{$('#v').innerHTML='<div class="card" style="max-width:520px;margin:40px auto"><p class="lead" style="margin:0">No se pudo cargar la revisión. Vuelve a intentarlo en un momento.</p></div>'});return}
 const R=REV,C=R.congregaciones,q=norm(FR.q),hasta=R.hasta.split('-').reverse().join('/');
 const T={};for(const c of C)for(const i of c.incidencias){const t=T[i.tipo]||(T[i.tipo]={tipo:i.tipo,niv:i.grav,n:0,cs:new Set(),imp:0});t.n++;t.cs.add(c.cod);t.imp+=i.importe||0}
 const tipos=Object.values(T).sort((a,b)=>NIVO[a.niv]-NIVO[b.niv]||b.n-a.n);
 const base=C.filter(c=>(!q||norm(c.nombre+' '+c.cod+' '+c.pastor).includes(q))&&(!FR.dist||c.dist==FR.dist)&&(!FR.tipo||c.incidencias.some(i=>i.tipo===FR.tipo)));
 const enNiv=(c,k)=>k===''?true:k==='limpia'?!c.incidencias.length:c.n[k]>0;
 const ORD={avisos:(a,b)=>b.n.revisar-a.n.revisar||b.n.pendiente-a.n.pendiente||b.n.aviso-a.n.aviso||b.total-a.total,total:(a,b)=>b.total-a.total,cod:(a,b)=>+a.cod.slice(1)-+b.cod.slice(1),nombre:(a,b)=>a.nombre.localeCompare(b.nombre,'es')};
 const L=base.filter(c=>enNiv(c,FR.niv)).sort(ORD[FR.ord]),lim=FR.lim||120;
 const tot=C.reduce((s,c)=>s+c.total,0),nRev=C.reduce((s,c)=>s+c.n.revisar,0),cRev=C.filter(c=>c.n.revisar).length,pend=C.flatMap(c=>c.incidencias.filter(i=>i.grav==='pendiente')),sc=R.resumen.sinCongregacion;
 $('#v').innerHTML=`<div class="tit"><div><h1>Revisión 2026</h1><p class="lead">Ingresos del libro diario del 1 de enero al ${hasta}, revisados con las reglas de los tres formularios: cajero (Ofrendas Nacionales), TPV y Bizum.</p></div>
<div class="acciones" style="margin:0"><button class="btn" id="rcsv2">Resumen (CSV)</button><button class="btn pri" id="rcsv">Descargar avisos (CSV)</button></div></div>
<div class="card" style="margin-bottom:16px;border-left:4px solid var(--warn)"><p style="margin:0"><b>No hay justificantes de este periodo.</b> Cada aviso es algo que comprobar en el banco o con la congregación, no un error confirmado.</p>
<p class="nota" style="margin:6px 0 0">El libro no distingue Bizum de transferencia, y anota el alquiler con el mismo código que el resto de ofrendas (nunca con «Ai…»), así que no se puede comprobar si el alquiler se ingresó aparte. Los ingresos se reconstruyen juntando las líneas seguidas del mismo día, cliente y cuenta.</p></div>
<div class="kpis"><div class="kpi"><span>Ingresado 2026</span><b>${eur0(tot)}</b><small>${R.resumen.ingresos.toLocaleString('es-ES')} ingresos de ${C.filter(c=>c.ingresos).length} congregaciones</small></div>
<div class="kpi"><span>Para revisar</span><b>${nRev}</b><small>en ${cRev} congregaciones</small></div>
<div class="kpi"><span>Desglose pendiente</span><b>${pend.length}</b><small>${eur0(pend.reduce((s,i)=>s+(i.importe||0),0))} anotados «PEDIRLO» en noviembre</small></div>
<div class="kpi"><span>Sin congregación</span><b>${eur0(sc.importe)}</b><small>${sc.lineas} líneas (Colombia, Sede, personas…)</small></div></div>
<div class="g2"><section class="card"><div class="ch"><h2>Avisos por tipo</h2><p class="nota">pulsa uno para filtrar</p></div><div class="scroll"><table><thead><tr><th>Tipo</th><th>Nivel</th><th class="n">Avisos</th><th class="n">Congr.</th><th class="n">Importe</th></tr></thead><tbody>
${tipos.map(t=>`<tr class="cl" data-ti="${esc(t.tipo)}" ${FR.tipo===t.tipo?'aria-current="true" style="background:var(--soft)"':''}><td><b style="font-weight:600">${esc(t.tipo)}</b></td><td><span class="pill ${NIV[t.niv][1]}">${NIV[t.niv][0]}</span></td><td class="n">${t.n}</td><td class="n">${t.cs.size}</td><td class="n">${t.imp?eur0(t.imp):'—'}</td></tr>`).join('')}</tbody></table></div></section>
<section class="card"><div class="ch"><h2>Por forma de ingreso</h2><p class="nota">${eur0(tot)}</p></div>${hbars(MET_R.map(([k,n])=>[`${n} · ${(R.metodos[k]?.[1]||0).toLocaleString('es-ES')} ingresos`,R.metodos[k]?.[0]||0]),{tot})}
<h3 style="margin:16px 0 6px">Ingresos sin congregación</h3>${sc.detalle.map(([n,l,v])=>`<div class="rl"><span>${esc(nomSinC(n))}<small>${l} línea${l>1?'s':''}</small></span><span>${eur0(v)}</span></div>`).join('')}</section></div>
<div class="chips" style="margin-top:18px">${[['','Todas'],['revisar','Para revisar'],['pendiente','Desglose pendiente'],['aviso','Con avisos'],['limpia','Sin avisos']].map(([k,n])=>`<button class="chip" data-nv="${k}" aria-pressed="${FR.niv===k}">${n} <em>${base.filter(c=>enNiv(c,k)).length}</em></button>`).join('')}</div>
<div class="barra">${busc('rq',FR.q,'Buscar congregación, código o pastor')}${selDist(FR.dist,'rd')}
<select class="in" id="rti" aria-label="Tipo de aviso"><option value="">Todos los tipos</option>${tipos.map(t=>`<option ${FR.tipo===t.tipo?'selected':''}>${esc(t.tipo)}</option>`).join('')}</select>
<select class="in" id="rord" aria-label="Ordenar por">${[['avisos','Ordenar: avisos'],['total','Ordenar: ingresado'],['cod','Ordenar: código'],['nombre','Ordenar: nombre']].map(([k,n])=>`<option value="${k}" ${FR.ord===k?'selected':''}>${n}</option>`).join('')}</select></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Código</th><th>Congregación</th><th>D.</th><th class="n">Ingresado</th><th class="n">Ingresos</th><th class="n">Cajero</th><th class="n">TPV</th><th class="n">Bizum / transf.</th><th>Ene–Nov</th><th>Avisos</th></tr></thead><tbody>
${L.slice(0,lim).map(c=>`<tr class="cl" data-rc="${esc(c.cod)}"><td>${esc(c.cod)}</td><td><b style="font-weight:600">${esc(c.nombre)}</b>${c.desde?`<br><small class="nota">desde ${esc(c.desde)}</small>`:''}</td><td>${esc(c.dist)}</td><td class="n">${eur0(c.total)}</td><td class="n">${c.ingresos}</td><td class="n">${c.caj?eur0(c.caj):'—'}</td><td class="n">${c.met.TPV?eur0(c.met.TPV):'—'}</td><td class="n">${c.met['Bizum o transferencia']?eur0(c.met['Bizum o transferencia']):'—'}</td><td>${spark(c.meses,96,24)}</td><td>${avisosH(c)}</td></tr>`).join('')||'<tr><td colspan="10" class="nota">Ninguna congregación con estos filtros.</td></tr>'}</tbody></table>
${L.length>lim?`<button class="btn mas" id="rmas">Ver ${Math.min(120,L.length-lim)} más</button>`:''}</div>
<p class="nota" style="margin-top:10px">Revisión generada el ${R.generado.split('-').reverse().join('/')} a partir del libro diario 2026. Noviembre está incompleto: los meses sin ingresos se cuentan hasta octubre.</p>`;
 const up=id=>{FR={...FR,q:$('#rq').value,dist:$('#rd').value,tipo:$('#rti').value,ord:$('#rord').value,lim:120};repinta(V.revision,id)};
 $('#rq').oninput=()=>up('rq');$('#rd').onchange=()=>up();$('#rti').onchange=()=>up();$('#rord').onchange=()=>up();
 $$('[data-nv]').forEach(b=>b.onclick=()=>{FR={...FR,niv:b.dataset.nv,lim:120};repinta(V.revision)});
 $$('[data-ti]').forEach(tr=>tr.onclick=()=>{FR={...FR,tipo:FR.tipo===tr.dataset.ti?'':tr.dataset.ti,niv:'',lim:120};repinta(V.revision)});
 const rm=$('#rmas');if(rm)rm.onclick=()=>{FR.lim=lim+120;repinta(V.revision)};
 $$('[data-rc]').forEach(tr=>tr.onclick=()=>fichaRev(tr.dataset.rc));
 $('#rcsv').onclick=()=>guardarArchivo(`revision-2026-avisos${FR.tipo||FR.niv||FR.dist||FR.q?'-filtrado':''}.csv`,'﻿'+csvTxt(filasAvisos(L,FR.tipo,FR.niv)));
 $('#rcsv2').onclick=()=>guardarArchivo('revision-2026-resumen.csv','﻿'+csvTxt([['Código','Congregación','Distrito','Pastor','Ingresado 2026','Ingresos','Cajero (ofrendas)','Cajero con licencia','TPV','Bizum o transferencia',...MESES.slice(0,11).map(cap),'Primer ingreso','Meses sin ingresos','Revisar','Pendiente','Avisos']].concat(L.map(c=>[c.cod,c.nombre,c.dist,c.pastor,numCsv(c.total),c.ingresos,numCsv(c.met.Cajero||0),numCsv(c.met['Cajero (diezmos)']||0),numCsv(c.met.TPV||0),numCsv(c.met['Bizum o transferencia']||0),...c.meses.map(numCsv),c.desde||'enero',c.sinIngresos.join(', '),c.n.revisar,c.n.pendiente,c.n.aviso]))))};
async function fichaRev(cod){if(!REV){try{await cargarRev()}catch(e){toast('No se pudo cargar la revisión');return}}
 const c=REV.porCod[cod];if(!c){toast('Esta congregación no está en la revisión');return}
 const v=document.createElement('div');v.className='velo lado';v.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="Revisión 2026 de ${esc(c.nombre)}"><div class="modal-cab"><div><p class="nota" style="margin:0">${esc(c.cod)} · Distrito ${esc(c.dist)} · Revisión 2026</p><h2 style="font-size:24px">${esc(c.nombre)}</h2>
<p class="nota" style="margin:2px 0 0">${esc(c.pastor||'sin pastor')}${c.desde?` · primer ingreso del año en ${esc(c.desde)}`:''}</p><div style="margin-top:6px">${avisosH(c)}</div></div><button class="btn sm" data-x>Cerrar</button></div>
<div class="kpis" style="grid-template-columns:repeat(4,1fr)"><div class="kpi"><span>Ingresado 2026</span><b>${eur0(c.total)}</b><small>${c.ingresos} ingresos</small></div>${MET_R.filter(([k])=>k!=='Cajero (diezmos)').map(([k,n])=>{const v2=k==='Cajero'?c.caj:(c.met[k]||0),nn=k==='Cajero'?(c.nmet.Cajero||0)+(c.nmet['Cajero (diezmos)']||0):(c.nmet[k]||0);return `<div class="kpi"><span>${k==='Cajero'?'Cajero':esc(n)}</span><b>${eur0(v2)}</b><small>${nn} ingreso${nn===1?'':'s'}</small></div>`}).join('')}</div>
<section class="card" style="box-shadow:none"><div class="ch"><h2>Ingresos por mes</h2><p class="nota">libro diario, hasta el ${REV.hasta.split('-').reverse().join('/')}</p></div><div class="fig" id="rgf"></div></section>
<h3 style="margin:18px 0 6px">Avisos</h3>${c.incidencias.length?`<div style="display:grid;gap:8px">${c.incidencias.map(i=>`<div class="card" style="box-shadow:none;padding:10px 12px;border:1px solid var(--line2)"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill ${NIV[i.grav][1]}">${NIV[i.grav][0]}</span><b>${esc(i.tipo)}</b><span class="nota">${[i.fecha?fdR(i.fecha):'',i.metodo,i.importe!=null?eur(i.importe):''].filter(Boolean).map(esc).join(' · ')}</span></div><p style="margin:6px 0 0">${esc(i.texto)}</p></div>`).join('')}</div>`:'<p class="nota">Sin avisos: los ingresos de 2026 cuadran con las reglas de los formularios.</p>'}
<h3 style="margin:18px 0 6px">Conceptos 2026</h3>${hbars(c.conceptos.slice(0,8).map(([n,v2])=>[conceptoR(n),v2]),{tot:c.total})}
${c.internos?`<p class="nota" style="margin-top:8px">Además hay ${eur0(c.internos)} en asientos internos (cuenta INTERNA), que no son ingresos de la congregación y no se revisan.</p>`:''}
<div class="acciones"><button class="btn" id="rfc">Ver ficha de la congregación</button><button class="btn pri" id="rfcsv" ${c.incidencias.length?'':'disabled'}>Descargar sus avisos (CSV)</button></div></div>`;
 document.body.appendChild(v);const cerrar=()=>{v.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',k);v.onclick=e=>{if(e.target===v)cerrar()};v.querySelector('[data-x]').onclick=cerrar;
 barras(v.querySelector('#rgf'),M3.slice(0,11),[{n:'Ingresado',c:'var(--bar)',v:c.meses}],{H:190,full:MESES.slice(0,11).map(cap)});
 v.querySelector('#rfc').onclick=()=>{cerrar();if(BYC[cod])ficha(cod);else toast('No está en la lista de congregaciones')};
 v.querySelector('#rfcsv').onclick=()=>guardarArchivo(`revision-2026-${cod}.csv`,'﻿'+csvTxt(filasAvisos([c])));
 v.querySelector('[data-x]').focus()}
// ── Ahorro de las congregaciones (libro de ahorros frente al libro diario) ──
// Solo lectura. Los datos son «ahorro2026.json» (Drive › «Datos del panel»), que genera revision/ahorro.py del servicio con los dos Excel.
// Se carga al abrir la sección: si falta el archivo o el servicio aún no lo entrega, se explica aquí y el resto del panel no cambia.
let AHO=null,AHOP=null,FAH={vista:'saldos',q:'',dist:'',fil:'',ord:'saldo',lim:120,rev:'si',sit:''};
const REVA={si:['Revisar','p-fp'],forma:['Solo de forma','p-re'],no:['Casa','p-ok']},REVO={si:0,forma:1,no:2};
const fdL=s=>s?s.split('-').reverse().join('/'):'';
const eurN=v=>r2(+v||0).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2,useGrouping:'always'}).replace('-','−')+' €',eurN0=v=>Math.round(+v||0).toLocaleString('es-ES',{useGrouping:'always'}).replace('-','−')+' €',eurC=v=>`<span${v<-0.005?' style="color:var(--bad);font-weight:600"':''}>${eurN(v)}</span>`,eurM=v=>(v>0.005?'+':'')+eurN(v),kpiA=v=>`<b${v<-0.005?' style="color:var(--bad)"':''}>${eurN(v)}</b>`;
const nomAho=n=>{n=String(n||'').replace(/^CONG\.\s*/i,'');return n!=='IPUE'&&n===n.toUpperCase()?n.toLowerCase().replace(/(^|[\s.(])([a-záéíóúñü])/g,(m,a,b)=>a+b.toUpperCase()).replace(/ (De|Del|La|Las|Los|El|Y) /g,m=>m.toLowerCase()):n};
const impA=t=>{t=String(t||'').replace(/[€\s]/g,'');if(!t)return null;t=/,/.test(t)?t.replace(/\./g,'').replace(',','.'):/^\d{1,3}(\.\d{3})+$/.test(t)?t.replace(/\./g,''):t;const v=+t;return isFinite(v)&&v>0?r2(v):null};
function cargarAhorro(){if(!AHOP)AHOP=PANEL.archivo('ahorro2026').then(j=>{
 if(!j||j.v!==1||!Array.isArray(j.congregaciones)||!j.resumen||!j.ahorros?.hasta||!j.diario?.hasta)throw Object.assign(new Error('El archivo no tiene el formato esperado.'),{code:'formato'});
 const porLibro=Object.fromEntries(CONGS.map(c=>[norm(c.nombreLibro),c])),by={};
 for(const c of j.congregaciones){const b=BYC[c.cod]||porLibro[norm(c.nombre)]||null;
  Object.assign(c,{b,nom:b?b.nombre:nomAho(c.nombre),di:b?.dist||c.dist||'',saldo:r2(c.ap+c.ent-c.sal),sals:[],crus:[],ents:[],desp:[]});c.dia=r2(c.saldo+c.dEnt-c.dSal);by[c.nombre]=c}
 for(const[k,L]of[['sals',j.salidas],['crus',j.cruces],['ents',j.entradas],['desp',j.despues]])for(const x of L||[])by[x.nombre]?.[k].push(x);
 for(const c of j.congregaciones){c.nRev=c.sals.filter(s=>s.rev==='si').length+c.crus.length+c.ents.length;c.nForma=c.sals.filter(s=>s.rev==='forma').length}
 // Lo que no casa, en una sola lista: salidas del ahorro, cruces que solo están en el diario y entradas con diferencia.
 const fil=(n,d)=>d?`fila${/,/.test(String(n))?'s':''} ${n}`+(d.cta?` · ${d.cta}`:'')+(d.f?` · ${d.f.slice(8,10)}/${d.f.slice(5,7)}`:''):'';
 j.items=[...(j.salidas||[]).map(s=>({t:'Salida del ahorro',nombre:s.nombre,f:s.f,imp:s.imp,rev:s.rev,sit:s.sit,la:`fila ${s.fila}`,lad:s.desc,ld:s.d?fil(s.d.filas,s.d):'',ldd:s.d?.dest||s.d?.desc||'',nota:s.nota,dif:s.dif,x:s})),
  ...(j.cruces||[]).map(s=>({t:'Cruce del diario',nombre:s.nombre,f:s.f,imp:s.imp,rev:'si',sit:s.sit,la:'',lad:'',ld:fil(s.fila,{cta:'INTERNA'}),ldd:s.dest||s.desc,nota:s.nota,dif:-s.imp,x:s})),
  ...(j.entradas||[]).map(s=>{const p=s.a||s.d;return{t:'Entrada al ahorro',nombre:s.nombre,f:p.f,imp:p.imp,rev:'si',sit:s.sit,la:s.a?`fila ${s.a.fila}`:'',lad:'',ld:s.d?fil(s.d.fila,{cta:s.d.cta}):'',ldd:s.d&&s.d.concepto!=='AHORRO CONGREGACIONES'?s.d.concepto:'',nota:s.nota,dif:s.dif,x:s}})];
 for(const i of j.items)i.c=by[i.nombre]||{nom:nomAho(i.nombre),cod:i.x.cod||'',di:'',nombre:i.nombre};
 j.by=by;AHO=j;return j}).catch(e=>{AHOP=null;throw e});return AHOP}
function errAhorro(e){const m=String(e?.message||''),c=e?.code;
 if(c==='needs_reauth')return['Tu sesión ha caducado','Vuelve a entrar con tu cuenta de Google y abre de nuevo esta sección.'];
 if(c==='red')return['No hay conexión con el servicio','Comprueba internet y pulsa «Reintentar».'];
 if(!c&&!(e instanceof SyntaxError))return['El panel no pudo preparar los datos del ahorro',(m||'Error')+'. Es un fallo del propio panel, no del servicio ni de los libros: avisa a quien lo mantiene.'];
 if(c==='formato'||e instanceof SyntaxError)return['El archivo del ahorro no tiene el formato esperado','Hay que generarlo otra vez con «revision/ahorro.py» y subirlo a Drive › Formulario Digital Envíos › «Datos del panel». El resto del panel funciona igual.'];
 if(/no válido/i.test(m))return['El servicio todavía no entrega el archivo del ahorro','Falta publicar en Apps Script la versión del servicio «Tesorería IPUE» que lo incluye. Lo hace quien mantiene el panel. El resto del panel funciona igual.'];
 if(/ahorro2026/.test(m))return['Falta el archivo del ahorro en Drive','Hay que subir «ahorro2026.json» a Drive › Formulario Digital Envíos › «Datos del panel». Lo hace quien mantiene el panel. El resto del panel funciona igual.'];
 return['No se pudo cargar el ahorro',m?'El servicio respondió: '+m:'Vuelve a intentarlo en un momento.']}
const revAho=c=>[c.nRev?`<span class="pill p-fp">${c.nRev} por revisar</span>`:'',c.nForma?`<span class="pill p-re">${c.nForma} de forma</span>`:''].filter(Boolean).join(' ')||'<span class="nota">—</span>';
function filasSaldos(L,A){return[['Código','Congregación','Nombre en los libros','Distrito','Saldo inicial','Entradas','Nº de entradas','Salidas','Nº de salidas',`Saldo al ${fdL(A.ahorros.hasta)} (libro de ahorros)`,'Entradas después (diario)','Cruces después (diario)',`Saldo al ${fdL(A.diario.hasta)}`,'Saldo más bajo del año','Fecha del saldo más bajo','Partidas por revisar','Diferencias solo de forma']]
 .concat(L.map(c=>[c.cod,c.nom,c.nombre,c.di,numCsv(c.ap),numCsv(c.ent),c.nEnt,numCsv(c.sal),c.nSal,numCsv(c.saldo),numCsv(c.dEnt),numCsv(c.dSal),numCsv(c.dia),numCsv(c.min),fdL(c.minF),c.nRev,c.nForma]))}
function filasCuadre(L){return[['Partida','Código','Congregación','Distrito','Situación','Nivel','Fecha','Importe','Libro de ahorros','Descripción','Libro diario','Destino o concepto en el diario','Diferencia','Qué mirar']]
 .concat(L.map(i=>[i.t,i.c.cod,i.c.nom,i.c.di,i.sit,REVA[i.rev][0],fdL(i.f),numCsv(i.imp),i.la,i.lad,i.ld,i.ldd,numCsv(i.dif),i.nota]))}
V.ahorro=()=>{if(!AHO){$('#v').innerHTML='<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><p class="lead" style="margin:0">Cargando el ahorro…</p></div>';
  cargarAhorro().then(()=>{if(location.hash.slice(1)==='ahorro')V.ahorro()}).catch(e=>{if(!e?.code)console.error(e);if(location.hash.slice(1)!=='ahorro')return;const[t,d]=errAhorro(e);
   $('#v').innerHTML=`<div class="tit"><div><h1>Ahorro</h1><p class="lead">Ahorro de las congregaciones en el fondo nacional.</p></div></div>
<div class="card" style="max-width:640px;border-left:4px solid var(--warn)"><p style="margin:0"><b>${esc(t)}.</b></p><p class="nota" style="margin:6px 0 0">${esc(d)}</p><div class="acciones"><button class="btn pri" id="areint">Reintentar</button></div></div>`;
   $('#areint').onclick=()=>V.ahorro()});return}
 const A=AHO,R=A.resumen,CG=A.congregaciones,cc=fdR(A.ahorros.hasta),cd=fdR(A.diario.hasta),mc=+A.ahorros.hasta.slice(5,7),q=norm(FAH.q),DP=R.despues||{entradas:0,cruces:0,nEntradas:0,nCruces:0};
 const dia=r2(R.saldo+DP.entradas-DP.cruces),negs=CG.filter(c=>c.saldo<-0.005),fueron=CG.filter(c=>c.saldo>=-0.005&&c.min<-0.005);
 const nS=A.items.filter(i=>i.t==='Salida del ahorro'&&i.rev==='si').length,nC=(A.cruces||[]).length,nE=(A.entradas||[]).length,nRev=nS+nC+nE,cRev=CG.filter(c=>c.nRev).length;
 const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
 let cuerpo='',L=[];
 if(FAH.vista==='saldos'){
  const FIL={'':()=>true,neg:c=>c.saldo<-0.005||c.dia<-0.005,cero:c=>Math.abs(c.dia)<0.005,rev:c=>c.nRev>0,mov:c=>c.dEnt>0||c.dSal>0};
  const base=CG.filter(c=>(!q||norm(c.nom+' '+c.nombre+' '+c.cod).includes(q))&&(!FAH.dist||c.di==FAH.dist));
  const num=c=>+String(c.cod).slice(1)||0,ORD={saldo:(a,b)=>b.dia-a.dia,menor:(a,b)=>a.dia-b.dia,rev:(a,b)=>b.nRev-a.nRev||b.nForma-a.nForma||b.dia-a.dia,nombre:(a,b)=>a.nom.localeCompare(b.nom,'es'),cod:(a,b)=>num(a)-num(b)};
  L=base.filter(FIL[FAH.fil]||FIL['']).sort(ORD[FAH.ord]||ORD.saldo);const lim=FAH.lim||120,su=k=>L.reduce((s,c)=>s+c[k],0);
  cuerpo=`<div class="chips">${[['','Todas'],['neg','En negativo'],['cero','Sin saldo'],['rev','Con partidas por revisar'],['mov',`Con movimientos desde el ${cc}`]].map(([k,n])=>`<button class="chip" data-af="${k}" aria-pressed="${FAH.fil===k}">${n} <em>${base.filter(FIL[k]).length}</em></button>`).join('')}</div>
<div class="barra">${busc('aq',FAH.q,'Buscar congregación o código')}${selDist(FAH.dist,'ad')}
<select class="in" id="aord" aria-label="Ordenar por">${[['saldo','Ordenar: mayor saldo'],['menor','Ordenar: menor saldo'],['rev','Ordenar: por revisar'],['nombre','Ordenar: nombre'],['cod','Ordenar: código']].map(([k,n])=>`<option value="${k}" ${FAH.ord===k?'selected':''}>${n}</option>`).join('')}</select></div>
<div class="card scroll"><table class="stack"><thead><tr><th>Código</th><th>Congregación</th><th>D.</th><th class="n">Saldo inicial</th><th class="n">Entradas</th><th class="n">Salidas</th><th class="n">Saldo al ${cc}</th><th class="n">Desde entonces</th><th class="n">Saldo al ${cd}</th><th>Entradas por mes</th><th>Cuadre</th></tr></thead><tbody>
${L.slice(0,lim).map(c=>`<tr class="cl" data-ac="${esc(c.nombre)}"><td data-l="Código">${esc(c.cod)}</td><td data-l="Congregación"><b style="font-weight:600">${esc(c.nom)}</b></td><td data-l="Distrito">${esc(c.di)}</td><td class="n" data-l="Saldo inicial">${eurN(c.ap)}</td><td class="n" data-l="Entradas">${eurN(c.ent)}</td><td class="n" data-l="Salidas">${c.sal?eurN(c.sal):'—'}</td><td class="n" data-l="Saldo al ${cc}">${eurC(c.saldo)}</td><td class="n" data-l="Desde entonces">${c.dEnt||c.dSal?eurM(r2(c.dEnt-c.dSal)):'—'}</td><td class="n" data-l="Saldo al ${cd}"><b>${eurC(c.dia)}</b></td><td data-l="Por mes">${spark(c.em.slice(0,mc),96,24)}</td><td data-l="Cuadre">${revAho(c)}</td></tr>`).join('')||'<tr><td colspan="11" class="nota">Ninguna congregación con estos filtros.</td></tr>'}
${L.length>1?`<tr><td class="tot" colspan="3" data-l="">Suma de ${L.length} titulares</td><td class="n tot">${eurN(su('ap'))}</td><td class="n tot">${eurN(su('ent'))}</td><td class="n tot">${eurN(su('sal'))}</td><td class="n tot">${eurN(su('saldo'))}</td><td class="n tot">${eurM(r2(su('dEnt')-su('dSal')))}</td><td class="n tot">${eurN(su('dia'))}</td><td class="tot" colspan="2"></td></tr>`:''}</tbody></table>
${L.length>lim?`<button class="btn mas" id="amas">Ver ${Math.min(120,L.length-lim)} más</button>`:''}</div>`}
 else{
  const base=A.items.filter(i=>(!q||norm(i.c.nom+' '+i.nombre+' '+i.c.cod).includes(q))&&(!FAH.dist||i.c.di==FAH.dist));
  const S={};for(const i of base){const s=S[i.t+'|'+i.sit]||(S[i.t+'|'+i.sit]={k:i.t+'|'+i.sit,t:i.t,sit:i.sit,rev:i.rev,n:0,imp:0});s.n++;s.imp+=i.imp}
  const sits=Object.values(S).sort((a,b)=>REVO[a.rev]-REVO[b.rev]||b.n-a.n);
  L=base.filter(i=>(!FAH.rev||i.rev===FAH.rev)&&(!FAH.sit||i.t+'|'+i.sit===FAH.sit)).sort((a,b)=>REVO[a.rev]-REVO[b.rev]||a.c.nom.localeCompare(b.c.nom,'es')||String(a.f).localeCompare(String(b.f)));const lim=FAH.lim||120;
  const M=A.meses||[],ta=M.reduce((s,m)=>s+m.a,0),td=M.reduce((s,m)=>s+m.d,0);
  cuerpo=`<div class="g2"><section class="card"><div class="ch"><h2>Qué casa y qué no</h2><p class="nota">pulsa una fila para filtrar</p></div><div class="scroll"><table><thead><tr><th>Situación</th><th class="n">Partidas</th><th class="n">Importe</th></tr></thead><tbody>
${sits.map(s=>`<tr class="cl" data-as="${esc(s.k)}" ${FAH.sit===s.k?'aria-current="true" style="background:var(--soft)"':''}><td><b style="font-weight:600">${esc(s.sit)}</b><br><span class="pill ${REVA[s.rev][1]}">${REVA[s.rev][0]}</span> <small class="nota">${esc(s.t)}</small></td><td class="n">${s.n}</td><td class="n">${eurN(s.imp)}</td></tr>`).join('')||'<tr><td colspan="3" class="nota">Nada con estos filtros.</td></tr>'}</tbody></table></div></section>
<section class="card"><div class="ch"><h2>Entradas al ahorro, por mes</h2><p class="nota">hasta el ${cc}</p></div><div class="scroll"><table><thead><tr><th>Mes</th><th class="n">Ahorros</th><th class="n">Diario</th><th class="n">Diferencia</th></tr></thead><tbody>
${M.map(m=>{const d=r2(m.a-m.d);return `<tr><td>${cap(MESES[m.m-1])}</td><td class="n">${eurN(m.a)}</td><td class="n">${eurN(m.d)}</td><td class="n">${Math.abs(d)<0.005?'<span style="color:var(--ok)">✓ igual</span>':`<span class="pill p-fp">${eurM(d)}</span>`}</td></tr>`}).join('')}
<tr><td class="tot">Total</td><td class="n tot">${eurN(ta)}</td><td class="n tot">${eurN(td)}</td><td class="n tot">${Math.abs(ta-td)<0.005?'✓ igual':eurM(r2(ta-td))}</td></tr></tbody></table></div>
<p class="nota" style="margin-top:10px">${DP.nEntradas||DP.nCruces?`Después del ${cc}, el diario lleva ${pl(DP.nEntradas,'entrada','entradas')} de ahorro (${eurN(DP.entradas)}) y ${pl(DP.nCruces,'cruce','cruces')} (${eurN(DP.cruces)}) que todavía no están en el libro de ahorros. No son diferencias.`:`El diario no lleva movimientos de ahorro posteriores al ${cc}.`}</p></section></div>
<div class="chips" style="margin-top:18px">${[['si','Por revisar'],['forma','Solo de forma'],['no','Casan'],['','Todo']].map(([k,n])=>`<button class="chip" data-ar="${k}" aria-pressed="${FAH.rev===k}">${n} <em>${base.filter(i=>(!k||i.rev===k)&&(!FAH.sit||i.t+'|'+i.sit===FAH.sit)).length}</em></button>`).join('')}${FAH.sit?`<button class="chip" data-as="${esc(FAH.sit)}" aria-pressed="true">${esc(FAH.sit.split('|')[1])} ✕</button>`:''}</div>
<div class="barra">${busc('aq',FAH.q,'Buscar congregación o código')}${selDist(FAH.dist,'ad')}</div>
<div class="card scroll"><table class="stack"><thead><tr><th>Congregación</th><th>Fecha</th><th class="n">Importe</th><th>Libro de ahorros</th><th>Libro diario</th><th style="min-width:150px">Situación</th><th style="min-width:260px">Qué mirar</th></tr></thead><tbody>
${L.slice(0,lim).map(i=>`<tr class="cl" data-ac="${esc(i.nombre)}"><td data-l="Congregación"><b style="font-weight:600">${esc(i.c.nom)}</b><br><small class="nota" style="white-space:nowrap">${esc(i.t)}</small></td><td data-l="Fecha">${fdR(i.f)}</td><td class="n" data-l="Importe">${eurN(i.imp)}</td><td data-l="Ahorros">${i.la?esc(i.la)+(i.lad?`<br><small class="nota">${esc(conceptoR(i.lad))}</small>`:''):'<span class="nota">no está</span>'}</td><td data-l="Diario">${i.ld?esc(i.ld)+(i.ldd?`<br><small class="nota">${esc(conceptoR(i.ldd))}</small>`:''):'<span class="nota">no está</span>'}</td><td data-l="Situación"><span class="pill ${REVA[i.rev][1]}">${REVA[i.rev][0]}</span><br><small>${esc(i.sit)}</small></td><td data-l="Qué mirar">${esc(i.nota)||'<span class="nota">—</span>'}</td></tr>`).join('')||'<tr><td colspan="7" class="nota">Ninguna partida con estos filtros.</td></tr>'}</tbody></table>
${L.length>lim?`<button class="btn mas" id="amas">Ver ${Math.min(120,L.length-lim)} más</button>`:''}</div>`}
 $('#v').innerHTML=`<div class="tit"><div><h1>Ahorro</h1><p class="lead">Lo que cada congregación tiene ahorrado en el fondo nacional, según el libro de ahorros (hasta el ${fdL(A.ahorros.hasta)}) y el libro diario (hasta el ${fdL(A.diario.hasta)}).</p></div>
<div class="acciones" style="margin:0"><button class="btn" id="acsv2">Cuadre (CSV)</button><button class="btn pri" id="acsv">Saldos (CSV)</button></div></div>
<div class="card" style="margin-bottom:16px;border-left:4px solid var(--brand)"><p style="margin:0"><b>Solo se consulta.</b> Son los dos libros de Excel tal como estaban el ${fdL(A.generado)}; desde aquí no se cambia ninguno.</p>
<p class="nota" style="margin:6px 0 0">«Saldo al ${cd}» suma al saldo del libro de ahorros las entradas de ahorro que el diario lleva anotadas después del ${cc} y resta sus cruces «CRUCE AHORRO». Un pago por banco con cargo al ahorro no se distingue en el diario: no baja el saldo hasta que se anota en el libro de ahorros.</p></div>
<div class="kpis"><div class="kpi"><span>Saldo al ${cc}</span><b>${eurN0(R.saldo)}</b><small>${CG.length} titulares · inicial ${eurN0(R.apertura)} + entradas ${eurN0(R.entradas)} − salidas ${eurN0(R.salidas)}</small></div>
<div class="kpi"><span>Saldo al ${cd}</span><b>${eurN0(dia)}</b><small>${DP.nEntradas||DP.nCruces?`con ${pl(DP.nEntradas,'entrada','entradas')} y ${pl(DP.nCruces,'cruce','cruces')} del diario desde el ${cc}`:'sin movimientos en el diario desde entonces'}</small></div>
<div class="kpi"><span>En negativo</span><b${negs.length?' style="color:var(--bad)"':''}>${negs.length}</b><small>${negs.length?`suman ${eurN(negs.reduce((s,c)=>s+c.saldo,0))}`:'ninguna congregación'}${fueron.length?` · ${fueron.length===1?'otra lo estuvo':`otras ${fueron.length} lo estuvieron`} durante el año`:''}</small></div>
<div class="kpi"><span>Por revisar</span><b>${nRev}</b><small>${nRev?`${pl(nS,'salida','salidas')}, ${pl(nC,'cruce','cruces')} y ${pl(nE,'entrada','entradas')}, en ${pl(cRev,'congregación','congregaciones')}`:'los dos libros casan'}</small></div></div>
<div class="vista" role="group" aria-label="Vista" style="margin-bottom:14px">${[['saldos','Saldos'],['cuadre','Cuadre con el diario']].map(([k,n])=>`<button data-av="${k}" aria-pressed="${FAH.vista===k}">${n}</button>`).join('')}</div>
${cuerpo}
<p class="nota" style="margin-top:10px">Datos generados el ${fdL(A.generado)}. Para actualizarlos hay que generar de nuevo «ahorro2026.json» con los dos libros y sustituirlo en Drive.</p>`;
 const up=id=>{FAH={...FAH,q:$('#aq').value,dist:$('#ad').value,ord:$('#aord')?.value||FAH.ord,lim:120};repinta(V.ahorro,id)};
 $('#aq').oninput=()=>up('aq');$('#ad').onchange=()=>up();if($('#aord'))$('#aord').onchange=()=>up();
 $$('[data-av]').forEach(b=>b.onclick=()=>{FAH={...FAH,vista:b.dataset.av,lim:120};repinta(V.ahorro)});
 $$('[data-af]').forEach(b=>b.onclick=()=>{FAH={...FAH,fil:b.dataset.af,lim:120};repinta(V.ahorro)});
 $$('[data-ar]').forEach(b=>b.onclick=()=>{FAH={...FAH,rev:b.dataset.ar,lim:120};repinta(V.ahorro)});
 $$('[data-as]').forEach(b=>b.onclick=()=>{const k=b.dataset.as,s=FAH.sit===k?'':k;FAH={...FAH,sit:s,rev:s?'':FAH.rev||'si',lim:120};repinta(V.ahorro)});
 const am=$('#amas');if(am)am.onclick=()=>{FAH.lim=(FAH.lim||120)+120;repinta(V.ahorro)};
 $$('[data-ac]').forEach(tr=>tr.onclick=()=>fichaAhorro(tr.dataset.ac));
 const filtrado=FAH.q||FAH.dist?'-filtrado':'';
 $('#acsv').onclick=()=>{const Ls=FAH.vista==='saldos'?L:CG.filter(c=>(!q||norm(c.nom+' '+c.nombre+' '+c.cod).includes(q))&&(!FAH.dist||c.di==FAH.dist));guardarArchivo(`ahorro-${A.anio}-saldos${filtrado||(FAH.vista==='saldos'&&FAH.fil?'-filtrado':'')}.csv`,'﻿'+csvTxt(filasSaldos(Ls,A)))};
 $('#acsv2').onclick=()=>{const Li=FAH.vista==='cuadre'?L:A.items.filter(i=>i.rev!=='no'&&(!q||norm(i.c.nom+' '+i.nombre+' '+i.c.cod).includes(q))&&(!FAH.dist||i.c.di==FAH.dist));guardarArchivo(`ahorro-${A.anio}-cuadre${filtrado}.csv`,'﻿'+csvTxt(filasCuadre(Li)))}};
function fichaAhorro(nombre){const A=AHO,c=A?.by[nombre];if(!c){toast('No está en el libro de ahorros');return}
 const cc=fdR(A.ahorros.hasta),cd=fdR(A.diario.hasta),mc=+A.ahorros.hasta.slice(5,7);let run=c.ap;
 const meses=c.em.slice(0,mc).map((e,i)=>{const s=c.sm?.[i]||0;run=r2(run+e-s);return[i,e,s,run]}),its=A.items.filter(i=>i.nombre===nombre&&i.rev!=='no').sort((a,b)=>REVO[a.rev]-REVO[b.rev]||String(a.f).localeCompare(String(b.f)));
 const pills=[c.saldo<-0.005||c.dia<-0.005?'<span class="pill p-in">En negativo</span>':'',c.nRev?`<span class="pill p-fp">${c.nRev} por revisar</span>`:'',c.nForma?`<span class="pill p-re">${c.nForma} de forma</span>`:''].filter(Boolean).join(' ');
 const v=document.createElement('div');v.className='velo lado';v.innerHTML=`<div class="modal" role="dialog" aria-modal="true" aria-label="Ahorro de ${esc(c.nom)}"><div class="modal-cab"><div><p class="nota" style="margin:0">${esc(c.cod||'sin código')}${c.di?` · Distrito ${esc(c.di)}`:''} · Ahorro ${esc(A.anio)}</p><h2 style="font-size:24px">${esc(c.nom)}</h2>
<p class="nota" style="margin:2px 0 0">En los libros: ${esc(c.nombre)}</p>${pills?`<div style="margin-top:6px">${pills}</div>`:''}</div><button class="btn sm" data-x>Cerrar</button></div>
<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))"><div class="kpi"><span>Saldo al ${cc}</span>${kpiA(c.saldo)}<small>libro de ahorros</small></div>
<div class="kpi"><span>Desde entonces</span><b>${c.dEnt||c.dSal?eurM(r2(c.dEnt-c.dSal)):'—'}</b><small>${c.dEnt||c.dSal?`entradas ${eurN(c.dEnt)} · cruces ${eurN(c.dSal)}`:'sin movimientos en el diario'}</small></div>
<div class="kpi"><span>Saldo al ${cd}</span>${kpiA(c.dia)}<small>con lo anotado en el diario</small></div>
<div class="kpi"><span>Saldo más bajo</span>${kpiA(c.min)}<small>${c.minF?'el '+fdL(c.minF):'sin movimientos'}</small></div></div>
<section class="card" style="box-shadow:none;border:1px solid var(--line2)"><div class="ch"><h2>¿Alcanza para un cruce?</h2><p class="nota">con el saldo al ${cd}</p></div>
<div class="barra" style="margin:0"><input class="in" id="aimp" type="text" inputmode="decimal" autocomplete="off" placeholder="Importe del cruce" aria-label="Importe del cruce" style="max-width:260px"><span id="ares" role="status" class="nota">Escribe el importe que pide la congregación.</span></div>
${c.nRev?`<p class="nota" style="margin:8px 0 0">Tiene ${c.nRev===1?'una partida':c.nRev+' partidas'} por revisar: su saldo puede cambiar cuando se aclare${c.nRev===1?'':'n'}.</p>`:''}</section>
<h3 style="margin:18px 0 6px">Mes a mes</h3><div class="scroll"><table><thead><tr><th>Mes</th><th class="n">Entradas</th><th class="n">Salidas</th><th class="n">Saldo a fin de mes</th></tr></thead><tbody>
<tr><td>Saldo inicial</td><td class="n"></td><td class="n"></td><td class="n">${eurC(c.ap)}</td></tr>${meses.map(([i,e,s,r])=>`<tr><td>${cap(MESES[i])}</td><td class="n">${e?eurN(e):'—'}</td><td class="n">${s?eurN(s):'—'}</td><td class="n">${eurC(r)}</td></tr>`).join('')}
<tr><td class="tot">Total ${esc(A.anio)}</td><td class="n tot">${eurN(c.ent)}</td><td class="n tot">${c.sal?eurN(c.sal):'—'}</td><td class="n tot">${eurN(c.saldo)}</td></tr></tbody></table></div>
<h3 style="margin:18px 0 6px">Salidas del ahorro</h3>${c.sals.length?`<div style="display:grid;gap:8px">${c.sals.map(s=>`<div class="card" style="box-shadow:none;padding:10px 12px;border:1px solid var(--line2)"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill ${REVA[s.rev][1]}">${REVA[s.rev][0]}</span><b>${eurN(s.imp)}</b><span class="nota">${esc([fdR(s.f),conceptoR(s.desc||''),'fila '+s.fila].filter(Boolean).join(' · '))}</span></div>
<p style="margin:6px 0 0">${esc(s.sit)}${s.d?` <span class="nota">· diario: fila${/,/.test(s.d.filas)?'s':''} ${esc(s.d.filas)} · ${esc(s.d.cta)} · ${fdR(s.d.f)}${s.d.dest?' · '+esc(conceptoR(s.d.dest)):''}</span>`:''}</p>${s.nota?`<p class="nota" style="margin:4px 0 0">${esc(s.nota)}</p>`:''}</div>`).join('')}</div>`:'<p class="nota">No ha sacado nada del ahorro este año.</p>'}
${its.filter(i=>i.t!=='Salida del ahorro').length?`<h3 style="margin:18px 0 6px">Otras partidas por revisar</h3><div style="display:grid;gap:8px">${its.filter(i=>i.t!=='Salida del ahorro').map(i=>`<div class="card" style="box-shadow:none;padding:10px 12px;border:1px solid var(--line2)"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill p-fp">Revisar</span><b>${eurN(i.imp)}</b><span class="nota">${esc([i.t,fdR(i.f),i.la?'ahorros: '+i.la:'',i.ld?'diario: '+i.ld:''].filter(Boolean).join(' · '))}</span></div><p style="margin:6px 0 0">${esc(i.sit)}</p>${i.nota?`<p class="nota" style="margin:4px 0 0">${esc(i.nota)}</p>`:''}</div>`).join('')}</div>`:''}
<h3 style="margin:18px 0 6px">Después del ${cc}, en el diario</h3>${c.desp.length?c.desp.map(x=>`<div class="rl"><span>${x.t==='cru'?'Cruce del ahorro':'Entrada al ahorro'}<small> · ${fdR(x.f)} · fila ${esc(x.fila)}${x.desc?' · '+esc(conceptoR(x.desc)):''}</small></span><span>${x.t==='cru'?'−'+eurN(x.imp):'+'+eurN(x.imp)}</span></div>`).join(''):'<p class="nota">El diario no lleva nada de su ahorro después de esa fecha.</p>'}
<div class="acciones">${c.b?'<button class="btn" id="afc">Ver ficha de la congregación</button>':''}<button class="btn pri" id="afcsv">Descargar su ahorro (CSV)</button></div></div>`;
 document.body.appendChild(v);const cerrar=()=>{v.remove();document.removeEventListener('keydown',k)},k=e=>{if(e.key==='Escape')cerrar()};document.addEventListener('keydown',k);v.onclick=e=>{if(e.target===v)cerrar()};v.querySelector('[data-x]').onclick=cerrar;
 const inp=v.querySelector('#aimp'),res=v.querySelector('#ares');inp.oninput=()=>{const x=impA(inp.value);res.className='';res.style.fontWeight='600';
  if(x==null){res.className='nota';res.style.fontWeight='';res.style.color='';res.textContent=inp.value.trim()?'Escribe solo el importe, por ejemplo 510,00.':'Escribe el importe que pide la congregación.';return}
  const q2=r2(c.dia-x);res.style.color=q2>=-0.005?'var(--ok)':'var(--bad)';res.textContent=q2>=-0.005?`Sí alcanza: le quedarían ${eurN(Math.max(0,q2))}.`:`No alcanza: faltan ${eurN(-q2)}.`};
 const afc=v.querySelector('#afc');if(afc)afc.onclick=()=>{cerrar();ficha(c.b.cod)};
 v.querySelector('#afcsv').onclick=()=>guardarArchivo(`ahorro-${A.anio}-${c.cod||norm(c.nom).replace(/[^a-z0-9]+/g,'-')}.csv`,'﻿'+csvTxt([['Congregación',c.nom],['Código',c.cod],[`Saldo al ${fdL(A.ahorros.hasta)}`,numCsv(c.saldo)],[`Saldo al ${fdL(A.diario.hasta)}`,numCsv(c.dia)],[],['Mes','Entradas','Salidas','Saldo a fin de mes'],['Saldo inicial','','',numCsv(c.ap)],...meses.map(([i,e,s,r])=>[cap(MESES[i]),numCsv(e),numCsv(s),numCsv(r)]),[],...filasCuadre(A.items.filter(i=>i.nombre===nombre))]));
 v.querySelector('[data-x]').focus()}
// Desde la ficha de una congregación: su ahorro, si lo tiene y los datos están disponibles.
async function fichaAhorroCod(cod){if(!AHO){try{await cargarAhorro()}catch(e){toast(errAhorro(e)[0]);return}}
 const c=AHO.congregaciones.find(x=>x.b?.cod===cod||x.cod===cod);if(!c){toast('No tiene ahorro en el libro de ahorros');return}fichaAhorro(c.nombre)}
document.addEventListener('panel:entrada',()=>{if(CARGADO&&!AHO&&location.hash.slice(1)==='ahorro')V.ahorro()});
// ── Credenciales de acceso (solo el propietario, con contraseña personal) ──
// Las contraseñas no están en la hoja: el servicio las lee de FileMaker en el momento (formato «API Tesorería Congregaciones»)
// del Claude de escritorio de quien abre el panel, y solo viajan dentro del PDF o del correo. No se guardan.
const PDFW={H:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],B:[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],I:[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500]};
const CRED={token:null,caduca:0,f:{q:'',letra:'',dist:'',rol:''},marcados:new Set()};
const CP1252={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
const aWin=s=>[...String(s??'')].map(ch=>{const c=ch.codePointAt(0);return c<128||(c>=160&&c<256)?c:(CP1252[c]||63)});
const FUENTE={F1:'H',F2:'B',F3:'I',F5:'C',H:'H',B:'B',I:'I',C:'C'};
const anchoTxt=(s,f,t)=>{const k=FUENTE[f]||'H';return aWin(s).reduce((a,b)=>a+(k==='C'?600:(PDFW[k][b-32]??556)),0)*t/1000};
const litPdf=s=>'('+aWin(s).map(b=>b===40||b===41||b===92?'\\'+String.fromCharCode(b):b>126||b<32?'\\'+b.toString(8).padStart(3,'0'):String.fromCharCode(b)).join('')+')';
function partirTxt(s,f,t,ancho){const out=[];for(const par of String(s).split('\n')){let l='';for(const w of par.split(' ')){const p=l?l+' '+w:w;if(anchoTxt(p,f,t)>ancho&&l){out.push(l);l=w}else l=p}out.push(l)}return out}
const rgbPdf=h=>[0,2,4].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(' ');
// Logo en JPEG (fondo blanco), una vez.
let LOGOJ=null;
async function logoJpeg(){if(LOGOJ)return LOGOJ;const img=new Image();img.src='logo-ipue.png';await img.decode();
 const k=Math.min(1,320/img.naturalHeight),c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);
 const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
 const b=Uint8Array.from(atob(c.toDataURL('image/jpeg',.92).split(',')[1]),x=>x.charCodeAt(0));return LOGOJ={b,w:c.width,h:c.height}}
// PDF de una página A4 con fuentes estándar (Helvetica y Courier), sin librerías.
async function pdfCredencial(o){
 const W=595.28,H=841.89,M=56,L=await logoJpeg(),cs=[];let y;
 const NAVY='06224A',TXT='1A1A1A',GRIS='4B5563',AZUL='0E57B5';
 const txt=(s,x,yy,f,t,col=TXT)=>cs.push(`BT /${f} ${t} Tf ${rgbPdf(col)} rg ${x.toFixed(2)} ${yy.toFixed(2)} Td ${litPdf(s)} Tj ET`);
 const der=(s,xr,yy,f,t,col)=>txt(s,xr-anchoTxt(s,f,t),yy,f,t,col);
 const cen=(s,yy,f,t,col)=>txt(s,(W-anchoTxt(s,f,t))/2,yy,f,t,col);
 const caja=(x,yy,w,h,r,fill,stroke)=>{const k=.5523*r;cs.push(`${rgbPdf(fill)} rg ${rgbPdf(stroke)} RG 0.8 w ${x+r} ${yy} m ${x+w-r} ${yy} l ${x+w-r+k} ${yy} ${x+w} ${yy+r-k} ${x+w} ${yy+r} c ${x+w} ${yy+h-r} l ${x+w} ${yy+h-r+k} ${x+w-r+k} ${yy+h} ${x+w-r} ${yy+h} c ${x+r} ${yy+h} l ${x+r-k} ${yy+h} ${x} ${yy+h-r+k} ${x} ${yy+h-r} c ${x} ${yy+r} l ${x} ${yy+r-k} ${x+r-k} ${yy} ${x+r} ${yy} c b`)};
 const linea=(x1,y1,x2,y2,col,g=.6)=>cs.push(`${rgbPdf(col)} RG ${g} w ${x1} ${y1} m ${x2} ${y2} l S`);
 const parrafo=(s,x,yy,ancho,f='F1',t=10.5,col=TXT,int=15)=>{for(const l of partirTxt(s,f,t,ancho)){txt(l,x,yy,f,t,col);yy-=int}return yy};
 // Membrete
 const lh=50,lw=lh*L.w/L.h;cs.push(`q ${lw.toFixed(2)} 0 0 ${lh} ${M} ${H-M-lh+6} cm /Im1 Do Q`);
 linea(M+lw+12,H-M-lh+12,M+lw+12,H-M+2,'9DB8DC',.8);
 txt('RECAUDACIÓN GENERAL',M+lw+22,H-M-16,'F2',10,NAVY);txt('Formulario Digital Envíos',M+lw+22,H-M-30,'F3',9,AZUL);
 [['IGLESIA PENTECOSTAL UNIDA EN EUROPA','F2'],['Sede Administrativa Nacional','F1'],['Calle Constitución, 97. (28946) Fuenlabrada','F1'],['Madrid, España','F1'],['recaudacion@ipue.es','F1']].forEach(([s,f],i)=>der(s,W-M,H-M-4-i*11,f,8,NAVY));
 linea(M,H-M-lh-6,W-M,H-M-lh-6,'D3DEEA',.8);
 y=H-M-lh-58;cen('CREDENCIALES DE ACCESO',y,'F2',20,TXT);y-=20;cen((o.rol==='Pastor'?'Pastor':'Recaudador local')+' · Formulario Digital Envíos',y,'F3',11,AZUL);
 y-=40;txt(o.nombre,M,y,'F2',12,TXT);y-=16;txt(`${o.cong} (${o.cod}) · Distrito ${o.dist}`,M,y,'F1',10.5,GRIS);
 y-=28;y=parrafo(`Le hacemos llegar sus datos para entrar en el Formulario Digital Envíos, donde se declara el desglose de cada ingreso al fondo nacional (cajero, TPV o Bizum) con la foto de su justificante.`,M,y,W-2*M);
 // Recuadro de credenciales
 y-=14;const bh=104;caja(M,y-bh,W-2*M,bh,10,'F3F7FB','D3DEEA');
 const fila=(et,val,yy,f,t)=>{txt(et,M+20,yy,'F2',9,GRIS);txt(val,M+150,yy,f,t,f==='F5'?TXT:NAVY)};
 fila('DIRECCIÓN','https://recaudacion.ipue.app',y-28,'F2',12);linea(M+20,y-40,W-M-20,y-40,'D3DEEA');
 fila('USUARIO',o.usuario,y-60,'F5',13);linea(M+20,y-72,W-M-20,y-72,'D3DEEA');
 fila('CONTRASEÑA',o.clave,y-92,'F5',13);
 y-=bh+30;txt('Cómo entrar',M,y,'F2',12,NAVY);y-=20;
 ['Abra https://recaudacion.ipue.app en el móvil o en el ordenador.','Escriba su usuario y su contraseña tal como aparecen aquí: se distinguen las mayúsculas y las minúsculas.','Declare cada ingreso como tarde 24 horas después de hacerlo, con la foto del justificante.']
  .forEach((s,i)=>{txt(String(i+1)+'.',M+4,y,'F2',10.5,AZUL);y=parrafo(s,M+22,y,W-2*M-22)-4});
 // Aviso
 y-=12;const av=o.rol==='Pastor'?'Es la contraseña de pastor de su congregación. Es personal: no la comparta ni la envíe por mensajes. Si cree que otra persona la conoce, avise a Recaudación para cambiarla.':'Es la contraseña de recaudador de su congregación, la misma para todos sus recaudadores locales. No la comparta con nadie más ni la envíe por mensajes. Si cree que otra persona la conoce, avise a Recaudación para cambiarla.';
 const avL=partirTxt(av,'F1',10,W-2*M-36),ah=36+avL.length*14;caja(M,y-ah,W-2*M,ah,10,'FDF0EE','F3C7BE');
 txt('Guarde estas credenciales en un lugar seguro',M+18,y-20,'F2',10.5,'B4412F');let yy=y-36;avL.forEach(l=>{txt(l,M+18,yy,'F1',10,TXT);yy-=14});
 y-=ah+24;y=parrafo('Si no puede entrar, pulse «¿No puedes entrar?» en la pantalla de acceso y Recaudación le ayudará.',M,y,W-2*M,'F3',10,GRIS);
 // Pie: franja con los colores de las secciones y datos de emisión
 const cols=['009FDA','00338D','7B3FA0','0F766E','C27C0E','4A5D73'],fw=(W-2*M)/cols.length;cols.forEach((c,i)=>cs.push(`${rgbPdf(c)} rg ${(M+i*fw).toFixed(2)} 70 ${(fw-1.5).toFixed(2)} 3 re f`));
 txt('Recaudación General · Sede Administrativa Nacional · Iglesia Pentecostal Unida en Europa',M,54,'F1',8,GRIS);der(`Emitido el ${fS(new Date()).slice(0,10)}`,W-M,54,'F1',8,GRIS);
 // Montaje del archivo
 const enc=new TextEncoder(),partes=[],offs=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;partes.push(b);len+=b.length};
 const stream=cs.join('\n'),objs=[
  '<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
  `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F5 7 0 R >> /XObject << /Im1 8 0 R >> >> /Contents 9 0 R >>`,
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>',
  null,`<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}\nendstream`,
  `<< /Title ${litPdf('Credenciales de acceso · '+o.cong)} /Author ${litPdf('Recaudación General IPUE')} /Producer (Panel de Recaudacion) >>`];
 put('%PDF-1.4\n%âãÏÓ\n');
 objs.forEach((ob,i)=>{offs.push(len);if(i===7){put(`8 0 obj\n<< /Type /XObject /Subtype /Image /Width ${L.w} /Height ${L.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${L.b.length} >>\nstream\n`);put(L.b);put('\nendstream\nendobj\n')}else put(`${i+1} 0 obj\n${ob}\nendobj\n`)});
 const xref=len;put(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root 1 0 R /Info ${objs.length} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
 const out=new Uint8Array(len);let p=0;partes.forEach(b=>{out.set(b,p);p+=b.length});return out}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const nomArchivo=o=>`Credenciales ${o.rol==='Pastor'?'pastor':'recaudador'} ${o.cod} ${o.cong} - ${o.nombre}.pdf`.replace(/[\\/:*?"<>|]/g,'-');

// Contraseña personal: el servicio guarda solo su huella (propiedad PANEL_CRED) y la comprueba; 5 fallos bloquean 15 minutos.
async function puedeCred(){return PANEL.ses()?.rol==='propietario'}
function abrirCredenciales(){if(CRED.token&&Date.now()<CRED.caduca)return listaCred();
 const m=modal(`<div class="modal-cab"><div><h2>Credenciales de acceso</h2><p class="nota" style="margin:2px 0 0">Solo para ti · con tu contraseña personal</p></div><button class="btn sm" data-cerrar>Cerrar</button></div><div id="cgate"><p class="nota">Comprobando…</p></div>`);
 m.v.querySelector('.modal').style.maxWidth='460px';const g=m.v.querySelector('#cgate');
 PANEL.api('panel.credEstado',{}).then(v=>{const hay=v.existe;
  g.innerHTML=v.bloqueado?'<p class="err">Demasiados intentos. Vuelve a intentarlo dentro de 15 minutos.</p>':
   `<form id="cf" style="display:grid;gap:10px" autocomplete="off">${hay?'':'<p style="margin:0">Es la primera vez: crea tu contraseña personal (al menos 10 caracteres). El servicio solo guarda su huella; nadie más la ve. Si la olvidas, se borra la propiedad PANEL_CRED del servicio y se crea otra.</p>'}
   <label class="nota" for="cp1">${hay?'Contraseña personal':'Nueva contraseña personal'}</label><input class="in" id="cp1" type="password" autocomplete="${hay?'current-password':'new-password'}" style="border-radius:12px">
   ${hay?'':'<label class="nota" for="cp2">Repítela</label><input class="in" id="cp2" type="password" autocomplete="new-password" style="border-radius:12px">'}
   <p class="err" id="cerr" role="alert" style="margin:0;color:var(--bad)"></p><button class="btn pri">${hay?'Entrar':'Crear y entrar'}</button></form>`;
  const f=g.querySelector('#cf');if(!f)return;g.querySelector('#cp1').focus();
  f.onsubmit=async e=>{e.preventDefault();const c1=g.querySelector('#cp1').value,er=g.querySelector('#cerr'),bt=f.querySelector('button');er.textContent='';bt.disabled=true;
   try{let r;if(!hay){const c2=g.querySelector('#cp2').value;if(c1.length<10)throw new Error('Usa al menos 10 caracteres.');if(c1!==c2)throw new Error('Las dos contraseñas no coinciden.');
     r=await PANEL.api('panel.credCrear',{clave:c1})}else r=await PANEL.api('panel.credAbrir',{clave:c1});
    CRED.token=r.credToken;CRED.caduca=r.caduca;m.cerrar();listaCred()}
   catch(x){er.textContent=x.message||'No se pudo comprobar.';bt.disabled=false;g.querySelector('#cp1').select()}}}).catch(e=>{g.innerHTML=`<p>${esc(msgErr(e))}</p>`})}
function personasCred(){const L=[];USERS.forEach(u=>{if(!u.activo||!/^(Pastor|Recaudador local)$/.test(u.rol))return;u.cods.forEach(cod=>{const c=BYC[cod];if(!c)return;
  L.push({k:u.u+'|'+cod,usuario:u.u,nombre:u.n||u.u,rol:u.rol,cod,cong:c.nombre,dist:c.dist,correo:(u.correo||(u.rol==='Pastor'?c.correo:'')||'').trim()})})});
 return L.sort((a,b)=>a.cong.localeCompare(b.cong,'es')||(a.rol==='Pastor'?-1:1)-(b.rol==='Pastor'?-1:1)||a.nombre.localeCompare(b.nombre,'es'))}
function listaCred(){const P=personasCred(),f=CRED.f;
 const m=modal(`<div class="modal-cab"><div><h2>Credenciales de acceso</h2><p class="nota" style="margin:2px 0 0">Pastores y recaudadores locales activos · las contraseñas se leen de FileMaker al generar</p></div><div style="display:flex;gap:6px"><button class="btn sm" id="cbloq" title="Cierra y vuelve a pedir tu contraseña personal">Bloquear</button><button class="btn sm" data-cerrar>Cerrar</button></div></div><div id="cl"></div>`);
 m.v.classList.add('lado');const box=m.v.querySelector('#cl');m.v.querySelector('#cbloq').onclick=()=>{CRED.token=null;CRED.marcados.clear();m.cerrar();toast('Credenciales bloqueadas')};
 const filtrar=()=>{const q=norm(f.q);return P.filter(p=>(!q||norm(`${p.cong} ${p.cod} ${p.nombre} ${p.usuario} ${p.correo}`).includes(q))&&(!f.letra||norm(p.cong).startsWith(f.letra.toLowerCase()))&&(!f.dist||p.dist==f.dist)&&(!f.rol||p.rol===f.rol))};
 const LETRAS=[...new Set(P.map(p=>norm(p.cong).charAt(0).toUpperCase()))].filter(x=>/[A-Z]/.test(x)).sort();
 // Solo cambia el contador y los botones al marcar, para no perder la posición de la lista.
 const contador=()=>{const n=CRED.marcados.size,sinC=[...CRED.marcados].filter(k=>!P.find(p=>p.k===k)?.correo).length,q=x=>box.querySelector(x);if(!q('#cnum'))return;
  q('#cnum').innerHTML=`<b>${n}</b> marcado${n===1?'':'s'}${sinC?` · ${sinC} sin correo`:''}`;q('#cqm').disabled=!n;
  q('#cpdf').textContent=`Descargar PDF (${n})`;q('#cpdf').disabled=!n;q('#cmail').textContent=`Enviar por correo (${n-sinC})`;q('#cmail').disabled=!(n-sinC)};
 const pinta=foco=>{const V=filtrar();
  box.innerHTML=`<div class="barra" style="flex-wrap:wrap">${busc('cq',f.q,'Buscar congregación, nombre, usuario o correo')}${selDist(f.dist,'cd')}
  <select class="in" id="cr" aria-label="Rol"><option value="">Pastores y recaudadores</option><option ${f.rol==='Pastor'?'selected':''}>Pastor</option><option ${f.rol==='Recaudador local'?'selected':''}>Recaudador local</option></select></div>
  <div class="chips" style="margin:6px 0 10px;gap:4px" role="group" aria-label="Letra inicial de la congregación"><button class="chip" data-le="" aria-pressed="${!f.letra}">Todas</button>${LETRAS.map(l=>`<button class="chip" data-le="${l}" aria-pressed="${f.letra===l}" style="min-width:34px;padding:0 9px">${l}</button>`).join('')}</div>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px"><button class="btn sm" id="cmv">Marcar los ${V.length} visibles</button><button class="btn sm" id="cqm">Quitar marcas</button>
   <span class="nota" style="margin-left:auto" id="cnum" aria-live="polite"></span></div>
  <div class="card scroll" style="padding:0"><table class="stack"><thead><tr><th style="width:34px"></th><th>Congregación</th><th>D.</th><th>Rol</th><th>Nombre</th><th>Usuario</th><th>Correo</th></tr></thead><tbody>
  ${V.slice(0,400).map(p=>`<tr><td><input type="checkbox" data-ck="${esc(p.k)}" ${CRED.marcados.has(p.k)?'checked':''} aria-label="Marcar a ${esc(p.nombre)}"></td><td><b style="font-weight:600">${esc(p.cong)}</b> <small class="nota">${esc(p.cod)}</small></td><td>${esc(p.dist)}</td><td>${p.rol==='Pastor'?'Pastor':'Recaudador'}</td><td>${esc(p.nombre)}</td><td><code>${esc(p.usuario)}</code></td><td>${p.correo?esc(p.correo):'<span class="nota">—</span>'}</td></tr>`).join('')||'<tr><td colspan="7" class="nota">Nadie con estos filtros.</td></tr>'}
  </tbody></table>${V.length>400?`<p class="nota" style="padding:8px 12px">Se muestran 400 de ${V.length}: filtra para ver el resto.</p>`:''}</div>
  <div class="acciones" style="position:sticky;bottom:-22px;background:var(--card);padding:12px 0 4px;margin-top:10px"><button class="btn" id="cpdf"></button><button class="btn pri" id="cmail"></button></div>
  <p class="nota" id="cest" role="status"></p>`;
  const up=()=>{f.q=box.querySelector('#cq').value;f.dist=box.querySelector('#cd').value;f.rol=box.querySelector('#cr').value;pinta('cq')};
  box.querySelector('#cq').oninput=up;box.querySelector('#cd').onchange=up;box.querySelector('#cr').onchange=up;
  if(foco){const e=box.querySelector('#'+foco);e.focus();e.setSelectionRange?.(e.value.length,e.value.length)}
  box.querySelectorAll('[data-le]').forEach(b=>b.onclick=()=>{f.letra=b.dataset.le;pinta()});
  box.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{c.checked?CRED.marcados.add(c.dataset.ck):CRED.marcados.delete(c.dataset.ck);contador()});
  box.querySelector('#cmv').onclick=()=>{V.forEach(p=>CRED.marcados.add(p.k));box.querySelectorAll('[data-ck]').forEach(c=>c.checked=true);contador()};
  box.querySelector('#cqm').onclick=()=>{CRED.marcados.clear();box.querySelectorAll('[data-ck]').forEach(c=>c.checked=false);contador()};contador();
  box.querySelector('#cpdf').onclick=()=>generarCred(P.filter(p=>CRED.marcados.has(p.k)),'pdf',box);
  box.querySelector('#cmail').onclick=()=>generarCred(P.filter(p=>CRED.marcados.has(p.k)),'correo',box)};
 pinta()}
// Lee de FileMaker la contraseña de pastor y de recaudador de cada congregación marcada (de 40 en 40).
// Contraseñas de pastor y de recaudador de las congregaciones marcadas: las lee el servicio de FileMaker en el momento.
async function clavesFM(cods){return (await PANEL.api('panel.credClaves',{credToken:CRED.token,cods:[...new Set(cods)]})).claves||{}}
async function registrarCred(acc,filas){try{await anadir('Registro',filas.map(d=>({'Fecha':new Date(),'Usuario':'panel','Acción':acc,'Detalle':d})))}catch(e){console.warn('Registro',e)}}
async function generarCred(sel,modo,box){if(!sel.length)return;const est=box.querySelector('#cest'),bts=box.querySelectorAll('#cpdf,#cmail');
 if(!CRED.token||Date.now()>CRED.caduca){CRED.token=null;toast('La sesión de credenciales ha caducado');box.closest('.velo')?.remove();return abrirCredenciales()}
 let destino=sel;if(modo==='correo'){destino=sel.filter(p=>p.correo);const sin=sel.length-destino.length;
  if(!destino.length){est.textContent='Ninguno de los marcados tiene correo.';return}
  if(!confirm(`Se enviarán ${destino.length} correo${destino.length===1?'':'s'} con el nombre «Recaudación IPUE» (la respuesta llega a recaudacion@ipue.es), cada uno con su PDF de credenciales${sin?`. ${sin} sin correo no se enviarán`:''}. ¿Continuar?`))return}
 bts.forEach(b=>b.disabled=true);est.textContent='Leyendo las contraseñas de FileMaker…';let K;
 try{K=await clavesFM(destino.map(p=>p.cod))}catch(e){console.error(e);est.textContent='No se pudieron leer las contraseñas de FileMaker: '+(e?.message||e?.code||'error');if(/caducado/.test(e?.message||'')){CRED.token=null}bts.forEach(b=>b.disabled=false);return}
 let ok=0;const fallos=[],reg=[];let dl=null;if(modo==='pdf'){try{dl=await claude.use('downloads')}catch(e){}}
 for(const [i,p] of destino.entries()){est.textContent=`${modo==='pdf'?'Generando':'Enviando'} ${i+1} de ${destino.length}: ${p.nombre}…`;
  const clave=K[p.cod]?.[p.rol];if(!clave){fallos.push(`${p.nombre} (${p.cod}): sin contraseña de ${p.rol==='Pastor'?'pastor':'recaudador'} en FileMaker`);continue}
  try{const pdf=await pdfCredencial({...p,clave}),nombre=nomArchivo(p);
   if(modo==='pdf'){const blob=new Blob([pdf],{type:'application/pdf'});
    if(dl)await dl.save({filename:nombre,data:blob});else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
    reg.push(`${p.cod} · ${p.rol} · ${p.usuario} · PDF`)}
   else{await PANEL.api('panel.credCorreo',{credToken:CRED.token,para:p.correo,asunto:`Credenciales de acceso · Formulario Digital Envíos · ${p.cong}`,
     html:`<p>Bendiciones, ${esc(p.nombre)}.</p><p>Le enviamos adjuntas sus credenciales de acceso al <b>Formulario Digital Envíos</b> como ${p.rol==='Pastor'?'pastor':'recaudador local'} de la congregación ${esc(p.cong)}, en <a href="https://recaudacion.ipue.app">recaudacion.ipue.app</a>.</p><p>Guárdelas en un lugar seguro y no las comparta. Si no puede entrar, pulse «¿No puedes entrar?» en la pantalla de acceso.</p><p>Recaudación General · Sede Administrativa Nacional<br>Iglesia Pentecostal Unida en Europa</p>`,
     archivo:nombre,pdf:b64(pdf)});
    reg.push(`${p.cod} · ${p.rol} · ${p.usuario} · correo a ${p.correo}`)}
   ok++}catch(e){console.error(e);fallos.push(`${p.nombre} (${p.cod}): ${e?.code==='declined'?'descarga cancelada':e?.message||e?.code||'error'}`)}}
 if(reg.length)await registrarCred(modo==='pdf'?'credenciales (PDF)':'credenciales (correo)',reg);
 est.innerHTML=`${modo==='pdf'?'Generados':'Enviados'}: <b>${ok}</b> de ${destino.length}.`+(fallos.length?`<br>${fallos.map(esc).join('<br>')}`:'');
 toast(modo==='pdf'?`${ok} PDF de credenciales`:`${ok} correo${ok===1?'':'s'} enviado${ok===1?'':'s'}`);bts.forEach(b=>b.disabled=false)}

async function arrancar(){CARGANDO=true;$('#v').innerHTML='<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><p class="lead" style="margin:0">Cargando los datos de la hoja…</p></div>';
 try{if(!MCP)MCP=typeof claude!=='undefined'?await claude.use('mcp'):null;if(!MCP){CARGANDO=false;return pantallaSinDatos(null)}await cargarDatos()}catch(e){console.error(e);CARGANDO=false;return pantallaSinDatos(e)}
 CARGANDO=false;$('#mes').hidden=false;pintaMeses();ruta();
 // Botón de credenciales: solo para el propietario del panel.
 puedeCred().then(ok=>{const b=$('#credb');if(ok&&b){b.hidden=false;b.onclick=abrirCredenciales}})}
async function recargar(){if(!MCP||!CARGADO)return arrancar();try{await cargarDatos();pintaMeses();ruta();toast('Datos actualizados')}catch(e){toast(msgErr(e))}}
async function refrescar(){if(!MCP)return;try{await cargarDatos();pintaMeses()}catch(e){console.error(e)}}
// Arranque: tras entrar con Google, los datos del libro diario (en Drive, a través del servicio) y después la hoja.
function iniciar(){$('#v').innerHTML='<div class="card" style="max-width:520px;margin:40px auto;text-align:center"><p class="lead" style="margin:0">Cargando los datos del libro diario…</p></div>';
 Promise.all([PANEL.archivo('congregaciones'),PANEL.archivo('libro2026')]).then(([c,l])=>{CJ=c;LIBRO_RAW=l;arrancar()}).catch(e=>{console.error(e);LIBRO_RAW=null;pantallaSinDatos(e)})}
PANEL.listo.then(iniciar);
// Si la sesión caducó y se vuelve a entrar, se carga lo que faltara.
document.addEventListener('panel:entrada',()=>{if(!LIBRO_RAW)iniciar();else if(!CARGADO)arrancar()});
}
