// ENTREGA 107 — RECARGA DISTINTA POR TIPO DE ARMA
//  · Escopeta: mete las cartuchos UNO A UNO; puedes disparar en cualquier momento para interrumpir la recarga.
//  · Francotirador (precisión) y tirador designado: después de cada disparo monta el cerrojo (el arma gira y retrocede, con su sonido).
(function(){
 let SR=null;       // recarga de escopeta en curso {w,t}
 const T_CART=.5;   // segundos por cartucho
 const dr=doReload;
 doReload=function(){const g=guns[gi],antes=reload;dr.apply(this,arguments);
  try{if(!antes&&reload>0&&g&&g.cat===7&&ammo<g.mag){
    const faltan=Math.min(g.mag-ammo,gi===sideW?99:reserve);if(faltan<=0)return;
    SR={w:gi,t:.45};reload=faltan*T_CART+.45}}catch(e){}};
 const uv=updateVehicles;
 updateVehicles=function(dt){uv.apply(this,arguments);
  try{if(!SR)return;const g=guns[gi];
   if(!playing||gi!==SR.w||reload<=0||!g||down){SR=null;return}
   // interrumpir al disparar: se queda con los cartuchos que ya metió
   if(firing&&ammo>0){reload=0;SR=null;return}
   SR.t-=dt;
   if(SR.t<=0&&ammo<g.mag&&(reserve>0||gi===sideW)){SR.t=T_CART;ammo++;if(gi!==sideW)reserve--;try{sfx('magin')}catch(e){}
    gunMesh.rotation.x-=.05;gunMesh.position.y-=.015;
    if(ammo>=g.mag){reload=.25;try{sfx('pump')}catch(e){}SR=null}}
   else if(ammo>=g.mag||(reserve<=0&&gi!==sideW)){reload=Math.min(reload,.25);SR=null}
  }catch(e){SR=null}
  return};
 // cerrojo después de cada disparo
 const sh=shoot;
 shoot=function(){const a0=ammo,g=guns[gi];sh.apply(this,arguments);
  try{if(ammo<a0&&g&&(g.cat===5||(g.cat===4&&g.rate>=.35))&&ammo>0){const w=gi;
    setTimeout(()=>{if(gi!==w||reload>0)return;gunMesh.rotation.z+=.5;gunMesh.position.z+=.07;gunMesh.rotation.x-=.04;try{sfx('bolt')}catch(e){}},g.rate>.7?420:260)}}catch(e){}};
})();
