// Órdenes a los bots de tu equipo + sentidos de los zombis (oído, olfato y micrófono). Todo sin internet.
(()=>{
if(S.opt.zsense===undefined)S.opt.zsense=true;if(S.opt.micsens===undefined)S.opt.micsens=1;
// ---------- RED: mensajes entre telefonos ----------
const NH={};window.NETX={on(t,f){NH[t]=f}};
{const OE=window.EventSource;window.EventSource=function(u,o){const e=new OE(u,o);e.addEventListener('message',ev=>{try{const m=JSON.parse(ev.data);const f=NH[m.t];if(f)f(m)}catch(x){}});return e};window.EventSource.prototype=OE.prototype}
// ---------- RUIDO ----------
const NZ=[];            // ruidos recientes {x,y,z,r,t}
window.noise=function(x,y,z,r,tm){NZ.push({x,y,z,r,t:1.6,tm});if(NZ.length>40)NZ.shift()};
window.NZ=NZ;
{const sg=sfxGun;sfxGun=function(g,p){try{if(p&&g){const tm=window.NT!==undefined?window.NT:team;window.NT=undefined;noise(p.x,p.y,p.z,g.quiet?14:46,tm)}}catch(e){}return sg.apply(this,arguments)}}
{const sb=sfxBoom;sfxBoom=function(type,p){try{if(p)noise(p.x,p.y,p.z,type==='flash'?20:80)}catch(e){}return sb.apply(this,arguments)}}
// ---------- SENTIDOS DE LOS ZOMBIS ----------
let alz=[];
window.zAlertPts=function(all){if(S.opt.zsense===false)return all.filter(a=>a.t===0&&!a.down).map(a=>a.p);
 const seen=new Set(),out=[];for(const b of bots)if(isZ(b.t)&&!b.down&&b.al>0&&b.tp){const k=Math.round(b.tp.x/4)+','+Math.round(b.tp.z/4);if(!seen.has(k)){seen.add(k);out.push(b.tp)}}return out.slice(0,10)};
window.zAware=function(b,t,f,dt){if(S.opt.zsense===false)return true;const p=b.m.position,was=b.al>0;
 if(f){b.al=7;b.tp={x:f.p.x,y:f.p.y,z:f.p.z}}
 else{const d=Math.hypot(t.p.x-p.x,t.p.z-p.z);if(d<(t.me&&duck&&!sprinting()?3.5:7)&&Math.abs(t.p.y-p.y)<3){b.al=7;b.tp={x:t.p.x,y:t.p.y,z:t.p.z}}}
 for(const n of NZ){const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<n.r){b.al=Math.max(b.al||0,8);b.tp={x:n.x,y:n.y,z:n.z}}}
 if(!(b.al>0))for(const z of alz)if(z!==b&&Math.hypot(z.m.position.x-p.x,z.m.position.z-p.z)<9&&z.tp){b.al=5;b.tp=z.tp;break}
 if(b.al>0){b.al-=dt;if(!was){huntT=0}alz.push(b);return true}return false};
window.zFrame=function(){alz=alz.filter(z=>z.al>0&&!z.down)};
window.zTgt=function(b,t,f){return S.opt.zsense!==false&&b.tp&&!f?b.tp:t.p};
window.zIdle=function(b,dt){b.roam=(b.roam||0)-dt;if(b.roam<=0){b.roam=2+Math.random()*4;b.dir=Math.random()*6.28;b.still=Math.random()<.45}
 if(!b.still){sidestep(b,-Math.sin(b.dir)*1.1,-Math.cos(b.dir)*1.1,dt);b.m.rotation.y=b.dir}else b.m.rotation.y+=Math.sin(performance.now()/1400+(+b.id.slice(1)))*dt*.4;pose(b.m,false,0)};
// ---------- MICRÓFONO COMO SENSOR ----------
let mAn=null,mBuf=null,mBase=.01,mTried=false,mCtx=null;const ind=document.createElement('div');
ind.style.cssText='position:fixed;left:8px;bottom:8px;z-index:55;display:none;font:12px sans-serif;color:#fff;background:#0009;padding:3px 6px;border-radius:8px;pointer-events:none';ind.innerHTML='🎤 <span style="display:inline-block;width:60px;height:6px;background:#333;border-radius:3px;vertical-align:middle"><i style="display:block;height:6px;width:0;background:#e6a020;border-radius:3px"></i></span>';document.body.appendChild(ind);
async function micOn(){if(mAn)return true;if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){say('Para el micrófono entra por la dirección https://');return false}
 try{const st=(typeof mic!=='undefined'&&mic)||await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
  mCtx=(typeof ac!=='undefined'&&ac)||new(window.AudioContext||window.webkitAudioContext)();const src=mCtx.createMediaStreamSource(st);mAn=mCtx.createAnalyser();mAn.fftSize=512;src.connect(mAn);mBuf=new Float32Array(512);return true}catch(e){say('No se pudo usar el micrófono');return false}}
let lvl=0;
function micTick(){if(!S.opt.micsense){ind.style.display='none';mTried=false;return}
 if(!mAn){if(!mTried){mTried=true;micOn().then(ok=>{if(!ok){S.opt.micsense=false;save()}})}return}
 if(mCtx.state==='suspended')mCtx.resume();mAn.getFloatTimeDomainData(mBuf);let s=0;for(let i=0;i<mBuf.length;i++)s+=mBuf[i]*mBuf[i];const rms=Math.sqrt(s/mBuf.length);
 mBase+=(rms-mBase)*(rms<mBase?.2:.004);lvl=rms;ind.style.display=(typeof playing!=='undefined'&&playing)?'block':'none';ind.querySelector('i').style.width=Math.min(60,rms*300)+'px';
 const sens=S.opt.micsens||1;if(typeof playing!=='undefined'&&playing&&rms>Math.max(.035/sens,mBase*2.2)){noise(pos.x,py,pos.z,Math.min(45,6+rms*160*sens))}}
// ---------- RUIDO DE PASOS ----------
function stepNoise(){if(typeof playing!=='undefined'&&playing&&!down&&sprinting())noise(pos.x,py,pos.z,9)}
// ---------- ÓRDENES ----------
const roleOf=b=>b.cls===2?'medico':(+b.id.slice(1))%3===0?'demoledor':(+b.id.slice(1))%3===1?'francotirador':'asalto';
const RN={demoledor:'Demoledor',francotirador:'Francotirador',medico:'Médico',asalto:'Asalto'};
const mineT=t=>DM()?[]:bots.filter(b=>b.t===t&&!b.down&&!isZ(b.t)),mine=()=>mineT(team);
const humanPos=pid=>{if(pid===id)return{x:pos.x,y:py,z:pos.z};const o=others.get(pid);return o?{x:o.m.position.x,y:o.m.position.y,z:o.m.position.z}:null};
const meCtx=()=>({id,team,local:true,pos:{x:pos.x,y:py,z:pos.z},yaw,hp});
window.meCtx=meCtx;window.humanPos=humanPos;window.mineT=mineT;
function tell(ctx,b,text){if(ctx.local){if(window.botSay&&b)botSay(b,'raw',text);else say((b?b.name+': ':'')+text)}else send({t:'habla',to:ctx.id,c:'raw',i:b?b.id:'',txt:text})}
window.tell=tell;const tellId=(pid,b,t)=>tell({id:pid,local:pid===id},b,t);
const fols={};let folT=0;const plants=[];
const ZN=['A','B','C'];
const say2=(b,s)=>{if(b)tellId(b.ord&&b.ord.own!==undefined?b.ord.own:id,b,s)};
function pickBots(role,k,ctx){let l=mineT(ctx.team);if(role&&role!=='todos')l=l.filter(b=>roleOf(b)===role);
 if(k==='bomba'&&!l.length){const q=ctx.pos,m=mineT(ctx.team).sort((a,c)=>Math.hypot(a.m.position.x-q.x,a.m.position.z-q.z)-Math.hypot(c.m.position.x-q.x,c.m.position.z-q.z));l=m.slice(0,1)}return l}
window.ordGive=function(role,k,arg,ctx){
 if(!ctx){ctx=meCtx();
  if(DM()){say('En este modo no hay equipos: los bots no obedecen órdenes');return 0}if(!mineT(team).length){say('No hay bots en tu equipo');return 0}
  const a=(k==='ir'||k==='bomba')?aimPoint().p:null;
  if(!isHost){send({t:'orden',r:role,k,a:arg|0,px:+pos.x.toFixed(1),py:+py.toFixed(1),pz:+pos.z.toFixed(1),ax:a?+a.x.toFixed(1):null,ay:a?+a.y.toFixed(1):null,az:a?+a.z.toFixed(1):null});say('📢 Orden enviada a tus bots');return 1}
  if(a)ctx.aim={x:a.x,y:a.y,z:a.z}}
 const l=pickBots(role,k,ctx);if(!l.length){tell(ctx,null,'No tengo ese rol en el equipo');return 0}
 const aim=ctx.aim?{p:ctx.aim}:null;let f=null;
 if(aim){if(!nav)buildFields();const b1=l[0].m.position,bn=nodeAt(b1.x,b1.y,b1.z,6),ap=aim.p;f=field([{x:ap.x,y:ap.y,z:ap.z}]);
  if(bn>=0&&f[bn]>=1e9){let ok=false;for(const r of[2.5,4,6,8,11]){for(let a=0;a<8&&!ok;a++){const q={x:ap.x+Math.cos(a*.785)*r,y:ap.y,z:ap.z+Math.sin(a*.785)*r},g=field([q]);if(g[bn]<1e9){f=g;ok=true}}if(ok)break}}}
 for(const b of l){b.mem=null;if(b.veh&&k!=='libre'){for(const v of vehs)for(let q=0;q<v.seats.length;q++)if(v.seats[q]===b.id){v.seats[q]=null;b.veh=false;b.m.visible=true;b.m.userData.seated=false;b.m.position.set(v.x+(VTYPES[v.type].w||2)/2+1.2,v.y,v.z)}}
  if(k==='libre')b.ord=null;
  else if(k==='seguir')b.ord={k,r:5,own:ctx.id};
  else if(k==='cubrir')b.ord={k:'seguir',r:3,own:ctx.id};
  else if(k==='quieto')b.ord={k};
  else if(k==='ir')b.ord={k,f,x:aim.p.x,z:aim.p.z,hold:1,own:ctx.id};
  else if(k==='atacar'||k==='defender'){const z=arg|0;let hi=-1;if(k==='defender'&&roleOf(b)==='francotirador'&&hidePts.length){let bd=1e9;hidePts.forEach((h,i)=>{const d=Math.hypot(h.x-zones[z].x,h.z-zones[z].z);if(d<bd){bd=d;hi=i}})}
   b.ord={k:'zona',z,def:k==='defender',hi,own:ctx.id}}
  else if(k==='bomba')b.ord={k,f,x:aim.p.x,y:aim.p.y,z:aim.p.z,ph:0,t:0,own:ctx.id}}
 const b0=l[0],r=roleOf(b0);
 tell(ctx,b0,{libre:'Vuelvo a lo mío',seguir:'¡Te sigo!',cubrir:'Te cubro',quieto:'Aquí me quedo',ir:'En camino',atacar:'Voy a la zona '+ZN[arg|0],defender:'Defiendo la zona '+ZN[arg|0],bomba:'Voy a plantar la bomba'}[k]+(l.length>1?' (y '+(l.length-1)+' más)':''));
 return l.length};
window.ordStep=function(b,dt){const o=b.ord;if(!o)return -1;const p=b.m.position;
 if(o.k==='seguir'){const op=humanPos(o.own);if(!op)return -1;const d=Math.hypot(op.x-p.x,op.z-p.z);if(d>o.r){if(follow(b,fols[o.own],d>14?6:4.2,dt))return 0;return -1}b.m.rotation.y=Math.atan2(op.x-p.x,op.z-p.z)+Math.sin(performance.now()/1500+(+b.id.slice(1)))*.7;return 0}
 if(o.k==='quieto'){b.m.rotation.y+=Math.sin(performance.now()/1700+(+b.id.slice(1)))*dt*.6;return 0}
 if(o.k==='ir'){if(follow(b,o.f,5.4,dt))return 0;b.m.rotation.y+=Math.sin(performance.now()/1300+(+b.id.slice(1)))*dt*.5;return o.hold&&((+b.id.slice(1))%2)?1:0}
 if(o.k==='zona'){const g=o.hi>=0?hideF[o.hi]:zoneF[o.z];if(!g)return -1;if(follow(b,g,5.6,dt))return 0;
  if(o.def){b.m.rotation.y+=Math.sin(performance.now()/1500+(+b.id.slice(1)))*dt*.6;return 1}
  b.roam=(b.roam||0)-dt;if(b.roam<=0){b.roam=1+Math.random()*2.5;b.dir=Math.random()*7;b.still=Math.random()<.4}if(b.still)return 1;sidestep(b,-Math.sin(b.dir)*2.5,-Math.cos(b.dir)*2.5,dt);b.m.rotation.y=b.dir;return 0}
 if(o.k==='bomba'){const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz);
  if(o.ph===0){if(d<4.2&&Math.abs(o.y-p.y)<3){o.ph=1;o.t=2.2;return 1}if(!follow(b,o.f,5.8,dt)){if(d<8){o.ph=1;o.t=2.2;return 1}o.fail=(o.fail||0)+dt;if(o.fail>3){say2(b,'No puedo llegar ahí');b.ord=null;return -1}}return 0}
  if(o.ph===1){b.m.rotation.y=Math.atan2(-dx,-dz);o.t-=dt;if(o.t<=0){const m=new T.Group();box(.34,.14,.24,0xc9b27a,0,.07,0,m);box(.1,.05,.12,0x222222,0,.16,0,m);m.position.set(o.x,o.y,o.z);scene.add(m);plants.push({m,x:o.x,y:o.y,z:o.z,t:6.5,own:b.id,team:b.t});o.ph=2;o.t=6;say2(b,'¡Bomba puesta! ¡Aléjense!')}return 1}
  if(o.ph===2){o.t-=dt;const l=d||1;sidestep(b,-dx/l*6,-dz/l*6,dt);if(o.t<=0)b.ord=null;return 0}}
 return -1};
// ---------- RELOJ ----------
let last=performance.now(),sn=0;
setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-last)/1000);last=now;
 for(const n of NZ)n.t-=dt;for(let i=NZ.length-1;i>=0;i--)if(NZ[i].t<=0)NZ.splice(i,1);
 micTick();if((sn+=dt)>.4){sn=0;stepNoise()}
 if(!isHost)return;
 for(const b of bots)if(b.ord&&(b.down||(b.ord.k==='seguir'&&!humanPos(b.ord.own))))b.ord=null;
 if((folT-=dt)<=0&&nav){folT=.7;const ow=new Set(bots.filter(b=>b.ord&&b.ord.k==='seguir').map(b=>b.ord.own));for(const k_ of Object.keys(fols))if(!ow.has(+k_)&&!ow.has(k_))delete fols[k_];for(const w of ow){const q=humanPos(w);if(q)fols[w]=field([q])}}
 for(let i=plants.length-1;i>=0;i--){const q=plants[i];q.t-=dt;q.m.children[1].visible=Math.floor(q.t*4)%2===0;if(q.t<=0){scene.remove(q.m);plants.splice(i,1);const c=new T.Vector3(q.x,q.y+.15,q.z);send({t:'boom',uid:'ob'+now,k:'c4',x:c.x,y:c.y,z:c.z});explosion(c,'c4',{id:q.own,t:q.team},true)}}},100);
// ---------- PANEL DE ÓRDENES ----------
const css=document.createElement('style');css.textContent='#ordbtn{position:fixed;left:8px;top:42%;z-index:56;width:48px;height:48px;border-radius:50%;border:2px solid #fff8;background:#1c2a1ccc;color:#fff;font-size:22px;display:none}#ordp{position:fixed;left:62px;top:8%;z-index:57;background:#10160ff0;border:1px solid #fff4;border-radius:12px;padding:8px;color:#fff;font:13px sans-serif;max-height:84%;overflow:auto;display:none;width:min(330px,70vw)}#ordp b{display:block;margin:6px 0 3px;color:#e6c060}#ordp button{margin:2px;padding:7px 9px;border-radius:8px;border:1px solid #fff5;background:#2a3a28;color:#fff;font-size:13px}#ordp button.on{background:#b07818}';document.head.appendChild(css);
const bt=document.createElement('button');bt.id='ordbtn';bt.textContent='📢';document.body.appendChild(bt);
const pn=document.createElement('div');pn.id='ordp';document.body.appendChild(pn);
let sel='todos';
function draw(){const cnt=r=>mine().filter(b=>roleOf(b)===r).length;
 const sec=(t,items)=>'<b>'+t+'</b>'+items.map(([l,fn])=>'<button data-f="'+fn+'">'+l+'</button>').join('');
 pn.innerHTML='<b>¿A quién?</b>'+[['todos','Todos ('+mine().length+')'],...Object.keys(RN).map(r=>[r,RN[r]+' ('+cnt(r)+')'])].map(([r,l])=>'<button class="'+(sel===r?'on':'')+'" data-r="'+r+'">'+l+'</button>').join('')
 +sec('Cerca de ti',[['Sígueme','seguir'],['Cúbreme','cubrir'],['Quédate aquí','quieto'],['Ve allí (donde miro)','ir'],['Libre','libre']])
 +sec('Zonas',[['Atacar A','atacar0'],['Atacar B','atacar1'],['Atacar C','atacar2'],['Defender A','defender0'],['Defender B','defender1'],['Defender C','defender2']])
 +sec('Demolición',[['Poner bomba donde miro','bomba']]);}
pn.onclick=e=>{const t=e.target;if(t.dataset.r){sel=t.dataset.r;draw();return}const f=t.dataset.f;if(!f)return;const m=/^(atacar|defender)(\d)$/.exec(f);
 if(ordGive(sel,m?m[1]:f,m?+m[2]:0))pn.style.display='none';};
bt.onclick=()=>{if(pn.style.display==='block')pn.style.display='none';else{draw();pn.style.display='block'}};
addEventListener('keydown',e=>{if(e.key==='g'||e.key==='G'){if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;bt.onclick()}});
setInterval(()=>{const on=typeof playing!=='undefined'&&playing&&phase==='juego'&&!down&&mine().length>0;bt.style.display=on?'block':'none';if(!on)pn.style.display='none'},500);
window.ORD={roleOf,plants,ordGive,humanPos,micLevel:()=>lvl};
// orden de otro jugador (invitado) -> la ejecuta el anfitrión
NETX.on('orden',m=>{if(!isHost)return;ordGive(m.r,m.k,m.a|0,{id:m.id,team:m.team,local:false,pos:{x:m.px,y:m.py,z:m.pz},aim:m.ax!=null?{x:m.ax,y:m.ay,z:m.az}:null})});
// ---------- OPCIONES ----------
{const op=options;options=function(){op.apply(this,arguments);if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b){el('h3','','Sentidos de los zombis',b);el('h3','','IA de los bots (la decide el anfitrión)',b);slider(b,'Dificultad de los bots','botdif',0,2,1,v=>['Fácil','Normal','Difícil'][v|0]);onoff(b,'Zombis con oído y olfato (no saben dónde estás)','zsense');onoff(b,'Micrófono como sensor (tu ruido los atrae)','micsense');slider(b,'Sensibilidad del micrófono','micsens',.4,2.5,.1,v=>'x'+v.toFixed(1))}}}}
})();
