// ENTREGA 155 — VISOR 3D DEL ARMA. Se muestra en la pantalla "Armamento" (mejora de armas): el arma real en 3D con sus aditamentos.
// Se mueve con el dedo: arrastrar = girar en todas direcciones, pellizcar = acercar/alejar, doble toque = volver a la vista de lado.
// Usa su propio dibujante (WebGL) pequeño; se apaga solo cuando la pantalla se cierra.
(function(){
 let R=null,sc=null,ca=null,cv=null,pivot=null,raf=0,rad=1,len=1,zoom=1;
 const BASE=-Math.PI/2;                                   // de lado, con el cañón a la derecha
 const V={yaw:BASE,pit:.12,auto:true};const ptr=new Map();let d0=0,tapT=0;
 function init(){
  if(R&&!R.getContext().isContextLost())return;
  R=new T.WebGLRenderer({alpha:true,antialias:true});R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));cv=R.domElement;
  cv.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';
  sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x556677,1.35));const l=new T.DirectionalLight(0xffffff,.8);l.position.set(2,3,4);sc.add(l);
  ca=new T.PerspectiveCamera(28,1,.01,50);pivot=null;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});V.auto=false;d0=0;
   const n=performance.now();if(n-tapT<320&&ptr.size===1){V.yaw=BASE;V.pit=.12;zoom=1}tapT=n});
  cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;
   if(ptr.size===1){V.yaw+=(e.clientX-p.x)*.012;V.pit=Math.max(-1.3,Math.min(1.3,V.pit+(e.clientY-p.y)*.01))}
   else if(ptr.size===2){p.x=e.clientX;p.y=e.clientY;const q=[...ptr.values()],d=Math.hypot(q[0].x-q[1].x,q[0].y-q[1].y);if(d0)zoom=Math.max(.5,Math.min(2.6,zoom*d/d0));d0=d}
   p.x=e.clientX;p.y=e.clientY});
  const fin=e=>{ptr.delete(e.pointerId);d0=0};cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
  cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.5,Math.min(2.6,zoom*(e.deltaY<0?1.1:.9)))},{passive:false});
 }
 function loop(){
  raf=0;if(!cv||!cv.isConnected||!pivot)return;
  const h=cv.parentNode,w=Math.max(40,h.clientWidth),hh=Math.max(40,h.clientHeight);
  if(cv.width!==Math.round(w*R.getPixelRatio())||cv.height!==Math.round(hh*R.getPixelRatio())){R.setSize(w,hh,false);ca.aspect=w/hh;ca.updateProjectionMatrix()}
  if(V.auto)V.yaw+=.006;
  pivot.rotation.set(V.pit,V.yaw,0,'YXZ');
  const tf=Math.tan(ca.fov*Math.PI/360),d=Math.max(len/2*1.12/(tf*ca.aspect),rad*3.4)/zoom;   /* encuadre: cabe a lo ancho y no se corta al girar */ca.position.set(0,0,d);ca.lookAt(0,0,0);
  R.render(sc,ca);raf=requestAnimationFrame(loop)}
 // pone el arma i con aditamentos a dentro del contenedor host
 window.VISOR3D={mount(host,i,a){
  try{init();if(pivot){sc.remove(pivot);pivot=null}
   const m=gunModel(i,a||{}),bb=new T.Box3().setFromObject(m),c=bb.getCenter(new T.Vector3()),s=bb.getSize(new T.Vector3());
   m.position.sub(c);pivot=new T.Group();pivot.add(m);sc.add(pivot);rad=Math.max(s.length()/2,.05);len=Math.max(s.x,s.y,s.z,.1);
   host.innerHTML='';host.appendChild(cv);if(!raf)raf=requestAnimationFrame(loop);return true}catch(e){console.error('visor3d',e);return false}},
  reset(){V.yaw=BASE;V.pit=.12;zoom=1;V.auto=true}};
})();
