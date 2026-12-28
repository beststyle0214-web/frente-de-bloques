// ENTREGA ANDROID — distancia de dibujado para vegetación del mundo.
// Se ejecuta después del gobernador y del optimizador existentes; no modifica densidad ni colocación.
(function(){
 'use strict';
 const R=window.ren,T=window.THREE;
 if(!R||!T||!window.FB_ANDROID_GFX||!window.FB_NAT_OBJECTS)return;
 const A=window.FB_ANDROID_GFX,limits={entrada:132,medio:154,alto:172};
 let last=0,eye=new T.Vector3();
 const base=limits[A.tier()]||154;
 function update(now){
  if(document.hidden||!window.cam||!window.scene)return;
  if(now-last<250)return;last=now;
  cam.getWorldPosition(eye);
  const fog=scene.fog&&Number.isFinite(scene.fog.far)?scene.fog.far:170;
  const max=Math.min(base,fog),restore=max+9;
  for(const g of FB_NAT_OBJECTS){
   if(!g||!g.parent)continue;
   const d=Math.hypot(g.position.x-eye.x,g.position.z-eye.z);
   if(g.visible&&d>restore)g.visible=false;
   else if(!g.visible&&d<max)g.visible=true;
  }
 }
 const old=R.render.bind(R);
 R.render=function(){
  if(arguments[0]===scene&&!this.__fbVegUpdating){
   this.__fbVegUpdating=true;
   try{update(performance.now())}catch(e){}
   this.__fbVegUpdating=false;
  }
  return old.apply(this,arguments);
 };
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)last=0});
 window.FB_ANDROID_WORLD={tier:A.tier(),vegetationDistance:base};
})();
