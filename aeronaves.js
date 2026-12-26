// ENTREGA 134 — AVIONES Y HELICÓPTEROS DE SERIE en los mapas grandes (bosque, nieve, ciudad, alcatraz, sector 7B):
// 1 avión + 1 helicóptero por equipo, cerca de su base y mirando al centro. No salen en la mansión, ni en Zombis, ni si el mapa
// ya trae los suyos o desactiva vehículos. (El mapa de isla de serie ya los trae.) Los bots pilotean (pilotos.js).
(function(){
 const rv0=resetVehicles;resetVehicles=function(){let old=null;
  try{if(CM&&mode!=='zombis'&&!(CM.e&&CM.e.veh===false)&&!(CM.e&&CM.e.aire===false)&&!/mansi/i.test(CM.name||'')&&!(CM.v||[]).some(a=>a[0]==='heli'||a[0]==='avion')){
    const ex=[];
    for(const tm of[0,1]){const sp=(CM.sp&&(tm?CM.sp.b:CM.sp.a))||[[tm?82:-82,0]],bx=sp[0][0],bz=sp[0][1],L=Math.hypot(bx,bz)||1,
      ux=-bx/L,uz=-bz/L,px=-uz,pz=ux,r=Math.atan2(bx,bz);   // u = hacia el centro, p = lateral
     ex.push(['heli',tm,bx+ux*12+px*14,bz+uz*12+pz*14,r],['avion',tm,bx+ux*12-px*14,bz+uz*12-pz*14,r])}
    old=CM.v;CM.v=(CM.v||[]).concat(ex)}}catch(e){}
  try{return rv0.apply(this,arguments)}finally{if(old)CM.v=old}};
})();
