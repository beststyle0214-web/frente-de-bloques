// ENTREGA 117: órdenes nuevas para tus bots: Flanquear, Lanzar humo y Reanimar (se añaden al panel 📢 que ya existe).
(function(){
 const HUM=[];
 const og=window.ordGive;
 const NUEVAS=new Set(['flanquear','humo','reanimar']);
 const dice=(ctx,b,t)=>{try{if(ctx.local){if(window.botSay&&b)botSay(b,'raw',t);else say((b?b.name+': ':'')+t)}else send({t:'habla',to:ctx.id,c:'raw',i:b?b.id:'',txt:t})}catch(e){}};
 const rol=b=>{try{return ORD.roleOf(b)}catch(e){return null}};
 function elegidos(role,ctx){let l=mineT(ctx.team);if(role&&role!=='todos')l=l.filter(b=>rol(b)===role);return l.filter(b=>!b.down)}
 function heridoCerca(ctx,b){// compañero caído más cercano (bot, humano remoto o yo)
  const p=b.m.position;let best=null,bd=60;
  for(const a of everyone()){if(!a.down&&!(a.me&&typeof crawl==='function'&&crawl()))continue;if(a.t!==ctx.team||a.id===b.id)continue;const d=Math.hypot(a.p.x-p.x,a.p.z-p.z);if(d<bd){bd=d;best=a}}
  return best}
 window.ordGive=function(role,k,arg,ctx){
  if(!NUEVAS.has(k))return og.apply(this,arguments);
  if(!ctx){ctx=meCtx();
   if(DM()){say('En este modo no hay equipos: los bots no obedecen órdenes');return 0}if(!mineT(team).length){say('No hay bots en tu equipo');return 0}
   const a=aimPoint().p;
   if(!isHost){send({t:'orden',r:role,k,a:arg|0,px:+pos.x.toFixed(1),py:+py.toFixed(1),pz:+pos.z.toFixed(1),ax:+a.x.toFixed(1),ay:+a.y.toFixed(1),az:+a.z.toFixed(1)});say('📢 Orden enviada a tus bots');return 1}
   ctx.aim={x:a.x,y:a.y,z:a.z}}
  const l=elegidos(role,ctx);if(!l.length){dice(ctx,null,'No tengo ese rol en el equipo');return 0}
  const ap=ctx.aim,mp=ctx.pos||{x:pos.x,y:py,z:pos.z};
  if(k==='humo'){
   if(!ap){dice(ctx,l[0],'No veo dónde lanzarlo');return 0}
   const b=l.sort((a,c)=>Math.hypot(a.m.position.x-ap.x,a.m.position.z-ap.z)-Math.hypot(c.m.position.x-ap.x,c.m.position.z-ap.z))[0];
   const d=Math.hypot(b.m.position.x-ap.x,b.m.position.z-ap.z);
   if(d>45){dice(ctx,b,'Está muy lejos para lanzarlo');return 0}
   b.m.rotation.y=Math.atan2(-(ap.x-b.m.position.x),-(ap.z-b.m.position.z));dice(ctx,b,'¡Humo fuera!');
   setTimeout(()=>{if(b.down)return;const q={x:ap.x,y:ap.y,z:ap.z};HUM.push({p:q,t:14,a:0});try{send({t:'humo',x:q.x,y:q.y,z:q.z})}catch(e){}},900);return 1}
  if(k==='flanquear'){
   if(!ap){dice(ctx,l[0],'No sé por dónde flanquear');return 0}
   if(!nav)buildFields();
   const dx=ap.x-mp.x,dz=ap.z-mp.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L;let n=0;const F={};
   l.forEach((b,i)=>{b.mem=null;if(b.veh)return;const side=i%2?1:-1,px=ap.x-uz*side*18-ux*4,pz=ap.z+ux*side*18-uz*4;
    const y=floor(px,pz,ap.y+3,.3,.3);F[side]=F[side]||field([{x:px,y,z:pz}]);
    b.ord={k:'ir',f:F[side],x:px,z:pz,hold:1,own:ctx.id};n++});
   dice(ctx,l[0],'Los rodeo por el '+(l.length>1?'lado, ¡voy con otro!':'flanco'));return n}
  if(k==='reanimar'){
   let n=0,b0=null;for(const b of l){const h=heridoCerca(ctx,b);if(!h)continue;b.ord={k:'reanimar',own:ctx.id,t:h.id,help:0};n++;b0=b0||b}
   if(!n){dice(ctx,l[0],'No veo a nadie herido');return 0}dice(ctx,b0,'¡Voy a reanimarlo!');return n}
  return 0};
 // paso del bot que reanima
 const os0=window.ordStep;
 window.ordStep=function(b,dt){const o=b.ord;if(!(o&&o.k==='reanimar'))return os0?os0(b,dt):-1;
  const h=everyone().find(a=>a.id===o.t);if(!h||(!h.down&&!(h.me&&typeof crawl==='function'&&crawl()))||b.seen!=null){b.ord=null;return -1}
  const p=b.m.position,dx=h.p.x-p.x,dz=h.p.z-p.z,d=Math.hypot(dx,dz);
  if(d>1.8){if(Math.abs(h.p.y-p.y)<2.2){sidestep(b,dx/d*5.4,dz/d*5.4,dt);b.m.rotation.y=Math.atan2(-dx,-dz);return 0}
   o.fail=(o.fail||0)+dt;if(o.fail>6){b.ord=null;return -1}return 0}
  b.help=(b.help||0)+dt;b.m.rotation.y=Math.atan2(p.x-h.p.x,p.z-h.p.z);
  if(b.help>2){b.help=0;if(h.me)revived();else if(h.o)send({t:'revive',to:h.id});else upBot(h.b);b.ord=null}return 1};
 // nubes de humo (visual + bloquean la vista)
 const uv=updateVehicles;
 updateVehicles=function(dt){uv.apply(this,arguments);
  for(let i=HUM.length-1;i>=0;i--){const c=HUM[i];c.t-=dt;if(c.t<=0){HUM.splice(i,1);continue}c.a+=dt;
   if(c.a>.06){c.a=0;const k=c.t>11?2:1;for(let j=0;j<k;j++)smoke.emit(c.p.x+(Math.random()-.5)*5.5,c.p.y+.3+Math.random()*2.2,c.p.z+(Math.random()-.5)*5.5,(Math.random()-.5)*.5,.25+Math.random()*.3,(Math.random()-.5)*.5,2.8+Math.random()*1.4)}}};
 const s0=sees;
 sees=function(a,b){if(HUM.length){for(const c of HUM){if(c.t>12.5)continue;const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,l2=dx*dx+dy*dy+dz*dz||1;let u=((c.p.x-a.x)*dx+(c.p.y+1-a.y)*dy+(c.p.z-a.z)*dz)/l2;u=Math.max(0,Math.min(1,u));
   const qx=a.x+dx*u-c.p.x,qy=a.y+dy*u-c.p.y,qz=a.z+dz*u-c.p.z;if(Math.hypot(qx,qz)<3.2&&qy>-.5&&qy<4.2)return false}}
  return s0.apply(this,arguments)};
 NETX.on('humo',m=>{HUM.push({p:{x:m.x,y:m.y,z:m.z},t:14,a:0})});
 // botones nuevos en el panel de órdenes
 const pn=document.getElementById('ordp');
 if(pn){const mo=new MutationObserver(()=>{if(pn.querySelector('[data-f="humo"]'))return;
   pn.insertAdjacentHTML('beforeend','<b>Tácticas</b><button data-f="flanquear">Flanquear (donde miro)</button><button data-f="humo">Lanzar humo (donde miro)</button><button data-f="reanimar">Reanimar herido</button>')});mo.observe(pn,{childList:true})}
 window.ORD2={HUM};
})();
