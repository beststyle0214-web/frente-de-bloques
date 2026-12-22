// ENTREGA 98 — Bots de escuadrón más tácticos:
//  · GRANADA PARA SACARTE DE TU COBERTURA: si un bot te perdió de vista cerca (8–24 m) lanza una granada a donde te vio por última vez.
//  · ESCOLTA: en modos por equipos (Conquista, Bandera…) hasta 2 bots por equipo se quedan cerca de ti si estás solo y lejos de tus compañeros.
//  · REFUERZOS: cuando cae un compañero, hasta 2 bots cercanos que no están peleando van a investigar el lugar.
(function(){
 const ahora=()=>performance.now();
 // ---- granada de limpieza ----
 let gT=0;
 const ub0=updateBots;updateBots=function(dt){const r=ub0.apply(this,arguments);try{tactica(dt)}catch(e){if(!window._te){window._te=1;console.error('tactica',e)}}return r};
 function tactica(dt){if(!playing||!isHost||mode==='zombis')return;const t=ahora();
  if(t>gT){gT=t+1500;for(const b of bots){if(b.down||b.veh||isZ(b.t)||!(b.nades>0)||b.seen!=null||!(b.memory>0)||!b.last||(b.gcd||0)>t)continue;
    const p=b.m.position,d=Math.hypot(b.last.x-p.x,b.last.z-p.z);if(d>8&&d<24&&Math.random()<.35){b.gcd=t+9000;try{botThrow(b,{p:new T.Vector3(b.last.x,b.last.y??p.y,b.last.z)})}catch(e){}}}}
  escolta(t)}
 // ---- escolta ----
 let eT=0;
 function escolta(t){if(t<eT)return;eT=t+2500;if(!CQ()||(window.ROYALE&&ROYALE.isR&&ROYALE.isR())||down)return;
  const mios=bots.filter(b=>!b.down&&!b.veh&&b.t===team&&!isZ(b.t));
  const cerca=mios.filter(b=>Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z)<30).length;
  const esc=mios.filter(b=>b.ord&&b.ord.escolta);
  // si ya tienes compañeros cerca, nadie más viene; los que sobran vuelven a lo suyo
  if(cerca>=3){for(const b of esc)b.ord=null;return}
  if(esc.length>=2)return;
  let c=null,cd=1e9;for(const b of mios){if(b.ord||b.seen!=null)continue;const d=Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z);if(d>30&&d<cd){cd=d;c=b}}
  if(c)c.ord={escolta:1,at:t}}
 const os0=window.ordStep;window.ordStep=function(b,dt){const o=b.ord;if(!(o&&o.escolta))return os0?os0(b,dt):-1;
  const p=b.m.position,dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1;
  if(b.seen!=null||down||ahora()-o.at>90000){b.ord=null;return -1}
  if(l>11){const now=ahora();let ok=false;
   try{if((!o.F||now-o.t0>4000)&&typeof bfsBudget!=='undefined'&&bfsBudget>=1&&nav){bfsBudget--;o.F=field([{x:pos.x,y:py,z:pos.z}]);o.t0=now}if(o.F)ok=follow(b,o.F,l>25?5.8:4.4,dt)}catch(e){ok=false}
   if(!ok){sidestep(b,dx/l*4.4,dz/l*4.4,dt);b.m.rotation.y=Math.atan2(-dx,-dz)}return 0}
  // ya está cerca: vigila alrededor, agachado
  b.m.rotation.y+=Math.sin(ahora()/1300+(+b.id.slice(1)))*dt*.9;return 1};
 // ---- refuerzos ----
 const dB=damageBot;damageBot=function(b,d,by,i){const was=b&&b.down;const r=dB.apply(this,arguments);
  try{if(b&&!was&&b.down&&!isZ(b.t)&&mode!=='zombis'){const v=b.m.position;let n=0;
   for(const o of bots){if(n>=2)break;if(o===b||o.down||o.veh||o.t!==b.t||o.seen!=null||o.ord||o.inv)continue;const d2=Math.hypot(o.m.position.x-v.x,o.m.position.z-v.z);if(d2<45){o.inv={x:v.x,y:v.y,z:v.z,t:10};n++}}}}catch(e){}return r};
})();
