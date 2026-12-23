// Editor 3D (como los motores de juegos): vuela por el mapa, toca para colocar, selecciona, mueve, gira, copia y borra objetos y casas.
(()=>{if(typeof EDIT3D==='undefined'||!EDIT3D)return;
const E={mode:'put',cur:{t:'o',k:Object.keys(ASSETS)[0]},sel:null,ents:[],undo:[],fine:true,fast:false,dirty:false};
document.body.classList.add('e3');
const st=document.createElement('style');st.textContent='body.e3>*:not(canvas):not(#e3ui){display:none!important}#e3ui{position:fixed;inset:0;pointer-events:none;font-family:sans-serif;color:#fff;z-index:60;user-select:none;-webkit-user-select:none}#e3ui button{pointer-events:auto;touch-action:none;border:1px solid #fff4;border-radius:10px;background:#16222eee;color:#fff;font-size:15px;padding:4px 8px;min-width:40px;height:38px}#e3ui button.on{background:#2f7d52}#e3ui .bar{position:absolute;display:flex;gap:4px;flex-wrap:wrap;pointer-events:none}#e3ui .sheet{position:absolute;left:0;right:0;bottom:0;height:46%;background:#0b1620f2;overflow:auto;pointer-events:auto;padding:6px;display:none;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:4px;align-content:start}#e3ui .sheet button{height:auto;min-height:44px;font-size:11px;white-space:normal}#e3ui .lbl{background:#000a;padding:3px 8px;border-radius:8px;font-size:12px}';document.head.appendChild(st);
const ui=document.createElement('div');ui.id='e3ui';document.body.appendChild(ui);
const bar=(css)=>{const d=document.createElement('div');d.className='bar';d.style.cssText=css;ui.appendChild(d);return d};
const btn=(par,txt,fn,hold)=>{const b=document.createElement('button');b.innerHTML=txt;if(hold){const on=e=>{e.preventDefault();hold(true)},off=e=>{e.preventDefault();hold(false)};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off)}else b.onclick=fn;par.appendChild(b);return b};
const say=(t)=>{lbl.textContent=t;clearTimeout(say.t);say.t=setTimeout(()=>lbl.textContent=E.sel?'Seleccionado: '+nameOf(E.sel):'',2500)};
const nameOf=e=>e.kind==='b'?'Casa '+e.ref[2]+'×'+e.ref[3]+' ('+e.ref[4]+' piso'+(e.ref[4]>1?'s':'')+')':(ASSETS[e.ref[0]]?.label||e.ref[0]);
// ---- escena ----
const C={x:0,y:50,z:80,yaw:0,pitch:-.55};cam.far=700;cam.updateProjectionMatrix();scene.fog.near=200;scene.fog.far=600;
ren.setAnimationLoop(null);cam.children.forEach(c=>c.visible=false);
const hl=new T.Box3Helper(new T.Box3(),0xffd34d);hl.visible=false;scene.add(hl);
// marcadores de zonas y apariciones
{const mk=(x,z,c,h=16)=>{const m=new T.Mesh(new T.CylinderGeometry(.5,.5,h,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.7}));m.position.set(x,cmHeight(x,z)+h/2,z);scene.add(m)};
 (CM.z||[]).forEach(([x,z],i)=>mk(x,z,[0xffd34d,0xffffff,0xffa040][i%3],22));for(const[k,c]of[['a',0x3a78ff],['b',0xff4a3a],['s',0x4ad060],['z',0xb45cff]])for(const[x,z]of(CM.sp&&CM.sp[k])||[])mk(x,z,c,10)}
// ---- entidades ----
function merge(e,kids){const keep=[],byMat=[];for(const m of kids){if(m.isMesh&&m.material===MAT&&m.geometry&&m.geometry.attributes.position&&m.geometry.attributes.color&&m.geometry.attributes.normal&&m.visible)byMat.push(m);else keep.push(m)}
 if(byMat.length){let n=0;const gs=byMat.map(m=>{m.updateMatrixWorld(true);const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;n+=g.attributes.position.count;return[m,g]});const P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=new Float32Array(n*3);let at=0;const v=new T.Vector3(),nm=new T.Matrix3();
  for(const[m,g]of gs){nm.getNormalMatrix(m.matrixWorld);const p=g.attributes.position,q=g.attributes.normal,c=g.attributes.color;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);P[at*3]=v.x;P[at*3+1]=v.y;P[at*3+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[at*3]=v.x;N[at*3+1]=v.y;N[at*3+2]=v.z;Cc[at*3]=c.getX(i);Cc[at*3+1]=c.getY(i);Cc[at*3+2]=c.getZ(i);at++}scene.remove(m);if(m.geometry!==g)g.dispose();m.geometry.dispose()}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(Cc,3));g.computeBoundingSphere();g.computeBoundingBox();const mm=new T.Mesh(g,MAT);mm.userData.own=1;scene.add(mm);keep.push(mm)}
 e.m=keep}
function build(e){const c0=scene.children.length,w0=walls.length,x0=EXTRA.length;
 if(e.kind==='b'){const[x,z,w,d,f,s,t]=e.ref;lifted(cmHeight(x,z),()=>house(x,z,w,d,f,s,t))}else{const[k,x,z,r]=e.ref,a=ASSETS[k];if(a)lifted(cmHeight(x,z),()=>a.make(x,z,r||0))}
 e.w=walls.slice(w0);const kids=scene.children.slice(c0).filter(m=>m!==hl);const ex=EXTRA.splice(x0);
 for(const q of ex){const pm=propModel(q.k,q.r);pm.position.set(q.x,cmHeight(q.x,q.z),q.z);kids.push(pm)}
 merge(e,kids);for(const m of e.m)m.userData.e3=e}
function unbuild(e){for(const m of e.m||[]){scene.remove(m);if(m.userData.own&&m.geometry)m.geometry.dispose()}for(const w of e.w||[]){const i=walls.indexOf(w);if(i>=0)walls.splice(i,1);if(w.m)scene.remove(w.m)}e.m=[];e.w=[]}
function rebuild(e){unbuild(e);build(e);box()}
function box(){if(!E.sel){hl.visible=false;return}const b=new T.Box3();for(const m of E.sel.m||[]){if(m.isMesh&&m.geometry){m.geometry.computeBoundingBox();const g=m.geometry.boundingBox.clone();g.applyMatrix4(m.matrixWorld);b.union(g)}else b.expandByObject(m)}if(b.isEmpty()){hl.visible=false;return}hl.box.copy(b);hl.visible=true}
function select(e){E.sel=e;box();lbl.textContent=e?'Seleccionado: '+nameOf(e):'';pad.style.display=e?'flex':'none'}
function addEnt(kind,ref,arr){const e={kind,ref,m:[],w:[]};arr.push(ref);build(e);E.ents.push(e);E.dirty=true;return e}
function delEnt(e){unbuild(e);const arr=e.kind==='b'?CM.b:CM.o,i=arr.indexOf(e.ref);if(i>=0)arr.splice(i,1);const j=E.ents.indexOf(e);if(j>=0)E.ents.splice(j,1);E.dirty=true}
CM.o=CM.o||[];CM.b=CM.b||[];
for(const r of CM.b)E.ents.push({kind:'b',ref:r,m:[],w:[]});for(const r of CM.o)if(ASSETS[r[0]])E.ents.push({kind:'o',ref:r,m:[],w:[]});
// ---- interfaz ----
const top=bar('left:6px;top:6px;right:6px');const lbl=document.createElement('div');lbl.className='lbl';lbl.style.cssText='position:absolute;left:50%;top:50px;transform:translateX(-50%);pointer-events:none';ui.appendChild(lbl);
const bPut=btn(top,'📍 Colocar',()=>{E.mode='put';sync()}),bSel=btn(top,'👆 Seleccionar',()=>{E.mode='sel';sync()});
btn(top,'📦 Objetos',()=>{sheet.style.display=sheet.style.display==='grid'?'none':'grid'});
btn(top,'↩️ Deshacer',()=>{const u=E.undo.pop();if(u){u();say('Deshecho')}else say('Nada que deshacer')});
btn(top,'💾 Guardar',()=>save().then(()=>say('Guardado ✔')));btn(top,'▶️ Jugar',()=>save().then(()=>location.href=location.pathname+'?mapa='+CM.id));
btn(top,'🗺️ Editor 2D',()=>save().then(()=>location.href=location.pathname+'?mapa='+CM.id+'&edit2d=1'));
function sync(){bPut.classList.toggle('on',E.mode==='put');bSel.classList.toggle('on',E.mode==='sel')}
const sheet=document.createElement('div');sheet.className='sheet';ui.appendChild(sheet);
const HOUSES=[['Casa pequeña 8×8',8,8,1],['Casa 10×12 (2 pisos)',10,12,2],['Casa grande 12×12 (2 pisos)',12,12,2],['Casa 8×10 (1 piso)',8,10,1],['Bloque 12×14 (3 pisos)',12,14,3],['Almacén 18×10 (1 piso)',18,10,1],['Torre 10×10 (4 pisos)',10,10,4]];
for(const[n,w,d,f]of HOUSES){const b=btn(sheet,'🏠 '+n,()=>{E.cur={t:'b',w,d,f};sheet.style.display='none';E.mode='put';sync();say('Toca el suelo para poner: '+n)})}
for(const k of Object.keys(ASSETS).sort((a,b)=>ASSETS[a].label.localeCompare(ASSETS[b].label))){btn(sheet,(typeof EICO!=='undefined'&&EICO[k]?EICO[k]+' ':'')+ASSETS[k].label,()=>{E.cur={t:'o',k};sheet.style.display='none';E.mode='put';sync();say('Toca el suelo para poner: '+ASSETS[k].label)})}
// movimiento de cámara
const K={f:0,b:0,l:0,r:0,u:0,d:0};
const mv=bar('left:6px;bottom:6px;width:150px;display:grid;grid-template-columns:repeat(3,46px);gap:4px');
const cells=[['',0],['▲','f'],['',0],['◀','l'],['▼','b'],['▶','r']];for(const[t,k]of cells){if(!k){mv.appendChild(document.createElement('span'));continue}btn(mv,t,null,on=>K[k]=on?1:0)}
const ud=bar('left:164px;bottom:6px;display:flex;flex-direction:column');btn(ud,'⬆ Subir',null,on=>K.u=on?1:0);btn(ud,'⬇ Bajar',null,on=>K.d=on?1:0);
const spd=btn(ud,'🐢 Normal',()=>{E.fast=!E.fast;spd.innerHTML=E.fast?'🐇 Rápido':'🐢 Normal'});
// panel del objeto seleccionado
const pad=bar('right:6px;bottom:6px;display:none;flex-direction:column;align-items:flex-end;gap:4px');
const nudge=(dx,dz)=>{const e=E.sel;if(!e)return;const s=E.fine?.5:2,i=e.kind==='b'?0:1,old=[e.ref[i],e.ref[i+1]];e.ref[i]+=dx*s;e.ref[i+1]+=dz*s;E.undo.push(()=>{e.ref[i]=old[0];e.ref[i+1]=old[1];rebuild(e)});rebuild(e);E.dirty=true};
const dirs=()=>{const fx=-Math.sin(C.yaw),fz=-Math.cos(C.yaw),f=Math.abs(fx)>Math.abs(fz)?[Math.sign(fx),0]:[0,Math.sign(fz)];return{f,b:[-f[0],-f[1]],r:[-f[1]*-1,f[0]*-1].map((v,i)=>v),l:[f[1],-f[0]]}};
{const r1=document.createElement('div');r1.style.cssText='display:flex;gap:4px';pad.appendChild(r1);btn(r1,'⬆ Adelante',()=>{const d=dirs().f;nudge(d[0],d[1])});
 const r2=document.createElement('div');r2.style.cssText='display:flex;gap:4px';pad.appendChild(r2);btn(r2,'⬅',()=>{const d=dirs().l;nudge(d[0],d[1])});btn(r2,'⬇',()=>{const d=dirs().b;nudge(d[0],d[1])});btn(r2,'➡',()=>{const d=dirs().r;nudge(d[0],d[1])});
 const r3=document.createElement('div');r3.style.cssText='display:flex;gap:4px';pad.appendChild(r3);const fb=btn(r3,'📏 Paso 0.5 m',()=>{E.fine=!E.fine;fb.innerHTML=E.fine?'📏 Paso 0.5 m':'📏 Paso 2 m'});
 btn(r3,'⟳ Girar',()=>{const e=E.sel;if(!e)return;if(e.kind==='o')e.ref[3]=e.ref[3]?0:1.5708;else e.ref[5]=-e.ref[5];E.undo.push(()=>{if(e.kind==='o')e.ref[3]=e.ref[3]?0:1.5708;else e.ref[5]=-e.ref[5];rebuild(e)});rebuild(e);E.dirty=true});
 const r4=document.createElement('div');r4.style.cssText='display:flex;gap:4px';pad.appendChild(r4);
 btn(r4,'⧉ Copiar',()=>{const e=E.sel;if(!e)return;const ref=e.ref.slice();const i=e.kind==='b'?0:1;ref[i]+=3;const n=addEnt(e.kind,ref,e.kind==='b'?CM.b:CM.o);E.undo.push(()=>{delEnt(n);select(null)});select(n);say('Copiado')});
 btn(r4,'🗑 Borrar',()=>{const e=E.sel;if(!e)return;const arr=e.kind==='b'?CM.b:CM.o,ref=e.ref;delEnt(e);select(null);E.undo.push(()=>{const n=addEnt(e.kind,ref,arr);select(n)});say('Borrado')});
 btn(r4,'🎯 Ir',()=>{const e=E.sel;if(!e)return;const i=e.kind==='b'?0:1;C.x=e.ref[i]+Math.sin(C.yaw)*18;C.z=e.ref[i+1]+Math.cos(C.yaw)*18;C.y=Math.max(C.y,cmHeight(e.ref[i],e.ref[i+1])+10)});}
// ---- entrada táctil ----
const cv=ren.domElement,ptrs=new Map();let tap=null,pinch=null;cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(ptrs.size===1)tap={x:e.clientX,y:e.clientY,t:performance.now(),mv:0};else{tap=null;const[a,b]=[...ptrs.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y)}});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
 if(ptrs.size===1){if(tap){tap.mv+=Math.abs(dx)+Math.abs(dy)}C.yaw-=dx*.005;C.pitch=Math.max(-1.5,Math.min(1.5,C.pitch-dy*.005))}
 else if(ptrs.size===2){const[a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch){const k=(d-pinch)*.25;C.x+=-Math.sin(C.yaw)*Math.cos(C.pitch)*k;C.z+=-Math.cos(C.yaw)*Math.cos(C.pitch)*k;C.y+=Math.sin(C.pitch)*k}pinch=d}});
const up=e=>{const was=ptrs.has(e.pointerId);ptrs.delete(e.pointerId);if(!was)return;if(tap&&tap.mv<10&&performance.now()-tap.t<450){onTap(tap.x,tap.y)}tap=null;pinch=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',e=>{ptrs.delete(e.pointerId);tap=null;pinch=null});
addEventListener('keydown',e=>{const m={w:'f',s:'b',a:'l',d:'r',e:'u',q:'d'}[e.key.toLowerCase()];if(m)K[m]=1});addEventListener('keyup',e=>{const m={w:'f',s:'b',a:'l',d:'r',e:'u',q:'d'}[e.key.toLowerCase()];if(m)K[m]=0});
const ray=new T.Raycaster();
function onTap(px,py){if(sheet.style.display==='grid'){sheet.style.display='none';return}ray.setFromCamera(new T.Vector2(px/innerWidth*2-1,-(py/innerHeight)*2+1),cam);
 if(E.mode==='sel'){const list=[];for(const e of E.ents)for(const m of e.m)list.push(m);const h=ray.intersectObjects(list,false)[0];select(h?h.object.userData.e3||null:null);return}
 const d=ray.ray.direction.clone(),o=ray.ray.origin.clone();let wd=wallDist(o,d,900);let p;if(wd<Infinity)p=o.addScaledVector(d,wd);else if(d.y<-.01){p=o.addScaledVector(d,-o.y/d.y)}else return say('Apunta al suelo');
 const x=Math.round(p.x*2)/2,z=Math.round(p.z*2)/2;if(Math.abs(x)>WH-1||Math.abs(z)>WH-1)return say('Fuera del mapa');
 let e;if(E.cur.t==='b'){e=addEnt('b',[Math.round(x),Math.round(z),E.cur.w,E.cur.d,E.cur.f,1,(Math.random()*4)|0],CM.b)}else{if(CM.o.length>=3500)return say('Demasiados objetos');e=addEnt('o',[E.cur.k,x,z,0],CM.o)}
 E.undo.push(()=>{delEnt(e);if(E.sel===e)select(null)});select(e);E.mode='sel';sync()}
// ---- guardar ----
function save(){const o={...CM};delete o.zz;delete o.id;const txt=JSON.stringify(o);try{localStorage.setItem('fb_mapa_'+CM.id,txt)}catch(e){}return fetch('mapa?id='+CM.id,{method:'POST',body:txt}).catch(()=>{});}
// ---- bucle ----
let last=performance.now();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;const sp=(E.fast?70:22)*dt,f=K.f-K.b,r=K.r-K.l;C.x+=(-Math.sin(C.yaw)*f+Math.cos(C.yaw)*r)*sp;C.z+=(-Math.cos(C.yaw)*f-Math.sin(C.yaw)*r)*sp;C.y+=(K.u-K.d)*sp;C.y=Math.max(cmHeight(C.x,C.z)+1.5,Math.min(250,C.y));
 cam.position.set(C.x,C.y,C.z);cam.rotation.set(C.pitch,C.yaw,0,'YXZ');if(typeof skyFollow==='function')skyFollow(dt);ren.render(scene,cam)}
sync();
// construir todo por tandas para que el teléfono no se congele
let qi=0;const all=E.ents.slice();say('Construyendo el mapa 3D…');
(function step(){const t0=performance.now();while(qi<all.length&&performance.now()-t0<30){build(all[qi++])}if(qi<all.length){lbl.textContent='Construyendo… '+Math.round(qi/all.length*100)+'%';setTimeout(step,0)}else{lbl.textContent='';say('Listo: arrastra para mirar, ▲▼◀▶ para volar')}})();
ren.setAnimationLoop(loop);{const l=document.getElementById('e3load');if(l)l.remove()}setInterval(()=>cam.children.forEach(c=>c.visible=false),500);
window.E3=E;try{if(scene.fog){scene.fog.near=250;scene.fog.far=800}cam.far=900;cam.updateProjectionMatrix()}catch(e){}
})();
