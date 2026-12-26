// ENTREGA 127 — Oleadas: los bots aliados ya no se quedan juntos en un bulto.
// Cada aliado recibe su PROPIO puesto de guardia: una ventana distinta (por dentro de la mansión) y va allí a defenderla.
// Si tú das una orden a un bot, esa orden manda; cuando la termina, vuelve a tener un puesto.
(function(){
 let t=0,k0=0;
 function punto(w){for(const d of [7,5.5,4,2.5]){const x=w.x-w.nx*d,z=w.z-w.nz*d;if(nodeAt(x,0,z,8)>=0)return {x,z}}return {x:w.in.x,z:w.in.z}}
 function post(){const m=window.MANSION,O=window.OLE&&OLE.O;if(!m||!O)return [];
  return m.wins.filter(w=>O.salas.has(w.room)&&w.in)}
 function reparte(){if(window.NO_OB)return;
  const al=bots.filter(b=>b.t===0&&!b.down&&!b.veh&&!isZ(b.t));if(!al.length)return;
  const ws=post();if(!ws.length)return;
  // ordenadas por ángulo alrededor del centro para que los puestos queden bien separados entre sí
  const cx=ws.reduce((a,w)=>a+w.x,0)/ws.length,cz=ws.reduce((a,w)=>a+w.z,0)/ws.length;
  ws.sort((a,b)=>Math.atan2(a.z-cz,a.x-cx)-Math.atan2(b.z-cz,b.x-cx));
  al.forEach((b,i)=>{
   if(b.ord&&!b.ord.oleada)return;                      // orden del jugador: se respeta
   const w=ws[(Math.floor(i*ws.length/al.length)+k0)%ws.length];
   const ahora=performance.now();
   if(!b._oi){b._oi=1;const px=w.x-w.nx*3,pz=w.z-w.nz*3;if(false&&nodeAt(px,0,pz,8)>=0){b.m.position.x=px;b.m.position.z=pz;b.m.position.y=0}}   // al empezar, cada aliado aparece cerca de SU puesto (no todos en el mismo punto)
   if(b.ord&&b.ord.oleada===w.i&&b.ord.n===ws.length&&ahora-b.ord.t0<8000)return;   // ya está yendo a ese puesto (el mapa de rutas se renueva cada 8 s por si se abrieron puertas)
   const q=punto(w);b.ord={k:'ir',f:field([{x:q.x,y:0,z:q.z}]),hold:1,oleada:w.i,n:ws.length,t0:ahora}})}
 const uv=updateVehicles;updateVehicles=function(dt){const r=uv.apply(this,arguments);
  try{if(isHost&&playing&&phase==='juego'&&window.OLE&&OLE.on()){t+=dt;if(t>2){t=0;if((k0+=0)||true)reparte()}}}catch(e){}return r};
 // cada 40 s los puestos rotan un lugar (así no siempre defienden las mismas ventanas)
 setInterval(()=>{try{if(window.OLE&&OLE.on()&&playing){k0=(k0+1)%1000;for(const b of bots)if(b.ord&&b.ord.oleada!==undefined)b.ord=null}}catch(e){}},40000);
})();
