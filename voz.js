// Órdenes por voz SIN internet: Whisper tiny (carpeta voz/) reconoce lo que dices y el juego lo convierte en una orden.
(()=>{
const norm=t=>t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const like=(t,w)=>t===w||(w.length>=6&&lev(t,w)<=1)||(w.length>=10&&lev(t,w)<=2);
const hasW=(T,ws)=>T.some(t=>ws.some(w=>like(t,w)));
const ROLES={demoledor:['demoledor','demoledores','dinamitero'],francotirador:['francotirador','francotiradores','sniper'],medico:['medico','medicos','sanitario','doctor','enfermero'],asalto:['asalto','asaltante','asaltantes'],todos:['todos','equipo','escuadra','escuadron','muchachos','chicos','tropa','soldados']};
const W={
 libre:['libre','libres','cancela','cancelar','descansen','descansa','olvida','normal'],
 bomba:['bomba','c4','explosivo','explosivos','dinamita','demuele','demoler','derriba','derribar','derriben','vuela','volar','vuelen','planta','plantar','plante','explosion'],
 quieto:['quedate','quedense','quietos','quieto','alto','esperen','espera','aguanta','aguanten','mantengan','manten','posicion','parate','paren','alerta'],
 cubrir:['cubreme','cubranme','cubre','cubran','cubrenos','protegeme','protejanme','respaldame','respaldo','apoyame','apoyenme','apoyo'],
 seguir:['sigueme','siganme','sigan','sigue','acompananme','acompanen','conmigo','vengan','venga','pegate','pegados','junto a mi','conmigo ya'],
 defender:['defiende','defiendan','defender','defienda','protege','protejan','proteger','guarda','guarden','custodia','custodien','cuida','cuiden','asegura','aseguren'],
 atacar:['ataca','ataquen','atacar','ataque','conquista','conquisten','toma','tomen','captura','capturen','asalta','asalten','avancen a'],
 ir:['ve','vayan','anda','muevete','muevanse','avanza','avancen','corre','corran','posicionense','muevan','dirigete','dirijanse','vamos','alli','alla','ahi','enfrente','frente']};
const ZN={a:0,alfa:0,alpha:0,b:1,be:1,bravo:1,c:2,ce:2,charlie:2,charly:2};
function parse(text){const T0=norm(text).split(' ').filter(Boolean);if(!T0.length)return null;
 let role='todos',rolFound=false;const T=[];
 for(const t of T0){let r=null;for(const k in ROLES)if(ROLES[k].some(w=>like(t,w)))r=k;if(r&&(r!=='todos'||!rolFound)){if(r!=='todos'||!rolFound){role=r;rolFound=true}}else T.push(t)}
 // zona
 let zone=null;for(let i=0;i<T.length;i++){const t=T[i];if(!(t in ZN))continue;const prev=T[i-1]||'';if(t==='a'||t==='be'||t==='ce'){if(/^(zona|punto|objetivo|base|sitio)$/.test(prev)||i===T.length-1)zone=ZN[t]}else zone=ZN[t]}
 const sees=k=>hasW(T,W[k]);
 let k=null;const J=T.join(' ');
 if(/(^| )(reporte|informe|situacion|estado)( |$)|como (estan|andan|van|vamos)/.test(J))k='estado';
 else if(/(ves|ven|hay) (algo|enemigos?)|donde (estan|hay) (los )?enemigos|enemigos? cerca/.test(J))k='enemigos';
 else if(role==='medico'&&hasW(T,['ayuda','ayudame','curame','curenme','necesito','vendame'])||hasW(T,['curame','curenme','vendame'])||/necesito (un )?(medico|curacion|botiquin)/.test(J)||/estoy herido/.test(J))k='curar';
 else if(/que (puedes|pueden|ordenes|comandos)|comandos|ayuda/.test(J)&&!hasW(T,W.seguir))k='ayuda';
 else if(hasW(T,['hola','buenas','gracias','excelente','felicidades'])||/buen (trabajo|trabajo)|bien hecho/.test(J))k='saludo';
 else if(sees('libre'))k='libre';else if(sees('bomba'))k='bomba';else if(sees('quieto'))k='quieto';else if(sees('cubrir'))k='cubrir';else if(sees('seguir'))k='seguir';
 else if(sees('defender'))k='defender';else if(sees('atacar'))k='atacar';else if(sees('ir')||/(^| )(a|hacia)( |$)/.test(T.join(' ')) && T.some(t=>/^(casa|edificio|torre|techo|puerta|ventana|esa|ese|aquella|aquel)$/.test(t)))k='ir';
 if(!k)return{text,none:1};
 if(['estado','enemigos','curar','ayuda','saludo'].includes(k))return{text,role,k,talk:1};
 if((k==='atacar'||k==='defender')&&zone===null)return{text,role,k,need:'zona'};
 if(k==='bomba'&&!rolFound)role='demoledor';
 return{text,role,k,arg:zone===null?0:zone}}
window.VOZ={parse,norm};
// ---------- RECONOCIMIENTO ----------
let asr=null,loading=null,busy=false;
let wk=null,wid=0;const wp=new Map();
// el reconocimiento corre en un Worker (hilo aparte): así no baja los FPS ni cierra el juego
function worker(){if(wk)return wk;wk=new Worker('/voz/worker.js',{type:'module'});wk.onmessage=e=>{const m=e.data,p=wp.get(m.id);if(!p)return;wp.delete(m.id);m.ok?p.res(m):p.rej(new Error(m.error))};wk.onerror=e=>{for(const p of wp.values())p.rej(new Error('voz'));wp.clear();try{wk.terminate()}catch(_){}wk=null;loading=null};return wk}
function llama(msg,tr){return new Promise((res,rej)=>{const id=++wid;wp.set(id,{res,rej});try{worker().postMessage({...msg,id},tr||[])}catch(e){wp.delete(id);rej(e)}})}
async function loadAsr(){if(loading)return loading;loading=(async()=>{say('Cargando la voz…');await llama({t:'cargar'});return true})();try{return await loading}catch(e){loading=null;throw e}}
async function recognize(a){await loadAsr();const o=await llama({t:'oir',audio:a},[a.buffer]);return o.text||''}
function resample(d,from,to){if(from===to)return d;const r=from/to,n=Math.floor(d.length/r),o=new Float32Array(n);for(let i=0;i<n;i++){const x=i*r,i0=Math.floor(x),f=x-i0;o[i]=d[i0]*(1-f)+(d[Math.min(i0+1,d.length-1)])*f}return o}
async function capture(onLevel){const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,channelCount:1,autoGainControl:true}});
 const C=window.AudioContext||window.webkitAudioContext;let ctx;try{ctx=new C({sampleRate:16000})}catch(e){ctx=new C()}
 const src=ctx.createMediaStreamSource(st),pr=ctx.createScriptProcessor(4096,1,1),ch=[];let heard=false,sil=0,floor=0,nf=0,el_=0,peak=0;
 return new Promise(res=>{const end=()=>{pr.disconnect();src.disconnect();st.getTracks().forEach(t=>t.stop());const sr=ctx.sampleRate;ctx.close();let n=0;for(const c of ch)n+=c.length;const all=new Float32Array(n);let o=0;for(const c of ch){all.set(c,o);o+=c.length}let a=resample(all,sr,16000),mx=0;for(let i=0;i<a.length;i++)mx=Math.max(mx,Math.abs(a[i]));if(mx>.003&&mx<.8){const g=.85/mx;for(let i=0;i<a.length;i++)a[i]*=g}res({audio:a,heard:heard||peak>.012})};
  window.vozStop=end;
  pr.onaudioprocess=e=>{const d=new Float32Array(e.inputBuffer.getChannelData(0));let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];const rms=Math.sqrt(s/d.length),dt=d.length/ctx.sampleRate;el_+=dt;ch.push(d);onLevel&&onLevel(rms);
   if(el_<.35){floor+=rms;nf++;return}peak=Math.max(peak,rms);const thr=Math.max(.007,(floor/Math.max(1,nf))*2.5);if(rms>thr){heard=true;sil=0}else if(heard)sil+=dt;if((heard&&sil>.9)||el_>6||(!heard&&el_>4))end()};
  src.connect(pr);pr.connect(ctx.destination)})}
async function talk(){if(busy)return;if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){say('Para usar la voz entra por la dirección https://');return}
 busy=true;btn.classList.add('rec');btn.textContent='🔴';
 try{say('Preparando la voz…');await loadAsr();say('Te escucho… habla ahora');const r=await capture(v=>{btn.style.boxShadow='0 0 '+Math.min(30,v*300)+'px #f44'});btn.style.boxShadow='';btn.textContent='⏳';
  if(!r.heard||r.audio.length<6400){say('No te oí. Habla más cerca del micrófono');return}
  const t=await recognize(r.audio);try{if(asr&&asr.dispose)await asr.dispose()}catch(_){}asr=null;loading=null;if(!t){say('No entendí nada');return}
  if(DM()){say('🎤 En este modo no hay equipos: los bots no obedecen');return}const c=parse(t);if(!c||c.none){say('🎤 "'+t+'" — No entendí la orden');return}
  if(c.need){say('🎤 "'+t+'" — ¿Qué zona? A, B o C');return}
  if(c.talk){window.BOTS.reply(c.k,c.role);window.VOZ.last=t;return}
  const n=ordGive(c.role,c.k,c.arg);if(n){const m=typeof msg==='string'?msg:'';if(S.opt.vozresp&&window.speechSynthesis&&m){const u=new SpeechSynthesisUtterance(m.replace(/^[^:]*:\s*/,''));u.lang='es-ES';u.pitch=.6+Math.random()*.4;speechSynthesis.speak(u)}}
  window.VOZ.last=t}
 catch(e){say('Error de voz: '+String(e.message||e).slice(0,60))}
 finally{busy=false;btn.classList.remove('rec');btn.textContent='🎤';btn.style.boxShadow=''}}
const css=document.createElement('style');css.textContent='#vozbtn{position:fixed;left:8px;top:calc(42% + 56px);z-index:56;width:48px;height:48px;border-radius:50%;border:2px solid #fff8;background:#1c2a1ccc;color:#fff;font-size:22px;display:none}#vozbtn.rec{background:#7a1010}';document.head.appendChild(css);
const btn=document.createElement('button');btn.id='vozbtn';btn.textContent='🎤';document.body.appendChild(btn);
btn.onclick=()=>{if(busy){window.vozStop&&window.vozStop()}else talk()};
addEventListener('keydown',e=>{if((e.key==='v'||e.key==='V')&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))btn.onclick()});
setInterval(()=>{const o=document.getElementById('ordbtn');btn.style.display=o&&o.style.display==='block'?'block':'none'},500);
window.VOZ.talk=talk;window.VOZ.recognize=recognize;window.VOZ.load=loadAsr;
{const op=options;options=function(){op.apply(this,arguments);if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b){el('h3','','Órdenes por voz',b);onoff(b,'Los bots responden hablando (voz del teléfono)','vozresp')}}}}
})();
