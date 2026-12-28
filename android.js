// ENTREGA ANDROID — perfil de renderizado adaptativo para móviles.
// No sustituye el gobernador existente: limita el coste de píxeles y sigue dynScale/Q0-Q5.
// Mantiene el tamaño CSS del canvas y respeta los ajustes manuales del jugador.
(function(){
 'use strict';
 if(!window.THREE||typeof ren==='undefined'||!ren.setPixelRatio||!ren.setSize)return;
 const mobile=('ontouchstart' in window)||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent||'');
 if(!mobile)return;
 const rawMem=Number(navigator.deviceMemory),memKnown=Number.isFinite(rawMem)&&rawMem>0;
 const mem=memKnown?rawMem:0,cores=Number(navigator.hardwareConcurrency)||4;
 const maxTexture=Number(ren.capabilities.maxTextureSize)||0;
 // WebView puede ocultar deviceMemory por privacidad: en ese caso se estima
 // con núcleos y límite real de textura para no clasificar todos como entrada.
 let tier=memKnown?(mem>=8&&cores>=8?'alto':mem>=4&&cores>=6?'medio':'entrada')
  :(cores>=8&&maxTexture>=8192?'alto':cores>=6&&maxTexture>=4096?'medio':'entrada');
 // El límite de píxeles evita renderizar a DPR nativo extremo en pantallas pequeñas.
 const caps={alto:{dpr:1.5,pixels:2300000},medio:{dpr:1.25,pixels:1650000},entrada:{dpr:1,pixels:1050000}};
 const cap=caps[tier];let applied=-1,lastW=0,lastH=0;
 function scale(){
  const w=Math.max(1,innerWidth||1),h=Math.max(1,innerHeight||1);
  const native=Math.min(Number(devicePixelRatio)||1,cap.dpr);
  const pixelCap=Math.sqrt(cap.pixels/(w*h));
  const governor=typeof dynScale==='number'?Math.max(.5,Math.min(1,dynScale)):1;
  return Math.max(.5,Math.min(native,pixelCap,cap.dpr)*governor);
 }
 function apply(force){
  const dpr=scale(),w=innerWidth||1,h=innerHeight||1;
  if(!force&&Math.abs(dpr-applied)<.025&&w===lastW&&h===lastH)return;
  applied=dpr;lastW=w;lastH=h;
  try{ren.setPixelRatio(dpr);ren.setSize(w,h,false)}catch(e){}
 }
 const oldRender=ren.render.bind(ren);
 ren.render=function(){
  const q=window.GOB?GOB.nivel:0;
  const ds=typeof dynScale==='number'?dynScale:1;
  if(q!==this.__fbQ||Math.abs(ds-(this.__fbScale||1))>.015||innerWidth!==lastW||innerHeight!==lastH){
   this.__fbQ=q;this.__fbScale=ds;apply(true);
  }
  return oldRender.apply(this,arguments);
 };
 addEventListener('resize',()=>apply(true),{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)apply(true)});
 apply(true);
 window.FB_ANDROID_GFX={tier:()=>tier,limits:()=>({dpr:cap.dpr,pixels:cap.pixels}),refresh:()=>apply(true)};
})();
