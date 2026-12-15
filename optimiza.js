// Optimización: streaming del mundo por zonas, oclusión (lo que está tapado no se dibuja) y niveles de detalle (LOD)
// Se puede apagar en Opciones > Gráficos ("Optimización avanzada").
const OPT={on:()=>S.opt.adv!==false&&!EDIT3D,ch:[],st:{vis:0,tot:0,occ:0,far:0,lodN:0,gpu:0},T:0,i:0,ent:[],entT:0};
(function(){
if(EDIT3D)return;
// ---------- 1. zonas del mundo ----------
const doorMesh=new Set(doors.map(d=>solid.get(d.bid)&&solid.get(d.bid).m));
for(const m of scene.children){if(!m.isMesh||m.material!==MAT||doorMesh.has(m)||!m.geometry||!m.geometry.attributes.position)continue;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();if(!g.boundingSphere)g.computeBoundingSphere();
 const bb=g.boundingBox,c=g.boundingSphere.center,q=m.position;OPT.ch.push({m,g,cx:c.x+q.x,cy:c.y+q.y,cz:c.z+q.z,r:g.boundingSphere.radius,x0:bb.min.x+q.x,x1:bb.max.x+q.x,z0:bb.min.z+q.z,z1:bb.max.z+q.z,y0:bb.min.y+q.y,y1:bb.max.y+q.y,far:false,occ:0,hid:false,since:0,inScene:true,gpu:true})}
OPT.st.tot=OPT.ch.length;
const eye=new T.Vector3(),pt=new T.Vector3();
function farLimit(){return(scene.fog?scene.fog.far:170)+8}
// qué tan lejos está (borde de la zona) de la cámara
function dist(c){return Math.max(0,Math.hypot(c.cx-eye.x,c.cz-eye.z)-Math.max(c.x1-c.x0,c.z1-c.z0)*.7)}
function setShow(c,on,t){if(c.hid===!on)return;c.hid=!on;c.m.visible=on;if(on)c.since=0;else c.since=t}
// ---------- 2. oclusión de zonas ----------
const SP=[];for(const h of[1,.55,.15])for(const a of[.5,.05,.95])for(const b of[.5,.05,.95])SP.push([a,b,h]);
// solo cuentan los obstáculos que están ANTES de la zona: las paredes de la propia zona nunca la ocultan
function entry(c,d){let t0=0,t1=1e9;const lo=[c.x0-1,c.y0-1,c.z0-1],hi=[c.x1+1,c.y1+1,c.z1+1],o=[eye.x,eye.y,eye.z],v=[d.x,d.y,d.z];for(let i=0;i<3;i++){if(Math.abs(v[i])<1e-8){if(o[i]<lo[i]||o[i]>hi[i])return -1;continue}let a=(lo[i]-o[i])/v[i],b=(hi[i]-o[i])/v[i];if(a>b){const q=a;a=b;b=q}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return -1}return t0}
function hiddenBehind(c){if(eye.x>c.x0-3&&eye.x<c.x1+3&&eye.z>c.z0-3&&eye.z<c.z1+3)return false;for(const[a,b,h]of SP){pt.set(c.x0+(c.x1-c.x0)*a,c.y0+(c.y1-c.y0)*h+.2,c.z0+(c.z1-c.z0)*b);const d=pt.clone().sub(eye),l=d.length();if(l<30)return false;d.divideScalar(l);const t=entry(c,d);if(t<0)continue;if(t<2||wallDist(eye,d,t-.4)===Infinity)return false}return true}
OPT.updateWorld=function(t,full){if(!OPT.on()){if(OPT._off!==1){OPT._off=1;for(const c of OPT.ch){c.m.visible=true;c.hid=false;if(!c.inScene){scene.add(c.m);c.inScene=true}}}return}OPT._off=0;
 cam.getWorldPosition(eye);const lim=farLimit(),ch=OPT.ch;let loads=0,vis=0,occ=0,far=0,gpu=0;
 for(const c of ch){const d=dist(c);const isFar=c.far?d>lim+10:d>lim;
  if(isFar!==c.far){c.far=isFar}
  if(c.far){far++;c.occ=0;if(!c.hid)setShow(c,false,t);
   // si lleva mucho tiempo lejos se libera la memoria de la tarjeta gráfica
   continue}
  if(!c.gpu){if(loads>=3&&!full)continue;loads++;c.gpu=true}
  // oclusión: se revisa por turnos para gastar poco
  if(c.hid&&c.occ<=0&&!c.far)setShow(c,true,t);if(!c.hid)vis++;if(c.hid&&c.occ>0)occ++;if(c.gpu)gpu++}
 OPT.st.vis=vis;OPT.st.far=far;OPT.st.occ=occ;OPT.st.gpu=gpu};
// la oclusión se calcula en pequeños grupos por fotograma
let oc=0;
OPT.occFrame=function(t){if(!OPT.on()||phase!=='juego'&&phase!=='menu')return;cam.getWorldPosition(eye);const ch=OPT.ch,N=ch.length;if(!N)return;const lim=farLimit();
 for(let k=0;k<10;k++){const c=ch[oc=(oc+1)%N];if(c.far)continue;const d=dist(c);if(d<45){c.occ=0;if(c.hid)setShow(c,true,t);continue}
  const h=hiddenBehind(c);if(h){c.occ=Math.min(3,c.occ+1);if(c.occ>=2&&!c.hid)setShow(c,false,t)}else{c.occ=0;if(c.hid&&!c.far)setShow(c,true,t)}}};
// ---------- 3. niveles de detalle de soldados y oclusión de personajes ----------
function proxy(g){if(g.userData.lodM||!(g.userData.legs||g.userData.k!==undefined))return;const u=g.userData,tc=u.team===1?0x4a4d52:0xa98c62,L=[['b',.5,.9,.3,0,1.2,0,tc],['b',.28,.3,.28,0,1.75,0,0xcaa07c],['b',.14,.8,.16,-.13,.4,0,tc],['b',.14,.8,.16,.13,.4,0,tc],['b',.1,.1,.6,.1,1.25,-.3,0x222]];
 const m=merged(L);m.visible=false;m.name='lod';m.raycast=()=>{};m.castShadow=m.receiveShadow=false;u.lodM=m;g.add(m)}
const so=soldier;soldier=function(){const g=so.apply(this,arguments);try{proxy(g)}catch(e){}return g};
function lodSet(g,far){const u=g.userData;if(!!u.far===far)return;u.far=far;for(const c of g.children){if(c===u.lodM)c.visible=far;else if(c.isMesh||c.isGroup)c.visible=!far}}
const an=animate;animate=function(m,dt,shot){const u=m.userData;if(u.far){u.fdt=(u.fdt||0)+(dt||0);if((u.fk=(u.fk||0)+1)%4)return;dt=u.fdt;u.fdt=0}return an.call(this,m,dt,shot)};
OPT.updateEntities=function(t){if(!OPT.on()){for(const g of OPT.ent)if(g.userData.far)lodSet(g,false),g.visible=true;return}
 cam.getWorldPosition(eye);if(t-OPT.entT>1500||!OPT.ent.length){OPT.entT=t;OPT.ent=scene.children.filter(o=>o.userData&&o.userData.lodM)}
 let n=0;for(const g of OPT.ent){const p=g.position,d=Math.hypot(p.x-eye.x,p.z-eye.z),u=g.userData;
  if(u.skipLod){continue}
  // los soldados lejanos usan un modelo muy simple
  lodSet(g,d>48);if(d>48)n++;
  // personajes detrás de paredes no se dibujan
  if(d>14&&g.parent===scene){const need=(u.occT||0)<=t;if(need){u.occT=t+160+Math.random()*120;const dx=p.z-eye.z,dz=-(p.x-eye.x),ll=Math.hypot(dx,dz)||1,sx=dx/ll*.35,sz=dz/ll*.35,V=[[0,1.6,0],[0,.9,0],[0,.25,0],[sx,.9,sz],[-sx,.9,-sz]];u.hid=!V.some(v=>sees(eye,pt.set(p.x+v[0],p.y+v[1],p.z+v[2])));}
   if(u.hid&&g.visible){g.userData._h=1;g.visible=false}else if(!u.hid&&u._h){g.visible=true;u._h=0}}
  else if(u._h){g.visible=true;u._h=0}}
 OPT.st.lodN=n};
// el soldado propio y los que se ven de cerca nunca se ocultan por oclusión; antes de la foto aérea todo vuelve a mostrarse
const sm=shootMap;shootMap=function(){const was=OPT.ch.map(c=>[c,c.hid,c.gpu]);for(const c of OPT.ch){c.m.visible=true;c.hid=false}const r=sm.apply(this,arguments);for(const[c,h]of was){if(h){c.m.visible=false;c.hid=true}}return r};
OPT.tick=function(t){OPT.T=t;if(t-(OPT._w||0)>220){OPT._w=t;OPT.updateWorld(t)}OPT.occFrame(t);OPT.updateEntities(t)};
// se engancha al ciclo de dibujo
const rr=ren.render.bind(ren);ren.render=function(s,c){if(s===scene&&c===cam&&!OPT._in){OPT._in=1;try{OPT.tick(performance.now())}catch(e){console.error(e)}OPT._in=0}return rr(s,c)};
if(S.opt.adv===undefined)S.opt.adv=true;
const dcl=decorCull;decorCull=function(){dcl.apply(this,arguments);for(const c of OPT.ch)if(c.hid)c.m.visible=false};
// opción en Ajustes
const op=options;options=function(){op.apply(this,arguments);if(optTab===0){const b=document.querySelector('#pcuerpo .cont');if(b){const h=el('h3','','Optimización avanzada (zonas, oclusión y detalle)',b);onoff(b,'Dibujar solo lo que se ve',"adv");b.insertBefore(b.lastChild,b.firstChild);b.insertBefore(b.lastChild,b.firstChild);}}};
$('bopciones').onclick=options;$('pausa').onclick=options;
})();
