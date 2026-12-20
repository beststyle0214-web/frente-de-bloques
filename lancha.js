// ENTREGA 94 — Lancha patrullera (modelo "PTF Armada Chilena"): vehículo que navega SOLO sobre agua.
// Aparece en los mapas con agua (Alcatraz, Mini Royale) y en "Crea tu mapa" → Vehículos → Lancha (si el mapa tiene agua).
// Se maneja como los demás vehículos (palanca = rumbo y gas). No puede subir a la orilla ni a tierra.
(function(){
 const T=THREE;
 VTYPES.lancha={n:'Lancha patrullera',hp:900,max:17,acc:6,turn:1.05,len:7,w:1.7,h:2.2,seats:[[0,.75,.5],[0,1,-2.4],[0,.75,1.7],[0,.75,2.6]],boat:1,gun:1,bala:.4,expl:1.3,cam:[11,4.2]};
 const agua=()=>CM&&CM.e&&CM.e.wl!=null?CM.e.wl:null;
 // modelo: se rellena cuando el .json terminó de cargar
 const vm0=vehicleModel;vehicleModel=function(type,tm){if(type!=='lancha')return vm0.apply(this,arguments);
  const g=new T.Group();g.rotation.order='YXZ';g.userData.veh=1;let ok=false;
  const poner=()=>{if(ok)return true;const m=window.GLBM&&GLBM.make('lancha',{w:7});if(!m)return false;ok=true;m.rotation.y=Math.PI/2;
   // un detalle de equipo: la franja de los costados toma el color del equipo
   g.add(m);return true};
  if(!poner()){let n=0;const t=setInterval(()=>{if(poner()||++n>200)clearInterval(t)},300)}
  scene.add(g);return{g,turret:null,rotor:null,tail:null,bike:null}};
 // la lancha solo avanza por agua: el fondo debe quedar por debajo de la superficie
 const cp0=canPlace;canPlace=function(type,x,z,y,r,self){if(type!=='lancha')return cp0.apply(this,arguments);const w=agua();if(w===null)return false;
  const t=VTYPES.lancha;for(const[px,pz]of body(type,x,z,r)){if(Math.abs(px)>WH-1||Math.abs(pz)>WH-1)return false;if(floor(px,pz,w+3,.1,.1)>w-.25)return false}
  for(const o of vehs)if(o!==self&&o.hp>0&&Math.hypot(o.x-x,o.z-z)<8){const q=t.w/2+VTYPES[o.type].w/2;if(body(o.type,o.x,o.z,o.r).some(([a,b])=>body(type,x,z,r).some(([c,d])=>Math.hypot(a-c,b-d)<q*.95)))return false}return true};
 const sp0=spot;spot=function(type,x,z,r){return type==='lancha'?[x,z]:sp0.apply(this,arguments)};
 const bd0=botDrive;botDrive=function(v,dt){if(VTYPES[v.type].boat)return;return bd0.apply(this,arguments)};
 // superficie: la lancha flota al nivel del agua y cabecea un poco
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{const w=agua(),n=performance.now()/1000;
  for(const v of vehs){if(v.type!=='lancha')continue;
   if(w===null){v.hp=0;v.g.visible=false;continue}   // mapa sin agua: no hay lancha
   if(v.hp>0){v.y=w+.05;v.vy=0;placeVeh(v);v.g.position.y=w+.02+Math.sin(n*1.6+v.i)*.04;v.g.rotation.z=Math.sin(n*1.2+v.i*2)*.025-Math.min(.12,Math.abs(v.s)/VTYPES.lancha.max*.08);v.g.rotation.x=Math.sin(n*1.1+v.i)*.012}}}catch(e){}return r};
 // la lancha no cuenta como "tierra" ni se hunde en el fondo: se pone al nivel del agua al crearse
})();
try{if(typeof EV!=='undefined')EV.lancha='🚤'}catch(e){}
{const vt0=window.vehThumb;if(vt0)window.vehThumb=function(type){if(type==='lancha'&&!(window.GLBM&&GLBM.listo('lancha')))return null;return vt0.apply(this,arguments)}}
