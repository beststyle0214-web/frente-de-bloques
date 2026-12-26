// ENTREGA 112: bots pilotos de helicóptero (patrullan sobre zonas enemigas, con artilleros a bordo)
(function(){
 const PIL={};
 function piloto(v,dt){
  const t=VTYPES[v.type];if(t.fly===2)return avion(v,dt);if(t.fly!==1||v.hp<=0||!CQ()||playersAboard(v))return;
  const d=v.bd=v.bd||{go:false,wait:6+Math.random()*10,life:0};
  if(!d.go){
   d.wait-=dt;if(d.wait>0||v.seats[0]!==null||v.y>.5)return;
   const b=bots.find(b=>!b.veh&&!b.down&&b.t===v.tm&&!isZ(b.t)&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+14);
   if(!b){d.wait=2;   // ENTREGA 137: nadie cerca → el soldado libre más próximo (hasta 150 m) corre hacia el avión
    if(bots.some(o=>o.ord&&o.ord.naval===v))return;
    let c=null,cd=150;for(const o of bots){if(o.veh||o.down||o.t!==v.tm||isZ(o.t)||o.ord||o.seen!=null)continue;const q=Math.hypot(o.m.position.x-v.x,o.m.position.z-v.z);if(q<cd){cd=q;c=o}}
    if(c){c.ord={naval:v};c.nvT=0}return}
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

 // ENTREGA 127 — AVIÓN CAZA con piloto bot: despega, vuela a una zona enemiga, la sobrevuela soltando bombas, vuelve a la base y aterriza.
 function avion(v,dt){const t=VTYPES[v.type];if(v.hp<=0||!CQ()||playersAboard(v))return;
  const d=v.bd=v.bd||{go:false,wait:3+Math.random()*5,life:0};
  if(!d.go){d.wait-=dt;if(d.wait>0||v.seats[0]!==null||v.y>floor(v.x,v.z,v.y,.35,1)+.6)return;
   const b=bots.find(b=>!b.veh&&!b.down&&b.t===v.tm&&!isZ(b.t)&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+16);
   if(!b){d.wait=2;   // ENTREGA 137: nadie cerca → el soldado libre más próximo (hasta 150 m) corre hacia el avión
    if(bots.some(o=>o.ord&&o.ord.naval===v))return;
    let c=null,cd=150;for(const o of bots){if(o.veh||o.down||o.t!==v.tm||isZ(o.t)||o.ord||o.seen!=null)continue;const q=Math.hypot(o.m.position.x-v.x,o.m.position.z-v.z);if(q<cd){cd=q;c=o}}
    if(c){c.ord={naval:v};c.nvT=0}return}
   const zs=zones.filter(z=>z.o!==v.tm&&z.x!==0);if(!zs.length){d.wait=10;return}
   d.tz=zs[(Math.random()*zs.length)|0];b.veh=true;v.seats[0]=b.id;d.go=true;d.life=0;d.land=false;d.lt=0;d.alt=30+Math.random()*10;d.bomb=3;d.nb=0;d.fin=0;return}
  d.life+=dt;
  if(typeof v.seats[0]!=='string'){d.go=false;d.wait=30;return}           // piloto muerto o echado
  const b=bots.find(b=>b.id===v.seats[0]);if(!b){d.go=false;return}
  const tz=d.tz;if(d.fin)d.fin+=dt;if(d.life>100||tz.o===v.tm||d.fin>10)d.land=true;
  let gas=0,turn=0,lift=0;
  const rumbo=(x,z,k)=>{const want=Math.atan2(-(x-v.x),-(z-v.z));let df=((want-v.r+9.4248)%6.2832)-3.1416;return -Math.max(-1,Math.min(1,df*k))};
  if(d.land){
   const bx=v.home?v.home[0]:(v.tm?-24:24),bz=v.home?v.home[1]:(v.tm?-101:101),dd=Math.hypot(bx-v.x,bz-v.z);d.lt+=dt;   // ENTREGA 134: aterriza en SU sitio de salida (antes: coordenadas fijas del mapa de isla)
   turn=rumbo(bx,bz,1.6);
   const aqui=true;   // al tocar tierra y parar, el piloto baja donde esté
   {const suelo=v.y<floor(v.x,v.z,v.y,.35,1)+.8,ta=Math.min(d.alt,Math.max(0,(dd-25)*.35));   // ENTREGA 134: senda de planeo: la altura baja según te acercas a la base; si se pasa, sigue bajando y toca tierra donde caiga
    gas=suelo?-1:(v.s>24?-.5:v.s<16?.6:0);lift=suelo?-.3:(v.y>ta+2?-.6:v.y<ta-2&&dd>60?.5:-.2);turn=rumbo(bx,bz,1.6)}
   if(aqui&&v.y<floor(v.x,v.z,v.y,.35,1)+.6&&Math.abs(v.s)<2){d.lt=0;
    const k=0,o=v.seats[k];if(typeof o==='string'){const q=bots.find(q=>q.id===o);v.seats[k]=null;if(q){q.veh=false;q.m.visible=true;q.m.userData.seated=false;q.m.position.set(v.x+t.w/2+1.4,v.y,v.z)}}
    d.go=false;d.wait=15+Math.random()*15;v.bdOff=1;return}
  }else{
   lift=v.y<d.alt?1:v.y>d.alt+5?-.5:0;turn=rumbo(tz.x,tz.z,1.6);gas=v.y>5?.9:.1;
   // bombardeo: al pasar cerca de la zona suelta una bomba cada pocos segundos
   d.bomb-=dt;const dist=Math.hypot(tz.x-v.x,tz.z-v.z);
   if(d.bomb<=0&&dist<42&&v.y>8&&(d.nb||0)<6){d.bomb=4+Math.random()*3;d.nb=(d.nb||0)+1;if(d.nb>=6)d.fin=dt;
    const g=[v.x,v.y-.4,v.z,-Math.sin(v.r)*v.s*.8,Math.min(0,v.vy),-Math.cos(v.r)*v.s*.8,'bomba',newUid(),v.tm,b.id,0];throwG(g,true);send({t:'granada',g})}}
  // seguridad: no se acerca al borde del mapa y esquiva lo que tenga delante (a 36 m/s hay que mirar lejos)
  if(!(d.land&&v.y<10)){
   if(Math.max(Math.abs(v.x),Math.abs(v.z))>WH-38){turn=rumbo(0,0,1.8);gas=Math.max(gas,.6)}
   const dir=new T.Vector3(-Math.sin(v.r),0,-Math.cos(v.r)),r0=wallDist(new T.Vector3(v.x,v.y+1,v.z),dir,75);
   if(r0<70&&v.y>6){d.av=d.av||(Math.random()<.5?1:-1);turn=d.av;lift=1;gas=Math.max(gas,.6)}else d.av=0}
  PIL.own=true;try{fly(v,dt,gas,turn,lift)}finally{PIL.own=false}
 }
 // el modelo normal de "sin piloto humano" no debe mover dos veces al helicóptero con piloto bot
 const f0=fly;
 fly=function(v,dt,g,tn,l){if(v.bd&&v.bd.go&&v.bd.tz&&VTYPES[v.type].fly>=1&&typeof v.seats[0]==='string'&&!PIL.own)return;return f0.apply(this,arguments)};
 const u0=updateVehicles;
 updateVehicles=function(dt){u0.apply(this,arguments);if(!isHost||!vehs.length)return;for(const v of vehs)try{piloto(v,dt)}catch(e){}};
 // artilleros: crew() ya dispara si v.bd.go es verdadero
 window.PILOTOS={PIL,piloto};
})();
