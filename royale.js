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
function crearPlan(seed){const r=rngSeed(seed);const rad0=R0()||Math.min(150,EDGE+25);let rad=rad0*(.82+r()*.12),cx=0,cz=0;const k0=rad0/150,plan=[];
 {const a=r()*6.283,o=r()*(rad0-rad)+r()*rad0*.12;cx=Math.cos(a)*o;cz=Math.sin(a)*o}   // el primer círculo ya no está siempre en el centro
 const tierra=(x,z)=>{try{return esTierra(floor(x,z,12))}catch(e){return true}};
 for(const [h,c,rf0,d] of FASES){const rf=rf0*k0;const maxOff=Math.max(0,rad-rf)*.9;let nx=cx,nz=cz;
  for(let t=0;t<40;t++){const a=r()*6.283,o=Math.sqrt(r())*maxOff;nx=cx+Math.cos(a)*o;nz=cz+Math.sin(a)*o;if(tierra(nx,nz)&&Math.hypot(nx,nz)<rad0*.95)break}   // el centro nuevo cae en tierra, no en el mar
  plan.push({cx0:cx,cz0:cz,r0:rad,cx1:nx,cz1:nz,r1:rf,hold:h,shrink:c,dmg:d});cx=nx;cz=nz;rad=rf}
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
function limpiarBotin(){R.cajasHechas=new Set();for(const c of R.cajas||[])scene.remove(c.g);R.cajas=[];for(const c of R.cofres||[])if(c.m)scene.remove(c.m);R.cofres=[];R.bag=0;for(const it of R.loot)if(it.m){scene.remove(it.m);it.m=null}R.loot=[]}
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
function actualizaBotin(){const LQ=S.opt.quality==='baja'?35:55;for(const it of R.loot){const d=Math.hypot(it.x-pos.x,it.z-pos.z),L=it.sup?170:LQ;if(!it.m&&d<L){it.m=malla(it);scene.add(it.m)}else if(it.m&&d>L+20){scene.remove(it.m);it.m=null}}}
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
const CAP=()=>[3,5,7][R.bag|0];   // capacidad de botiquines/placas/granadas según la mochila
function autoRecoger(){for(const it of R.loot.slice()){if(it.tipo==='arma'||!cerca(it,1.4))continue;
  if(it.tipo==='mochila'){const lv=it.lv||1;if((R.bag|0)>=lv)continue;R.bag=lv;say('Mochila nivel '+lv+': llevas más botiquines, placas y granadas')}
  else if(it.tipo==='kit'){if(kits>=CAP())continue;kits++;say('Botiquín +1')}
  else if(it.tipo==='chaleco'){const v=(vest().hp||60);if(plate>=v)continue;plate=v;say('Chaleco equipado')}
  else if(it.tipo==='placa'){if(spare>=CAP())continue;spare++;say('Placa de blindaje +1')}
  else if(it.tipo==='balas'){reserve+=guns[mainW].mag*2;say('Munición +'+guns[mainW].mag*2)}
  else if(it.tipo==='granada'){if(nades>=CAP())continue;nades++;say('Granada +1')}
  sound(.1,700,.4);quitar(it)}}
// integra con el botón ACCIÓN que ya recogía armas del suelo
{const on=nearDrop;nearDrop=function(){const n=on.apply(this,arguments);if(n||!R.on||down||!playing)return n;
  let best=null,bd=2.2;for(const it of R.loot){if(it.tipo!=='arma')continue;const l=Math.hypot(it.x-pos.x,it.z-pos.z);if(l<bd&&Math.abs(it.y-py)<2.2){bd=l;best=it}}
  return best?{loot:best,w:best.w,p:{x:best.x,y:best.y,z:best.z},m:best.m}:cofreCerca()};
 const ot=takeDrop;takeDrop=function(d){if(d&&d.cofre){abreCofre(d.cofre,true);return}if(d&&d.loot){recogeArma(d.loot);return}return ot.apply(this,arguments)}}
// ---------- inicio ----------
function equipoInicial(){R.bag=0;R.pistolaInicial=sideW;mainW=sideW;gi=sideW;guns[gi]=gunStats(gi,{});ammo=guns[gi].mag;clip[gi]=ammo;reserve=0;kits=0;spare=0;nades=0;booms=0;plate=0;reload=0;use=null;try{setViewGun();fill()}catch(e){}}
function iniciar(plan,seed,el){R.plan=plan;R.seed=seed;R.t0=now()-(el||0);R.on=true;R.elim=false;R.win=undefined;R.place=0;R.lastPh=-1;limpiarBotin();crearBotin(seed);pared().visible=true;R.ruta=rutaHeli(seed);empiezaAire(el||0)}
R.iniciaLocal=function(){if(!isHost)return;const seed=(Math.random()*1e9)|0;iniciar(crearPlan(seed),seed,0);enviaPlan();setTimeout(()=>{try{if(isHost&&R.on)enviaPlan()}catch(e){}},1200);setTimeout(()=>{try{if(isHost&&R.on)enviaPlan()}catch(e){}},3000)}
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
 const Z=R.zona();if(!Z)return;const w=pared();w.visible=R.air!=='heli';w.position.set(Z.cx,40,Z.cz);w.scale.set(Z.r,1,Z.r);
 if(R.lastPh!==Z.ph*2+(Z.estado==='cierra'?1:0)){R.lastPh=Z.ph*2+(Z.estado==='cierra'?1:0);if(Z.estado==='cierra')say('¡La zona se está cerrando!');else if(Z.ph>0)say('Nueva zona marcada. Se cierra en '+fmt(Z.tl))}
 const out=!R.elim&&!down&&!R.air&&fuera(pos.x,pos.z,Z);
 banner.style.display='block';banner.style.background=out?'#a00c':'#0008';
 banner.textContent=(out?'FUERA DE LA ZONA · -'+Z.dmg+' vida/s · ':'')+(Z.estado==='espera'?'La zona se cierra en '+fmt(Z.tl):Z.estado==='cierra'?'Zona cerrándose · '+fmt(Z.tl):'Zona final')+(isD()&&todos().some(o=>o.down&&R.mate(o.id))?' · ¡Compañero caído!':'');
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
const HV=14,HALT=230,HLEN=300;
function rutaHeli(seed){const r=rngSeed(seed+7),a=r()*6.283,c=Math.cos(a),s=Math.sin(a),R_=(R0()||Math.min(150,EDGE+25)),o=(r()*2-1)*R_*.55;   // rumbo al azar y pasando más a un lado o al otro
 return{ax:c*HLEN/2-s*o,az:s*HLEN/2+c*o,dx:-c,dz:-s}}
const heliEn=t=>{const q=R.ruta,d=Math.min(HLEN,Math.max(0,t*HV));return{x:q.ax+q.dx*d,z:q.az+q.dz*d,y:HALT,fin:d>=HLEN}};
function heliFallback(){const g=new T.Group(),M=c=>new T.MeshLambertMaterial({color:c}),cuerpo=M(0x4a5540),osc=M(0x2c3328),cris=new T.MeshBasicMaterial({color:0x1b2a3a}),bx=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(BOXG,m);q.scale.set(w,h,d);q.position.set(x,y,z);g.add(q);return q};
 bx(4.6,4,17,0,0,0,cuerpo);bx(3.6,3.2,3,0,-.2,9.2,cuerpo);bx(3.2,1.4,2.4,0,.8,10.4,cris);   // fuselaje y cabina
 bx(4.8,.5,14,0,-2.1,.5,osc);bx(.5,1.2,6,0,-1.4,-9,osc);                                       // vientre y rampa trasera
 for(const sx of[-1,1]){bx(.1,1.1,1.1,sx*2.32,.9,6,cris);bx(.1,1.1,1.1,sx*2.32,.9,3,cris);bx(.1,1.1,1.1,sx*2.32,.9,0,cris);bx(1.2,1.1,4,sx*2.8,-1.9,1.5,osc)}
 bx(1.4,3.6,2,0,3.6,-6.4,cuerpo);bx(1,2,1.4,0,2.6,6.6,cuerpo);                                   // torres de los rotores
 const rot=[];for(const[z,y]of[[6.6,4.7],[-6.4,6.5]]){const r=new T.Group();r.position.set(0,y,z);for(let k=0;k<3;k++){const b=new T.Mesh(BOXG,M(0x1c1c1c));b.scale.set(15,.12,.7);b.rotation.y=k*Math.PI/3;r.add(b)}g.add(r);rot.push(r)}
 g.userData.rot=rot;g.userData.fb=1;g.scale.setScalar(1.15);g.frustumCulled=false;scene.add(g);R.heli=g;return g}
// helicóptero: se usa el modelo Steelfront (Scout) de los assets; mientras no esté cargado se ve uno sencillo de repuesto
function heliMalla(){if(R.heli&&!R.heli.userData.fb)return R.heli;
 if(R.heli&&now()-(R.heliT||0)<2)return R.heli;R.heliT=now();let re=null;
 try{const r=vehicleModel('heli',0);if(r&&r.rotor&&r.g.children.length===1&&r.g.children[0].children.length)re=r}catch(e){}
 if(!re)return R.heli||heliFallback();
 if(R.heli){scene.remove(R.heli);R.heli=null}
 const g=new T.Group();re.g.rotation.set(0,Math.PI,0);re.g.scale.setScalar(2.3);g.add(re.g);g.userData.real=re;g.frustumCulled=false;scene.add(g);R.heli=g;return g}
function empiezaAire(el){R.air=null;if(el>HLEN/HV+1)return;R.air='heli';R.chute=false;R.vyA=0;R.yawSet=false;const h=heliEn(el);pos.set(h.x,HALT,h.z);py=HALT;vy=0}
R.salta=function(){if(R.air==='heli'){try{missionEv('salto')}catch(e){}const h=heliEn(now()-R.t0);pos.set(h.x,HALT-3,h.z);py=HALT-3;R.air='cae';R.vyA=-4;R.hx=R.ruta.dx*HV;R.hz=R.ruta.dz*HV;R.avisoCh=0;R.cortes=0;R.tSalto=now();pitch=-.5;say('¡Salto! Mira hacia abajo para picar, al frente para planear')}else if(R.air==='cae'&&!R.chute){R.chute=true;say('Paracaídas abierto')}else if(R.air==='cae'&&R.chute&&(R.agl||0)>70&&(R.cortes|0)<3){R.chute=false;R.cortes=(R.cortes|0)+1;R.avisoCh=0;R.vyA=Math.min(R.vyA,-10);say('Paracaídas cortado')}}
{const oj=jumpButton;jumpButton=function(){if(isR()&&R.air){R.salta();return}return oj.apply(this,arguments)}}
{const os=stepPlayer;stepPlayer=function(dt){if(!isR()||!R.air||!R.on)return os.apply(this,arguments);
  const el=now()-R.t0;
  if(R.air==='heli'){const h=heliEn(el),q=R.ruta;pos.set(h.x-q.dx*20,HALT+16,h.z-q.dz*20);py=HALT+16;vy=0;if(!R.yawSet){R.yawSet=true;yaw=Math.atan2(-q.dx,-q.dz);pitch=-.78}if(h.fin)R.salta();return}
  // CAÍDA LIBRE COMO EN WARZONE: mirar hacia abajo = picada (muy rápida); mirar al frente = planeo (avanzas más y caes menos).
  // Con paracaídas bajas suave y mantienes el impulso un rato antes de frenar. El joystick inclina a los lados.
  const mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0);
  const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
  const ground=Math.max(WL()!==null?WL():0,floor(pos.x,pos.z,py)),agl=py-ground;R.agl=agl;
  let tx,tz,rate,tv;
  if(!R.chute){const dive=Math.max(0,Math.min(1,-pitch/1.15)),adel=1-my*.22,hs=(38*(1-dive)+9*dive)*adel;tx=fx*hs+rx*mx*9;tz=fz*hs+rz*mx*9;rate=2.2;tv=-(26+54*dive)*(my>.3?1.08:1)}
  else{const m=Math.max(1,Math.hypot(mx,my));tx=(mx*rx-my*fx)*11/m*Math.min(1,Math.hypot(mx,my));tz=(mx*rz-my*fz)*11/m*Math.min(1,Math.hypot(mx,my));rate=.9;tv=-6.5}
  if(R.hx===undefined){R.hx=0;R.hz=0}
  const k=Math.min(1,dt*rate);R.hx+=(tx-R.hx)*k;R.hz+=(tz-R.hz)*k;
  pos.x+=R.hx*dt;pos.z+=R.hz*dt;
  const lim=EDGE+30;pos.x=Math.max(-lim,Math.min(lim,pos.x));pos.z=Math.max(-lim,Math.min(lim,pos.z));
  if(!R.chute&&agl<55){R.chute=true;R.vyA*=.8;say('Paracaídas abierto (automático)');sound(.25,140,.5)}
  if(!R.chute&&agl<130&&!R.avisoCh){R.avisoCh=1;say('¡Abre el paracaídas!');sound(.2,900,.2)}
  R.vyA+=(tv-R.vyA)*Math.min(1,dt*(R.chute?3.2:1.4));py+=R.vyA*dt;vy=0;R.spd=Math.hypot(R.hx,R.hz,R.vyA);
  if(py<=ground+.02){py=ground;const hv=Math.hypot(R.hx,R.hz);if(hv>5&&R.chute){R.rollT=.75;R.rx=R.hx*.55;R.rz=R.hz*.55}R.air=null;R.chute=false;R.hx=R.hz=0;R.avisoCh=0;vy=0;say('¡Aterrizaste!');sound(.25,160,.7);R.dip=.35}}}
// el helicóptero se mueve en cada fotograma (antes cada 150 ms y por eso "temblaba")
let heliT_=performance.now();
function heliFrame(){const t=performance.now(),dt=Math.min(.1,(t-heliT_)/1000);heliT_=t;if(!isR()||!R.on||!R.ruta)return;const el=now()-R.t0,h=heliEn(el),m=heliMalla();m.visible=!h.fin||el<HLEN/HV+6;m.position.set(h.x,h.y,h.z);m.rotation.y=Math.atan2(R.ruta.dx,R.ruta.dz);
 const sp=dt*45;if(m.userData.real){m.userData.real.rotor.rotation.y+=sp;m.userData.real.tail.rotation.x+=sp*1.7}else for(const r of m.userData.rot)r.rotation.y+=sp}
// el personaje propio no se ve dentro del helicóptero (en tercera persona flotaba encima); aparece al saltar
// en el aire el cartel de arriba ya informa: no se muestran más avisos encima
{const os_=say;say=function(t){if(isR()&&R.on&&R.air&&R.air!=='x'&&!/cortado|zona/i.test(String(t)))return;return os_.apply(this,arguments)}}
{const ot=thirdCamera;thirdCamera=function(dt){if(isR()&&R.on&&R.air==='heli'){if(me3){dropSoldier(me3);me3=null}return}
  // caída libre: se ve tu cuerpo boca abajo con los brazos abiertos (cámara detrás); con el paracaídas abierto vuelve la vista normal
  if(isR()&&R.on&&R.air==='cae'&&!R.chute){const t0=third,p0=prone;third=true;prone=true;try{ot.apply(this,arguments)}finally{third=t0;prone=p0}
   if(me3){const u=me3.userData;me3.position.y=py-.55;if(u.gunMesh)u.gunMesh.visible=false;{const g=n=>me3.getObjectByName(n);for(const [n,sd] of [['upperR',1],['upperL',-1]]){const o=g(n);if(o){o.rotation.z=sd*1.5;o.rotation.x=0}}for(const [n,sd] of [['thighR',1],['thighL',-1]]){const o=g(n);if(o){o.rotation.z=sd*.4}}for(const n of ['foreR','foreL']){const o=g(n);if(o)o.rotation.x=-.2}}me3.rotation.y=yaw;if(me3.rotation.x!==undefined)me3.rotation.x=-Math.PI/2+Math.max(-.5,Math.min(.2,(typeof pitch==='number'?pitch+.5:0)*.35))}
   return}
  return ot.apply(this,arguments)}}
// rodar al aterrizar: avanzas con el impulso un instante mientras la cámara da la vuelta
{const os=stepPlayer;stepPlayer=function(dt){if(R.rollT>0){R.rollT-=dt;const k=Math.max(0,R.rollT/.75);const nx=pos.x+R.rx*k*dt,nz=pos.z+R.rz*k*dt;try{if(!blocked(nx,nz,py,1.7,.35)){pos.x=nx;pos.z=nz}}catch(e){pos.x=nx;pos.z=nz}if(R.rollT<=0)R.rollT=0;return}return os.apply(this,arguments)}}
// tu propio paracaídas (se ve en tercera persona y al mirar arriba)
let miPc=null,miPcT=0;
function miParacaidas(){const on=isR()&&R.on&&R.air==='cae'&&R.chute;if(!on){if(miPc){scene.remove(miPc);miPc=null}miPcT=0;return}
 if(!miPc){miPc=paraMalla(6.2);miPc.rotation.y=0;scene.add(miPc);miPcT=performance.now()}
 const k=Math.min(1,(performance.now()-miPcT)/450),sc=.15+.85*(1-Math.pow(1-k,3));miPc.scale.setScalar(sc);miPc.position.set(pos.x,py+1.3*sc,pos.z);miPc.rotation.y=yaw;miPc.rotation.z=Math.sin(performance.now()/700)*.04-(typeof jx==='number'?jx:0)*.12}
// animación del helicóptero y aviso en pantalla
const aire=document.createElement('div');aire.style.cssText='position:fixed;top:128px;left:50%;transform:translateX(-50%);z-index:55;font:800 18px sans-serif;color:#fff;text-shadow:0 2px 4px #000;pointer-events:none;display:none;text-align:center';document.body.appendChild(aire);
setInterval(()=>{try{
 if(!isR()||!R.on||!R.ruta){aire.style.display='none';if(R.heli)R.heli.visible=false;return}
 if(R.air==='heli'){aire.style.display='block';aire.innerHTML='En el helicóptero<br><small>Pulsa SALTAR para lanzarte</small>'}
 else if(R.air==='cae'){aire.style.display='block';aire.innerHTML=(R.chute?'Paracaídas abierto':'Caída libre')+' · '+Math.round(R.agl||0)+' m · '+Math.round((R.spd||0)*3.6)+' km/h'+((now()-(R.tSalto||0))<6?'<br><small>'+(R.chute?'Dirígete con el joystick':'Mira abajo = picada · al frente = planeo')+'</small>':'')}
 else aire.style.display='none'}catch(e){}},100);
{const o2=stepPlayer;stepPlayer=function(){try{return o2.apply(this,arguments)}catch(e){if(R.air){R.air=null;R.chute=false;console.error('aire',e)}else throw e}}}
{const oh=hurt;hurt=function(){if(isR()&&R.air)return;return oh.apply(this,arguments)}}
// los bots esperan en tierra hasta que pasa la fase de salto


// ===== MEJORAS: cajas de suministro, espectador, paracaídas ajeno, sonidos, estadísticas =====
// --- cajas de suministro: al empezar a cerrarse cada zona cae una caja con armas épicas dentro del siguiente círculo ---
R.soltarCaja=function(ph){const P=R.plan&&R.plan[ph];if(!P||!R.cajasHechas||R.cajasHechas.has(ph))return;R.cajasHechas.add(ph);
 const r=rngSeed(R.seed+500+ph);let x=P.cx1,z=P.cz1;for(let t=0;t<80;t++){const a=r()*6.283,d=Math.sqrt(r())*P.r1*.8,px=P.cx1+Math.cos(a)*d,pz=P.cz1+Math.sin(a)*d;if(esTierra(floor(px,pz,12))){x=px;z=pz;break}}
 const y=floor(x,z,12),key='c'+ph,sp=[['arma',{w:EPI[r()*EPI.length|0]}],['arma',{w:RAR[r()*RAR.length|0]}],['chaleco',{}],['kit',{}],['placa',{}],['mochila',{lv:2,ra:3}]];
 // la caja cae del cielo con su paracaídas y, al tocar el suelo, deja el botín
 const g=new T.Group(),cj=window.GLBM&&GLBM.listo('airdrop')?GLBM.make('airdrop',{h:1.8}):null;
 if(cj)g.add(cj);else{const b=new T.Mesh(BOXG,new T.MeshLambertMaterial({color:0x5a6b3a}));b.scale.set(1.6,1.4,1.6);b.position.y=.7;g.add(b)}
 const pc=paraMalla(9);pc.position.y=1.7;g.add(pc);
 const hum=new T.Mesh(new T.CylinderGeometry(.12,.12,60,6,1,true),new T.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.4,depthWrite:false,fog:false}));hum.position.y=30;g.add(hum);
 g.position.set(x,y+95,z);scene.add(g);R.cajas.push({ph,key,x,z,y,t:now(),sp,g,pc,hum,vuelo:true,fin:false});
 say('¡Cae una caja de suministros! Mírala en el mapa');sound(.4,260,.6)};
R.cajas=[];
function cajaPon(c){c.vuelo=false;c.g.position.y=c.y;c.g.remove(c.pc);c.pc=null;c.g.remove(c.hum);c.hum=null;sound(.2,180,.6)
 c.sp.forEach(([tipo,ex],k)=>R.loot.push({tipo,ra:3,...ex,x:c.x+(k%3-1)*1.4,z:c.z+((k/3|0)-.5)*1.4+1.6,y:c.y,m:null,i:c.key+'-'+k,sup:true}))}
(function bc(){try{if(isR()&&R.on)for(const c of R.cajas){if(c.vuelo){const k=Math.min(1,(now()-c.t)/18);c.g.position.y=c.y+95*(1-k);c.g.position.x=c.x+Math.sin(k*9)*.8*(1-k);c.pc.rotation.z=Math.sin(k*9+1)*.12;if(k>=1)cajaPon(c)}
  else if(!c.fin&&!R.loot.some(it=>String(it.i).startsWith(c.key+'-')))c.fin=true}}catch(e){}requestAnimationFrame(bc)})();
// --- el mapa muestra las cajas ---
{const od=drawMap;drawMap=function(){const r=od.apply(this,arguments);try{if(isR()&&R.on){const c=mini.getContext('2d');c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();c.translate(110,110);c.rotate(mapRot);c.scale(mapScale,mapScale);c.translate(-mapCX,-mapCZ);
 for(const it of R.cajas.filter(c=>!c.fin)){c.fillStyle='#ffd23c';c.strokeStyle='#000';c.lineWidth=1.2/mapScale;c.fillRect(it.x-3/mapScale*1.6,it.z-3/mapScale*1.6,6/mapScale*1.6,6/mapScale*1.6);c.strokeRect(it.x-3/mapScale*1.6,it.z-3/mapScale*1.6,6/mapScale*1.6,6/mapScale*1.6)}c.restore()}}catch(e){}return r}}
// --- al eliminarte no te quedas mirando una pantalla roja: sigues a tu compañero (o a quien quede) ---
{const os=send;send=function(m){if(isR()&&R.elim&&m&&m.t==='pos')return;return os.apply(this,arguments)}}
const btnE=document.createElement('button');btnE.textContent='Siguiente jugador ▶';btnE.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:90;display:none;padding:10px 18px;font:700 15px sans-serif;border-radius:8px;border:2px solid #fff;background:#000a;color:#fff';document.body.appendChild(btnE);
const cand=()=>everyone().filter(a=>!a.me&&!a.down);
btnE.onclick=()=>{const c=cand();if(!c.length)return;const i=c.findIndex(a=>a.id===R.specId);R.specId=c[(i+1)%c.length].id};
(function bucle(){try{if(isR()&&R.on&&R.elim&&playing){const c=cand();let t=c.find(a=>a.id===R.specId)||c.find(a=>R.mate(a.id))||c[0];if(t){R.specId=t.id;const ry=(t.b||t.o)?(t.b||t.o).m.rotation.y:yaw;let dd=3.4;while(dd>0&&blocked(t.p.x+Math.sin(ry)*dd,t.p.z+Math.cos(ry)*dd,t.p.y+.3,1.2,.25))dd-=.8;dd=Math.max(0,dd);pos.set(t.p.x+Math.sin(ry)*dd,t.p.y,t.p.z+Math.cos(ry)*dd);py=t.p.y+(dd>0?1.1:.4);yaw=ry;vy=0}
  btnE.style.display=c.length>1?'block':'none';const cd=$('caido');cd.style.background='linear-gradient(transparent 55%,#000c)';cd.style.paddingTop='58vh';cd.style.pointerEvents='none'}
 else{if(btnE.style.display!=='none'){btnE.style.display='none';const cd=$('caido');cd.style.background='';cd.style.paddingTop='';cd.style.pointerEvents=''}}}catch(e){}requestAnimationFrame(bucle)})();
// --- paracaídas de los demás jugadores (se ve la cúpula mientras caen) ---
setInterval(()=>{try{const t=performance.now();for(const o of others.values()){const m=o.m,p=m.position,u=m.userData,alto=isR()&&R.on&&p.y-Math.max(WL()!==null?WL():0,floor(p.x,p.z,p.y))>9&&p.y<HALT-8;
 const vv=u.ly!==undefined?(p.y-u.ly)/Math.max(.05,(t-u.lt)/1000):0;u.ly=p.y;u.lt=t;
 const ver=alto&&vv>-22;   // en caída libre (muy rápido) aún no hay paracaídas
 if(ver&&!u.pc){u.pc=paraMalla();m.add(u.pc)}else if(!ver&&u.pc){m.remove(u.pc);u.pc=null}}}catch(e){}},300);
// --- sonidos y borde azul cuando estás fuera de la zona ---
const vig=document.createElement('div');vig.style.cssText='position:fixed;inset:0;z-index:40;pointer-events:none;display:none;box-shadow:inset 0 0 130px 36px rgba(40,100,255,.6)';document.body.appendChild(vig);
setInterval(()=>{try{const Z=isR()&&R.on&&playing&&phase==='juego'?R.zona():null;const out=!!Z&&!R.elim&&!down&&!R.air&&fuera(pos.x,pos.z,Z);vig.style.display=out?'block':'none';
 if(out){R.alm=(R.alm||0)+.5;if(R.alm>=1.5){R.alm=0;sound(.22,330,.55)}}
 if(Z){const clave=Z.ph*2+(Z.estado==='cierra'?1:0);if(R.snd!==clave){R.snd=clave;if(Z.estado==='cierra'){R.soltarCaja(Z.ph);for(let k=0;k<3;k++)setTimeout(()=>sound(.16,760,.6),k*260)}}}else R.snd=undefined}catch(e){}},500);
// --- estadística: victorias en Battle Royale ---
setInterval(()=>{try{if(isR()&&phase==='fin'&&result&&!R.fin2){R.fin2=true;const gano=isD()?R.sq(result.w)===R.sq(id):result.w===id;if(gano){S.stats.rwins=(S.stats.rwins|0)+1;save()}}else if(phase!=='fin')R.fin2=false}catch(e){}},1000);

// ===== SALIDA DEL HELICÓPTERO COMO EN WARZONE: botón SALTAR, bots que también saltan, nombres de zonas en 3D =====
// el botón de salto del HUD guardaba la función original: se vuelve a enlazar para que use la nueva
try{$('salto').onpointerdown=()=>jumpButton()}catch(e){}
const bS=document.createElement('button');bS.style.cssText='position:fixed;bottom:92px;left:50%;transform:translateX(-50%);z-index:95;display:none;padding:8px 18px;font:800 14px sans-serif;border-radius:10px;border:2px solid #fff;background:#d9822bf0;color:#fff;text-shadow:0 2px 3px #000;touch-action:none';document.body.appendChild(bS);
bS.onpointerdown=e=>{e.preventDefault();e.stopPropagation();R.salta()};
setInterval(()=>{try{const a=isR()&&R.on&&playing&&R.air&&$('carga').style.display!=='flex'?R.air:null;if(a==='heli'){bS.style.display='block';bS.textContent='SALTAR DEL HELICÓPTERO'}else if(a==='cae'&&!R.chute){bS.style.display='block';bS.textContent='ABRIR PARACAÍDAS'}else if(a==='cae'&&R.chute&&(R.agl||0)>70&&(R.cortes|0)<3){bS.style.display='block';bS.textContent='CORTAR PARACAÍDAS'}else bS.style.display='none'}catch(e){bS.style.display='none'}},100);
// --- los bots salen del helicóptero en momentos distintos y caen con paracaídas hacia el botín ---
function botDestino(b){if(R.cofres&&R.cofres.length&&Math.random()<.4){const c=R.cofres[Math.random()*R.cofres.length|0];if(!c.ab)return{x:c.x+(Math.random()-.5)*3,z:c.z+(Math.random()-.5)*3}}
 const c=R.loot.filter(i=>i.tipo==='arma');const it=c.length?c[Math.random()*c.length|0]:null;return it?{x:it.x+(Math.random()-.5)*6,z:it.z+(Math.random()-.5)*6}:{x:(Math.random()-.5)*100,z:(Math.random()-.5)*100}}
// paracaídas (modelo 3D de los assets; si no ha cargado, una cúpula sencilla)
function paraMalla(w){if(window.GLBM&&GLBM.listo('paracaidas')){const m=GLBM.make('paracaidas',{w:w||6.2});m.position.y=1.15;return m}
 const c=new T.Mesh(new T.SphereGeometry(1.7,10,6,0,6.283,0,1.57),new T.MeshLambertMaterial({color:0xd9822b,side:T.DoubleSide}));c.position.y=3.4;return c}
function botPara(b,on){if(on&&!b.pc){b.pc=paraMalla();b.m.add(b.pc)}else if(!on&&b.pc){b.m.remove(b.pc);b.pc=null}}
function botAire(b,el,dt){const p=b.m.position;
 if(b.air==='heli'){const h=heliEn(el);p.set(h.x+(((+b.id.slice(1))%5)-2)*.8,HALT-3,h.z);if(el>=b.tj||h.fin){b.air='cae';b.vyA=0;b.ch=false;b.dest=botDestino(b)}return}
 botPara(b,b.ch&&p.y-Math.max(WL()!==null?WL():0,floor(p.x,p.z,p.y))>.6);
 const g=Math.max(WL()!==null?WL():0,floor(p.x,p.z,p.y)),dx=b.dest.x-p.x,dz=b.dest.z-p.z,l=Math.hypot(dx,dz)||1,sp=Math.min(l/Math.max(dt,.016)*.6,b.ch?9:14);
 p.x+=dx/l*sp*dt;p.z+=dz/l*sp*dt;b.m.rotation.y=Math.atan2(-dx,-dz);
 if(!b.ch&&p.y-g<32)b.ch=true;const tv=b.ch?-6:-42;b.vyA+=(tv-b.vyA)*Math.min(1,dt*(b.ch?2.5:1.2));p.y+=b.vyA*dt;
 if(p.y<=g+.02){p.y=g;b.air=null;botPara(b,false)}}
{const ou=updateBots;updateBots=function(dt){const aire=[];
  if(isR()&&R.on&&R.ruta&&isHost){const el=now()-R.t0;const dur=HLEN/HV;
   for(const b of bots){if(b.down||b.veh)continue;if(b.air===undefined){if(el<dur+2){b.air='heli';b.tj=1.5+Math.random()*(dur-3);b.vyA=0}else b.air=null}
    if(b.air){try{botAire(b,el,dt)}catch(e){b.air=null;botPara(b,false);console.error('botAire',e)}if(b.air)aire.push(b)}}
   for(const b of aire)b.veh=true}
  try{return ou.apply(this,arguments)}finally{for(const b of aire)b.veh=false}}}
{const od=damageBot;damageBot=function(b){if(isR()&&b&&b.air)return;return od.apply(this,arguments)}}
// al empezar partida los bots vuelven a estado "sin decidir"
{const oi=iniciar;iniciar=function(){for(const b of bots)b.air=undefined;return oi.apply(this,arguments)}}
// --- nombres de zonas flotando en 3D (se ven al volar y caer) ---
const NOM=['Puerto Sol','Aldea Cactus','Fortín Norte','Mesa Roja','Cantera','Oasis','Refinería','Plaza Mayor','Barrio Alto','Torre Vieja'];
function listaNombres(){const e=CM&&CM.e&&CM.e.names;if(e)return e.map(([n,x,z])=>({n,x,z}));
 const pts=(typeof houses!=='undefined'?houses:[]).map(h=>({x:h.x,z:h.z}));if(pts.length<4)return[];const k=Math.min(8,Math.max(3,Math.round(pts.length/6)));
 const C=[{x:pts[0].x,z:pts[0].z}];while(C.length<k){let best=null,bd=-1;for(const p of pts){const d=Math.min(...C.map(c=>Math.hypot(c.x-p.x,c.z-p.z)));if(d>bd){bd=d;best=p}}C.push({x:best.x,z:best.z})}
 for(let it=0;it<6;it++){const A=C.map(()=>({x:0,z:0,n:0}));for(const p of pts){let bi=0,bd=1e9;C.forEach((c,i)=>{const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd){bd=d;bi=i}});A[bi].x+=p.x;A[bi].z+=p.z;A[bi].n++}A.forEach((a,i)=>{if(a.n){C[i].x=a.x/a.n;C[i].z=a.z/a.n}})}
 C.sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x));return C.map((c,i)=>({n:NOM[i%NOM.length],x:Math.round(c.x),z:Math.round(c.z)}))}
function etiqueta(txt){const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.font='800 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=12;x.strokeStyle='#000';x.strokeText(txt,256,56);x.fillStyle='#fff';x.fillText(txt,256,56);
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthTest:false,fog:false}));sp.scale.set(60,13,1);sp.renderOrder=998;sp.visible=false;scene.add(sp);return sp}
R.nombres=[];
function creaNombres(){quitaNombres();for(const l of listaNombres()){const sp=etiqueta(l.n);l.sp=sp;l.g=Math.max(WL()!==null?WL():0,floor(l.x,l.z,12));sp.position.set(l.x,l.g+30,l.z);R.nombres.push(l)}}
function quitaNombres(){for(const l of R.nombres)scene.remove(l.sp);R.nombres=[]}
{const oi=iniciar;iniciar=function(){const r=oi.apply(this,arguments);try{creaNombres()}catch(e){console.error('nombres',e)}return r}}
{const oa=R.apagaLimpio;R.apagaLimpio=function(){quitaNombres();return oa.apply(this,arguments)}}
{const oa=R.apaga;R.apaga=function(){quitaNombres();return oa.apply(this,arguments)}}
setInterval(()=>{try{const v=isR()&&R.on&&R.air&&playing&&R.fps>14;for(const l of R.nombres){if(!v){l.sp.visible=false;continue}const h=Math.hypot(l.x-pos.x,l.z-pos.z),a=Math.max(0,Math.min(1,(py-l.g-20)/30))*Math.max(0,Math.min(1,(330-h)/120))*Math.max(0,Math.min(1,(h-35)/55));l.sp.visible=a>.02;l.sp.material.opacity=a}}catch(e){}},120);

// --- vista de altura: más lejanía (niebla y cámara), sin pared de zona ni arma en pantalla, hasta aterrizar ---
{let guardado=null;
 setInterval(()=>{try{const a=isR()&&R.on&&R.air&&playing;
  if(a&&!guardado){guardado=1}else if(!a&&guardado){guardado=null;try{applyOpt()}catch(e){}}
  if(R.wall&&R.on&&!R.elim)R.wall.visible=R.air!=='heli'}catch(e){}},150)}
{const orr=ren.render;ren.render=function(){try{heliFrame();miParacaidas();if(R.dip>0){cam.rotation.x-=R.dip*.5;R.dip=Math.max(0,R.dip-.016)}if(R.rollT>0&&!third){const q=1-R.rollT/.75,e=q<.5?2*q*q:1-Math.pow(-2*q+2,2)/2;cam.rotation.x-=e*Math.PI*2}if(isR()&&R.on&&R.air){if(typeof gunMesh!=='undefined')gunMesh.visible=false;if(R.air==='cae'){const f=R.chute?0:Math.min(1,(-(R.vyA||0)+Math.hypot(R.hx||0,R.hz||0)*.5)/85);cam.fov=S.opt.fov+f*20+(R.chute?-2:0);cam.updateProjectionMatrix();cam.rotation.z+=(Math.random()-.5)*.014*f-(typeof jx==='number'?jx:0)*.16*(R.chute?.4:f);R.fx=f}else R.fx=0;
   const lo=R.fps<20;scene.fog.near=lo?130:200;scene.fog.far=lo?260:430;const cf=lo?460:800;if(cam.far!==cf){cam.far=cf;cam.updateProjectionMatrix()}}}catch(e){}return orr.apply(this,arguments)}}

// ===== COFRES (como en Warzone), MOCHILAS, BOTIQUÍN REAL, y robustez =====
// ---- botiquín con el modelo PSX real ----
let MKG=null,MKT=null;
fetch('/modelos/objetos/botiquin.json').then(r=>r.json()).then(d=>{const q=d.medkit,ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(q.p,3));ge.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));ge.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));
 MKT=new T.TextureLoader().load('/modelos/objetos/botiquin.png');MKT.magFilter=T.NearestFilter;MKT.flipY=false;MKG=ge}).catch(()=>{});
// botín: mochilas (modelos 3D) y botiquín real
{const om=malla;malla=function(it){const g=om(it);try{
  if(it.tipo==='mochila'&&GLBM.listo(it.lv===2?'mochila2':'mochila1')){const m=GLBM.make(it.lv===2?'mochila2':'mochila1',{h:it.lv===2?.75:.6});m.position.y=.12;m.rotation.y=Math.random()*6.28;g.remove(g.children[0]);g.add(m)}
  else if(it.tipo==='kit'&&MKG){const k=new T.Mesh(MKG,new T.MeshLambertMaterial({map:MKT,side:T.DoubleSide}));k.scale.setScalar(.3);k.position.y=.12;k.rotation.y=Math.random()*6.28;g.remove(g.children[0]);g.add(k)}}catch(e){}return g}}
// mochilas repartidas por el mapa (siempre las mismas para todos, salen de la semilla)
function crearMochilas(seed){const r=rngSeed(seed+700);let n=0,t=0;while(n<9&&t++<3000){const a=r()*6.283,d=Math.sqrt(r())*(R0()?R0()*.7:Math.min(112,EDGE-8)),x=Math.cos(a)*d,z=Math.sin(a)*d,y=floor(x,z,12);if(!esTierra(y))continue;try{if(!freeAt(x,z,y))continue}catch(e){}
 const lv=n<6?1:2;R.loot.push({tipo:'mochila',lv,ra:lv===2?3:2,x,z,y,m:null,i:'m'+n});n++}}
// cofres
const CERR=['polySurface1_','polySurface19'],ABIE=['polySurface20','polySurface21'];
function cofreMalla(ab){if(!(window.GLBM&&GLBM.listo('cofre')))return null;const b=GLBM.bbSub('cofre',{only:CERR}),s=.9/((b[4]-b[1])||1);return GLBM.make('cofre',{only:ab?ABIE:CERR,s})}
function crearCofres(seed){R.cofres=[];const r=rngSeed(seed+900);let t=0;
 while(R.cofres.length<14&&t++<3000){const a=r()*6.283,d=Math.sqrt(r())*(R0()?R0()*.75:Math.min(112,EDGE-8)),x=Math.cos(a)*d,z=Math.sin(a)*d,y=floor(x,z,12);if(!esTierra(y))continue;try{if(!freeAt(x,z,y))continue}catch(e){}
  if(R.cofres.some(c=>Math.hypot(c.x-x,c.z-z)<14))continue;R.cofres.push({x,z,y,rot:r()*6.283,i:R.cofres.length,ab:false,m:null,s:seed+950+R.cofres.length})}}
{const oc=crearBotin;crearBotin=function(seed){oc.apply(this,arguments);try{crearCofres(seed);crearMochilas(seed)}catch(e){console.error('cofres',e)}}}
function abreCofre(c,local){if(!c||c.ab)return;c.ab=true;if(local&&!c.porBot){try{missionEv('cofre')}catch(e){}}const r=rngSeed(c.s);
 const x=r(),a1=x<.5?[MED[r()*MED.length|0],1]:x<.9?[RAR[r()*RAR.length|0],2]:[EPI[r()*EPI.length|0],3];
 const it=[{tipo:'arma',w:a1[0],ra:a1[1]}],k=r();
 it.push(k<.3?{tipo:'kit',ra:1}:k<.55?{tipo:'placa',ra:1}:k<.75?{tipo:'balas',ra:0}:k<.9?{tipo:'chaleco',ra:2}:{tipo:'granada',ra:1});
 const m=r();it.push(m<.3?{tipo:'mochila',lv:1,ra:2}:m<.38?{tipo:'mochila',lv:2,ra:3}:m<.7?{tipo:'balas',ra:0}:{tipo:'kit',ra:1});
 it.forEach((q,k)=>R.loot.push({...q,x:c.x+Math.sin(c.rot)*(k-1)*.9+Math.cos(c.rot)*1.2,z:c.z+Math.cos(c.rot)*(k-1)*.9-Math.sin(c.rot)*1.2,y:c.y,m:null,i:'k'+c.i+'-'+k}));
 if(c.m){scene.remove(c.m);c.m=null}
 if(local){sound(.15,420,.5);try{send({t:'cofre',i:c.i})}catch(e){}}}
NETX.on('cofre',m=>{if(isR()&&R.on&&R.cofres){const c=R.cofres.find(a=>a.i===m.i);if(c)abreCofre(c,false)}});
function cofreCerca(){if(!isR()||!R.on||!R.cofres)return null;let best=null,bd=2.3;for(const c of R.cofres){if(c.ab)continue;const l=Math.hypot(c.x-pos.x,c.z-pos.z);if(l<bd&&Math.abs(c.y-py)<2.2){bd=l;best=c}}
 return best?{cofre:best,w:mainW,p:{x:best.x,y:best.y,z:best.z},m:best.m}:null}
try{const os=say;say=function(t){if(typeof t==='string'&&t.startsWith('Pulsa ACCIÓN para recoger ')&&cofreCerca()&&!R.loot.some(it=>it.tipo==='arma'&&Math.hypot(it.x-pos.x,it.z-pos.z)<2.2))arguments[0]='Pulsa ACCIÓN para abrir el cofre';return os.apply(this,arguments)}}catch(e){}
// los cofres solo existen como modelo cuando estás cerca; los bots abren los que encuentran
setInterval(()=>{try{if(!isR()||!R.on||!R.cofres)return;for(const c of R.cofres){if(c.ab)continue;const d=Math.hypot(c.x-pos.x,c.z-pos.z);
  if(!c.m&&d<(S.opt.quality==='baja'?50:90)){const m=cofreMalla(false);if(m){m.position.set(c.x,c.y,c.z);m.rotation.y=c.rot;scene.add(m);c.m=m}}else if(c.m&&d>(S.opt.quality==='baja'?70:110)){scene.remove(c.m);c.m=null}}
 if(isHost)for(const b of bots){if(b.down||b.air)continue;for(const c of R.cofres){if(!c.ab&&Math.hypot(c.x-b.m.position.x,c.z-b.m.position.z)<2){c.porBot=1;abreCofre(c,true);break}}}
 // cofre abierto: queda su modelo con la tapa levantada
 for(const c of R.cofres){if(c.ab&&!c.mo){const m=cofreMalla(true);if(m){m.position.set(c.x,c.y,c.z);m.rotation.y=c.rot;scene.add(m);c.mo=m}}}}catch(e){}},400);
{const ol=limpiarBotin;limpiarBotin=function(){for(const c of R.cofres||[])if(c.mo){scene.remove(c.mo);c.mo=null}return ol.apply(this,arguments)}}
// ---- el juego nunca debe quedarse "quieto": vigilante del salto y medidor de FPS ----
R.fps=60;{let n=0,t0=performance.now();(function f(){n++;const t=performance.now();if(t-t0>2000){R.fps=n*1000/(t-t0);n=0;t0=t}requestAnimationFrame(f)})()}
setInterval(()=>{try{if(R.air&&(!isR()||!R.on||now()-R.t0>HLEN/HV+90)){R.air=null;R.chute=false;console.warn('vigilante: salto terminado a la fuerza')}}catch(e){}},1000);

// ===== MÁS MEJORAS: vehículos, mapa grande con marcas, zonas de botín especial, misiones, rangos, cambio de anfitrión =====
// ---- misiones diarias propias del Battle Royale ----
try{if(!MPOOL.some(m=>m.id==='cofre')){MPOOL.push({id:'cofre',t:'Abre cofres en Battle Royale',need:4,ev:'cofre',rew:120},{id:'salto',t:'Salta en paracaídas en Battle Royale',need:2,ev:'salto',rew:100})}}catch(e){}
// ---- vehículos: jeeps y motos repartidos por el mapa ----
function listaVeh(){const r=rngSeed(4242),L=[],tp=['jeep','moto','jeep','jeep','moto','jeep'];let t=0;
 while(L.length<tp.length&&t++<500){const a=r()*6.283,d=Math.sqrt(r())*(R0()?R0()*.7:Math.min(100,EDGE-10)),x=Math.round(Math.cos(a)*d),z=Math.round(Math.sin(a)*d);let y=0;try{y=cmHeight(x,z)}catch(e){}if(!esTierra(y))continue;L.push([tp[L.length],0,x,z,r()*6.283])}return L}
{const orv=resetVehicles;resetVehicles=function(){if(!isR())return orv.apply(this,arguments);let ret;
  if(typeof CM!=='undefined'&&CM){const ov=CM.v;CM.v=listaVeh();try{ret=orv.apply(this,arguments)}finally{CM.v=ov}}
  else{ret=orv.apply(this,arguments);const keep=vehs.filter(v=>v.type==='jeep'||v.type==='moto');for(const v of vehs)if(!keep.includes(v)){try{scene.remove(v.g)}catch(e){}}vehs=keep;vehs.forEach((v,i)=>v.i=i)}
  return ret}}
// ---- zonas de botín especial (celdas, cuarteles...): botín épico concentrado, marcadas con estrella ----
function crearVips(){R.vips=[];let L=[];try{L=listaNombres()}catch(e){}const r=rngSeed(R.seed+31);
 const e=L.slice().sort(()=>r()-.5).slice(0,2);
 e.forEach((q,i)=>{let px=q.x,pz=q.z,py_=floor(px,pz,5);for(let k=0;k<60;k++){const a=k*2.4,d=k*.6,x=q.x+Math.cos(a)*d,z=q.z+Math.sin(a)*d,y=floor(x,z,5);if(esTierra(y)){try{if(!freeAt(x,z,y))continue}catch(e2){}px=x;pz=z;py_=y;break}}
  const v={n:q.n,x:px,z:pz,i};R.vips.push(v);const it=[['arma',{w:EPI[r()*EPI.length|0],ra:3}],['arma',{w:EPI[r()*EPI.length|0],ra:3}],['chaleco',{ra:3}],['mochila',{lv:2,ra:3}],['kit',{ra:1}],['placa',{ra:1}]];
  it.forEach(([tipo,ex],k)=>R.loot.push({tipo,ra:2,...ex,x:px+(k%3-1)*1.3,z:pz+((k/3|0)-.5)*1.3,y:py_,m:null,i:'v'+i+'-'+k,sup:true}))})}
{const oc=crearBotin;crearBotin=function(seed){oc.apply(this,arguments);try{R.seed=seed;crearVips()}catch(e){console.error('vips',e)}}}
// ---- marcas: tocas el mapa grande y todo tu equipo ve el punto en el mundo y en su minimapa ----
R.marcas=[];
function pinMalla(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#ff3b3b';x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(32,60);x.lineTo(10,22);x.arc(32,22,22,Math.PI,0);x.lineTo(32,60);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.arc(32,22,8,0,7);x.fill();
 const sp=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true,fog:false}));sp.scale.set(5,5,1);sp.renderOrder=997;return sp}
function ponMarca(x,z,por,local){R.marcas=R.marcas.filter(m=>{if(m.por===por){scene.remove(m.sp);return false}return true});const g=Math.max(WL()!==null?WL():0,floor(x,z,40)),sp=pinMalla();sp.position.set(x,g+14,z);scene.add(sp);R.marcas.push({x,z,por,t:now(),sp});
 if(local){sound(.12,880,.4);try{send({t:'marca',id,x,z})}catch(e){}}}
NETX.on('marca',m=>{if(!isR()||!R.on)return;if(isD()&&R.sq(m.id)===R.sq(id))ponMarca(m.x,m.z,m.id,false)});
setInterval(()=>{try{for(const m of R.marcas.slice()){const d=Math.hypot(m.x-pos.x,m.z-pos.z);m.sp.scale.setScalar(Math.max(3,Math.min(14,d/18)));if(!R.on||now()-m.t>60||d<4){scene.remove(m.sp);R.marcas.splice(R.marcas.indexOf(m),1)}}}catch(e){}},300);
// ---- mapa grande (toca el minimapa) ----
const mg=document.createElement('canvas');mg.width=mg.height=720;mg.style.cssText='position:fixed;z-index:120;left:50%;top:50%;transform:translate(-50%,-50%);height:min(92vh,92vw);width:min(92vh,92vw);background:#0a2a44;border:3px solid #fff;border-radius:10px;display:none;touch-action:none';document.body.appendChild(mg);
const mgX=document.createElement('button');mgX.textContent='✕ Cerrar';mgX.style.cssText='position:fixed;z-index:121;top:8px;right:10px;display:none;padding:8px 14px;font:700 15px sans-serif;border-radius:8px;border:2px solid #fff;background:#000c;color:#fff';document.body.appendChild(mgX);
const mgT=document.createElement('div');mgT.textContent='Toca el mapa para poner una marca';mgT.style.cssText='position:fixed;z-index:121;top:10px;left:50%;transform:translateX(-50%);display:none;font:700 14px sans-serif;color:#fff;text-shadow:0 1px 3px #000;pointer-events:none';document.body.appendChild(mgT);
let mgOn=false;const mgSet=v=>{mgOn=v;mg.style.display=mgX.style.display=mgT.style.display=v?'block':'none';if(v)dibujaG()};
mgX.onclick=()=>mgSet(false);
function dibujaG(){try{const c=mg.getContext('2d'),k=720/(2*MAPH),P=(x,z)=>[(x+MAPH)*k,(z+MAPH)*k];c.clearRect(0,0,720,720);c.fillStyle='#0a2a44';c.fillRect(0,0,720,720);c.drawImage(topImg,0,0,720,720);
 const Z=R.zona();if(Z){c.lineWidth=3;c.strokeStyle='#3aa0ff';let[a,b]=P(Z.cx,Z.cz);c.beginPath();c.arc(a,b,Z.r*k,0,7);c.stroke();if(Z.estado!=='final'){c.strokeStyle='#fff';[a,b]=P(Z.nx,Z.nz);c.beginPath();c.arc(a,b,Z.nr*k,0,7);c.stroke()}}
 if(R.ruta&&R.on){const q=R.ruta;let[a,b]=P(q.ax,q.az),[a2,b2]=P(q.ax+q.dx*HLEN,q.az+q.dz*HLEN);c.strokeStyle='#ffd23c';c.setLineDash([8,6]);c.lineWidth=2;c.beginPath();c.moveTo(a,b);c.lineTo(a2,b2);c.stroke();c.setLineDash([]);const h=heliEn(now()-R.t0);[a,b]=P(h.x,h.z);c.fillStyle='#ffd23c';c.beginPath();c.arc(a,b,6,0,7);c.fill()}
 c.font='700 15px sans-serif';c.textAlign='center';for(const l of R.nombres||[]){const[a,b]=P(l.x,l.z);c.lineWidth=4;c.strokeStyle='#000';c.strokeText(l.n,a,b);c.fillStyle='#fff';c.fillText(l.n,a,b)}
 for(const v of R.vips||[]){const[a,b]=P(v.x,v.z);c.font='22px sans-serif';c.fillStyle='#ffd23c';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('★',a,b+8);c.fillText('★',a,b+8)}
 for(const q of R.cajas||[]){if(q.fin)continue;const[a,b]=P(q.x,q.z);c.fillStyle='#ffd23c';c.strokeStyle='#000';c.lineWidth=2;c.fillRect(a-6,b-6,12,12);c.strokeRect(a-6,b-6,12,12)}
 for(const a of everyone()){if(a.me||a.down||!a.p||!R.mate(a.id))continue;const[x,y]=P(a.p.x,a.p.z);c.fillStyle='#4cff6a';c.beginPath();c.arc(x,y,5,0,7);c.fill()}
 for(const m of R.marcas){const[a,b]=P(m.x,m.z);c.fillStyle='#ff3b3b';c.strokeStyle='#fff';c.lineWidth=2;c.beginPath();c.arc(a,b,7,0,7);c.fill();c.stroke()}
 const[px,pz]=P(pos.x,pos.z);c.save();c.translate(px,pz);c.rotate(Math.atan2(-Math.cos(yaw),-Math.sin(yaw)));c.fillStyle='#fff';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(11,0);c.lineTo(-8,7);c.lineTo(-4,0);c.lineTo(-8,-7);c.closePath();c.fill();c.stroke();c.restore()}catch(e){}}
setInterval(()=>{if(mgOn&&isR()&&R.on)dibujaG();else if(mgOn&&!(isR()&&R.on))mgSet(false)},300);
mg.addEventListener('pointerdown',e=>{e.preventDefault();const b=mg.getBoundingClientRect(),k=720/(2*MAPH),x=((e.clientX-b.left)/b.width*720)/k-MAPH,z=((e.clientY-b.top)/b.height*720)/k-MAPH;if(isR()&&R.on){ponMarca(x,z,id,true);dibujaG();say('Marca puesta')}});
document.addEventListener('pointerdown',e=>{try{if(!isR()||!R.on||!playing||mgOn)return;const b=mini.getBoundingClientRect();if(b.width&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom)mgSet(true)}catch(x){}},true);
// el mapa pequeño muestra marcas y estrellas de botín especial
{const od=drawMap;drawMap=function(){const r=od.apply(this,arguments);try{if(isR()&&R.on){const c=mini.getContext('2d');c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();c.translate(110,110);c.rotate(mapRot);c.scale(mapScale,mapScale);c.translate(-mapCX,-mapCZ);
 c.font=(14/mapScale)+'px sans-serif';c.textAlign='center';c.fillStyle='#ffd23c';c.strokeStyle='#000';c.lineWidth=2/mapScale;for(const v of R.vips||[]){c.strokeText('★',v.x,v.z+4/mapScale);c.fillText('★',v.x,v.z+4/mapScale)}
 c.fillStyle='#ff3b3b';c.strokeStyle='#fff';for(const m of R.marcas){c.beginPath();c.arc(m.x,m.z,4/mapScale,0,7);c.fill();c.stroke()}c.restore()}}catch(e){}return r}}
// ---- rangos de Battle Royale según tus victorias ----
const RANGOS=[[0,'Novato'],[1,'Superviviente'],[3,'Veterano'],[6,'Élite'],[12,'Leyenda']];
R.rango=()=>{const w=S.stats.rwins|0;let r=RANGOS[0][1];for(const[n,t]of RANGOS)if(w>=n)r=t;return r};
setInterval(()=>{try{const r=R.rango();if(S.stats.rrango!==undefined&&S.stats.rrango!==r&&isR()&&phase==='fin')say('¡Nuevo rango de Battle Royale: '+r+'!');if(S.stats.rrango!==r){S.stats.rrango=r;save()}}catch(e){}},2000);
// ---- si el anfitrión se va, el siguiente jugador dirige la partida y reparte el plan de zona ----
{let era=isHost;setInterval(()=>{try{if(isHost&&!era&&isR()&&R.on&&R.plan){say('Ahora diriges la partida');setTimeout(()=>{try{enviaPlan()}catch(e){}},500)}era=isHost}catch(e){}},700)}

// líneas de velocidad en pantalla mientras caes rápido
{const ou=updateBots;updateBots=function(){try{return ou.apply(this,arguments)}catch(e){console.error('bots',e)}}}
const lin=document.createElement('div');lin.style.cssText='position:fixed;inset:-20%;z-index:39;pointer-events:none;display:none;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,255,255,0) 0deg 2.4deg,rgba(255,255,255,.35) 2.4deg 2.9deg);-webkit-mask-image:radial-gradient(circle,transparent 30%,#000 80%);mask-image:radial-gradient(circle,transparent 30%,#000 80%)';document.body.appendChild(lin);
setInterval(()=>{try{const f=R.fx||0;lin.style.display=f>.25?'block':'none';lin.style.opacity=Math.min(.9,(f-.2)*1.3);lin.style.transform='rotate('+(Math.random()*8)+'deg) scale('+(1+f*.2)+')';
 if(f>.3&&R.air==='cae')sound(.03+f*.05,70+f*70,.25)}catch(e){}},120);

// ===== NATURALEZA: hierba y flores alrededor del jugador (todos los modos) =====
// Se dibujan con instancias (muy baratas) y se recolocan al caminar. Solo en tierra firme, fuera de edificios.
const GRN=window.GRN={n:0,cx:1e9,cz:1e9,mh:null,mf:null,t:0};
function iniciaHierba(){if(GRN.mh)return;const baja=S.opt.quality==='baja';GRN.NH=baja?500:1300;GRN.NF=baja?60:220;GRN.RAD=baja?26:38;
 // mata de hierba: tres planos cruzados con degradado de color (oscuro abajo, claro arriba)
 const P=[],C=[],I=[];const q=(a)=>{const c=Math.cos(a)*.32,s_=Math.sin(a)*.32,b=P.length/3;P.push(-c,0,-s_,c,0,s_,c*.8,.55,s_*.8,-c*.8,.55,-s_*.8);C.push(.45,.55,.4,.45,.55,.4,1,1,.8,1,1,.8);I.push(b,b+1,b+2,b,b+2,b+3)};q(0);q(1.05);q(2.1);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
 const mt=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 GRN.mh=new T.InstancedMesh(g,mt,GRN.NH);GRN.mh.frustumCulled=false;GRN.mh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(GRN.mh);
 // flor: tallito y cabeza de color
 const fg=new T.BoxGeometry(.05,.4,.05);fg.translate(0,.2,0);const hd=new T.BoxGeometry(.2,.13,.2);hd.translate(0,.44,0);
 const m2=new T.BufferGeometry();const merge=(a,b)=>{const pa=a.attributes.position.array,pb=b.attributes.position.array,na=a.attributes.normal.array,nb=b.attributes.normal.array;const ia=a.index.array,ib=b.index.array,off=pa.length/3;const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute([...pa,...pb],3));o.setAttribute('normal',new T.Float32BufferAttribute([...na,...nb],3));o.setIndex([...ia,...[...ib].map(x=>x+off)]);return o};
 GRN.mf=new T.InstancedMesh(merge(fg,hd),new T.MeshLambertMaterial({color:0xffffff}),GRN.NF);GRN.mf.frustumCulled=false;scene.add(GRN.mf);
 GRN.col=[0x5f9a3c,0x6fae45,0x4f8a34,0x86a84a,0x9aa650,0x3f7a30,0xb0a85a].map(c=>new T.Color(c));GRN.fcol=[0xffffff,0xffd23c,0xff5a5a,0xb070ff,0xff9ad0].map(c=>new T.Color(c))}
const hh=(a,b,c)=>{let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967296};
// ¿es tierra de verdad (no techo, suelo de edificio, carretera ni cemento)?
function sueloTierra(x,z,y){
 if(window.NOGRASS)for(const r of NOGRASS)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])return false;
 if(CM){const N=CM.half*2,i=Math.floor((x+WH)/2),j=Math.floor((z+WH)/2);if(i<0||j<0||i>=N||j>=N)return false;if(Math.abs(y-(CM.h[j*N+i]||0)*.5)>.3)return false;const g=CM.g?CM.g[j*N+i]:0;return g===0||g===1||g===2||g===6||g===8||g===9}
 // isla grande: el terreno son bloques sin malla; si el suelo que pisamos es de un bloque con malla (edificio), no es tierra
 for(const w of walls){if(w.m!==null&&w.m!==undefined&&Math.abs(w.h-y)<.2&&Math.abs(x-w.x)<=w.w&&Math.abs(z-w.z)<=w.d)return false}
 return true}
function rehaz(){const cs=4,r=GRN.RAD,ix0=Math.floor(pos.x/cs),iz0=Math.floor(pos.z/cs),n=Math.ceil(r/cs),M=new T.Matrix4(),Q=new T.Quaternion(),Sc=new T.Vector3(),Pp=new T.Vector3(),E=new T.Euler();let nh=0,nf=0;
 const wl=(typeof WL==='function'?WL():null);
 for(let a=-n;a<=n&&nh<GRN.NH;a++)for(let b=-n;b<=n&&nh<GRN.NH;b++){const ix=ix0+a,iz=iz0+b;if(Math.hypot((ix+.5)*cs-pos.x,(iz+.5)*cs-pos.z)>r)continue;
  for(let k=0;k<7&&nh<GRN.NH;k++){const x=(ix+hh(ix,iz,k*3+1))*cs,z=(iz+hh(ix,iz,k*3+2))*cs;if(Math.abs(x)>WH-1||Math.abs(z)>WH-1)continue;
   const y=floor(x,z,py+2.5,.1,.1);if(y>py+3||y<py-14)continue;if(wl!==null&&y<wl+.25)continue;if(floor(x,z,y+40,.1,.1)>y+2.5)continue;if(blocked(x,z,y+.15,.5,.12))continue;if(!sueloTierra(x,z,y))continue;
   const hs=.4+hh(ix,iz,k*3+3)*.6;Sc.set(hs,hs*(.8+hh(ix,iz,k+50)*.7),hs);E.set(0,hh(ix,iz,k+90)*6.28,0);Q.setFromEuler(E);Pp.set(x,y-.02,z);M.compose(Pp,Q,Sc);GRN.mh.setMatrixAt(nh,M);GRN.mh.setColorAt(nh,GRN.col[(hh(ix,iz,k+120)*GRN.col.length)|0]);nh++;
   if(hh(ix,iz,k+7)<.17&&nf<GRN.NF){const x2=x+(hh(ix,iz,k+31)-.5)*2,z2=z+(hh(ix,iz,k+32)-.5)*2,y2=floor(x2,z2,y+1,.1,.1);if(Math.abs(y2-y)<.6&&!blocked(x2,z2,y2+.15,.4,.1)&&sueloTierra(x2,z2,y2)){Sc.set(1,.7+hh(ix,iz,k+40)*.8,1);Pp.set(x2,y2,z2);M.compose(Pp,Q,Sc);GRN.mf.setMatrixAt(nf,M);GRN.mf.setColorAt(nf,GRN.fcol[(hh(ix,iz,k+60)*GRN.fcol.length)|0]);nf++}}}}
 GRN.mh.count=nh;GRN.mf.count=nf;GRN.mh.instanceMatrix.needsUpdate=true;GRN.mf.instanceMatrix.needsUpdate=true;if(GRN.mh.instanceColor)GRN.mh.instanceColor.needsUpdate=true;if(GRN.mf.instanceColor)GRN.mf.instanceColor.needsUpdate=true;GRN.cx=pos.x;GRN.cz=pos.z}
setInterval(()=>{try{if(!playing||(window.mode==='royale'&&R.air==='heli')||(isR()&&R.air==='cae'&&py-(R.agl?0:0)>60&&R.agl>60)){if(GRN.mh){GRN.mh.visible=false;GRN.mf.visible=false}return}
 iniciaHierba();GRN.mh.visible=GRN.mf.visible=true;if(Math.hypot(pos.x-GRN.cx,pos.z-GRN.cz)>7||(performance.now()-GRN.t>6000&&GRN.dirty)){GRN.t=performance.now();rehaz()}}catch(e){if(!GRN.err){GRN.err=1;console.error('hierba',e)}}},350);
// al cambiar de partida/mapa se vuelve a colocar la hierba
{const on=newMatch;newMatch=function(){GRN.cx=1e9;return on.apply(this,arguments)}}
// ===== TREPAR: bordes de terreno (acantilados, muelles, rocas) de hasta 2,4 m, además de muros =====
{const ov=tryVault;tryVault=function(){if(ov.apply(this,arguments))return true;try{const fx=-Math.sin(yaw),fz=-Math.cos(yaw);
  const ahead=floor(pos.x+fx*.75,pos.z+fz*.75,py+2.45,.1,.1),d=ahead-py;if(!(d>STEP&&d<=2.4))return false;
  for(const dist of[1.15,1.5,1.9]){const x=pos.x+fx*dist,z=pos.z+fz*dist;if(Math.abs(x)>WH-1||Math.abs(z)>WH-1)continue;const y=floor(x,z,ahead+.6,.1,.1);if(Math.abs(y-ahead)>.5||blocked(x,z,y,1.1,.1))continue;if(blocked(pos.x+fx*.75,pos.z+fz*.75,ahead,.7,.1,.1))return false;
   vault={t:0,from:[pos.x,py,pos.z],to:[x,y,z],top:ahead,low:blocked(x,z,y,1.7,.1)};vy=0;slide=0;prone=false;toggle('tirar',false);toggle('deslizar',false);sound(.2,600,.4);return true}}catch(e){}return false}}

// ===== bots atascados (en techos o rincones): se recolocan cerca de la zona para que la partida pueda terminar =====
setInterval(()=>{try{if(!isR()||!R.on||!isHost||!playing||now()-R.t0<20)return;const Z=R.zona();
 for(const b of bots){if(b.down||b.air)continue;const p=b.m.position;if(b._sx===undefined||Math.hypot(p.x-b._sx,p.z-b._sz)>2.2||Math.abs(p.y-b._sy)>1.5){b._sx=p.x;b._sz=p.z;b._sy=p.y;b._st=now();continue}
  if(b.seen!=null||b.memory>0){b._st=now();continue}
  if(now()-b._st>25){b._st=now();let ok=false;
   for(let k=0;k<60&&!ok;k++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*(Z?Math.max(8,Z.r*.5):30),x=(Z?Z.cx:0)+Math.cos(a)*d,z=(Z?Z.cz:0)+Math.sin(a)*d,y=floor(x,z,5);if(!esTierra(y))continue;try{if(!freeAt(x,z,y))continue}catch(e){}p.set(x,y,z);ok=true}
   b._sx=p.x;b._sz=p.z;b._sy=p.y}}}catch(e){}},1500);
})();
