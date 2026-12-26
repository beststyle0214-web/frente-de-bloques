// ENTREGA 97 — Guerra naval: los bots abordan las lanchas de su equipo (uno conduce, otro dispara la ametralladora),
// patrullan el agua, persiguen lanchas enemigas y evitan la costa. Funciona en todos los modos menos zombis.
// (Los bots piloto de aviones/helicópteros siguen pendientes: ver LEEME.)
(function(){
 const wl=()=>CM&&CM.e&&CM.e.wl!=null?CM.e.wl:null;
 const agua=(x,z)=>{const w=wl();if(w===null)return false;try{return floor(x,z,w+1)<w-.55}catch(e){return false}};
 function puntoAgua(v){for(let k=0;k<80;k++){const a=Math.random()*6.283,r=15+Math.random()*110,x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r;if(agua(x,z)&&agua(x+Math.sin(a)*6,z+Math.cos(a)*6))return[x,z]}return null}
 const libre=(b,v,t)=>!b.veh&&!b.down&&b.t===v.tm&&!isZ(b.t)&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+14;
 function bajar(v,t){const d=v.nv;v.seats.forEach((o,k)=>{if(typeof o==='string'){const b=bots.find(b=>b.id===o);v.seats[k]=null;if(b){b.veh=false;b.m.visible=true;b.m.userData.seated=false;
   // a la orilla más cercana: se busca tierra firme alrededor
   let ok=false;for(let r=t.len/2+2;r<60&&!ok;r+=4)for(let a=0;a<6.28&&!ok;a+=.5){const x=v.x+Math.sin(a)*r,z=v.z+Math.cos(a)*r;if(!agua(x,z)){b.m.position.set(x,floor(x,z,v.y+3),z);ok=true}}
   if(!ok)b.m.position.set(v.x+t.w/2+1,v.y,v.z)}}});d.go=false;if(v.bd)v.bd.go=false;d.wait=15+Math.random()*20;v.bdOff=1;steer(v,0,0,0)}
 // ENTREGA 135: si el barco está encajado (ni avanza ni retrocede), se coloca en el agua libre más cercana, mirando al agua abierta
 function rescate(v){const w=wl();if(w===null)return false;const mx=v.x,mz=v.z;
  for(let r=10;r<=70;r+=6)for(let a=0;a<6.28;a+=.35){const x=mx+Math.sin(a)*r,z=mz+Math.cos(a)*r;if(!agua(x,z))continue;
   for(const rot of[v.r,v.r+Math.PI/2,v.r+Math.PI,v.r-Math.PI/2]){let ok=false;try{ok=canPlace(v.type,x,z,w,rot,v)&&agua(x-Math.sin(rot)*(VTYPES[v.type].len/2+10),z-Math.cos(rot)*(VTYPES[v.type].len/2+10))}catch(e){}
    if(ok){v.x=x;v.z=z;v.r=rot;v.s=0;try{placeVeh(v)}catch(e){}return true}}}
  return false}
 function navegar(v,dt){const t=VTYPES[v.type];if(v.hp<=0||playersAboard(v)||mode==='zombis'||wl()===null)return;
  const d=v.nv=v.nv||{go:false,wait:Math.random()*6,life:0,wp:null,st:0};v.bd=v.bd||{go:false};
  if(!d.go){d.wait-=dt;if(d.wait>0||v.seats[0]!==null||Math.abs(v.s)>.5)return;
   const b=bots.find(b=>libre(b,v,t));if(!b){d.wait=2;
    // ningún bot cerca: el más próximo del equipo (hasta 220 m) corre hacia la lancha
    if(bots.filter(o=>o.ord&&o.ord.naval===v).length>=2){d.wait=2;return}
    let c=null,cd=220;for(const o of bots){if(o.veh||o.down||o.t!==v.tm||isZ(o.t)||o.ord||o.seen!=null)continue;const q=Math.hypot(o.m.position.x-v.x,o.m.position.z-v.z);if(q<cd){cd=q;c=o}}
    if(c){c.ord={naval:v};c.nvT=0;d.wait=1}return}
   b.veh=true;v.seats[0]=b.id;for(let k=1;k<v.seats.length;k++){if(v.seats[k]!==null)continue;const c=bots.find(c=>libre(c,v,t));if(c){c.veh=true;v.seats[k]=c.id}}
   d.go=true;v.bd.go=true;d.life=0;d.wp=null;d.st=0;return}
  if(typeof v.seats[0]!=='string'){bajar(v,t);return}
  d.life+=dt;if(d.life>150){bajar(v,t);return}
  // objetivo: lancha enemiga cercana; si no hay, un punto de agua al azar
  d.rt=(d.rt||0)-dt;if(d.rt<=0||!d.wp){d.rt=2.5;let best=null,bd=160;d.noChase=Math.max(0,(d.noChase||0)-2.5);for(const o of vehs){if(d.noChase>0)break;if(o===v||!VTYPES[o.type].boat||o.hp<=0||o.tm===v.tm)continue;const q=Math.hypot(o.x-v.x,o.z-v.z);if(q<bd){bd=q;best=o}}
   d.chase=best;if(best)d.wp=[best.x,best.z];else if(!d.wp||Math.hypot(d.wp[0]-v.x,d.wp[1]-v.z)<14)d.wp=puntoAgua(v)}
  if(!d.wp){d.nw=(d.nw||0)+1;if(d.nw>6){d.nw=0;bajar(v,t)}else{d.rt=0;steer(v,dt,0,0)}return}d.nw=0;
  const dx=d.wp[0]-v.x,dz=d.wp[1]-v.z,dist=Math.hypot(dx,dz),want=Math.atan2(-dx,-dz);let diff=((want-v.r+9.4248)%6.2832)-3.1416;
  let turn=-Math.max(-1,Math.min(1,diff*1.8)),gas=Math.abs(diff)>1.3?.3:.9;
  // costa delante: se gira antes de chocar
  const LA=t.len>15?[46,30]:[12,5],ax=v.x-Math.sin(v.r)*LA[0],az=v.z-Math.cos(v.r)*LA[0],ax2=v.x-Math.sin(v.r)*LA[1],az2=v.z-Math.cos(v.r)*LA[1];   // ENTREGA 135: el buque (26 m) mira más lejos: su proa ya estaba a 13 m
  if(!agua(ax,az)||!agua(ax2,az2)){turn=(d.side=d.side||(Math.random()<.5?-1:1));gas=agua(ax2,az2)?.35:-.7}else d.side=0;
  if(d.chase&&dist<24){gas=.35;turn=(d.circ=d.circ||(Math.random()<.5?-1:1))*.8}else d.circ=0;   // rodea al enemigo para que el artillero dispare
  // atascado
  d.pt=(d.pt||0)+dt;if(d.pt>3){if(Math.hypot(v.x-(d.px??1e9),v.z-(d.pz??1e9))<5&&!(d.chase&&dist<24)){d.st++;d.noChase=25;d.wp=puntoAgua(v);if(d.st>=3&&rescate(v))d.st=0;if(d.st>=6){bajar(v,t);return}}else d.st=0;d.px=v.x;d.pz=v.z;d.pt=0}
  // ENTREGA 135: encallado (quiere avanzar y no se mueve) → marcha atrás girando unos segundos para salir de la costa
  if(d.rev>0){d.rev-=dt;gas=-1;turn=d.revT||1}
  else if(gas>0&&Math.abs(v.s)<.35){d.stk=(d.stk||0)+dt;if(d.stk>1.6){d.stk=0;d.rev=4.5;d.revT=Math.random()<.5?-1:1;d.wp=puntoAgua(v)}}else d.stk=0;
  steer(v,dt,gas,turn)}
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{if(isHost&&vehs.length)for(const v of vehs)if(VTYPES[v.type].boat)navegar(v,dt)}catch(e){if(!window._nve){window._nve=1;console.error('naval',e)}}return r};
const os0=window.ordStep;window.ordStep=function(b,dt){const o=b.ord;if(!(o&&o.naval))return os0?os0(b,dt):-1;
  const v=o.naval,t=VTYPES[v.type],p=b.m.position,dx=v.x-p.x,dz=v.z-p.z,l=Math.hypot(dx,dz)||1;b.nvT=(b.nvT||0)+dt;
  if(b.seen!=null||b.nvT>25||v.hp<=0||playersAboard(v)){b.ord=null;return -1}
  if(l<t.len/2+5){b.ord=null;const k=v.seats.indexOf(null);if(k>=0&&Math.abs(v.s)<1){v.seats[k]=b.id;b.veh=true;if(k===0){const d=v.nv=v.nv||{};v.bd=v.bd||{};v.bd.go=true;d.go=true;d.life=0;d.wp=null;d.st=0}}return -1}
  const now=performance.now();let ok=false;
  try{if((!v.nvF||now-v.nvT0>9000)&&typeof bfsBudget!=='undefined'&&bfsBudget>=1&&nav){bfsBudget--;v.nvF=field([{x:v.x,y:v.y,z:v.z}]);v.nvT0=now}
   if(v.nvF)ok=follow(b,v.nvF,5.2,dt)}catch(e){ok=false}
  if(!ok){sidestep(b,dx/l*5.2,dz/l*5.2,dt);b.m.rotation.y=Math.atan2(-dx,-dz)}return 0};
window.NAVAL={navegar,agua,puntoAgua};
})();
