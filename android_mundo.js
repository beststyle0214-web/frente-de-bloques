// ENTREGA ANDROID — culling espacial de vegetación del mundo.
// Indexa la vegetación en celdas para no recorrer miles de grupos en cada actualización.
// No elimina objetos ni modifica sus colisiones, posición, densidad o modelos.
(function(){
 'use strict';
 const R=window.ren,T=window.THREE;
 // El editor 3D usa una cámara de vuelo y necesita inspeccionar el mapa completo.
 // No aplicar recorte de juego mientras el usuario coloca o edita objetos.
 if(typeof EDIT3D!=='undefined'&&EDIT3D)return;
 if(!R||!T||!window.FB_ANDROID_GFX||!window.FB_NAT_OBJECTS)return;
 const A=window.FB_ANDROID_GFX,baseDistance={entrada:132,medio:154,alto:172}[A.tier()]||154;
 const CELL=24,grid=new Map(),visible=new Set();
 let indexedCount=-1,last=0,eye=new T.Vector3(),lastCellX=NaN,lastCellZ=NaN,lastGovernor=-1,lastVeg=-1;
 const key=(x,z)=>x+','+z;
 function hide(g){
  if(g.userData.fbCullHidden)return;
  g.userData.fbCullBaseVisible=g.visible;
  g.userData.fbCullHidden=true;
  g.visible=false;
 }
 function show(g){
  if(!g.userData.fbCullHidden)return;
  g.visible=g.userData.fbCullBaseVisible!==false;
  g.userData.fbCullHidden=false;
 }
 function index(){
  grid.clear();visible.clear();
  for(const g of FB_NAT_OBJECTS){
   // Al cambiar/regenerar el mapa, elimina del registro los grupos que ya no pertenecen a la escena.
   if(!g||!g.parent){FB_NAT_OBJECTS.delete(g);continue}
   if(!g.position)continue;
   const cx=Math.floor(g.position.x/CELL),cz=Math.floor(g.position.z/CELL),k=key(cx,cz);
   if(!grid.has(k))grid.set(k,[]);
   grid.get(k).push(g);
   // Conservar el estado inicial evita reactivar objetos deshabilitados por el juego.
   if(g.userData.fbCullBaseVisible===undefined)g.userData.fbCullBaseVisible=g.visible;
   hide(g);
  }
  indexedCount=FB_NAT_OBJECTS.size;lastCellX=lastCellZ=NaN;
 }
 function update(now){
  if(document.hidden||!window.cam||!window.scene)return;
  // Si se activa el editor durante la sesión, restaurar la vegetación completa.
  if(typeof EDIT3D!=='undefined'&&EDIT3D){
   for(const g of FB_NAT_OBJECTS)if(g&&g.userData)show(g);
   visible.clear();lastCellX=lastCellZ=NaN;return;
  }
  if(now-last<350)return;last=now;
  if(indexedCount!==FB_NAT_OBJECTS.size)index();
  cam.getWorldPosition(eye);
  const cx=Math.floor(eye.x/CELL),cz=Math.floor(eye.z/CELL);
  // Recalcular candidatos al cambiar de celda o variar el gobernador de calidad.
  const governor=typeof dynScale==='number'?Math.max(.85,Math.min(1,dynScale)):1;
  // GOB.veg es el escalón de vegetación del gobernador Q0–Q5; dynScale
  // añade el ajuste fino de resolución sin sustituir ese escalón.
  const veg=window.GOB&&typeof GOB.veg==='number'?Math.max(0,Math.min(1,GOB.veg)):1;
  if(cx===lastCellX&&cz===lastCellZ&&Math.abs(governor-lastGovernor)<.02&&Math.abs(veg-lastVeg)<.01)return;
  lastCellX=cx;lastCellZ=cz;lastGovernor=governor;lastVeg=veg;
  const max=baseDistance*governor*veg,restore=max>0?max+10:0,r=Math.ceil(restore/CELL)+1,next=new Set();
  for(let x=cx-r;x<=cx+r;x++)for(let z=cz-r;z<=cz+r;z++){
   const bucket=grid.get(key(x,z));if(!bucket)continue;
   for(const g of bucket){
    if(!g||!g.parent)continue;
    const d=Math.hypot(g.position.x-eye.x,g.position.z-eye.z);
    if(d<=restore)next.add(g);
   }
  }
  for(const g of visible)if(!next.has(g))hide(g);
  for(const g of next){
   const d=Math.hypot(g.position.x-eye.x,g.position.z-eye.z);
   if(d<max)show(g);
   // En la franja max–restore se conserva el estado previo para evitar parpadeo.
  }
  visible.clear();for(const g of next)visible.add(g);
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
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=0;lastCellX=lastCellZ=NaN}});
 window.FB_ANDROID_WORLD={tier:A.tier(),vegetationDistance:baseDistance,cellSize:CELL,governorVegetation:true};
})();
