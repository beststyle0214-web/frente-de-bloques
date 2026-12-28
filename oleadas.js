// ENTREGA 100 · "Zombis · Oleadas": modo tipo Call of Duty dentro de la mansión (mapa "mansion").
// Se activa solo cuando el modo es Zombis y el mapa es la mansión. Reutiliza los zombis del juego.
// El anfitrión controla las oleadas y los zombis; cada jugador lleva sus propios puntos y compras en su teléfono.
(function(){
const R=Math.random,hyp=Math.hypot;
const ON=()=>mode==='zombis'&&typeof CM!=='undefined'&&CM&&CM.id==='mansion'&&!!window.MANSION;
const O={pts:0,ronda:0,fase:'espera',rest:8,porSalir:0,vidas:3,perks:{},x2:0,insta:0,pap:new Set(),pus:[],salas:new Set(['recibidor','sala']),tSal:0,tOlf:0,cajaOcupada:false,listo:false,died:false,needLoad:true,tWin:0,ref:{},jefe:false};
window.OLE={on:ON,O};
const tx=o=>{try{send({t:'ole',f:id,...o})}catch(e){}};
const M=()=>window.MANSION;
const mult=()=>O.x2>0?2:1;
const darPts=n=>{O.pts+=Math.round(n*(n>0?mult():1))};
// ---------- HUD propio (solo texto, sin botones nuevos) ----------
let hud=null,prm=null,ban=null,banT=0;
function crea(){if(hud)return;const css='position:fixed;pointer-events:none;z-index:40;font:bold 15px sans-serif;color:#fff;text-shadow:0 1px 3px #000;';
 hud=document.createElement('div');hud.style.cssText=css+'left:50%;top:78px;transform:translateX(-50%);text-align:center;display:none;background:#0008;padding:4px 12px;border-radius:12px';
 prm=document.createElement('div');prm.style.cssText=css+'left:50%;bottom:118px;transform:translateX(-50%);display:none;background:#000a;padding:5px 12px;border-radius:12px;color:#ffd34a';
 ban=document.createElement('div');ban.style.cssText=css+'left:50%;top:32%;transform:translateX(-50%);font-size:34px;display:none;color:#ff4a3a;letter-spacing:2px';
 document.body.append(hud,prm,ban)}
const banner=t=>{crea();ban.textContent=t;ban.style.display='block';banT=3}
// ---------- ventanas / tablones ----------
function setBoards(w,n){n=Math.max(0,Math.min(5,n));w.boards=n;w.planks.forEach((p,k)=>p.visible=k<n);const i=walls.indexOf(w.col);if(n>0&&i<0)walls.push(w.col);fieldDirty=true}
function abrePuerta(d){if(d.open)return;d.open=true;const i=walls.indexOf(d.o);if(i>=0){walls.splice(i,1);show(d.o,false)}d.sign.visible=false;O.salas.add(d.room);fieldDirty=true}
function reiniciaMansion(){const m=M();for(const d of m.doors){d.open=false;if(!walls.includes(d.o)){walls.push(d.o);show(d.o,true)}d.sign.visible=true}for(const w of m.wins)setBoards(w,5);fieldDirty=true}
// ---------- armas ----------
const idx=n=>WEAPONS.findIndex(w=>w.n===n);
function darArma(w){const pist=guns[w].cat===6||WEAPONS[w].cat===6;if(pist)sideW=w;else mainW=w;guns[w]=gunStats(w,{});clip[w]=guns[w].mag;reserve=guns[w].mag*6;gi=w;ammo=clip[w];reload=0;myLoad={};setViewGun();sound(.12,900,.5);say('Tienes: '+WEAPONS[w].n)}
function cargaInicial(){sideW=PISTOLS[0];mainW=sideW;gi=sideW;guns[gi]=gunStats(gi,{});clip[gi]=guns[gi].mag;ammo=clip[gi];reserve=guns[gi].mag*5;nades=2;kits=1;plate=0;reload=0;myLoad={};try{setViewGun()}catch(e){}}
const tinte=()=>{try{view.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.color&&o.material.color.set(0xb070ff);o.material.emissive&&o.material.emissive.set(0x40106a)}})}catch(e){}};
// ---------- compras ----------
function accionesCerca(){const m=M();if(!m||down||!playing||team!==0)return null;let best=null,bd=2.3;
 const t=(o,tipo,txt)=>{const d=hyp(o.x-pos.x,o.z-pos.z);if(d<bd&&Math.abs((o.y||0)-py)<2.5){bd=d;best={tipo,o,txt}}};
 for(const d of m.doors)if(!d.open)t(d,'puerta','Abrir puerta · '+d.name+' ('+d.cost+' pts)');
 for(const it of m.items){if(!O.salas.has(it.room))continue;const nm=it.k==='arma'?it.w:it.k==='caja'?'Caja misteriosa':it.k==='pap'?'Mejorar arma':it.n;
  if(it.k==='perk'&&O.perks[it.id])continue;t(it,it.k,(it.k==='arma'&&mainW===idx(it.w)?'Munición ':'Comprar ')+nm+' ('+(it.k==='arma'&&mainW===idx(it.w)?Math.round(it.cost/2):it.cost)+' pts)')}
 for(const w of m.wins){if(w.boards>=5)continue;const d=hyp(w.x-pos.x,w.z-pos.z);if(d<bd&&(pos.x-w.x)*w.nx+(pos.z-w.z)*w.nz<.4){bd=d;best={tipo:'ventana',o:w,txt:'Reparar ventana'}}}
 return best}
// ENTREGA 150: barricada reforzada (las ventanas de una sala quedan con 5 tablas y los zombis tardan el triple en romperlas)
function refuerza(room){const m=M();O.ref[room]=1;for(const w of m.wins)if(w.room===room){w.ref=1;setBoards(w,5)}}
function compra(a){const o=a.o,m=M();
 const paga=c=>{if(O.pts<c){say('Puntos insuficientes ('+c+')');sound(.1,200,.5);return false}O.pts-=c;sound(.12,1000,.5);return true};
 if(a.tipo==='ventana'){if(O.tWin>0)return;O.tWin=.5;setBoards(o,o.boards+1);tx({a:'win',i:o.i,b:o.boards});darPts(10);sound(.08,500,.3);return}
 if(a.tipo==='puerta'){if(!paga(o.cost))return;abrePuerta(o);tx({a:'door',i:o.i});say('Puerta abierta: '+o.name);return}
 if(a.tipo==='arma'){const w=idx(o.w);if(w<0)return;if(mainW===w){const c=Math.round(o.cost/2);if(!paga(c))return;reserve=guns[w].mag*6;ammo=guns[w].mag;say('Munición llena');return}if(!paga(o.cost))return;darArma(w);return}
 if(a.tipo==='caja'){if(O.cajaOcupada)return;if(!paga(o.cost))return;O.cajaOcupada=true;const lista=WEAPONS.map((w,i)=>i).filter(i=>WEAPONS[i].cat!==6&&WEAPONS[i].cat!==8);let n=0;const t=setInterval(()=>{const k=lista[R()*lista.length|0];say('📦 '+WEAPONS[k].n+'…');if(++n>=8){clearInterval(t);O.cajaOcupada=false;darArma(k)}},300);return}
 if(a.tipo==='pap'){const g=guns[gi];if(!g||g.pap){say('Esta arma ya está mejorada');return}if(!paga(o.cost))return;g.pap=1;g.dmg*=2.2;g.mag=Math.round(g.mag*1.5);ammo=g.mag;clip[gi]=ammo;reserve=g.mag*6;g.n=(g.n||'')+' ★';tinte();say('¡Arma mejorada!');return}
 if(a.tipo==='perk'){if(!paga(o.cost))return;O.perks[o.id]=1;say('Ventaja: '+o.n);return}
 if(a.tipo==='municion'){if(!paga(o.cost))return;const g=guns[mainW];if(g){reserve=g.mag*6;if(gi===mainW)ammo=g.mag}nades=Math.max(nades,3);kits=Math.max(kits,2);say('Caja de munición: todo repuesto');return}
 if(a.tipo==='barricada'){if(O.ref[o.room]){say('Estas ventanas ya están reforzadas');return}if(!paga(o.cost))return;refuerza(o.room);tx({a:'ref',room:o.room});say('Barricada reforzada: las ventanas aguantan el triple');return}
 if(a.tipo==='torreta'){if(!window.TORRETA||TORRETA.list.length>=3){say('Ya hay 3 torretas');return}if(!paga(o.cost))return;TORRETA.compra();say('Torreta colocada (80 s)');return}}
// ---------- zombis y oleadas (anfitrión) ----------
const vivosH=()=>{const a=[];if(hp>0&&team===0&&!down)a.push(pos);for(const o of others.values())if(o.t===0&&!o.down)a.push(o.m.position);for(const b of bots)if(b.t===0&&!b.down)a.push(b.m.position);return a};
const zs=()=>bots.filter(b=>isZ(b.t)&&!b.down);
function cercano(p){let m=null,md=1e9;for(const v of vivosH()){const d=hyp(v.x-p.x,v.z-p.z);if(d<md){md=d;m=v}}return m}
function nuevoZ(){const m=M(),ws=m.wins.filter(w=>O.salas.has(w.room));if(!ws.length)return;
 // 60 % de las veces elige la ventana más cercana a un superviviente
 let w=ws[R()*ws.length|0];if(R()<.6){const v=vivosH()[0];if(v){let md=1e9;for(const q of ws){const d=hyp(q.x-v.x,q.z-v.z);if(d<md){md=d;w=q}}}}
 const b=addBot(0,[1,2,3,4,5,0][bots.length%6]);infectBot(b);
 const tg=(R()-.5)*6,e=3+R()*7,y=m.yard;let x=w.x+w.nx*e-w.nz*tg,z=w.z+w.nz*e+w.nx*tg;x=Math.max(y.x0+2,Math.min(y.x1-2,x));z=Math.max(y.z0+2,Math.min(y.z1-2,z));
 b.m.position.set(x,floor(x,z,(typeof cmHeight==='function'?cmHeight(x,z):0)+.6,.3,.3),z);b.hp=Math.min(1000,100+(O.ronda-1)*40);b.ole=1;b.win={w,ph:0,age:0};b.al=0;return b}
// ENTREGA 150: JEFE cada 5 oleadas: zombi gigante (x1.7), 12 veces más vida, más lento, pega el doble. Al morir da 1000 pts y 2 regalos.
function hazJefe(b){b.jefe=1;b.hp=Math.min(8000,(100+(O.ronda-1)*40)*12);b.m.scale.setScalar(1.7);banner('¡JEFE!');tx({a:'jefe'})}
{const at=attack;attack=function(b,f,d,info){if(b&&b.jefe)d=Math.round(d*2.2);return at.call(this,b,f,d,info)}}
function nuevoRegalo(x,z){const k=['maxammo','x2','nuke','insta'][R()*4|0],i='p'+id+'-'+(O.pus.length+Date.now()%1e5);creaRegalo(i,k,x,z);tx({a:'pu',i,k,x,z})}
const RG={maxammo:['MUNICIÓN MÁXIMA',0x2a8a2a],x2:['DOBLE PUNTOS',0xe0b020],nuke:['BOMBA',0xd03020],insta:['MUERTE INSTANTÁNEA',0xb030c0]};
function creaRegalo(i,k,x,z){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#000b';g.fillRect(0,0,256,64);g.fillStyle='#fff';g.font='bold 22px sans-serif';g.textAlign='center';g.fillText(RG[k][0],128,40);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(2,.5,1);s.position.set(x,1.9,z);s.renderOrder=9;
 const b=new THREE.Mesh(new THREE.SphereGeometry(.35,10,8),new THREE.MeshBasicMaterial({color:RG[k][1]}));b.position.set(x,1.1,z);scene.add(b,s);O.pus.push({i,k,x,z,b,s,t:25})}
function quitaRegalo(r){scene.remove(r.b,r.s);const j=O.pus.indexOf(r);if(j>=0)O.pus.splice(j,1)}
function aplica(k){say(RG[k][0]+'!');sound(.15,1200,.6);
 if(k==='maxammo'){reserve=guns[mainW].mag*6;ammo=guns[gi].mag;nades=Math.max(nades,2)}
 else if(k==='x2')O.x2=30;
 else if(k==='insta')O.insta=30;
 else if(k==='nuke'){darPts(400);if(isHost)for(const b of zs())damageBot(b,9999,id,{force:1})}}
// ---------- red ----------
NETX.on('ole',m=>{if(!ON())return;
 if(m.a==='win'){const w=M().wins[m.i];if(w)setBoards(w,m.b)}
 else if(m.a==='door'){const d=M().doors[m.i];if(d)abrePuerta(d)}
 else if(m.a==='pu'){if(!O.pus.some(r=>r.i===m.i))creaRegalo(m.i,m.k,m.x,m.z)}
 else if(m.a==='pick'){const r=O.pus.find(r=>r.i===m.i);if(r){quitaRegalo(r);aplica(r.k)}}
 else if(m.a==='pts'){if(m.to===id)darPts(m.n)}
 else if(m.a==='ronda'){O.ronda=m.n;O.salas=O.salas;banner('OLEADA '+m.n);hp=Math.max(hp,Math.min(100,hp+40))}
 else if(m.a==='estado'){O.ronda=m.n;O.restan=m.r}
 else if(m.a==='ref'){refuerza(m.room)}
 else if(m.a==='jefe'){banner('¡JEFE!')}});
// ---------- partida nueva ----------
const nm=newMatch;newMatch=function(){nm.apply(this,arguments);if(!ON())return;
 Object.assign(O,{ref:{},jefe:false,pts:500,ronda:0,fase:'espera',rest:8,porSalir:0,vidas:3,perks:{},x2:0,insta:0,salas:new Set(['recibidor','sala']),cajaOcupada:false,needLoad:true,died:false,tOlf:0,tSal:0});
 for(const r of O.pus.slice())quitaRegalo(r);reiniciaMansion();infected=true;tleft=5999;
 // aliados: máximo 3 bots
 const al=bots.filter(b=>b.t===0);while(al.length>3)removeBot(al.pop());
 crea();banner('¡Defiende la mansión!')};
const so=startOutbreak;startOutbreak=function(){if(ON()){infected=true;return}return so.apply(this,arguments)};
// al empezar / reaparecer: pistola inicial; si se acabaron las vidas, te unes a los zombis
const rs=respawn;respawn=function(at){
 if(ON()&&playing&&team===0&&O.died&&O.vidas<=0){O.died=false;becomeZombie();return}
 const r=rs.apply(this,arguments);
 if(ON()&&playing&&team===0&&(O.needLoad||O.died)){if(O.died){O.pts=Math.floor(O.pts/2);O.perks={}}cargaInicial();O.needLoad=O.died=false}
 return r};
const hu=hurt;hurt=function(d,from,i){if(ON()&&team===0&&O.perks.resist&&d>0)d*=.6;const antes=hp;const r=hu.call(this,d,from,i);if(ON()&&antes>0&&hp<=0&&team===0){O.vidas--;O.died=true;say('Vidas: '+Math.max(0,O.vidas))}return r};
// puntos por golpes y muertes; bonos de ventajas
const db=damageBot;damageBot=function(b,d,by,i={}){if(!ON()||!isZ(b.t))return db.apply(this,arguments);
 if(by===id&&O.perks.dano)d*=1.25;if(O.insta>0||window.OLE.insta)d=Math.max(d,9999);
 const vivo=!b.down&&b.hp>0;const r=db.call(this,b,d,by,i);
 if(vivo&&by!==undefined&&by!==null){const kill=b.hp<=0,n=(kill?(i.hs?100:60):10)+(kill&&b.jefe?1000:0);
  if(by===id)darPts(n);else if(typeof by==='number')tx({a:'pts',to:by,n});
  if(kill&&isHost&&b.jefe){nuevoRegalo(b.m.position.x+1,b.m.position.z);nuevoRegalo(b.m.position.x-1,b.m.position.z)}
  if(kill&&isHost){O.restan=(O.restan||1)-1;if(R()<.06)nuevoRegalo(b.m.position.x,b.m.position.z)}}
 return r};
// ---------- IA de zombis para entrar por las ventanas ----------
const za=zAware;zAware=window.zAware=function(b,t,f,dt){if(ON()&&b.win)return false;return za.apply(this,arguments)};
const zi=zIdle;zIdle=window.zIdle=function(b,dt){if(!ON()||!b.win)return zi.apply(this,arguments);
 const W=b.win,w=W.w,p=b.m.position;W.age+=dt;
 const ir=(q,sp)=>{const a=Math.atan2(q.x-p.x,q.z-p.z);sidestep(b,Math.sin(a)*sp,Math.cos(a)*sp,dt);b.m.rotation.y=a+Math.PI;pose(b.m,false,0)};
 const sp=1.55*(b.fast?1.2:1);   /* ENTREGA 141: más lentos al entrar por la ventana */
 if(W.age>30&&!W.v){W.age=0;W.ph=0;if(hyp(w.out.x-p.x,w.out.z-p.z)>4){p.x=w.out.x;p.z=w.out.z}}// si se atasca, reintenta la ventana en vez de abandonarla
 if(W.ph===2&&!W.v&&w.boards>0)W.ph=0;// reconstruyeron la ventana: vuelve a romper las tablas
 if(W.ph===0){if(w.boards===0)W.ph=2;else if(hyp(w.out.x-p.x,w.out.z-p.z)<.9){W.ph=1;W.t=1.2}else{ir(w.out,sp);return}}
 if(W.ph===1){b.m.rotation.y=Math.atan2(w.x-p.x,w.z-p.z)+Math.PI;pose(b.m,false,0);if(w.boards===0)W.ph=2;else{W.t-=dt;if(W.t<=0){W.t=w.ref?6.6:2.2;setBoards(w,w.boards-1);tx({a:'win',i:w.i,b:w.boards});sound(.15,180,.5)}return}}
 if(W.ph===2){
  // salto guionado: el zombi brinca la ventana (el jugador nunca puede cruzarla)
  if(!W.v){W.v={t:0,a:{x:w.out.x,z:w.out.z,y:p.y},b:{x:w.in.x,z:w.in.z}};}
  const V=W.v;V.t+=dt/1.0;const k=Math.min(1,V.t);
  p.x=V.a.x+(V.b.x-V.a.x)*k;p.z=V.a.z+(V.b.z-V.a.z)*k;p.y=V.a.y+Math.sin(k*Math.PI)*.7;
  b.m.rotation.y=Math.atan2(w.nx?-w.nx:0,w.nz?-w.nz:0)+Math.PI;pose(b.m,false,4);
  if(k>=1){p.y=V.a.y;b.win=null;const c=cercano(p);b.al=15;if(c)b.tp={x:c.x,y:c.y,z:c.z}}}};
// ---------- bucle por cuadro ----------
const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);
 try{if(!ON())return;crea();
  const vis=playing&&phase==='juego';hud.style.display=vis?'block':'none';
  if(!vis){prm.style.display='none';return}
  if(O.tWin>0)O.tWin-=dt;if(O.x2>0)O.x2-=dt;if(O.insta>0)O.insta-=dt;
  if(banT>0){banT-=dt;if(banT<=0)ban.style.display='none'}
  // ventaja de recarga rápida
  const g=guns[gi];if(g&&O.perks.recarga&&!g.rlf){g.rl*=.6;g.rlf=1}
  // regalos: recogerlos al pasar
  for(const r of O.pus.slice()){r.t-=dt;r.b.position.y=1.1+Math.sin(performance.now()/300)*.15;if(r.t<=0){quitaRegalo(r);continue}
   if(team===0&&!down&&hyp(r.x-pos.x,r.z-pos.z)<1.6){quitaRegalo(r);aplica(r.k);tx({a:'pick',i:r.i})}}
  // carteles de precio: se achican al acercarte para que no tapen la pantalla
  {const m=M(),esc=s=>{if(!s||!s.visible)return;const d=hyp(s.position.x-pos.x,s.position.z-pos.z),k=Math.max(.3,Math.min(.8,d/9));s.scale.set(2.2*k,.82*k,1)};for(const it of m.items)esc(it.sign);for(const d of m.doors)esc(d.sign)}
  // separación de bots aliados (que no se pegen en un solo bulto) y rescate de zombis atascados en paredes
  for(let i=0;i<bots.length;i++){const a=bots[i];if(a.down||a.veh)continue;const pa=a.m.position,za=isZ(a.t);
   if(!za){for(let j=i+1;j<bots.length;j++){const c=bots[j];if(c.down||c.veh||isZ(c.t))continue;const pc=c.m.position,dx=pc.x-pa.x,dz=pc.z-pa.z,d=Math.hypot(dx,dz);
     if(d<1.6&&Math.abs(pc.y-pa.y)<1.5){const k2=(1.6-d)*.5*Math.min(dt*6,1),ux=d>.01?dx/d:Math.random()-.5,uz=d>.01?dz/d:Math.random()-.5;move(pa,-ux*k2,-uz*k2,pa.y,1.7,.35);move(pc,ux*k2,uz*k2,pc.y,1.7,.35)}}}
   else if(!a.win){const s=a._st||(a._st={x:pa.x,z:pa.z,t:0,n:0});s.t+=dt;if(s.t>2){const mv=Math.hypot(pa.x-s.x,pa.z-s.z);
     if(mv<.5&&!a.down){s.n++;const ang=Math.random()*6.28;move(pa,Math.sin(ang)*1.2,Math.cos(ang)*1.2,pa.y,1.7,.35);a.stun=0;if(s.n>=3){s.n=0;const ws=M().wins,w=ws[Math.floor(Math.random()*ws.length)];if(w){pa.x=w.out.x;pa.z=w.out.z;pa.y=0}}}else s.n=0;s.x=pa.x;s.z=pa.z;s.t=0}}}
  // texto de interacción
  const a=accionesCerca();window.OLE.act=a;prm.style.display=a?'block':'none';if(a)prm.textContent='ACCIÓN: '+a.txt;
  const perks=Object.keys(O.perks).length?' · '+Object.keys(O.perks).map(k=>({resist:'🛡️',recarga:'⚡',dano:'💥'}[k])).join(''):'';
  hud.textContent='💰 '+O.pts+(O.x2>0?' ×2':'')+' · Oleada '+O.ronda+' · Zombis '+(isHost?(O.porSalir+zs().length):(O.restan||'?'))+' · ❤️'+Math.max(0,O.vidas)+perks;
  if(!isHost)return;
  // ---- control de oleadas (solo anfitrión) ----
  // olfato: los zombis que ya entraron siempre te encuentran
  O.tOlf-=dt;if(O.tOlf<=0){O.tOlf=3;for(const b of zs())if(!b.win&&!(b.al>0)){const c=cercano(b.m.position);if(c){b.al=12;b.tp={x:c.x,y:c.y,z:c.z}}}huntT=0}
  // limpiar cadáveres (los zombis no reviven en este modo)
  for(const b of bots.slice())if(b.ole&&b.down>0){b.dt=(b.dt||0)+dt;if(b.dt>2.5)removeBot(b)}
  if(O.fase==='espera'){O.rest-=dt;if(O.rest<=0){O.ronda++;O.fase='ola';O.jefe=(O.ronda%5===0);O.porSalir=Math.round((5+O.ronda*3)*(1+.5*(Math.max(1,1+others.size)-1)));O.restan=O.porSalir;O.tSal=0;banner('OLEADA '+O.ronda);tx({a:'ronda',n:O.ronda});hp=Math.min(100,hp+40)}}
  else{O.tSal-=dt;if(O.porSalir>0&&O.tSal<=0&&zs().length<20){O.tSal=Math.max(.8,2.4-O.ronda*.12);{const nb=nuevoZ();if(nb){O.porSalir--;if(O.jefe){O.jefe=false;hazJefe(nb)}}}}
   if(Math.floor(performance.now()/1500)!==O.lastE){O.lastE=Math.floor(performance.now()/1500);tx({a:'estado',n:O.ronda,r:O.porSalir+zs().length})}
   if(O.porSalir<=0&&!zs().length){O.fase='espera';O.rest=10;darPts(100);banner('Oleada '+O.ronda+' superada');
    for(const o of others.values())tx({a:'pts',to:o.id,n:100});}}
  // fin de la partida: ningún humano sigue como superviviente
  if(team!==0&&![...others.values()].some(o=>o.t===0)){for(const b of bots.filter(b=>b.t===0))removeBot(b)}
 }catch(e){console.error('oleadas',e)}};
// botón ACCIÓN: se integra con el que ya recoge armas del suelo
{const nd=nearDrop;nearDrop=function(){const n=nd.apply(this,arguments);if(n||!ON())return n;const a=accionesCerca();return a?{ole:a,w:0,p:{x:pos.x,y:py,z:pos.z},m:null}:null};
 const td=takeDrop;takeDrop=function(d){if(d&&d.ole){compra(d.ole);return}return td.apply(this,arguments)}}
// al empezar la partida en la mansión, el modo debe ser Zombis
if(CM&&CM.id==='mansion'&&mode!=='zombis'){mode=S.mode='zombis'}
})();
