// Sonidos del pack 2: impactos, voces, zombis, motores, pasos por suelo, música y lluvia
(function(){
if(S.opt.music===undefined)S.opt.music=.5;if(S.opt.voces===undefined)S.opt.voces=true;if(S.opt.radio===undefined)S.opt.radio=false;
const V3=T.Vector3,now=()=>performance.now(),ok=()=>aReady&&ac&&ac.state!=='closed';
const buf=r=>(LB[r]&&LB[r][0])||null;
const vol=()=>S.opt.vol===undefined?1:S.opt.vol;
// ---------- materiales: impactos y pasos por tipo de superficie ----------
const GM=[ 'arena','pasto','tierra','nieve','piedra','asfalto','arena','agua','tierra','pasto' ];
function wallMat(w){if(!w.m)return groundMat(w.x,w.z);const st=w.style;if(st==='madera'||st==='puerta')return'madera';if(st==='sacos')return'tela';if(st==='piso'||st==='adobe'||st==='escalon')return'piedra';
 const c=typeof w.c==='number'?w.c:0;if(c){const r=(c>>16&255)/255,g=(c>>8&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),lum=r*.3+g*.59+b*.11,sat=mx?(mx-mn)/mx:0;
  if(sat<.2)return lum<.4?'metal':'piedra';if(r>g&&g>b&&sat>.3&&lum<.5)return'madera';if(g>=r&&lum<.4)return'metal'}return'piedra'}
function groundMat(x,z){if(CM&&CM.g){const N=CM.half*2,i=Math.floor((x+WH)/2),j=Math.floor((z+WH)/2);if(i>=0&&j>=0&&i<N&&j<N)return GM[CM.g[j*N+i]|0]||'tierra'}return CM?'tierra':'arena'}
function standMat(x,z,y){if(CM&&CM.e&&typeof CM.e.wl==='number'&&y<CM.e.wl-.2)return'agua';
 for(const h of houses)if(!h.fallen&&Math.abs(x-h.x)<h.w/2&&Math.abs(z-h.z)<h.d/2)return'madera';
 const i0=Math.floor(x/GC),j0=Math.floor(z/GC);for(const w of cellAt(i0,j0)){if(!w.m||w.h-w.y0<.05||Math.abs(x-w.x)>w.w||Math.abs(z-w.z)>w.d)continue;if(Math.abs(w.h-y)<.3)return wallMat(w)}
 return groundMat(x,z)}
function hitMat(p,d){let best=.12,w0=null;const i0=Math.floor(p.x/GC),j0=Math.floor(p.z/GC);
 for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const w of cellAt(i,j)){if(p.x<w.x-w.w-.1||p.x>w.x+w.w+.1||p.z<w.z-w.d-.1||p.z>w.z+w.d+.1||p.y<w.y0-.1||p.y>w.h+.1)continue;
  const dd=Math.min(Math.abs(p.x-(w.x-w.w)),Math.abs(p.x-(w.x+w.w)),Math.abs(p.z-(w.z-w.d)),Math.abs(p.z-(w.z+w.d)),Math.abs(p.y-w.h),Math.abs(p.y-w.y0));if(dd<best){best=dd;w0=w}}
 return w0?wallMat(w0):groundMat(p.x,p.z)}
const syn=(p,vol,wet,fn)=>{const o=aOut(p,vol,wet,0);if(!o)return false;fn(o,o.t,.94+Math.random()*.12);o.end(.8);return true};
const IMP={
 piedra:(p)=>{lib('impacto_bala',p,.45,.1,0,.9+Math.random()*.15);syn(p,.55,.15,(o,t,r)=>{nHit(o,t,{d:.03,f:3200*r,type:'highpass',v:.5,a:.0008});nHit(o,t,{d:.07,f:700*r,type:'bandpass',q:1,v:.5});for(let k=0;k<3;k++)nHit(o,t+.03+Math.random()*.12,{d:.03,f:2500+Math.random()*2500,type:'bandpass',q:3,v:.15})})},
 asfalto:(p)=>IMP.piedra(p),
 madera:(p)=>{syn(p,.9,.1,(o,t,r)=>{tHit(o,t,{f:230*r,f2:90,d:.1,v:.9});nHit(o,t,{d:.07,f:650*r,type:'bandpass',q:1.2,v:.7});nHit(o,t+.01,{d:.06,f:3200,type:'highpass',v:.18});for(let k=0;k<2;k++)tHit(o,t+.04+Math.random()*.1,{f:1200+Math.random()*900,f2:500,d:.03,v:.1,type:'triangle'})})},
 metal:(p)=>{lib('impacto_metal',p,.8,.1,1,.92+Math.random()*.16);syn(p,.35,.2,(o,t,r)=>{tHit(o,t,{f:1900*r,f2:1500*r,d:.3,v:.25});tHit(o,t,{f:3100*r,f2:2900*r,d:.18,v:.12})});if(Math.random()<.4)syn(p,.35,.3,(o,t,r)=>nHit(o,t+.03,{d:.3,f:2600*r,f2:900,type:'bandpass',q:5,v:.35,a:.01}))},
 tierra:(p)=>{syn(p,.65,.05,(o,t,r)=>{nHit(o,t,{d:.12,f:900*r,f2:300,type:'lowpass',v:.7});tHit(o,t,{f:100*r,f2:50,d:.08,v:.5});nHit(o,t+.02,{d:.05,f:1800,type:'bandpass',q:1,v:.25})})},
 arena:(p)=>IMP.tierra(p),
 pasto:(p)=>{syn(p,.5,.05,(o,t,r)=>{nHit(o,t,{d:.1,f:700*r,f2:250,type:'lowpass',v:.55});tHit(o,t,{f:90,f2:50,d:.07,v:.35})})},
 nieve:(p)=>{syn(p,.4,.05,(o,t,r)=>{nHit(o,t,{d:.08,f:500*r,type:'lowpass',v:.45});nHit(o,t+.01,{d:.05,f:3000,type:'highpass',v:.08})})},
 agua:(p)=>{syn(p,.7,.2,(o,t,r)=>{nHit(o,t,{d:.2,f:1400*r,f2:350,type:'bandpass',q:1.2,v:.7});tHit(o,t+.02,{f:800*r,f2:300,d:.08,v:.35});tHit(o,t+.08,{f:1000*r,f2:450,d:.06,v:.2})})},
 tela:(p)=>{syn(p,.5,.05,(o,t,r)=>{nHit(o,t,{d:.08,f:450*r,type:'lowpass',v:.55});tHit(o,t,{f:120,f2:60,d:.07,v:.45})})}};
function impactSnd(mat,p){(IMP[mat]||IMP.piedra)(p)}
let hT=0;
{const h=hole;hole=function(p,d){h.apply(this,arguments);const t=now();if(ok()&&t-hT>60&&p.distanceTo(cam.position)<70){hT=t;try{impactSnd(hitMat(p,d),p)}catch(e){}}}}
if(typeof vdamage==='function'){const vd=vdamage;vdamage=function(i,d,by){vd.apply(this,arguments);const v=vehs[i];if(ok()&&v&&d>0){const t=now();if(t-hT>60){hT=t;impactSnd('metal',new V3(v.x,v.y+1,v.z))}}}}
{const sb=sfxBoom;sfxBoom=function(type,p){if(ok()&&type!=='flash'&&type!=='humo'){const big=type==='c4'||type==='bomba'||type==='obus'||type==='cohete';if(big&&Math.random()<.7&&lib('explosion_grande',p,1.25,.5,2,.93+Math.random()*.14))return}return sb.apply(this,arguments)}}
// pasos
const STEP={
 madera:(p,v,s)=>lib('paso_madera',p,v*(s?.9:.6)/.6*.6,.08,0,(s?1.05:.97)+Math.random()*.06),
 tierra:(p,v,s)=>lib('paso_tierra',p,v*(s?.85:.55)/.55*.55,.05,0,(s?1.06:.98)+Math.random()*.06),
 arena:(p,v,s)=>lib('paso_tierra',p,v*(s?.7:.45),.05,0,(s?.92:.85)+Math.random()*.05),
 pasto:(p,v,s)=>syn(p,v*(s?.55:.38),.04,(o,t,r)=>{nHit(o,t,{d:.1,f:2400*r,f2:900,type:'bandpass',q:.8,v:.55,a:.01});tHit(o,t,{f:85,f2:50,d:.06,v:.35})}),
 nieve:(p,v,s)=>syn(p,v*(s?.6:.42),.04,(o,t,r)=>{nHit(o,t,{d:.05,f:3500*r,type:'highpass',v:.4,a:.002});nHit(o,t+.04,{d:.07,f:2800*r,type:'bandpass',q:2,v:.35});tHit(o,t,{f:70,f2:45,d:.07,v:.3})}),
 piedra:(p,v,s)=>syn(p,v*(s?.7:.5),.1,(o,t,r)=>{nHit(o,t,{d:.035,f:2200*r,type:'bandpass',q:1.5,v:.7,a:.0008});tHit(o,t,{f:130*r,f2:70,d:.06,v:.5});nHit(o,t+.01,{d:.02,f:4500,type:'highpass',v:.18})}),
 metal:(p,v,s)=>syn(p,v*(s?.75:.55),.15,(o,t,r)=>{nHit(o,t,{d:.03,f:3000*r,type:'highpass',v:.5,a:.0008});tHit(o,t,{f:640*r,f2:560*r,d:.16,v:.28});tHit(o,t,{f:1500*r,f2:1400*r,d:.1,v:.12});tHit(o,t,{f:110,f2:60,d:.05,v:.4})}),
 agua:(p,v,s)=>syn(p,v*(s?.8:.6),.2,(o,t,r)=>{nHit(o,t,{d:.2,f:1200*r,f2:400,type:'bandpass',q:1,v:.7,a:.01});tHit(o,t+.03,{f:700*r,f2:350,d:.07,v:.2})})};
STEP.asfalto=STEP.piedra;STEP.tela=STEP.pasto;
const stepAt=(mat,p,v,s)=>(STEP[mat]||STEP.tierra)(p,v,s);
{const ss=smpStep;smpStep=function(spr){if(ok()){try{stepAt(standMat(pos.x,pos.z,py),null,1,!!spr);return true}catch(e){}}return ss.apply(this,arguments)}}
window.SND={standMat,hitMat,IMP,STEP};
// pasos de bots y jugadores cercanos
const FS=new Map();
setInterval(()=>{if(!ok()||phase!=='juego'||document.hidden)return;const list=[];for(const b of bots)if(b.m&&!b.down&&!isZ(b.t))list.push([b.id,b.m.position,b.t!==team]);for(const[i,o]of others)if(o.m&&o.m.position)list.push(['p'+i,o.m.position,o.t!==team]);
 let n=0;for(const[k,p,en]of list){const d=p.distanceTo(pos);if(d>40||n>=8)continue;let f=FS.get(k);if(!f){f={x:p.x,z:p.z,acc:0};FS.set(k,f)}const dx=p.x-f.x,dz=p.z-f.z,m=Math.hypot(dx,dz);f.x=p.x;f.z=p.z;if(m>3){continue}f.acc+=m;if(f.acc>1.9){f.acc=0;n++;try{stepAt(standMat(p.x,p.z,p.y),p,.9,m>.35)}catch(e){}}}},150);
// ---------- voces ----------
const voiceOn=()=>S.opt.voces!==false&&ok()&&phase==='juego';
{const hu=hurt;hurt=function(){const was=down>0;hu.apply(this,arguments);if(!was&&down>0&&voiceOn())lib('voz_medico',null,.9,.1,2)}}
{const db=damageBot;damageBot=function(b){const was=b.down;db.apply(this,arguments);if(!was&&b.down&&voiceOn()){const p=b.m.position;if(isZ(b.t))lib('zombi_muerte',p,1,.2,1);else if(b.t===team)lib('voz_medico',p,.9,.15,1)}}}
{const sx=sfx;sfx=function(name,p){sx.apply(this,arguments);if(name==='swipe'&&p&&voiceOn()&&mode==='zombis'&&p.distanceTo(pos)>1)lib('zombi_ataque',p,.9,.15,1)}}
{const pk=pick;pick=function(){const r=pk.apply(this,arguments);if(ok()&&phase==='menu'&&now()-hT>400)lib('voz_seleccion',null,.8,.05,1,1);return r}}
let vT=0,zT=0;
setInterval(()=>{if(!voiceOn()||document.hidden)return;const t=now();
 if(mode==='zombis'&&t>zT){zT=t+1800+Math.random()*3200;const near=bots.filter(b=>isZ(b.t)&&!b.down&&b.m&&b.m.position.distanceTo(pos)<45);if(near.length){const b=near[(Math.random()*near.length)|0];lib(Math.random()<.12?'zombi_grito':'zombi_voz',b.m.position,.95,.2,1)}}
 if(false&&t>vT){vT=t+9000+Math.random()*14000;const sold=bots.filter(b=>!isZ(b.t)&&!b.down&&b.m&&b.m.position.distanceTo(pos)<38);if(sold.length){const b=sold[(Math.random()*sold.length)|0],ally=b.t===team,r=ally?['voz_cargar','voz_avanzar','voz_mantener','voz_resistir','voz_aqui'][(Math.random()*5)|0]:['voz_cargar','voz_aqui'][(Math.random()*2)|0];lib(r,b.m.position,ally?.8:.6,.2,0)}}},700);
// radio de combate (opcional)
let rT=0;setInterval(()=>{if(!S.opt.radio||!ok()||phase!=='juego'||document.hidden)return;const t=now();if(t<rT)return;rT=t+45000+Math.random()*60000;lib('radio',null,.45,0,0,1)},3000);
// ---------- motores ----------
const E=new Map(),MAXE=4;
const ENG={moto:['motor_moto',.7,1.5],heli:['motor_heli',.9,1.15],avion:['motor_avion',.75,1.45],bici:['motor_rueda',.8,1.4],tanque:['motor_auto',.45,.85],camion:['motor_auto',.55,1],cisterna:['motor_auto',.55,1],apc:['motor_auto',.5,.95],sanitario:['motor_auto',.6,1.1],jeep:['motor_auto',.7,1.3],humvee:['motor_auto',.7,1.3],patrulla:['motor_auto',.7,1.5]};
function engStart(v,cfg,own){const b=buf(cfg[0]);if(!b)return null;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const g=ac.createGain();g.gain.value=0;s.connect(g);let pn=null;
 if(!own){pn=ac.createPanner();pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=9;pn.rolloffFactor=1.2;pn.maxDistance=300;g.connect(pn);pn.connect(aMaster)}else g.connect(aMaster);
 s.start();return{s,g,pn,own}}
function engStop(e){try{e.g.gain.setTargetAtTime(0,ac.currentTime,.1);e.s.stop(ac.currentTime+.4)}catch(x){}}
setInterval(()=>{if(!ok())return;const want=new Map();
 if(phase==='juego'&&!document.hidden){const m=mine_();let list=vehs.filter(v=>v.hp>0&&ENG[v.type]&&v.seats.some(s=>s!==null)).map(v=>({v,d:Math.hypot(v.x-pos.x,v.z-pos.z)})).filter(o=>o.d<110).sort((a,b)=>a.d-b.d).slice(0,MAXE);for(const o of list)want.set(o.v,o)}
 const m2=phase==='juego'?mine_():null;
 for(const[v,e]of E)if(!want.has(v)||(e.own!==(!!m2&&m2.v===v))){engStop(e);E.delete(v)}
 for(const[v,o]of want){const cfg=ENG[v.type],own=!!m2&&m2.v===v;let e=E.get(v);if(!e){e=engStart(v,cfg,own);if(!e)continue;E.set(v,e)}
  const t=VTYPES[v.type],r=Math.min(1,Math.abs(v.s||0)/(t.max||10)),fly=!!t.fly,idle=fly?(v.y>0.6?0:.4):.22;
  const rate=fly?cfg[1]+(cfg[2]-cfg[1])*(r*.6+(v.y>.6?.4:0)):cfg[1]+(cfg[2]-cfg[1])*r;
  let gain=(v.type==='bici'?r*.9:idle+(1-idle)*Math.min(1,r*1.4))*(own?.55:1)*(fly?1.3:1);gain*=vol();
  e.s.playbackRate.setTargetAtTime(rate,ac.currentTime,.15);e.g.gain.setTargetAtTime(gain,ac.currentTime,.12);
  if(e.pn){const p=e.pn;if(p.positionX){p.positionX.value=v.x;p.positionY.value=v.y+1;p.positionZ.value=v.z}else p.setPosition(v.x,v.y+1,v.z)}}},120);
// ---------- música y lluvia ----------
let mus=null,musKey='',rain=null;
function loopSrc(role,dest){const b=buf(role);if(!b)return null;const s=ac.createBufferSource();s.buffer=b;s.loop=true;const g=ac.createGain();g.gain.value=0;s.connect(g).connect(dest);s.start();return{s,g}}
function musWant(){if(S.opt.music<=0)return'';if(phase==='juego')return mode==='zombis'?'musica_zombis':'musica_partida';return'musica_lobby'}
setInterval(()=>{if(!ok())return;if(!ac.musicDst){ac.musicDst=ac.createGain();ac.musicDst.connect(ac.destination)}
 const k=document.hidden?'':musWant(),level=(phase==='juego'?.3:.5)*S.opt.music*(S.opt.vol===undefined?1:Math.min(1,S.opt.vol));
 if(k!==musKey){if(mus){const o=mus;o.g.gain.setTargetAtTime(0,ac.currentTime,.6);setTimeout(()=>{try{o.s.stop()}catch(e){}},2500);mus=null}musKey=k;if(k)mus=loopSrc(k,ac.musicDst)}
 if(mus)mus.g.gain.setTargetAtTime(level,ac.currentTime,.5);
 const rw=phase==='juego'&&!document.hidden&&typeof storm==='number'&&storm>.05;
 if(rw&&!rain)rain=loopSrc('ambiente_lluvia',ac.musicDst);
 if(rain){rain.g.gain.setTargetAtTime(rw?Math.min(.6,storm*.6)*vol():0,ac.currentTime,.5);if(!rw&&rain.g.gain.value<.01){try{rain.s.stop()}catch(e){}rain=null}}},400);
// tema de inicio de partida
{const sp=setPhase;setPhase=function(p){const was=phase;sp.apply(this,arguments);if(p==='juego'&&was!=='juego'&&ok())lib('sting_ira',null,.7,.1,2,1)}}
// opciones
{const op=options;options=function(){op.apply(this,arguments);if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b){el('h3','','Música y voces',b);slider(b,'Música','music',0,1,.05,v=>v<=0?'Apagada':Math.round(v*100)+'%');onoff(b,'Voces de soldados y zombis','voces');onoff(b,'Radio de combate (mensajes sueltos)','radio')}}}}
})();
