// ENTREGA 102 · Escaleras de bombero (garitas): se trepan con el joystick hacia adelante, con animación de manos y piernas.
// Cada escalera está en window.LADDERS = {x,z,nx,nz,y0,y1} (nx,nz = hacia dónde sale la escalera, alejándose de la estructura).
(function(){
const L=()=>window.LADDERS||[];
let C=null,fase=0;   // C = {l} mientras trepas
const vivo=()=>playing&&!down&&phase==='juego';
// ¿hay una escalera al alcance? (cerca de su base o de su borde superior)
function cerca(){for(const l of L()){const px=l.x+l.nx*.4,pz=l.z+l.nz*.4,d=Math.hypot(pos.x-px,pos.z-pz);
  if(d<1.05&&py<=l.y1+.3&&py>=l.y0-.3)return l;
  // arriba, pegado al borde: bajar por la escalera
  const ix=l.x-l.nx*.7,iz=l.z-l.nz*.7;if(Math.hypot(pos.x-ix,pos.z-iz)<1.3&&py>l.y1-.5)return l}return null}
function sube(l,desdeArriba){C={l,espera:!!desdeArriba};fase=0;vy=0;duck=prone=false;try{toggle('agacha',false);toggle('tirar',false);setAim(false);firing=false;setRunOff()}catch(e){}
 pos.x=l.x+l.nx*.4;pos.z=l.z+l.nz*.4;if(desdeArriba)py=l.y1-.1}
function baja(salto){const l=C.l;C=null;if(salto){pos.x+=l.nx*.8;pos.z+=l.nz*.8;vy=2.5}}
const st=stepPlayer;stepPlayer=function(dt){
 if(!C){try{if(vivo()&&!swimming&&!vault&&!(typeof mine_==='function'&&mine_())){const l=cerca();
   if(l){const mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0);
    // dirección de caminar en el mundo
    const dx=mx*Math.cos(yaw)+my*Math.sin(yaw),dz=my*Math.cos(yaw)-mx*Math.sin(yaw),m=Math.hypot(dx,dz);
    if(m>.5){const hacia=-(dx*l.nx+dz*l.nz)/m;   // >0: caminas hacia la escalera
     if(py<l.y1-.5&&hacia>.55)sube(l,false);
     else if(py>=l.y1-.5&&hacia<-.55)sube(l,true)}}}}catch(e){}
  if(!C)return st.apply(this,arguments)}
 // ---- trepando ----
 const l=C.l;if(!vivo()||swimming||(typeof mine_==='function'&&mine_())){C=null;return st.apply(this,arguments)}
 const my=jy+(keys.KeyS||0)-(keys.KeyW||0);if(C.espera&&Math.abs(my)<.25)C.espera=false;const v=C.espera?-1.8:-Math.max(-1,Math.min(1,my))*2.1;   // al bajar desde arriba, seguir empujando = seguir bajando   // adelante = subir
 pos.x=l.x+l.nx*.4;pos.z=l.z+l.nz*.4;vy=0;py+=v*dt;fase+=Math.abs(v)*dt*2.6;
 // mirar hacia la escalera (se puede girar un poco con el dedo)
 let objetivo=Math.atan2(l.nx,l.nz),dif=Math.atan2(Math.sin(objetivo-yaw),Math.cos(objetivo-yaw));yaw+=dif*Math.min(1,5*dt);
 if(py>=l.y1&&v>0){py=l.y1;pos.x=l.x-l.nx*1.0;pos.z=l.z-l.nz*1.0;C=null;try{say('Arriba')}catch(e){};return}
 if(py>l.y1)py=l.y1;const g=floor(pos.x,pos.z,py);if(py<=g+.02&&v<0){py=g;C=null;return}
 if(py<g)py=g;
};
// SALTAR en la escalera: te sueltas hacia atrás
{const jb=jumpButton;jumpButton=function(){if(C){baja(true);return}return jb.apply(this,arguments)}}
// la escalera ocupa las dos manos: no se dispara trepando
{const sh=shoot;shoot=function(){if(C){firing=false;return}return sh.apply(this,arguments)}}
// ---------- animación: tercera persona (yo, bots y otros) ----------
const huesos=(m,f,amp)=>{const g=n=>m.getObjectByName(n);
 const s=Math.sin(f);
 for(const [n,k] of [['upperR',1],['upperL',-1]]){const a=g(n);if(a)a.rotation.set(-2.5+k*s*.55,0,k*.12)}
 for(const n of ['foreR','foreL']){const a=g(n);if(a)a.rotation.set(-.4,0,0)}
 for(const [n,k] of [['thighR',1],['thighL',-1]]){const a=g(n);if(a)a.rotation.set(-.35-Math.max(0,-k*s)*.9,0,k*.05)}
 for(const n of ['shinR','shinL','calfR','calfL']){const a=g(n);if(a)a.rotation.set(.5,0,0)}};
function enEscalera(o){const p=o.m.position;for(const l of L()){const d=Math.hypot(p.x-(l.x+l.nx*.4),p.z-(l.z+l.nz*.4));if(d<.6&&p.y>l.y0+.5&&p.y<l.y1-.1){const g=floor(p.x,p.z,p.y);if(p.y-g>.6)return l}}return null}
// primera persona: dos manos que se turnan delante de la cámara
const piel=new THREE.MeshLambertMaterial({color:0xd9a679}),guante=new THREE.MeshLambertMaterial({color:0x2c3a2a});
// ENTREGA 127: manos con forma de mano (antebrazo con manga, muñeca, palma, 4 dedos y pulgar enrollados en el peldaño), no bloques sueltos
const manga=new THREE.MeshLambertMaterial({color:0x4a5a3a});
const caja=(w,h,d,m,x,y,z,pa,rx,rz,red)=>{const o=red?new THREE.Mesh(new THREE.SphereGeometry(.5,10,8),m):new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);if(red)o.scale.set(w*1.1,h*1.1,d*1.1);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;pa.add(o);return o};
function mano(lado){const g=new THREE.Group();
 caja(.075,.075,.34,manga,0,0,.27,g);                 // antebrazo (manga)
 caja(.085,.085,.05,manga,0,0,.1,g);                  // puño de la manga
 caja(.062,.05,.06,piel,0,0,.06,g);                   // muñeca
 caja(.095,.045,.1,guante,0,.004,-.005,g,0,0,1);            // palma con guante
 for(let k=0;k<4;k++){const x=-.036+k*.024;            // 4 dedos: primero hacia delante y luego doblados sobre el peldaño
  caja(.021,.026,.05,guante,x,.012,-.075,g,.15,0,1);caja(.02,.024,.04,guante,x,-.018,-.1,g,1.1,0,1)}
 caja(.03,.03,.06,guante,lado*.058,-.008,-.03,g,0,lado*.5,1);   // pulgar
 g.visible=false;cam.add(g);return g}
const manos=[mano(-1),mano(1)];
const or=ren.render;ren.render=function(){try{
  const t=fase;
  manos.forEach((g,i)=>{g.visible=!!C&&!third;if(C&&!third){const s=Math.sin(t+i*Math.PI);g.position.set((i?1:-1)*.2,-.26+s*.13,-.5);g.rotation.set(.55+s*.15,(i?-1:1)*.12,0)}});
  if(C&&typeof gunMesh!=='undefined')gunMesh.visible=false;
 }catch(e){}return or.apply(this,arguments)};
// el esqueleto se sincroniza dentro de soldados.js: ahí se llama a POSE_EXTRA justo antes de copiar los huesos
window.POSE_EXTRA=function(m){try{if(typeof me3!=='undefined'&&m===me3&&C){huesos(m,fase,1);return}const l=enEscalera({m});if(l){const u=m.userData;u.lad=(u.lad||0)+.12;huesos(m,u.lad,1)}}catch(e){}};
window.ESCALERAS={manos,huesos,cerca,sube,estado:()=>!!C};
})();
