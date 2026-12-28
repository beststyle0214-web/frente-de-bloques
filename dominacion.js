// ENTREGA 151 — MODO DOMINACIÓN: como el Rey de la colina, pero la única zona activa CAMBIA DE SITIO cada 60 s
// (salta entre las posiciones A, B y C del mapa). Aviso 6 s antes. Al moverse la zona vuelve a quedar sin dueño.
// El anfitrión decide y avisa a los demás con el mensaje 't:domz'.
(function(){
 const PERIODO=60,AVISO=6;let t=PERIODO,spots=null,cur=0,avisado=false;
 window.DOMI={get t(){return t},get spots(){return spots}};const mueve=(z,x,zz)=>{const dx=x-z.x,dz=zz-z.z;z.x=x;z.z=zz;try{z.y=cmHeight?cmHeight(x,zz):z.y}catch(e){}
  const gy=z.y;z.m.position.set(x,gy+.03,zz);z.pole.position.x+=dx;z.pole.position.z+=dz;z.flag.position.x+=dx;z.flag.position.z+=dz;z.pole.position.y=gy+3.5;z.flag.position.y=gy+6.5;z.p=0;z.o=-1;try{mapDirty=true}catch(e){}};
 NETX.on('domz',m=>{if(mode!=='domina'||!zones||!zones[1])return;mueve(zones[1],m.x,m.z);say('¡La zona se movió!')});
 const nm=newMatch;newMatch=function(){const r=nm.apply(this,arguments);try{if(mode==='domina'&&zones&&zones.length>=2){spots=zones.map(z=>[z.x,z.z]);cur=1;t=PERIODO;avisado=false}}catch(e){}return r};
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);
  try{if(mode!=='domina'||!playing||phase!=='juego'||!spots||!zones||zones.length<2)return;t-=dt;
   if(!avisado&&t<=AVISO){avisado=true;say('La zona se mueve en '+AVISO+' s')}
   if(t<=0){t=PERIODO;avisado=false;if(!isHost)return;cur=(cur+1)%spots.length;const p=spots[cur];mueve(zones[1],p[0],p[1]);try{send({t:'domz',x:p[0],z:p[1]})}catch(e){}say('¡La zona se movió!')}}catch(e){}};
})();
