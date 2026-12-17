// ===== BATTLE ROYALE (inspirado en los de estilo Warzone, original) =====
// Último en pie. Empiezas con pistola, buscas armas/chalecos/botiquines por la isla y la zona segura se cierra.
// Todo sin internet: el que dirige la partida manda el plan de la zona a los demás por la sala wifi.
(function(){
'use strict';
MODES.royaled={n:'Battle Royale · Dúos',d:'Equipos de 2: gana el último dúo en pie. Si te derriban, tu compañero puede reanimarte. Con un solo jugador, un bot es tu compañero.',time:900};
DEFPTS.royaled=9999;
const isD=()=>mode==='royaled'||mode==='royalec',isR=()=>mode==='royale'||isD();
MODES.royalec={n:'Battle Royale · Escuadras',d:'Equipos de 4: gana la última escuadra en pie. Reanima a tus compañeros caídos. Con pocos jugadores, los bots completan tu escuadra.',time:900};DEFPTS.royalec=9999;
MODES.royale={n:'Battle Royale',d:'Todos contra todos: gana el último en pie. Empiezas con pistola, busca armas por la isla y huye de la zona que se cierra.',time:900};
DEFPTS.royale=9999;
const R={on:false,elim:false,plan:null,seed:0,t0:0,loot:[],wall:null,place:0,win:undefined,sendT:0,hudT:0,aliveT:0,dmgT:0,lastPh:-1};
window.ROYALE=R;R.isR=isR;R.isD=isD;
const rngSeed=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const now=()=>performance.now()/1000;
// ---------- dúos: quién es mi compañero ----------
// Los jugadores se emparejan por número; si sobra uno, un bot es su compañero; los bots restantes van de dos en dos.
function calcSq(){const S_=mode==='royalec'?4:2,hs=[id,...others.keys()].sort((a,b)=>a-b),bs=bots.map(b=>b.id).sort((a,b)=>+a.slice(1)-+b.slice(1)),m=new Map();let n=0;
 while(hs.length){for(let k=0;k<S_;k++){const a=hs.length?hs.shift():(bs.length?bs.shift():null);if(a!=null)m.set(a,n)}n++}
 while(bs.length){for(let k=0;k<S_&&bs.length;k++)m.set(bs.shift(),n);n++}R.sqm=m}
R.sq=pid=>{if(isD()&&!R.sqm&&R.on&&now()-R.t0>3.5)calcSq();return R.sqm&&R.sqm.has(pid)?R.sqm.get(pid):'s'+pid};
const todos=()=>[...bots,...others.values()];
R.mate=pid=>isD()&&pid!==id&&R.sq(pid)===R.sq(id);
R.mateAlive=function(pid){if(mode!=='royaled')return false;const me=pid===undefined?id:pid,q=R.sq(me);
 if(me!==id&&R.sq(id)===q&&!R.elim&&!down)return true;
 return todos().some(o=>o.id!==me&&R.sq(o.id)===q&&!o.down)};
const WL=()=>CM&&CM.e&&CM.e.wl!=null?CM.e.wl:null,R0=()=>CM&&CM.e&&CM.e.r0?CM.e.r0:null;
const esTierra=y=>WL()!==null?(y>WL()+.6&&y<12):(y>=-.2&&y<=3.5);
// ---------- plan de la zona (círculos que se achican) ----------
// fases: [espera s, cierre s, radio final, daño por segundo]
const FASES=[[85,30,95,1.5],[35,30,62,3],[30,25,38,5],[25,20,18,8],[20,15,3,12]];
function crearPlan(seed){const r=rngSeed(seed);let cx=0,cz=0,rad=R0()||Math.min(150,EDGE+25);const k0=rad/150,plan=[];
 for(const [h,c,rf0,d] of FASES){const rf=rf0*k0;const maxOff=Math.max(0,rad-rf)*.85,a=r()*6.283,o=Math.sqrt(r())*maxOff;const nx=cx+Math.cos(a)*o,nz=cz+Math.sin(a)*o;plan.push({cx0:cx,cz0:cz,r0:rad,cx1:nx,cz1:nz,r1:rf,hold:h,shrink:c,dmg:d});cx=nx;cz=nz;rad=rf}
 return plan}
// estado de la zona en el tiempo t (segundos desde el inicio)
function zonaEn(t){const P=R.plan;if(!P)return null;let acc=0;
 for(let i=0;i<P.length;i++){const f=P[i];if(t<acc+f.hold)return{ph:i,estado:'espera',tl:acc+f.hold-t,cx:f.cx0,cz:f.cz0,r:f.r0,nx:f.cx1,nz:f.cz1,nr:f.r1,dmg:f.dmg};
  acc+=f.hold;if(t<acc+f.shrink){const k=(t-acc)/f.shrink;return{ph:i,estado:'cierra',tl:acc+f.shrink-t,cx:f.cx0+(f.cx1-f.cx0)*k,cz:f.cz0+(f.cz1-f.cz0)*k,r:f.r0+(f.r1-f.r0)*k,nx:f.cx1,nz:f.cz1,nr:f.r1,dmg:f.dmg}}acc+=f.shrink}
 const L=P[P.length-1];return{ph:P.length-1,estado:'final',tl:0,cx:L.cx1,cz:L.cz1,r:L.r1,nx:L.cx1,nz:L.cz1,nr:L.r1,dmg:L.dmg*1.5}}
R.zona=()=>R.on&&R.plan?zonaEn(now()-R.t0):null;
const fuera=(x,z,Z)=>Math.hypot(x-Z.cx,z-Z.cz)>Z.r;
// ---------- pared visible de la zona ----------
function pared(){if(R.wall)return R.wall;const g=new T.CylinderGeometry(1,1,170,56,1,true),mt=new T.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:.2,side:T.DoubleSide,depthWrite:false,fog:false});R.wall=new T.Mesh(g,mt);R.wall.frustumCulled=false;R.wall.visible=false;scene.add(R.wall);return R.wall}
// ---------- botín ----------
const COM=[31,32,33,34,47,48,49,46,12,13,14,16,17,35,36,37,8,9,10,11,44],MED=[0,1,5,6,7,38,39],RAR=[23,24,25,40,41,19,20,21,22,45,26,27,28,29,30,42,43],EPI=[52,53,2,15];
const COL={0:0xffffff,1:0x5cdc6a,2:0x4aa8ff,3:0xb46bff};
function sorteaArma(r){const x=r();if(x<.5)return[COM[r()*COM.length|0],0];if(x<.82)return[MED[r()*MED.length|0],1];if(x<.96)return[RAR[r()*RAR.length|0],2];return[EPI[r()*EPI.length|0],3]}
function crearBotin(seed){limpiarBotin();const r=rngSeed(seed+99),N=70;let t=0;
 while(R.loot.length<N&&t++<2000){const a=r()*6.283,d=Math.sqrt(r())*(R0()?R0()*.7:Math.min(112,EDGE-8)),x=Math.cos(a)*d,z=Math.sin(a)*d;
  const y=floor(x,z,12);if(!esTierra(y))continue;try{if(!freeAt(x,z,y))continue}catch(e){}
  const k=r();let it;
  if(k<.55){const[w,ra]=sorteaArma(r);it={tipo:'arma',w,ra}}else if(k<.67)it={tipo:'kit',ra:1};else if(k<.82)it={tipo:'placa',ra:1};else if(k<.90)it={tipo:'balas',ra:0};else if(k<.96)it={tipo:'chaleco',ra:2};else it={tipo:'granada',ra:1};
  it.x=x;it.z=z;it.y=y;it.m=null;it.i=R.loot.length;R.loot.push(it)}}
function limpiarBotin(){R.cajasHechas=new Set();for(const it of R.loot)if(it.m){scene.remove(it.m);it.m=null}R.loot=[]}
const BOXG=new T.BoxGeometry(1,1,1);
function malla(it){const g=new T.Group();
 if(it.tipo==='arma'){const m=gunModel(it.w,{});m.scale.setScalar(.9);m.rotation.set(0,Math.random()*6.28,Math.PI/2);m.position.set(0,.14,0);g.add(m)}
 else{const col={kit:0xf4f4f4,chaleco:0x3a6ea5,placa:0x6a7a8a,balas:0x4f7a3a,granada:0x2c3a2c}[it.tipo];const b=new T.Mesh(BOXG,new T.MeshLambertMaterial({color:col}));
  if(it.tipo==='kit'){b.scale.set(.42,.22,.3);const c1=new T.Mesh(BOXG,new T.MeshBasicMaterial({color:0xd22}));c1.scale.set(.12,.24,.3);b.add(c1)}
  else if(it.tipo==='chaleco'){b.scale.set(.45,.4,.22)}else if(it.tipo==='placa'){b.scale.set(.4,.06,.5)}else if(it.tipo==='balas'){b.scale.set(.4,.22,.26)}else{b.geometry=new T.SphereGeometry(.12,8,6);b.scale.set(1,1,1)}
  b.position.y=.16;g.add(b)}
 const beam=new T.Mesh(new T.CylinderGeometry(.06,.06,2.6,6,1,true),new T.MeshBasicMaterial({color:COL[it.ra]??0xffffff,transparent:true,opacity:.35,depthWrite:false,fog:false}));beam.position.y=1.3;if(it.sup){beam.material.color.setHex(0xff3030);beam.scale.set(3,6,3);beam.position.y=8}g.add(beam);
 g.position.set(it.x,it.y,it.z);return g}
// solo hay modelos cerca del jugador (ahorra mucho en teléfonos modestos)
function actualizaBotin(){for(const it of R.loot){const d=Math.hypot(it.x-pos.x,it.z-pos.z),L=it.sup?170:55;if(!it.m&&d<L){it.m=malla(it);scene.add(it.m)}else if(it.m&&d>L+20){scene.remove(it.m);it.m=null}}}
function cerca(it,rad){return Math.hypot(it.x-pos.x,it.z-pos.z)<rad&&Math.abs(it.y-py)<2.2}
function quitarLocal(it){if(it.m){scene.remove(it.m);it.m=null}const i=R.loot.indexOf(it);if(i>=0)R.loot.splice(i,1)}
// al recoger algo se avisa a los demás para que desaparezca también en sus teléfonos
function quitar(it){quitarLocal(it);try{send({t:'botin',i:it.i})}catch(e){}}
let dn=0;function sueltaArma(w,x,z,y){const it={tipo:'arma',w,ra:1,x,z,y,m:null,i:'d'+id+'-'+(dn++)};R.loot.push(it);try{send({t:'botinnew',it:{tipo:'arma',w,ra:1,x,z,y,i:it.i}})}catch(e){}}
NETX.on('botin',m=>{const it=R.loot.find(a=>a.i===m.i);if(it)quitarLocal(it)});
NETX.on('botinnew',m=>{if(isR()&&R.on&&m.it&&!R.loot.some(a=>a.i===m.it.i))R.loot.push({...m.it,m:null})});
function recogeArma(it){const w=it.w,pist=guns[w].cat===6;let viejo;
 if(pist){viejo=sideW;sideW=w}else{viejo=mainW;mainW=w}
 guns[w]=gunStats(w,{});clip[w]=guns[w].mag;if(!pist)reserve=guns[w].mag*2;gi=w;ammo=clip[w];reload=0;setViewGun();fill();sound(.12,900,.5);say('Recogiste: '+(guns[w].n||'arma'));
 quitar(it);
 // lo que llevabas queda en el suelo (si no era tu pistola inicial)
 if(viejo!==undefined&&viejo!==w&&guns[viejo]&&!(R.pistolaInicial===viejo)){sueltaArma(viejo,pos.x+.6,pos.z+.6,py)}}
function autoRecoger(){for(const it of R.loot.slice()){if(it.tipo==='arma'||!cerca(it,1.4))continue;
  if(it.tipo==='kit'){if(kits>=4)continue;kits++;say('Botiquín +1')}
  else if(it.tipo==='chaleco'){const v=(vest().hp||60);if(plate>=v)continue;plate=v;say('Chaleco equipado')}
  else if(it.tipo==='placa'){if(spare>=4)continue;spare++;say('Placa de blindaje +1')}
  else if(it.tipo==='balas'){reserve+=guns[mainW].mag*2;say('Munición +'+guns[mainW].mag*2)}
  else if(it.tipo==='granada'){if(nades>=4)continue;nades++;say('Granada +1')}
  sound(.1,700,.4);quitar(it)}}
// integra con el botón ACCIÓN que ya recogía armas del suelo
{const on=nearDrop;nearDrop=function(){const n=on.apply(this,arguments);if(n||!R.on||down||!playing)return n;
  let best=null,bd=2.2;for(const it of R.loot){if(it.tipo!=='arma')continue;const l=Math.hypot(it.x-pos.x,it.z-pos.z);if(l<bd&&Math.abs(it.y-py)<2.2){bd=l;best=it}}
  return best?{loot:best,w:best.w,p:{x:best.x,y:best.y,z:best.z},m:best.m}:null};
 const ot=takeDrop;takeDrop=function(d){if(d&&d.loot){recogeArma(d.loot);return}return ot.apply(this,arguments)}}
// ---------- inicio ----------
function equipoInicial(){R.pistolaInicial=sideW;mainW=sideW;gi=sideW;guns[gi]=gunStats(gi,{});ammo=guns[gi].mag;clip[gi]=ammo;reserve=0;kits=0;spare=0;nades=0;booms=0;plate=0;reload=0;use=null;try{setViewGun();fill()}catch(e){}}
function iniciar(plan,seed,el){R.plan=plan;R.seed=seed;R.t0=now()-(el||0);R.on=true;R.elim=false;R.win=undefined;R.place=0;R.lastPh=-1;limpiarBotin();crearBotin(seed);pared().visible=true;R.ruta=rutaHeli(seed);empiezaAire(el||0)}
R.iniciaLocal=function(){if(!isHost)return;const seed=(Math.random()*1e9)|0;iniciar(crearPlan(seed),seed,0);enviaPlan()}
function enviaPlan(){send({t:'zona',seed:R.seed,plan:R.plan,el:+(now()-R.t0).toFixed(2),sq:R.sqm?[...R.sqm]:null})}
NETX.on('zona',m=>{if(!isR()||isHost)return;if(!R.on||R.seed!==m.seed){iniciar(m.plan,m.seed,m.el);equipoInicial()}else R.t0=now()-m.el;if(m.sq&&isD())R.sqm=new Map(m.sq)});
// al empezar partida (host o invitado)
{const ob=begin;begin=function(){const r=ob.apply(this,arguments);if(isR()){R.apagaLimpio();equipoInicial();if(isHost)R.iniciaLocal()}else R.apaga();return r}}
R.apaga=function(){R.sqm=null;R.air=null;if(R.heli)R.heli.visible=false;if(!R.on&&!R.wall)return;R.on=false;R.elim=false;if(R.wall)R.wall.visible=false;limpiarBotin()};
R.apagaLimpio=function(){R.sqm=null;R.air=null;R.on=false;R.elim=false;limpiarBotin()};
// sin cuenta regresiva de preparación ni clases en este modo
{const op=prematch;prematch=function(){if(isR())return;return op.apply(this,arguments)}}
{const oe=endPre;endPre=function(){const r=oe.apply(this,arguments);if(isR()&&R.on)equipoInicial();return r}}
// los bots no se rellenan una vez empezada la partida (nadie reaparece)
{const ob=fillBots;fillBots=function(){if(isR()&&R.on&&now()-R.t0>3)return;return ob.apply(this,arguments)}}
{const on=newMatch;newMatch=function(){R.apagaLimpio();const r=on.apply(this,arguments);return r}}
// aparecer repartidos por la isla
{const os=spawn;spawn=function(t){if(isR()&&!CM){for(let i=0;i<300;i++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*(R0()?R0()*.7:Math.min(105,EDGE-12)),x=Math.cos(a)*d,z=Math.sin(a)*d,y=floor(x,z,12);if(!esTierra(y)||(!CM&&y>1.5))continue;try{if(!freeAt(x,z,y))continue}catch(e){}return new T.Vector3(x,y,z)}}return os.apply(this,arguments)}}
// ---------- eliminación del jugador ----------
function vivos(){return everyone().filter(a=>!a.down)}
// cuántos "equipos" quedan: jugadores en solitario, o dúos con al menos un miembro en pie
function quedan(){const v=vivos();return isD()?[...new Set(v.map(a=>R.sq(a.id)))].length:v.length}
{const od=die;die=function(at){if(isR()&&playing&&R.on){if(!R.elim){R.elim=true;R.place=quedan()+1;down=1e6;downMax=1e6;firing=false}return}return od.apply(this,arguments)}}
// ---------- final de partida: gana el último ----------
{const ou=updateMatch;updateMatch=function(dt){ou.apply(this,arguments);if(!isR()||!R.on||!isHost||!playing)return;R.aliveT+=dt;R.sendT+=dt;if(R.sendT>=4){R.sendT=0;enviaPlan()}
  if(R.aliveT<1)return;R.aliveT=0;if(now()-R.t0<8)return;const v=vivos();if(quedan()<=1){R.win=v[0]?v[0].id:undefined;if(R.win!==undefined)entry(R.win).pts+=1000;finish();if(result&&R.win!==undefined){result.w=R.win;winner=R.win;result.name=(board.get(R.win)||{}).n||'';send(world())}}}}
{const of=finish;finish=function(){const r=of.apply(this,arguments);if(isR()){R.on=false;if(R.wall)R.wall.visible=false}return r}}
// ---------- cada fotograma: zona, daño, botín, textos ----------
const banner=document.createElement('div');banner.id='zonaB';banner.style.cssText='position:fixed;top:92px;left:50%;transform:translateX(-50%);z-index:55;font:700 14px/1.2 sans-serif;color:#fff;text-shadow:0 1px 3px #000;text-align:center;pointer-events:none;display:none;background:#0008;padding:4px 12px;border-radius:6px';document.body.appendChild(banner);
const fmt=s=>{s=Math.max(0,Math.ceil(s));return(s/60|0)+':'+String(s%60).padStart(2,'0')};
setInterval(()=>{try{
 if(!isR()||!R.on||phase!=='juego'||!playing){banner.style.display='none';if(R.wall&&!R.on)R.wall.visible=false;return}
 const Z=R.zona();if(!Z)return;const w=pared();w.visible=true;w.position.set(Z.cx,40,Z.cz);w.scale.set(Z.r,1,Z.r);
 if(R.lastPh!==Z.ph*2+(Z.estado==='cierra'?1:0)){R.lastPh=Z.ph*2+(Z.estado==='cierra'?1:0);if(Z.estado==='cierra')say('¡La zona se está cerrando!');else if(Z.ph>0)say('Nueva zona marcada. Se cierra en '+fmt(Z.tl))}
 const out=!R.elim&&!down&&!R.air&&fuera(pos.x,pos.z,Z);
 banner.style.display='block';banner.style.background=out?'#a00c':'#0008';
 banner.textContent=(out?'FUERA DE LA ZONA · -'+Z.dmg+' vida/s · ':'')+(Z.estado==='espera'?'La zona se cierra en '+fmt(Z.tl):Z.estado==='cierra'?'Zona cerrándose · '+fmt(Z.tl):'Zona final')+(isD()?' · Dúos: ':' · Vivos: ')+quedan()+(isD()&&todos().some(o=>o.down&&R.mate(o.id))?' · ¡Compañero caído! Acércate y pulsa ACCIÓN':'');
 // daño de la zona (cada medio segundo)
 R.dmgT+=.25;if(R.dmgT>=.5){R.dmgT=0;const d=Z.dmg*.5;
  if(out&&playing)hurt(d,null,{force:true});
  for(const b of bots.slice()){if(b.down||b.veh)continue;if(fuera(b.m.position.x,b.m.position.z,Z))damageBot(b,d,'zona',{force:1})}}
 // pantalla de eliminado
 if(R.elim){$('ctitulo').textContent='Eliminado · puesto #'+R.place;$('tiempo').textContent='Mira la partida: termina cuando quede un solo jugador.';$('base').style.display='none';$('lider').style.display='none';const cl=$('caido').querySelector('.clases');if(cl)cl.style.display='none'}
 else if(down){$('ctitulo').textContent='Has caído';const cl=$('caido').querySelector('.clases');if(cl)cl.style.display='none';$('base').style.display='none';$('lider').style.display='none'}
}catch(e){}},250);
setInterval(()=>{try{if(!isR()||!R.on||!playing||phase!=='juego')return;actualizaBotin();if(!R.elim&&!down)autoRecoger()}catch(e){}},200);
// ---------- bots más listos en el Battle Royale ----------
// 1) empiezan con pistola y salen a buscar armas/botiquines/placas  2) se adelantan a la zona que se cierra
// 3) en dúos siguen a su compañero y lo reaniman si cae
const PIS=[31,32,33,34];
function mover(b,tx,tz,v,dt){const p=b.m.position,dx=tx-p.x,dz=tz-p.z,l=Math.hypot(dx,dz)||1;move(p,dx/l*v*dt,dz/l*v*dt,p.y,1.5);const f=floor(p.x,p.z,p.y,.45,.2);if(p.y-f<.6)p.y=f;b.m.rotation.y=Math.atan2(-dx,-dz);return l}
function botPoseeArma(b){if(b.lw===undefined){b.lw=PIS[(+b.id.slice(1))%4];b.lt=0}}
{const oa=attack;attack=function(b,f,d,info){if(isR()&&b&&b.lt!==undefined)d=Math.round(d*(.8+b.lt*.28));return oa.call(this,b,f,d,info)}}
{const ou=updateBots;updateBots=function(dt){ou.apply(this,arguments);try{if(!isR()||!R.on)return;const Z=R.zona();if(!Z)return;
  const ents=isD()?everyone():null;
  // círculo al que deben ir: el actual, o el siguiente si ya se está cerrando / va a cerrarse
  const prox=Z.estado==='cierra'||(Z.estado==='espera'&&Z.tl<14),cxT=prox?Z.nx:Z.cx,czT=prox?Z.nz:Z.cz,rT=prox?Z.nr:Z.r;
  for(const b of bots){if(b.down||b.veh)continue;botPoseeArma(b);const p=b.m.position;
   if(b.hp<60&&(b.kitsN||0)>0&&b.seen==null){b.hl=(b.hl||0)+dt;if(b.hl>3){b.hl=0;b.kitsN--;b.hp=Math.min(100,b.hp+40)}}
   const lz=Math.hypot(Z.cx-p.x,Z.cz-p.z);
   // fuera de la zona: correr al centro (más rápido si ya recibe daño)
   if(lz>Z.r-1.5){mover(b,Z.cx,Z.cz,lz>Z.r+3?6.2:3.6,dt);continue}
   const dN=Math.hypot(cxT-p.x,czT-p.z);if(prox&&dN>rT-6){mover(b,cxT,czT,3.8,dt);continue}
   if(b.seen!=null)continue;
   // dúos: reanimar o seguir al compañero
   if(ents){const q=R.sq(b.id),mates=ents.filter(a=>a.id!==b.id&&R.sq(a.id)===q),m=mates.filter(a=>a.down).sort((x,y)=>x.p.distanceToSquared(p)-y.p.distanceToSquared(p))[0]||mates.find(a=>a.me||a.o)||mates[0];
    if(m){const dm=Math.hypot(m.p.x-p.x,m.p.z-p.z);
     if(m.down&&dm<40){if(dm>1.7)mover(b,m.p.x,m.p.z,5,dt);else{b.rv=(b.rv||0)+dt;if(b.rv>3){b.rv=0;if(m.me)revived();else if(m.o)send({t:'revive',to:m.id});else if(m.b)upBot(m.b)}}continue}
     if(!m.down&&dm>18){mover(b,m.p.x,m.p.z,4.2,dt);continue}}}
   // botín cercano
   if(isHost){const g=b.goal&&R.loot.includes(b.goal)?b.goal:(b.goal=null);
    if(!g&&(b.gt=(b.gt||0)-dt)<=0){b.gt=1.2+Math.random();let best=null,bd=28;for(const it of R.loot){if(it.claim&&it.claim!==b.id&&R.loot.some(()=>false))continue;if(it.tipo==='arma'&&it.ra<b.lt)continue;if(it.tipo==='kit'&&(b.kitsN||0)>=2)continue;const l=Math.hypot(it.x-p.x,it.z-p.z);if(l<bd&&Math.abs(it.y-p.y)<3){bd=l;best=it}}b.goal=best}
    if(b.goal){const it=b.goal,l=mover(b,it.x,it.z,4.3,dt);if(l<1.6){
      if(it.tipo==='arma'){if(it.ra>=b.lt){b.lw=it.w;b.lt=Math.min(3,it.ra+1)}}else if(it.tipo==='kit')b.kitsN=(b.kitsN||0)+1;else if(it.tipo==='chaleco')b.plate=100;else if(it.tipo==='placa')b.plate=Math.min(100,(b.plate||0)+50);
      quitar(it);b.goal=null}}}
 }}catch(e){if(!R.errB){R.errB=1;console.error('royale-bots',e)}}}}
// marcas verdes sobre el compañero (dúos)
const mkTex=(()=>{let t;return()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#3fe08a';x.strokeStyle='#0a3a20';x.lineWidth=5;x.beginPath();x.moveTo(8,14);x.lineTo(56,14);x.lineTo(32,54);x.closePath();x.stroke();x.fill();t=new T.CanvasTexture(c);return t}})();
setInterval(()=>{try{for(const o of todos()){const m=o.m,quiero=isD()&&R.on&&R.mate(o.id);const mk=m.userData.mk;
 if(quiero&&!mk){const s=new T.Sprite(new T.SpriteMaterial({map:mkTex(),depthTest:false,transparent:true}));s.scale.set(.45,.45,1);s.position.y=2.45;s.renderOrder=999;m.add(s);m.userData.mk=s}
 else if(!quiero&&mk){m.remove(mk);m.userData.mk=null}}}catch(e){}},1000);
// zona en el minimapa
{const od=drawMap;drawMap=function(){const r=od.apply(this,arguments);try{if(isR()&&R.on){const Z=R.zona();if(Z){const c=mini.getContext('2d');c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();c.translate(110,110);c.rotate(mapRot);c.scale(mapScale,mapScale);c.translate(-mapCX,-mapCZ);
  c.lineWidth=2.2/mapScale;c.strokeStyle='#3aa0ff';c.beginPath();c.arc(Z.cx,Z.cz,Z.r,0,6.2832);c.stroke();
  // la parte de afuera se tiñe de azul
  c.fillStyle='#2a6ad655';c.beginPath();c.rect(mapCX-200,mapCZ-200,400,400);c.arc(Z.cx,Z.cz,Z.r,0,6.2832,true);c.fill('evenodd');
  if(Z.estado!=='final'){c.strokeStyle='#fff';c.lineWidth=1.4/mapScale;c.beginPath();c.arc(Z.nx,Z.nz,Z.nr,0,6.2832);c.stroke()}c.restore()}}}catch(e){}return r}}

// ---------- SALTO EN PARACAÍDAS desde el helicóptero ----------
// Todos suben al helicóptero que cruza la isla. SALTAR = lanzarte; SALTAR otra vez = abrir el paracaídas (se abre solo cerca del suelo).
const HV=15,HALT=130,HLEN=270;
function rutaHeli(seed){const r=rngSeed(seed+7),a=r()*6.283,c=Math.cos(a),s=Math.sin(a);return{ax:c*HLEN/2,az:s*HLEN/2,dx:-c,dz:-s}}
const heliEn=t=>{const q=R.ruta,d=Math.min(HLEN,Math.max(0,t*HV));return{x:q.ax+q.dx*d,z:q.az+q.dz*d,y:HALT,fin:d>=HLEN}};
function heliMalla(){if(R.heli)return R.heli;const g=new T.Group(),m=new T.MeshLambertMaterial({color:0x3d4a3a}),b=new T.Mesh(BOXG,m);b.scale.set(2.6,2.4,7);g.add(b);
 const t=new T.Mesh(BOXG,m);t.scale.set(.5,.6,6);t.position.set(0,.4,-6);g.add(t);
 const ro=new T.Mesh(BOXG,new T.MeshLambertMaterial({color:0x222222}));ro.scale.set(11,.08,.5);ro.position.y=1.5;g.add(ro);g.userData.ro=ro;g.frustumCulled=false;scene.add(g);R.heli=g;return g}
function empiezaAire(el){R.air=null;if(el>HLEN/HV+1)return;R.air='heli';R.chute=false;R.vyA=0;const h=heliEn(el);pos.set(h.x,HALT,h.z);py=HALT;vy=0}
R.salta=function(){if(R.air==='heli'){R.air='cae';R.vyA=0;say('¡Salto! Pulsa SALTAR para abrir el paracaídas')}else if(R.air==='cae'&&!R.chute){R.chute=true;say('Paracaídas abierto')}}
{const oj=jumpButton;jumpButton=function(){if(isR()&&R.air){R.salta();return}return oj.apply(this,arguments)}}
{const os=stepPlayer;stepPlayer=function(dt){if(!isR()||!R.air||!R.on)return os.apply(this,arguments);
  const el=now()-R.t0;
  if(R.air==='heli'){const h=heliEn(el);pos.set(h.x,HALT-1.5,h.z);py=HALT-1.5;vy=0;if(h.fin)R.salta();return}
  // en el aire: se dirige con el joystick; con paracaídas baja despacio
  const mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0),mag=Math.max(1,Math.hypot(mx,my)),sp=(R.chute?9:15)/mag*dt;
  pos.x+=(mx*Math.cos(yaw)+my*Math.sin(yaw))*sp;pos.z+=(my*Math.cos(yaw)-mx*Math.sin(yaw))*sp;
  const lim=EDGE+30;pos.x=Math.max(-lim,Math.min(lim,pos.x));pos.z=Math.max(-lim,Math.min(lim,pos.z));
  const ground=Math.max(WL()!==null?WL():0,floor(pos.x,pos.z,py));
  if(!R.chute&&py-ground<28){R.chute=true;say('Paracaídas abierto')}
  const tv=R.chute?-6:-42;R.vyA+=(tv-R.vyA)*Math.min(1,dt*(R.chute?2.5:1.2));py+=R.vyA*dt;vy=0;
  if(py<=ground+.02){py=ground;R.air=null;R.chute=false;vy=0;say('¡Aterrizaste!');sound(.2,200,.6)}}}
// animación del helicóptero y aviso en pantalla
const aire=document.createElement('div');aire.style.cssText='position:fixed;top:128px;left:50%;transform:translateX(-50%);z-index:55;font:800 18px sans-serif;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none;display:none;text-align:center';document.body.appendChild(aire);
setInterval(()=>{try{
 if(!isR()||!R.on||!R.ruta){aire.style.display='none';if(R.heli)R.heli.visible=false;return}
 const el=now()-R.t0;const h=heliEn(el);const m=heliMalla();m.visible=!h.fin||el<HLEN/HV+6;m.position.set(h.x,h.y,h.z);m.rotation.y=Math.atan2(R.ruta.dx,R.ruta.dz);m.userData.ro.rotation.y+=.9;
 if(R.air==='heli'){aire.style.display='block';aire.innerHTML='En el helicóptero<br><small>Pulsa SALTAR para lanzarte</small>'}
 else if(R.air==='cae'){aire.style.display='block';aire.innerHTML=(R.chute?'Paracaídas abierto':'Caída libre')+' · '+Math.round(py)+' m<br><small>'+(R.chute?'Dirígete con el joystick':'Pulsa SALTAR para abrir el paracaídas')+'</small>'}
 else aire.style.display='none'}catch(e){}},100);
{const oh=hurt;hurt=function(){if(isR()&&R.air)return;return oh.apply(this,arguments)}}
// los bots esperan en tierra hasta que pasa la fase de salto
{const ou=updateBots;updateBots=function(dt){if(isR()&&R.on&&now()-R.t0<40)return;return ou.apply(this,arguments)}}

// ===== MEJORAS: cajas de suministro, espectador, paracaídas ajeno, sonidos, estadísticas =====
// --- cajas de suministro: al empezar a cerrarse cada zona cae una caja con armas épicas dentro del siguiente círculo ---
R.soltarCaja=function(ph){const P=R.plan&&R.plan[ph];if(!P||!R.cajasHechas||R.cajasHechas.has(ph))return;R.cajasHechas.add(ph);
 const r=rngSeed(R.seed+500+ph);let x=P.cx1,z=P.cz1;for(let t=0;t<80;t++){const a=r()*6.283,d=Math.sqrt(r())*P.r1*.8,px=P.cx1+Math.cos(a)*d,pz=P.cz1+Math.sin(a)*d;if(esTierra(floor(px,pz,12))){x=px;z=pz;break}}
 const y=floor(x,z,12),key='c'+ph,mk=(tipo,ex,k)=>R.loot.push({tipo,...ex,ra:3,x:x+(k%3-1)*1.3,z:z+((k/3|0)-.5)*1.3,y,m:null,i:key+'-'+k,sup:true});
 mk('arma',{w:EPI[r()*EPI.length|0]},0);mk('arma',{w:RAR[r()*RAR.length|0]},1);mk('chaleco',{},2);mk('kit',{},3);mk('placa',{},4);
 say('¡Cayó una caja de suministros! Mírala en el mapa');sound(.4,260,.6)};
// --- el mapa muestra las cajas ---
{const od=drawMap;drawMap=function(){const r=od.apply(this,arguments);try{if(isR()&&R.on){const c=mini.getContext('2d');c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();c.translate(110,110);c.rotate(mapRot);c.scale(mapScale,mapScale);c.translate(-mapCX,-mapCZ);
 for(const it of R.loot){if(!it.sup||!String(it.i).endsWith('-0'))continue;c.fillStyle='#ffd23c';c.strokeStyle='#000';c.lineWidth=1.2/mapScale;c.fillRect(it.x-3/mapScale*1.6,it.z-3/mapScale*1.6,6/mapScale*1.6,6/mapScale*1.6);c.strokeRect(it.x-3/mapScale*1.6,it.z-3/mapScale*1.6,6/mapScale*1.6,6/mapScale*1.6)}c.restore()}}catch(e){}return r}}
// --- al eliminarte no te quedas mirando una pantalla roja: sigues a tu compañero (o a quien quede) ---
{const os=send;send=function(m){if(isR()&&R.elim&&m&&m.t==='pos')return;return os.apply(this,arguments)}}
const btnE=document.createElement('button');btnE.textContent='Siguiente jugador ▶';btnE.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:90;display:none;padding:10px 18px;font:700 15px sans-serif;border-radius:8px;border:2px solid #fff;background:#000a;color:#fff';document.body.appendChild(btnE);
const cand=()=>everyone().filter(a=>!a.me&&!a.down);
btnE.onclick=()=>{const c=cand();if(!c.length)return;const i=c.findIndex(a=>a.id===R.specId);R.specId=c[(i+1)%c.length].id};
(function bucle(){try{if(isR()&&R.on&&R.elim&&playing){const c=cand();let t=c.find(a=>a.id===R.specId)||c.find(a=>R.mate(a.id))||c[0];if(t){R.specId=t.id;const ry=(t.b||t.o)?(t.b||t.o).m.rotation.y:yaw;let dd=3.4;while(dd>0&&blocked(t.p.x+Math.sin(ry)*dd,t.p.z+Math.cos(ry)*dd,t.p.y+.3,1.2,.25))dd-=.8;dd=Math.max(0,dd);pos.set(t.p.x+Math.sin(ry)*dd,t.p.y,t.p.z+Math.cos(ry)*dd);py=t.p.y+(dd>0?1.1:.4);yaw=ry;vy=0}
  btnE.style.display=c.length>1?'block':'none';const cd=$('caido');cd.style.background='linear-gradient(transparent 55%,#000c)';cd.style.paddingTop='58vh';cd.style.pointerEvents='none'}
 else{if(btnE.style.display!=='none'){btnE.style.display='none';const cd=$('caido');cd.style.background='';cd.style.paddingTop='';cd.style.pointerEvents=''}}}catch(e){}requestAnimationFrame(bucle)})();
// --- paracaídas de los demás jugadores (se ve la cúpula mientras caen) ---
setInterval(()=>{try{for(const o of others.values()){const m=o.m,p=m.position,alto=isR()&&R.on&&p.y-Math.max(WL()!==null?WL():0,floor(p.x,p.z,p.y))>9;
 if(alto&&!m.userData.pc){const col=new T.Color().setHSL((+o.id*.37)%1,.7,.5),c=new T.Mesh(new T.SphereGeometry(1.7,10,6,0,6.283,0,1.57),new T.MeshLambertMaterial({color:col,side:T.DoubleSide}));c.position.y=3.4;m.add(c);m.userData.pc=c}
 else if(!alto&&m.userData.pc){m.remove(m.userData.pc);m.userData.pc=null}}}catch(e){}},300);
// --- sonidos y borde azul cuando estás fuera de la zona ---
const vig=document.createElement('div');vig.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;display:none;box-shadow:inset 0 0 130px 36px rgba(40,100,255,.6)';document.body.appendChild(vig);
setInterval(()=>{try{const Z=isR()&&R.on&&playing&&phase==='juego'?R.zona():null;const out=!!Z&&!R.elim&&!down&&!R.air&&fuera(pos.x,pos.z,Z);vig.style.display=out?'block':'none';
 if(out){R.alm=(R.alm||0)+.5;if(R.alm>=1.5){R.alm=0;sound(.22,330,.55)}}
 if(Z){const clave=Z.ph*2+(Z.estado==='cierra'?1:0);if(R.snd!==clave){R.snd=clave;if(Z.estado==='cierra'){R.soltarCaja(Z.ph);for(let k=0;k<3;k++)setTimeout(()=>sound(.16,760,.6),k*260)}}}else R.snd=undefined}catch(e){}},500);
// --- estadística: victorias en Battle Royale ---
setInterval(()=>{try{if(isR()&&phase==='fin'&&result&&!R.fin2){R.fin2=true;const gano=isD()?R.sq(result.w)===R.sq(id):result.w===id;if(gano){S.stats.rwins=(S.stats.rwins|0)+1;save()}}else if(phase!=='fin')R.fin2=false}catch(e){}},1000);
})();
