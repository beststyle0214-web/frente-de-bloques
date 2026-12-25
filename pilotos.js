// ENTREGA 112: bots pilotos de helicóptero (patrullan sobre zonas enemigas, con artilleros a bordo)
(function(){
 const PIL={};
 function piloto(v,dt){
  const t=VTYPES[v.type];if(t.fly!==1||v.hp<=0||!CQ()||playersAboard(v))return;
  const d=v.bd=v.bd||{go:false,wait:6+Math.random()*10,life:0};
  if(!d.go){
   d.wait-=dt;if(d.wait>0||v.seats[0]!==null||v.y>.5)return;
   const b=bots.find(b=>!b.veh&&!b.down&&b.t===v.tm&&!isZ(b.t)&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+14);
   if(!b){d.wait=4;return}
   const zs=zones.filter(z=>z.o!==v.tm&&z.x!==0);if(!zs.length){d.wait=10;return}
   d.tz=zs[(Math.random()*zs.length)|0];b.veh=true;v.seats[0]=b.id;d.go=true;d.life=0;d.land=false;d.lt=0;d.alt=0;
   for(let k=1;k<v.seats.length&&k<3;k++){const c=bots.find(c=>!c.veh&&!c.down&&c.t===v.tm&&!isZ(c.t)&&Math.hypot(c.m.position.x-v.x,c.m.position.z-v.z)<t.len/2+14);if(c){c.veh=true;v.seats[k]=c.id}}
   return}
  d.life+=dt;
  if(typeof v.seats[0]!=='string'){d.go=false;d.wait=20;return}// piloto muerto o echado
  const tz=d.tz,dist=Math.hypot(tz.x-v.x,tz.z-v.z);
  if(d.life>110||tz.o===v.tm)d.land=true;
  let gas=0,turn=0,lift=0;
  if(d.land){
   // regresa cerca de su base y aterriza
   const bx=v.tm?-20:20,bz=v.tm?-108:108,dd=Math.hypot(bx-v.x,bz-v.z);
   const want=Math.atan2(-(bx-v.x),-(bz-v.z));let df=((want-v.r+9.4248)%6.2832)-3.1416;turn=-Math.max(-1,Math.min(1,df*1.6));
   d.lt=(d.lt||0)+dt;const aqui=dd<14||d.lt>18;gas=aqui?0:dd>18?.8:.2;lift=aqui?-.7:(v.y<d.alt?.5:0);
   if(aqui&&v.y<floor(v.x,v.z,v.y,.35,1)+.6&&Math.abs(v.s)<1.5){d.lt=0;// aterrizado: bajan todos
    for(let k=0;k<v.seats.length;k++){const o=v.seats[k];if(typeof o==='string'){const b=bots.find(b=>b.id===o);v.seats[k]=null;if(b){b.veh=false;b.m.visible=true;b.m.userData.seated=false;b.m.position.set(v.x+t.w/2+1.2+k*.8,v.y,v.z+(k-1)*.8)}}}
    d.go=false;d.wait=25+Math.random()*25;v.bdOff=1;return}
  }else{
   // sube a 16 m, vuela a la zona enemiga y la rodea en círculos
   lift=v.y<(d.alt||(d.alt=18+Math.random()*10))?1:v.y>d.alt+4?-.5:0;
   if(dist>30){const want=Math.atan2(-(tz.x-v.x),-(tz.z-v.z));let df=((want-v.r+9.4248)%6.2832)-3.1416;turn=-Math.max(-1,Math.min(1,df*1.6));gas=v.y>8?.9:.1}
   else{turn=.45;gas=.35}
  }
  // esquiva edificios: si hay pared delante a la altura del helicóptero, frena y sube
  {const dir=new T.Vector3(-Math.sin(v.r),0,-Math.cos(v.r)),r0=wallDist(new T.Vector3(v.x,v.y+1,v.z),dir,16);if(r0<15&&v.y<45){gas=Math.min(gas,.05);lift=1;d.sube=1.5}}
  if(d.sube>0&&v.y<45){d.sube-=dt;lift=Math.max(lift,.8);gas=Math.min(gas,.2)}
  // piloto automático: reutiliza la física normal del helicóptero
  PIL.own=true;try{fly(v,dt,gas,turn,lift)}finally{PIL.own=false}
 }
 // el modelo normal de "sin piloto humano" no debe mover dos veces al helicóptero con piloto bot
 const f0=fly;
 fly=function(v,dt,g,tn,l){if(v.bd&&v.bd.go&&v.bd.tz&&VTYPES[v.type].fly===1&&typeof v.seats[0]==='string'&&!PIL.own)return;return f0.apply(this,arguments)};
 const u0=updateVehicles;
 updateVehicles=function(dt){u0.apply(this,arguments);if(!isHost||!vehs.length)return;for(const v of vehs)try{piloto(v,dt)}catch(e){}};
 // artilleros: crew() ya dispara si v.bd.go es verdadero
 window.PILOTOS={PIL,piloto};
})();
