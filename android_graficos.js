// ENTREGA ANDROID — ajuste conservador de sombras y filtrado al hardware móvil.
// Se carga al final de index.html para que motor.js ya haya creado sun y shadows().
(function(){
 'use strict';
 const A=window.FB_ANDROID_GFX,T=window.THREE,R=typeof ren!=='undefined'?ren:null;
 if(!A||!T||!R||!R.shadowMap)return;
 const tier=A.tier(),limits={alto:1536,medio:1024,entrada:768};
 const sunRef=typeof sun!=='undefined'?sun:null;
 if(sunRef&&sunRef.shadow&&sunRef.shadow.mapSize){
  const n=limits[tier]||1024;
  sunRef.shadow.mapSize.set(n,n);
  sunRef.shadow.needsUpdate=true;
 }
 // Conserva la decisión del jugador sobre activar/desactivar sombras.
 // Solo establece filtrado PCF suave si el renderer ya tiene sombras habilitadas.
 if(R.shadowMap.enabled&&T.PCFSoftShadowMap!==undefined)R.shadowMap.type=T.PCFSoftShadowMap;
 window.FB_ANDROID_GFX_SHADOWS={tier,shadowMapSize:limits[tier]||1024};
})();
