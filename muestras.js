// Sonidos reales (muestras) que reemplazan a los sintetizados cuando existen. Se pueden probar y reasignar en el botón "Sonidos".
const SMP_IDS=[0,1,2,3,4,5,6,7,8,9,10,11,12,14,15,16];
const SMP_ROLES={fusil:'Disparo de fusil',smg:'Disparo de subfusil',pistola:'Disparo de pistola',escopeta:'Disparo de escopeta',franco:'Disparo de francotirador',ametra:'Ametralladora',silenciada:'Arma silenciada',granada:'Explosión de granada',grande:'Explosión grande (obús, cohete, C4)',impacto:'Impacto / golpe'};
const SMP_DEF={fusil:[5,3],smg:[6,10,14],pistola:[7],escopeta:[8],franco:[4],ametra:[11],silenciada:[16],granada:[2],grande:[1],impacto:[0,15]};
const SB={},SSTEP=[];let smpLoaded=false;
function smpMap(){if(!S.snd)S.snd=JSON.parse(JSON.stringify(SMP_DEF));return S.snd}
function smpLoad(){if(smpLoaded||!ac)return;smpLoaded=true;const get=(n,fn)=>fetch('sonidos/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(fn).catch(()=>{});
 for(const i of SMP_IDS)get('s'+String(i).padStart(2,'0'),b=>{SB[i]=b});for(let i=1;i<=8;i++)get('paso'+i,b=>{SSTEP.push(b)})}
function smpPlay(buf,p,vol=1,rate=1,wet=.25,prio=1){if(!buf||!aReady||!ac)return false;const o=aOut(p||null,vol,wet,prio);if(!o)return false;const s=ac.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;s.connect(o.dst);s.start(o.t);o.end(buf.duration/rate+.1);return true}
function smp(role,p,vol=1,wet=.25,prio=1){const l=(smpMap()[role]||[]).filter(i=>SB[i]);if(!l.length)return false;const i=l[(Math.random()*l.length)|0];return smpPlay(SB[i],p,vol,(.97+Math.random()*.06)*(window.GPT||1),wet,prio)}
function smpStep(spr){if(!SSTEP.length)return false;return smpPlay(SSTEP[(Math.random()*SSTEP.length)|0],null,spr?.7:.45,(spr?1.08:.96)+Math.random()*.06,.05,0)}
{const ai=audioInit;audioInit=function(){ai.apply(this,arguments);smpLoad()};
 const sg=sfxGun;sfxGun=function(g,p){if(aReady){const role=g.quiet?'silenciada':({0:'fusil',1:'fusil',2:'smg',3:'ametra',4:'fusil',5:'franco',6:'pistola',7:'escopeta'})[g.cat];if(role&&smp(role,p,g.quiet?.6:1,.3,g.cat===5?2:1))return}return sg.apply(this,arguments)};
 const sb=sfxBoom;sfxBoom=function(type,p){if(aReady&&type!=='flash'){const big=type==='c4'||type==='bomba'||type==='obus'||type==='cohete';if(smp(big?'grande':'granada',p,1.15,.5,2))return}return sb.apply(this,arguments)}}
function soundsPanel(){const c=openPanel('Sonidos'),m=smpMap();el('small','','Toca ▶ para escuchar cada sonido y elige para qué sirve. Si no estás seguro, déjalo como está.',c);
 const assign=(i,role)=>{for(const r in m)m[r]=m[r].filter(x=>x!==i);if(role){m[role]=m[role]||[];m[role].push(i)}save()};
 for(const i of SMP_IDS){const k=el('div','tarjeta',undefined,c);k.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0;padding:6px 10px';const pb=el('button','chip verde','▶',k);pb.onclick=()=>{if(!ac)return;if(ac.state==='suspended')ac.resume();smpLoad();if(SB[i])smpPlay(SB[i],null,1,1,0,2);else say('Cargando…')};
  el('b','','Sonido '+(i+1),k);const sel=el('select','',undefined,k);sel.style.cssText='flex:1;padding:6px;background:#1a222c;color:#fff;border-radius:6px';const cur=Object.keys(m).find(r=>m[r].includes(i))||'';for(const[v,t]of[['','Sin usar'],...Object.entries(SMP_ROLES)]){const o=el('option','',t,sel);o.value=v;if(v===cur)o.selected=true}sel.onchange=()=>assign(i,sel.value)}
 const k=el('div','tarjeta',undefined,c);k.style.cssText='display:flex;gap:8px;align-items:center;margin:6px 0;padding:6px 10px';const pb=el('button','chip verde','▶',k);pb.onclick=()=>{if(ac&&ac.state==='suspended')ac.resume();smpLoad();smpStep(false)};el('b','','Pasos (8 variantes de botas)',k);
 const rs=el('button','chip rojo','Restaurar asignación original',c);rs.onclick=()=>{S.snd=JSON.parse(JSON.stringify(SMP_DEF));save();soundsPanel()}}
{const nav=document.querySelector('#menu nav');if(nav){const b=document.createElement('button');b.id='bsonidos';b.textContent='Sonidos';b.onclick=()=>{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(A){ac=new A();ac.resume();audioInit()}}soundsPanel()};nav.appendChild(b)}}
