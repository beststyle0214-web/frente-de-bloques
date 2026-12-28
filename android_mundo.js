// ENTREGA ANDROID — culling espacial de vegetación del mundo.
// Indexa la vegetación en celdas para no recorrer miles de grupos en cada actualización.
// No elimina objetos ni modifica sus colisiones, posición, densidad o modelos.
(function(){
 'use strict';
 const R=window.ren,T=window.THREE;
 if(!R||!T||!window.FB_ANDROID_GFX||!window.FB_NAT_OBJECTS)return;
 const A=window.FB_ANDROID_GFX,baseDistance={entrada:132,medio:154,alto:172}[A.tier()]||154;
 const CELL=24,grid=new Map(),visible=new Set(),detailVisible=new Set();
 const detailDistance={entrada:96,medio:122,alto:146}[A.tier()]||122;
 let indexedCount=-1,detailCount=-1,last=0,eye=new T.Vector3(),lastCellX=NaN,lastCellZ=NaN,lastGovernor=-1;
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
   if(!g||!g.position)continue;
   const cx=Math.floor(g.position.x/CELL),cz=Math.floor(g.position.z/CELL),k=key(cx,cz);
   if(!grid.has(k))grid.set(k,[]);
   grid.get(k).push(g);
   // El primer estado visible se conserva para no interferir con objetos desactivados por el juego.
   if(g.userData.fbCullBaseVisible===undefined)g.userData.fbCullBaseVisible=g.visible;
   hide(g);
  }
  indexedCount=FB_NAT_OBJECTS.size;lastCellX=lastCellZ=NaN;
  // Los detalles pequeños del suelo (piedras/guijarros) están agrupados por celdas.
  // Se indexan una vez y se ocultan por distancia sin tocar colisiones ni otros decorados.
  detailVisible.clear();
  if(typeof DECOR!=='undefined')for(const m of DECOR){
   if(!m||!m.isMesh||m.userData.dc!==2)continue;
   if(m.userData.fbDetailBaseVisible===undefined)m.userData.fbDetailBaseVisible=m.visible;
   m.visible=false;
  }
  detailCount=typeof DECOR!=='undefined'?DECOR.length:0;
 }
 function update(now){
  if(document.hidden||!window.cam||!window.scene)return;
  if(now-last<350)return;last=now;
  if(indexedCount!==FB_NAT_OBJECTS.size||detailCount!==(typeof DECOR!=='undefined'?DECOR.length:0))index();
  cam.getWorldPosition(eye);
  const cx=Math.floor(eye.x/CELL),cz=Math.floor(eye.z/CELL);
  // Recalcular candidatos al cambiar de celda; evita escanear todo el mundo por fotograma.
  const governor=typeof dynScale==='number'?Math.max(.85,Math.min(1,dynScale)):1;
  if(cx===lastCellX&&cz===lastCellZ&&Math.abs(governor-lastGovernor)<.02)return;
  lastCellX=cx;lastCellZ=cz;lastGovernor=governor;
  const max=baseDistance*governor,restore=max+10,r=Math.ceil(restore/CELL)+1,next=new Set();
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
   else if(!g.userData.fbCullHidden)hide(g);
  }
  visible.clear();for(const g of next)visible.add(g);
  // Culling por distancia de las piedras agrupadas: usa la esfera del lote para
  // no calcular ni recorrer sus miles de vértices en cada actualización.
  const dmax=detailDistance*governor,drestore=dmax+12,nextDetails=new Set();
  if(typeof DECOR!=='undefined')for(const m of DECOR){
   if(!m||!m.isMesh||m.userData.dc!==2||!m.parent)continue;
   const bs=m.geometry&&m.geometry.boundingSphere;
   const radius=bs?bs.radius:0,cx=m.position.x+(bs?bs.center.x:0),cz=m.position.z+(bs?bs.center.z:0);
   const d=Math.hypot(cx-eye.x,cz-eye.z)-radius;
   if(d<=drestore)nextDetails.add(m);
  }
  for(const m of detailVisible)if(!nextDetails.has(m))m.visible=false;
  for(const m of nextDetails){
   const bs=m.geometry&&m.geometry.boundingSphere,radius=bs?bs.radius:0;
   const cx=m.position.x+(bs?bs.center.x:0),cz=m.position.z+(bs?bs.center.z:0);
   if(Math.hypot(cx-eye.x,cz-eye.z)-radius<dmax)m.visible=m.userData.fbDetailBaseVisible!==false;
   else if(m.visible)m.visible=false;
  }
  detailVisible.clear();for(const m of nextDetails)detailVisible.add(m);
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
 window.FB_ANDROID_WORLD={tier:A.tier(),vegetationDistance:baseDistance,cellSize:CELL};
})();
