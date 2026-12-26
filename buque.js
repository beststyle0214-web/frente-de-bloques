// ENTREGA 127 — BUQUE DE GUERRA con cañón naval (127 mm). Solo en mapas con agua (Alcatraz...) y en "Crea tu mapa" → Vehículos → Buque.
//  · Asiento 1 (puente): conduce y DISPARA EL CAÑÓN (igual que el tanque: apuntas con el dedo y disparas; se ve el panel militar del cañón).
//  · Asientos 2 y 3 (cubierta): tiradores con fusil.
//  · Los bots lo tripulan como a las lanchas (naval.js lo conduce) y el bot del puente dispara el cañón a enemigos que ve a 40–150 m.
(function(){
 const T=THREE;
 VTYPES.buque={n:'Buque de guerra',hp:3600,max:6,acc:2,turn:.42,len:26,w:6,h:9,seats:[[0,5.6,3],[0,3.4,-10],[1.6,3.1,-2]],boat:1,cannon:1,gun:1,armor:0,bala:.12,expl:1.4,cam:[24,9]};
 const agua=()=>CM&&CM.e&&CM.e.wl!=null?CM.e.wl:null;
 const vm0=vehicleModel;vehicleModel=function(type,tm){if(type!=='buque')return vm0.apply(this,arguments);
  const g=new T.Group();g.rotation.order='YXZ';g.userData.veh=1;
  const M=c=>new T.MeshLambertMaterial({color:c}),gris=M(0x6f7782),oscuro=M(0x4a5058),claro=M(0x8b939c),eq=M(tm?0xc84a3a:0x3a78c8),neg=M(0x1d2024);
  const P=(w,h,d,m,x,y,z,pa)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);(pa||g).add(o);return o};
  P(6,3,21,gris,0,1.2,1.5);                         // casco
  P(4.4,3,6,gris,0,1.2,-12.2);P(2.6,3,4,gris,0,1.2,-15.6);   // proa que se afina
  P(6.1,.5,21,eq,0,2.5,1.5);P(3.6,.5,5,eq,0,2.5,-12.4);      // franja del color del equipo
  P(5.6,.3,24,oscuro,0,2.85,0);                     // cubierta
  P(4.2,3.4,7,claro,0,4.6,5);P(3.4,1.8,4,gris,0,7.1,5);P(3.6,.4,4.4,neg,0,8.1,5);  // puente de mando
  P(3,.9,.1,neg,0,7.2,2.98);                        // ventanas
  P(.3,5,.3,neg,0,10.4,5.5);P(2.6,.2,.8,neg,0,12.6,5.5);   // mástil y radar
  P(2,3,2,oscuro,0,4.6,10);                          // chimenea
  P(2,.3,3,gris,0,3.1,-10);P(1,1,1.4,oscuro,0,3.7,-10);     // montaje de la ametralladora
  P(.5,.5,.5,eq,0,12.9,5.5);
  // torreta del cañón (gira con v.turret)
  const tu=new T.Group();tu.position.set(0,3,-6);g.add(tu);
  P(3.4,1.1,3.8,gris,0,.6,0,tu);P(2.4,1.3,3.2,claro,0,1.6,-.2,tu);P(.5,.5,8,oscuro,0,1.7,-5.4,tu);P(.8,.8,1.2,neg,0,1.7,-9.5,tu);
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});
  scene.add(g);return{g,turret:tu,rotor:null,tail:null,bike:null}};
 // solo en agua
 const cp0=canPlace;canPlace=function(type,x,z,y,r,self){if(type!=='buque')return cp0.apply(this,arguments);const w=agua();if(w===null)return false;
  const t=VTYPES.buque;for(const[px,pz]of body(type,x,z,r)){if(Math.abs(px)>WH-4||Math.abs(pz)>WH-4)return false;if(floor(px,pz,w+3,.1,.1)>w-.8)return false}
  for(const o of vehs)if(o!==self&&o.hp>0&&Math.hypot(o.x-x,o.z-z)<10){const q=t.w/2+VTYPES[o.type].w/2;if(body(o.type,o.x,o.z,o.r).some(([a,b])=>body(type,x,z,r).some(([c,d])=>Math.hypot(a-c,b-d)<q*.95)))return false}return true};
 const sp0=spot;spot=function(type,x,z,r){return type==='buque'?[x,z]:sp0.apply(this,arguments)};
 // flota al nivel del agua con un balanceo suave y lento
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{const w=agua(),n=performance.now()/1000;
  for(const v of vehs){if(v.type!=='buque')continue;if(w===null){v.hp=0;v.g.visible=false;continue}
   if(v.hp>0){v.y=w-.45;v.vy=0;placeVeh(v);v.g.position.y=w-.5+Math.sin(n*.8+v.i)*.05;v.g.rotation.z=Math.sin(n*.6+v.i*2)*.012;v.g.rotation.x=Math.sin(n*.5+v.i)*.008}}
  if(isHost)for(const v of vehs)if(v.type==='buque'&&v.hp>0)cañonBot(v,dt)}catch(e){if(!window._bqe){window._bqe=1;console.error('buque',e)}}return r};
 // ---- el bot del puente dispara el cañón ----
 function cañonBot(v,dt){const b=typeof v.seats[0]==='string'?bots.find(b=>b.id===v.seats[0]):null;if(!b||b.down)return;
  const d=v.bc=v.bc||{cool:5,tgt:null,look:0};d.cool-=dt;d.look-=dt;
  const mz=new T.Vector3(v.x-Math.sin(v.tr)*8,v.y+5,v.z-Math.cos(v.tr)*8);
  if(d.look<=0){d.look=1.2;d.tgt=null;let bd=150;
   for(const a of everyone()){if(a.down||a.in||a.t===v.tm||isZ(a.t))continue;const q=a.p.distanceTo(mz);if(q<40||q>=bd)continue;
    const top=a.p.clone().setY(a.p.y+a.h);let libre=true;try{const dir=top.clone().sub(mz),L=dir.length();dir.normalize();libre=wallDist(mz,dir,L)>=L-4}catch(e){}if(libre){bd=q;d.tgt=a}}
   if(!d.tgt)for(const o of vehs){if(o===v||o.hp<=0||o.tm===v.tm||VTYPES[o.type].fly)continue;const q=Math.hypot(o.x-v.x,o.z-v.z);if(q>40&&q<bd){bd=q;d.tgt={p:new T.Vector3(o.x,o.y,o.z),h:1,id:'v'+o.i,veh:o}}}}
  if(!d.tgt)return;const p=d.tgt.p;const want=Math.atan2(v.x-p.x,v.z-p.z);let df=((want-v.tr+9.4248)%6.2832)-3.1416;v.tr+=Math.max(-1.1*dt,Math.min(1.1*dt,df));
  if(Math.abs(df)<.1&&d.cool<=0){d.cool=7+Math.random()*3;
   const e=new T.Vector3(p.x+(Math.random()-.5)*7,p.y,p.z+(Math.random()-.5)*7);   // la artillería no es exacta
   sfx('launch',new T.Vector3(v.x,v.y+4,v.z),2,.5);send({t:'tiro',q:0});spark(mz,0xffc040,16);
   explosion(e,'obus',{id:b.id,t:v.tm},false,true);send({t:'boom',k:'obus',x:e.x,y:e.y,z:e.z});send({t:'tirobot',i:b.id})}}
 // ---- en cada partida con agua nacen un buque por equipo (en mar abierto, mirando al centro) ----
 const rv0=resetVehicles;resetVehicles=function(){const w=agua();let old=null;
  if(CM&&w!==null&&mode!=='zombis'&&!(CM.e&&CM.e.veh===false)&&!(CM.v||[]).some(a=>a[0]==='buque')){
   const ex=[];const base=(CM.v||[]).filter(a=>a[0]==='lancha');
   for(const tm of[0,1]){const ref=base.find(a=>a[1]===tm)||[0,tm,tm?60:-60,tm?60:-60];let best=null,bd=1e9;
    for(let x=-WH+14;x<WH-14;x+=8)for(let z=-WH+14;z<WH-14;z+=8){const dd=Math.hypot(x-(ref[2]*1.5),z-(ref[3]*1.5));if(dd>=bd)continue;
     const r=Math.atan2(x,z);if(ex.some(a=>Math.hypot(a[2]-x,a[3]-z)<40))continue;try{if(canPlace('buque',x,z,w,r,null)){bd=dd;best=['buque',tm,x,z,r]}}catch(e){}}
    if(best)ex.push(best)}
   if(ex.length){old=CM.v;CM.v=(CM.v||[]).concat(ex)}}
  try{return rv0.apply(this,arguments)}finally{if(old)CM.v=old}};
 try{if(typeof EV!=='undefined')EV.buque='🚢'}catch(e){}
})();
