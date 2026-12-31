// Modelos 3D de armas (Quaternius, CC0) que reemplazan a las armadas por código cuando están cargados
(function(){
const MAP={0:'AssaultRifle2_1',1:'AssaultRifle_2',2:'AssaultRifle_4',3:'AssaultRifle_5',4:'AssaultRifle2_2',5:'Bullpup_1',6:'Bullpup_2',7:'AssaultRifle2_3',
 8:'AssaultRifle2_4',9:'AssaultRifle_3',10:'AssaultRifle_1',11:'AssaultRifle_3',
 12:'SubmachineGun_1',13:'SubmachineGun_2',14:'SubmachineGun_4',15:'SubmachineGun_3',16:'SubmachineGun_5',17:'SubmachineGun_2',18:'SubmachineGun_5',
 19:'Bullpup_3',20:'Bullpup_1',21:'Bullpup_3',22:'Bullpup_2',23:'SniperRifle_4',24:'SniperRifle_5',25:'AssaultRifle_5',
 26:'SniperRifle_2',27:'SniperRifle_3',28:'SniperRifle_1',29:'SniperRifle_6',30:'SniperRifle_5',
 31:'Pistol_1',32:'Pistol_2',33:'Revolver_3',34:'Pistol_6',35:'SubmachineGun_1',36:'SubmachineGun_4',37:'SubmachineGun_3',38:'AssaultRifle_3',39:'AssaultRifle_1',
 40:'SniperRifle_1',41:'AssaultRifle2_2',42:'SniperRifle_5',43:'SniperRifle_4',44:'AssaultRifle_1',45:'Bullpup_1',
 46:'Revolver_5',47:'Pistol_3',48:'Pistol_4',49:'Pistol_5',50:'Shotgun_2',51:'Shotgun_1'};
const AKS=new Set(['AssaultRifle_1','AssaultRifle_2','AssaultRifle_3','AssaultRifle_5']);
const MEDL=new Set(),LOV={SniperRifle_5:-.05};
const SCOPED=new Set(['SniperRifle_1','SniperRifle_2','SniperRifle_3','SniperRifle_4','SniperRifle_6']);
const DAT={},MAN={};let loaded=false;
const CACHE=new Map();
// ENTREGA 199: las armas usan el material PBR de pbr.js (si no cargó, el de siempre)
const WM=()=>window.WMAT||MAT;
function build(name,s,woodCol){const key=name+'|'+(woodCol||0),hit=CACHE.get(key);if(hit)return{grip:hit.grip,info:hit.info,mesh:new THREE.Mesh(hit.mesh.geometry,WM()),muzzle:hit.muzzle,sight:hit.sight};const r=build0(name,s,woodCol);if(r){r.mesh.name='skin';CACHE.set(key,r);return{grip:r.grip,info:r.info,mesh:new THREE.Mesh(r.mesh.geometry,WM()),muzzle:r.muzzle,sight:r.sight}}return null}
function build0(name,s,woodCol){const b=DAT[name],m=MAN[name];if(!b)return null;const dv=new DataView(b),n=dv.getUint32(0,true),mn=[],mx=[];for(let k=0;k<3;k++){mn.push(dv.getFloat32(4+k*4,true));mx.push(dv.getFloat32(16+k*4,true))}
 const P=new Float32Array(n*9),C=new Float32Array(n*9),sp=[mx[0]-mn[0],mx[1]-mn[1],mx[2]-mn[2]];let off=28;const col=new THREE.Color(woodCol||0);
 // bore: promedio de y en la boca (extremo +x)
 let by=0,bn=0,top=-1e9;const pts=[];
 for(let t=0;t<n;t++){const base=off;let fl=0;const c=[dv.getUint8(base+18),dv.getUint8(base+19),dv.getUint8(base+20)];fl=dv.getUint8(base+21);
  for(let v=0;v<3;v++){const x=mn[0]+dv.getUint16(base+v*6,true)/65535*sp[0],y=mn[1]+dv.getUint16(base+v*6+2,true)/65535*sp[1],z=mn[2]+dv.getUint16(base+v*6+4,true)/65535*sp[2];pts.push(x,y,z);
   const o=t*9+v*3;let cr=c[0]/255,cg=c[1]/255,cb=c[2]/255;if(fl&&woodCol){cr=col.r*(.8+cr*.4);cg=col.g*(.8+cg*.4);cb=col.b*(.8+cb*.4)}C[o]=cr;C[o+1]=cg;C[o+2]=cb;
   if(x>mx[0]-.04*sp[0]){by+=y;bn++}}
  off+=22}
 by=bn?by/bn:(mn[1]+mx[1])/2;
 // línea de mira: altura máxima en el tramo medio
 const scoped=SCOPED.has(name),x0=scoped?mn[0]+.35*sp[0]:mn[0]+.84*sp[0],x1=scoped?mn[0]+.7*sp[0]:mn[0]+.98*sp[0];for(let i=0;i<pts.length;i+=3)if(pts[i]>x0&&pts[i]<x1&&pts[i+1]>top)top=pts[i+1];
 const pistol=name.startsWith('Pistol')||name.startsWith('Revolver'),bore=pistol?.033:.018,dy=bore-by*s;
 for(let i=0;i<pts.length;i+=3){const o=i;P[o]=pts[i+2]*s;P[o+1]=pts[i+1]*s+dy;P[o+2]=-pts[i]*s}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeVertexNormals();
 const mesh=new THREE.Mesh(g,WM());
 const sight=(top-by)*s+bore-(scoped?.03:.0)+.004;
 const gp=(lo,hi,lowFrac)=>{let mi=1e9,ma=-1e9;for(let i=0;i<pts.length;i+=3){const x=pts[i];if(x>=mn[0]+lo*sp[0]&&x<=mn[0]+hi*sp[0]){mi=Math.min(mi,pts[i+1]);ma=Math.max(ma,pts[i+1])}}const lim=mi+lowFrac*(ma-mi);let sx=0,sy=0,sz=0,k=0,my=mi;for(let i=0;i<pts.length;i+=3){const x=pts[i];if(x>=mn[0]+lo*sp[0]&&x<=mn[0]+hi*sp[0]&&pts[i+1]<=lim){sx+=x;sy+=pts[i+1];sz+=pts[i+2];k++}}k=k||1;return{x:-(sx/k)*s,y:(sy/k)*s+dy,z:(sz/k)*s,min:mi*s+dy}};
 // mano izquierda: busca el borde de abajo del guardamanos ignorando salientes finos (bípode, patas)
 const gl=()=>{const lo=mn[0]+(AKS.has(name)?.7:.55)*sp[0],hi=mn[0]+.9*sp[0],W=Math.max(.004,sp[0]*.012),nb=Math.ceil((hi-lo)/W),bt=new Array(nb).fill(1e9),sz=new Array(nb).fill(0),sc=new Array(nb).fill(0);
  for(let i=0;i<pts.length;i+=3){const x=pts[i];if(x<lo||x>=hi)continue;const k=Math.floor((x-lo)/W);if(pts[i+1]<bt[k])bt[k]=pts[i+1]}
  for(let k=1;k<nb;k++)if(bt[k]>1e8)bt[k]=bt[k-1];for(let k=nb-2;k>=0;k--)if(bt[k]>1e8)bt[k]=bt[k+1];
  let op=bt.map((v,k)=>Math.max(bt[Math.max(0,k-1)],v,bt[Math.min(nb-1,k+1)]));let mi=1e9;for(const v of op)if(v<1e8&&v<mi)mi=v;
  if(MEDL.has(name)){const so=[...bt].sort((p,q)=>p-q);mi=so[Math.floor(so.length*.5)];op=bt.map(()=>mi)}
  const tol=sp[1]*.05;let gx=0,gy=0,gz=0,kk=0;
  for(let i=0;i<pts.length;i+=3){const x=pts[i];if(x<lo||x>=hi)continue;const k=Math.floor((x-lo)/W);if(op[k]<=mi+tol&&pts[i+1]<=mi+tol*1.5){gx+=x;gy+=pts[i+1];gz+=pts[i+2];kk++}}kk=kk||1;
  return{x:-(gx/kk)*s,y:(gy/kk)*s+dy,z:(gz/kk)*s,min:mi*s+dy}};
 let grip;if(pistol){const r=gp(.05,.4,.65);grip={r:[r.z,r.y+.02,r.x-.005],l:[r.z-.012,r.y,r.x+.004]}}else{const r=gp(.2,.4,.3),l=gl();if(LOV[name]!==undefined)l.min=LOV[name]+.012;grip={r:[r.z,r.y+.025,r.x],l:[l.z,l.min-.012,l.x]}}
 let rail=-1e9;for(let i=0;i<pts.length;i+=3){const x=pts[i];if(x>=mn[0]+.3*sp[0]&&x<=mn[0]+.6*sp[0]&&pts[i+1]>rail)rail=pts[i+1]}
 const mg=pistol?null:gp(.3,.62,.2),info={mz:-mx[0]*s,bore,back:-mn[0]*s,rail:rail*s+dy,under:pistol?null:grip.l[1]+.012,lz:pistol?null:grip.l[2],mag:mg?{z:mg.x,y:mg.min}:null,pistol,len:sp[0]*s};
 return{grip,info,mesh,muzzle:-mx[0]*s,sight:pistol?(top-by)*s+bore-.01:sight}}

// ---- accesorios con modelos 3D (Quaternius): silenciadores, miras, empuñadura, bípode, linterna, culata ----
let ACC=null;const AGEO={};
fetch('modelos/armas/accesorios.json').then(r=>r.json()).then(d=>{ACC=d}).catch(()=>{});
const AMAT=new THREE.MeshLambertMaterial({vertexColors:true});
function accMesh(n,s,k,x,y,z,ry=0,rx=0){const d=ACC&&ACC[n];if(!d)return null;let g=AGEO[n];if(!g){g=new THREE.BufferGeometry();const P=d.p,N=d.n,Q=new Float32Array(P.length),M=new Float32Array(N.length);for(let i=0;i<P.length;i+=3){Q[i]=P[i+2];Q[i+1]=P[i+1];Q[i+2]=-P[i];M[i]=N[i+2];M[i+1]=N[i+1];M[i+2]=-N[i]}
  g.setAttribute('position',new THREE.BufferAttribute(Q,3));g.setAttribute('normal',new THREE.BufferAttribute(M,3));g.setAttribute('color',new THREE.Float32BufferAttribute(d.c.map(v=>Math.min(1,v*2.6+.035)),3));g.setIndex(d.i);AGEO[n]=g}
 const m=new THREE.Mesh(g,window.WMAT||AMAT);m.scale.setScalar(s*k);m.position.set(x,y,z);m.rotation.y=ry;m.rotation.x=rx;return m}
function addAcc(m,sk,a,name,w){const I=sk.info;if(!ACC||!I)return;const s=name.startsWith('Revolver')||name.startsWith('Pistol')?.21:.19,pist=I.pistol,add=o=>{if(o){o.name='acc';m.add(o)}return o};
 let mz=sk.muzzle;
 // boca
 const bo=a.boca|0,SIL={1:['Silencer_2',.62],2:['Silencer_Short',.55],3:['Silencer_1',.5],4:['Silencer_3',.5]};
 if(bo&&SIL[bo]){const[n,k]=SIL[bo],o=add(accMesh(n,s,k,0,I.bore,I.mz+.004));if(o){m.userData.hasMuzzle=1;mz=I.mz-ACC[n].p.reduce((q,v,i)=>i%3===0&&v>q?v:q,0)*s*k}}
 // empuñadura, bípode
 const bj=a.bajo|0;if(!pist&&bj&&I.under!==null){const zf=I.lz+.01;
  if(bj===1||bj===2)add(accMesh('Grip',s,1,0,I.under-.4*s*1.0+.01,zf-(bj===2?.03:0),0,bj===2?.35:0));
  if(bj===3)add(accMesh('Bipod',s,.8,0,I.under+.02,I.mz*.55+zf*.45))}
 // linterna / láser
 const lz=a.laser|0;let lampZ=null;if(lz&&!pist){const zF=I.mz+.17;add(accMesh('Flashlight',s,1.1,.034,I.bore-.026,zF));lampZ=[.034,I.bore-.01,zF-.25*s*1.1]}
 // cargador: el original se alarga/pinta/quita en variantApply; aquí solo el tambor (cilindro pegado bajo el arma)
 const cg=a.carg|0;if(cg===2&&I.mag&&!pist&&MAGOK.has(name)){const mm=new THREE.MeshLambertMaterial({color:0x1b1c1f}),zc=I.mag.z+(I.bore-.1-I.mag.y)*.28;
  const d=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.058,16),mm);d.rotation.z=Math.PI/2;d.position.set(0,I.bore-.115,zc);d.name='acc';m.add(d);
  const n=new THREE.Mesh(new THREE.BoxGeometry(.034,.05,.05),mm);n.position.set(0,I.bore-.06,zc);n.name='acc';m.add(n)}
 // culata pesada
 if((a.culata|0)===2&&!pist&&!/Bullpup/.test(name))add(accMesh('Stock',s,.7,0,I.bore-.01,I.back-.02));
 // luz del láser: mover al nuevo accesorio
 const lamp=m.children.find(o=>o.material&&o.material.isMeshBasicMaterial&&o.geometry&&o.geometry.type==='SphereGeometry'&&o.geometry.parameters.radius>.005);if(lamp){if(lampZ)lamp.position.set(...lampZ);else lamp.visible=false}
 return mz}


// ---- cargador original: se detectan sus triángulos (inclinado hacia adelante abajo) para poder alargarlo, pintarlo o quitarlo ----
const MAGOK=new Set(['AssaultRifle2_1','AssaultRifle_2','AssaultRifle_4','AssaultRifle_5','AssaultRifle2_2','SubmachineGun_4']); // modelos donde el cargador se detecta bien
function esMag(I,gr,cx,cy,cz){if(!I.mag||I.pistol)return false;const bz=I.mag.z,my=I.mag.y,k=window.MAGK===undefined?.28:window.MAGK,top=I.bore-(window.MAGT===undefined?.05:window.MAGT);
 if(cy>top||cy<my-.01)return false;const zc=bz+(cy-my)*k;return Math.abs(cz-zc)<(window.MAGW===undefined?.042:window.MAGW)&&Math.abs(cz-gr[2])>.035}

// ---- miras de punto rojo y holográfica: base + marco con cristal transparente y un punto/retícula que brilla (no se oculta al apuntar) ----
function dotSight(holo,ry){const g=new THREE.Group();g.name='dot';const dk=new THREE.MeshLambertMaterial({color:0x17181b});
 const box=(w,h,l,x,y,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),dk);b.position.set(x,y,z);g.add(b);return b};
 const cy=ry+(holo?.052:.04),hw=holo?.026:.02,hh=holo?.028:.02;
 box(holo?.05:.04,.014,holo?.11:.07,0,ry+.007,0);                       // base sobre el riel
 box(.005,hh*2+.01,holo?.07:.05,-hw-.003,cy,holo?.02:.0);box(.005,hh*2+.01,holo?.07:.05,hw+.003,cy,holo?.02:.0); // lados del marco
 box(hw*2+.012,.007,.02,0,cy+hh+.004,holo?.03:.0);                       // techo del marco
 if(holo){box(.05,.012,.04,0,ry+.02,-.035)}                              // caja delantera de la holográfica
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(hw*2,hh*2),new THREE.MeshBasicMaterial({color:0x9cc8ff,transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide}));gl.position.set(0,cy,holo?.03:0);g.add(gl);
 const red=new THREE.MeshBasicMaterial({color:holo?0xffe14a:0xff2a2a,depthTest:false,transparent:true,opacity:.95});
 const dt=new THREE.Mesh(new THREE.CircleGeometry(holo?.0028:.0042,12),red);dt.position.set(0,cy,holo?.03:0);dt.renderOrder=20;g.add(dt);
 if(holo){const rg=new THREE.Mesh(new THREE.RingGeometry(.0125,.0145,28),red);rg.position.set(0,cy,.03);rg.renderOrder=20;g.add(rg)}
 else{const hl=new THREE.Mesh(new THREE.CircleGeometry(.009,14),new THREE.MeshBasicMaterial({color:0xff3030,transparent:true,opacity:.22,depthTest:false}));hl.position.set(0,cy,0);hl.renderOrder=19;g.add(hl)}
 return g}
// ---- variantes del cuerpo del arma: cañón corto/largo/pesado, culata ligera o sin culata, color de empuñadura ----
const VG=new Map(),AGC={1:0x6a4a2a,2:0x4a5a78};
function variantApply(sk,name,a){const I=sk.info;sk.extra=[];if(!I||I.pistol||!sk.grip)return;const can=a.canon|0,cu=a.culata|0,ag=a.agarre|0,cg=a.carg|0,bull=/Bullpup/.test(name),doMag=(cg>0||window.__magDbg)&&!!I.mag&&MAGOK.has(name);
 const cutLen=can===2?Math.max(0,Math.min(.12,-.36-I.mz+0)):0,doStock=(cu===1||cu===3)&&!bull,zr=Math.min(sk.grip.r[2]+.07,I.back-.12),doGrip=ag>0;
 const cutOn=cutLen>.03;if(can===1){sk.extra.push({t:'bar',r:.011,len:.12,col:0x2a2c30});sk.muzzle-=.12;sk.info={...I,mz:I.mz-.12}}
 if(can===3)sk.extra.push({t:'bar',r:.017,len:.2,col:0x1b1c1f,off:.1});
 if(cutOn){sk.muzzle+=cutLen;sk.info={...(sk.info||I),mz:I.mz+cutLen}}
 if(!(cutOn||doStock||doGrip||doMag))return;
 const key=name+'|'+(cutOn?cutLen:0)+'|'+(doStock?cu:0)+'|'+(doGrip?ag:0)+'|'+(doMag?cg+(window.__magDbg||''):0),hit=VG.get(key);if(hit){sk.mesh.geometry=hit;return}
 const g0=sk.mesh.geometry,P=g0.attributes.position.array,C=g0.attributes.color.array,nT=P.length/9,P2=[],C2=[],gc=new THREE.Color(AGC[ag]||0),gr=sk.grip.r;
 for(let t=0;t<nT;t++){const o=t*9,cz=(P[o+2]+P[o+5]+P[o+8])/3;
  const cy3=(P[o+1]+P[o+4]+P[o+7])/3,cx3=(P[o]+P[o+3]+P[o+6])/3,mag=doMag&&esMag(I,sk.grip.r,cx3,cy3,cz);if(mag&&cg===2)continue;
  if(cutOn&&cz<I.mz+cutLen)continue;if(doStock&&cu===3&&(cz>zr||Math.max(P[o+2],P[o+5],P[o+8])>zr+.03))continue;
  for(let v=0;v<3;v++){const q=o+v*3;let x=P[q],y=P[q+1],z=P[q+2],r=C[q],g=C[q+1],b=C[q+2];
   if(mag){if(window.__magDbg){r=1;g=0;b=0}else if(cg===1){y-=Math.max(0,(I.bore-.05-y))*.55+.0;z+=(I.mag.y-y)*0}else if(cg===3){r=.5;g=.4;b=.2}}
   if(doStock&&cu===1&&z>zr){const k=Math.min(1,(z-zr)/.04),f=1-.45*k;y=I.bore+(y-I.bore)*f;x*=f}
   if(doGrip&&Math.abs(z-gr[2])<.045&&y<gr[1]+.02&&y>gr[1]-.2){r=gc.r;g=gc.g;b=gc.b}
   P2.push(x,y,z);C2.push(r,g,b)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));g.computeVertexNormals();VG.set(key,g);sk.mesh.geometry=g}
const og=gunModel;
gunModel=function(i,a={},hands=false){if(i>=100||!loaded||!MAP[i])return og.apply(this,arguments);const name=MAP[i];if(!DAT[name])return og.apply(this,arguments);
 const w=WEAPONS[i];const sk=build(name,name.startsWith('Revolver')||name.startsWith('Pistol')?.21:.19,w&&w.wood);if(!sk)return og.apply(this,arguments);variantApply(sk,name,a||{});SKIN_ON=i;SKIN_G=sk.grip;let m;try{m=og.apply(this,arguments)}finally{SKIN_ON=-1;SKIN_G=null}
sk.mesh.name='skin';m.add(sk.mesh);
 // ENTREGA 115: en primera persona el cargador es una pieza aparte (para animar la recarga: sale, cae y entra uno nuevo)
 let cargMesh=null;
 if(hands&&w&&w.clip!=='tubo'&&w.cat!==7&&!w.launcher&&sk.info&&!sk.info.pistol&&sk.info.mag&&sk.grip){try{const I=sk.info,g0=sk.mesh.geometry,P=g0.attributes.position.array,C=g0.attributes.color.array,nT=P.length/9,PR=[],CR=[],PM=[],CM=[];
  for(let t=0;t<nT;t++){const o=t*9,cz=(P[o+2]+P[o+5]+P[o+8])/3,cy=(P[o+1]+P[o+4]+P[o+7])/3,cx=(P[o]+P[o+3]+P[o+6])/3,esm=esMag(I,sk.grip.r,cx,cy,cz);
   for(let q=0;q<9;q++){(esm?PM:PR).push(P[o+q]);(esm?CM:CR).push(C[o+q])}}
  if(PM.length>=9*8&&PM.length<9*nT*.35){const mk=(PP,CC)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(PP,3));g.setAttribute('color',new THREE.Float32BufferAttribute(CC,3));g.computeVertexNormals();return g};
   sk.mesh.geometry=mk(PR,CR);cargMesh=new THREE.Mesh(mk(PM,CM),sk.mesh.material);cargMesh.name='cargador';cargMesh.position.copy(sk.mesh.position);cargMesh.rotation.copy(sk.mesh.rotation);cargMesh.scale.copy(sk.mesh.scale);m.add(cargMesh)}}catch(e){}}
for(const e of sk.extra||[]){const c=new THREE.Mesh(new THREE.CylinderGeometry(e.r,e.r,e.len,8),new THREE.MeshLambertMaterial({color:e.col}));c.rotation.x=Math.PI/2;c.position.set(0,(sk.info&&sk.info.bore)||.018,(e.off!==undefined?sk.muzzle+e.off+(a.canon===1?0:0):sk.muzzle+e.len/2));c.name='acc';m.add(c)}
 const bo=(a.boca|0);let mz=sk.muzzle;const am=ACC&&sk.info?addAcc(m,sk,a,name,w):undefined;if(am!==undefined)mz=am;
 if(am!==undefined){}else if(bo===1){const c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.17,8),new THREE.MeshLambertMaterial({color:0x16171a}));c.rotation.x=Math.PI/2;c.position.set(0,.018,mz-.085);m.add(c);mz-=.17}
 else if(bo>=2){const c=new THREE.Mesh(new THREE.BoxGeometry(.045,.045,.06),new THREE.MeshLambertMaterial({color:0x16171a}));c.position.set(0,.018,mz-.03);m.add(c);mz-=.06}
 const mira=a.mira|0;if(mira>=1&&!SCOPED.has(name)&&!(w&&w.pistol)){const sy=sk.sight;const mm=new THREE.MeshLambertMaterial({color:0x16171a});
  if(mira>=3&&ACC&&sk.info&&!sk.info.pistol){const I=sk.info,o=accMesh(mira===4?'Scope_3':'Scope_2',.19,.85,0,I.rail-.004,I.back-.42*I.len);if(o){o.name='optic';m.add(o);sk.sight=I.rail+.04}}
  else if(mira>=3){const len=mira===4?.24:.14,c=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,len,8),mm);c.rotation.x=Math.PI/2;c.name='optic';c.position.set(0,sy+.04,0);m.add(c);sk.sight=sy+.04}
  else if(sk.info&&!sk.info.pistol){const I=sk.info,ry=I.rail-.004,o=dotSight(mira===2,ry);o.position.z=I.back-.4*I.len;m.add(o);sk.sight=ry+(mira===2?.052:.04)}
  else{const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.05,.08),mm);b.name='optic';b.position.set(0,sy+.028,0);m.add(b);sk.sight=sy+.04}}
 if((a.camo|0)>0&&typeof CAMO!=='undefined'&&CAMO[a.camo|0]!==undefined){const c=new THREE.Color(CAMO[a.camo|0]),mx=Math.max(c.r,c.g,c.b,.01);c.multiplyScalar(1.15/mx);const base=WM();m.traverse(o=>{if(o.isMesh&&o.material===base){o.material=window.WCLONE?WCLONE():MAT.clone();o.material.color.copy(c)}})}
 m.userData={mag:cargMesh||undefined,muzzle:mz,sight:sk.sight,dot:(mira===1||mira===2)&&!!(sk.info&&!sk.info.pistol)&&!SCOPED.has(name)};return m};
// cargar modelos
fetch('modelos/armas/armas.json').then(r=>r.json()).then(man=>{Object.assign(MAN,man);const names=[...new Set(Object.values(MAP))];return Promise.all(names.map(n=>fetch('modelos/armas/'+n+'.bin').then(r=>r.arrayBuffer()).then(b=>{DAT[n]=b})))}).then(()=>{loaded=true;if(typeof thumbs!=='undefined'&&thumbs.clear)thumbs.clear()}).catch(e=>console.warn('armas3d',e));
window.ARMAS3D={MAP,build,ready:()=>loaded};
})();
