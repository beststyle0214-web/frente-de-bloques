// Soldados nuevos con esqueleto propio (3 clases): Asalto, Apoyo y Explorador usan modelos low-poly en lugar del cuerpo de bloques
window.gearAdj=function(m,g,k){const A=(S.gear&&S.gear[k===undefined?m.userData.k:k]&&S.gear[k===undefined?m.userData.k:k][g])||{};let bb=m.geometry.boundingBox;if(!bb){m.geometry.computeBoundingBox();bb=m.geometry.boundingBox}const s=A.s||1,lo=[bb.min.x,bb.min.y,bb.min.z],hi=[bb.max.x,bb.max.y,bb.max.z],pos=[A.x||0,(g==='head'?.02:0)+(A.y||0),(g==='head'?-.085:0)+(A.z||0)],sc=[s,s,s];
 // estirar: [lado+, lado-] por eje: x derecha/izquierda, y arriba/abajo, z atras/adelante
 const ST=[[A.sd||0,A.si||0],[A.sa||0,A.sb||0],[A.st||0,A.sf||0]];for(let k=0;k<3;k++){const a=ST[k][0],b=ST[k][1];if(!a&&!b)continue;const S0=s*(hi[k]-lo[k]),sk=s*(1+a+b);sc[k]=sk;pos[k]+=lo[k]*(s-sk)-b*S0}
 m.position.set(pos[0],pos[1],pos[2]);m.scale.set(sc[0],sc[1],sc[2]);m.rotation.set(A.rx||0,A.ry||0,0)};
(function(){
const T=THREE,KMAP={1:'a',3:'b',5:'c'},DATA={},CACHE={};
const STD=['hips','spine','chest','neck','head','thighR','shinR','footR','thighL','shinL','footL','upperR','foreR','handR','upperL','foreL','handL'];
const PAR=[-1,0,1,2,3,0,5,6,0,8,9,2,11,12,2,14,15],ix=n=>STD.indexOf(n);
const HID=new T.MeshBasicMaterial({visible:false});
const LOADP=[],LATE=[];
for(const k of['m','f'])LOADP.push(fetch('/modelos/cuerpo/'+k+'.json').then(r=>r.json()).then(d=>{DATA[k]=d}).catch(()=>{}));
let EQ=null;LOADP.push(fetch('/modelos/cuerpo/equipo.json').then(r=>r.json()).then(d=>{EQ=d}).catch(()=>{}));
let PELO=null;LOADP.push(fetch('/modelos/cuerpo/pelo.json').then(r=>r.json()).then(d=>{PELO=d}).catch(()=>{}));
const V=a=>new T.Vector3(a[0],a[1],a[2]);
// pose de brazos sosteniendo el arma (puntos del soldado original)
const GUN={R:{s:[.27,1.45,0],e:[.38,1.17,.02],h:[.14,1.1,-.22]},L:{s:[-.27,1.45,0],e:[-.27,1.18,-.27],h:[.06,1.16,-.58]}};
const ZOM={R:{s:[.27,1.45,0],e:[.33,1.4,-.27],h:[.3,1.3,-.55]},L:{s:[-.27,1.45,0],e:[-.33,1.4,-.27],h:[-.3,1.3,-.55]}};
function ARMF(R,u){const w=parseInt(u.w),G=S.grip&&S.grip[u.k]&&S.grip[u.k][w];if(!G||!(G.r||G.l))return R.arm;const f=x=>x?[x.d,x.e]:0,key=w+JSON.stringify([f(G.r),f(G.l)]),M=R._am||(R._am={});if(M[key])return M[key];const T2={R:{s:GUN.R.s,e:GUN.R.e.slice(),h:GUN.R.h.slice()},L:{s:GUN.L.s,e:GUN.L.e.slice(),h:GUN.L.h.slice()}};for(const[k,K]of[['r','R'],['l','L']]){const x=G[k];if(!x)continue;for(let i=0;i<3;i++){T2[K].h[i]+=(x.d&&x.d[i])||0;T2[K].e[i]+=(x.e&&x.e[i])||0}}return M[key]=armQ(R.J,T2)}
function armQ(J,TG){const arm={};for(const s of'RL'){const up=ix('upper'+s),fo=ix('fore'+s),ha=ix('hand'+s),G=TG[s];
  const rU=J[fo].clone().sub(J[up]).normalize(),rF=J[ha].clone().sub(J[fo]).normalize(),tU=V(G.e).sub(V(G.s)).normalize(),tF=V(G.h).sub(V(G.e)).normalize();
  const qU=new T.Quaternion().setFromUnitVectors(rU,tU),qF=new T.Quaternion().setFromUnitVectors(rF,tF);
  arm[s]={up:qU,fore:qU.clone().invert().multiply(qF)}}
 return arm}
function prepare(k){const d=DATA[k],J=[];for(let i=0;i<17;i++)J.push(V(d.j.slice(i*3,i*3+3)));
 return{J,arm:armQ(J,GUN),zarm:armQ(J,ZOM)}}
function build(k,team,seed,zomb){const d=DATA[k];if(!d)return null;const C=CACHE[k]||(CACHE[k]=prepare(k)),J=C.J;
 const bones=STD.map((n,i)=>{const b=new T.Bone();b.name=n;const p=PAR[i];b.position.copy(J[i]);if(p>=0)b.position.sub(J[p]);return b});
 PAR.forEach((p,i)=>{if(p>=0)bones[p].add(bones[i])});
 const g=new T.BufferGeometry(),n=d.p.length/3;
 g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(d.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(d.sw,4));
 const tint=team===1?new T.Color(0x39465a):null,col=new Float32Array(n*3),cl=new Set(d.role.cloth||[]);
 const sk=new Set(d.role.skin||[]),pal=d.pal.map((h,i)=>{const c=new T.Color(h);if(zomb){if(sk.has(i))c.set(0x6f9060);else c.lerp(new T.Color(0x4a4036),.55)}else if(tint&&cl.has(i))c.lerp(tint,.62);return c});
 for(let i=0;i<n;i++){const c=pal[d.m[i]]||pal[0];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 g.setAttribute('color',new T.BufferAttribute(col,3));
 const mesh=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true}));mesh.frustumCulled=false;mesh.name='piel';mesh.userData.zd=d.z;mesh.userData.pal0=pal;
 const root=new T.Group();root.add(bones[0]);root.add(mesh);root.updateMatrixWorld(true);
 mesh.bind(new T.Skeleton(bones),new T.Matrix4());
 // brazalete del equipo
 for(const s of'RL'){if(zomb)break;const b=new T.Mesh(new T.BoxGeometry(.11,.09,.11),new T.MeshLambertMaterial({color:colors[team===1?1:0]}));const up=ix('upper'+s),fo=ix('fore'+s);b.position.copy(J[fo]).sub(J[up]).multiplyScalar(.35);bones[up].add(b)}
 root.userData={bones,J,arm:C.arm,zarm:C.zarm,rest:bones.map(b=>b.position.clone())};return root}

// ---- animaciones (Universal Animation Library, CC0): se reajustan al esqueleto de 17 huesos ----
let AN=null;const FPS=30;
fetch('/modelos/anim.json').then(r=>r.json()).then(d=>{AN={hip:d.hip,c:{}};for(const k in d.clips){const c=d.clips[k],loop=/Loop|Idle/.test(k);AN.c[k]={n:c.n,fr:loop?c.n-1:c.n,loop,q:Float32Array.from(c.q),h:Float32Array.from(c.h)}}}).catch(()=>{});
const qa=new T.Quaternion(),qb=new T.Quaternion(),qc=new T.Quaternion();
const newPose=()=>({q:Array.from({length:17},()=>new T.Quaternion()),h:new T.Vector3()});
function clipPose(name,ph,tt,P){const c=AN.c[name];let f=c.loop?(((ph%1)+1)%1)*c.fr:Math.min(Math.max(tt,0)*FPS,c.n-1);const i0=Math.floor(f),fr=f-i0,i1=c.loop?(i0+1)%c.fr:Math.min(i0+1,c.n-1);
 for(let b=0;b<17;b++){qa.fromArray(c.q,(i0*17+b)*4);qb.fromArray(c.q,(i1*17+b)*4);P.q[b].copy(qa).slerp(qb,fr)}
 P.h.set(c.h[i0*3]*(1-fr)+c.h[i1*3]*fr,c.h[i0*3+1]*(1-fr)+c.h[i1*3+1]*fr,c.h[i0*3+2]*(1-fr)+c.h[i1*3+2]*fr);return c}
const LOW=[0,5,6,7,8,9,10];
// elige la animación según el estado del personaje; devuelve null si no hay (se usa el movimiento por código)
function choose(u,t){const st=u.state,zomb=u.k===-1,sp=u.speed||0;if(!u.an)u.an={};const A=u.an;
 if(st==='down'){return{n:'Death01',full:1,tt:(t-(A.t0||t))/1000}}
 if(u.swim)return{n:sp>.5?'Swim_Fwd_Loop':'Swim_Idle_Loop',full:1,ph:sp>.5?u.step/(Math.PI*2)*.5:t/2500};
 if(zomb&&u.sh&&t-u.sh<780&&st==='stand')return{n:'Punch_Cross',full:1,tt:(t-u.sh)/1000};
 if(u.air&&st==='stand')return{n:'Jump_Loop',ph:t/2000};
 if(u.landT&&t-u.landT<450&&st==='stand')return{n:'Jump_Land',tt:(t-u.landT)/1000};
 if(st==='stand'&&u.emote>0&&(u.eid||1)===1&&!zomb)return{n:'Dance_Loop',full:1,ph:t/1000*FPS/AN.c.Dance_Loop.fr};
 if(st==='stand'&&u.emote>0&&!zomb){const E2={2:'Interact',5:'Idle_Talking_Loop',8:'Punch_Jab',9:'Sword_Idle',10:'Walk_Formal_Loop'}[u.eid|0];if(E2&&AN.c[E2]){const lp=/Loop|Idle/.test(E2);return lp?{n:E2,full:1,ph:t/1000*FPS/AN.c[E2].fr}:{n:E2,full:1,tt:(t/1000)%1.6}}}
 if(u.seated&&u.driver&&AN.c.Driving_Loop)return{n:'Driving_Loop',full:1,ph:t/3000};
 if(u.seated)return{n:'Sitting_Idle_Loop',ph:t/3000};
 const ph=u.step/(Math.PI*2);
 if(st==='stand'){if(sp<.4)return{n:'Idle_Loop',ph:t/2000+(u.v||0)*.13};if(sp<3.6)return{n:'Walk_Loop',ph};if(sp<5.2)return{n:'Jog_Fwd_Loop',ph};return{n:'Sprint_Loop',ph}}
 if(st==='crouch'){if(sp<.5)return{n:'Crouch_Idle_Loop',ph:t/2300};return{n:'Crouch_Fwd_Loop',ph}}
 return null}
const SN=newPose(),SN2=newPose(),qUp=new T.Quaternion(),AXX=new T.Vector3(1,0,0);
function mocap(m,R,t){const u=m.userData,ch=choose(u,t),t0=t;const A=u.an;
 if(!ch){A.cur=null;if(A.gun){A.gun=0;if(u.gunMesh)u.gunMesh.visible=true}return false}
 const c=clipPose(ch.n,ch.ph||0,ch.tt||0,SN);
 if(A.cur!==ch.n){A.snap=A.P?A.P:null;A.cur=ch.n;A.bl=A.snap?0:1;if(A.snap)A.snap={q:A.snap.q.map(q=>q.clone()),h:A.snap.h.clone()}}
 const now=performance.now(),dt=Math.min(.1,(now-(A.tl||now))/1000);A.tl=now;
 if(A.bl<1){A.bl=Math.min(1,A.bl+dt*7);const k=A.bl;for(let b=0;b<17;b++){qb.copy(SN.q[b]);SN.q[b].copy(A.snap.q[b]).slerp(qb,k)}SN.h.set(A.snap.h.x+(SN.h.x-A.snap.h.x)*k,A.snap.h.y+(SN.h.y-A.snap.h.y)*k,A.snap.h.z+(SN.h.z-A.snap.h.z)*k)}
 if(!A.P)A.P=newPose();for(let b=0;b<17;b++)A.P.q[b].copy(SN.q[b]);A.P.h.copy(SN.h);
 const B=R.bones,sc=R.rest[0].y/AN.hip,P=A.P,full=!!ch.full,set=i=>{const p=PAR[i];if(p<0)B[i].quaternion.copy(P.q[i]);else B[i].quaternion.copy(P.q[p]).invert().multiply(P.q[i])};
 if(full){for(let i=0;i<17;i++){if(i>=11&&u.k===-1&&0)continue;set(i)}B[0].position.set(R.rest[0].x+P.h.x*sc,R.rest[0].y+P.h.y*sc,R.rest[0].z+P.h.z*sc);B[1].position.copy(R.rest[1])}
 else{const keep=B[1].quaternion.clone();for(const i of LOW)set(i);B[0].position.copy(R.rest[0]);B[0].position.y+=P.h.y*sc;B[1].position.copy(R.rest[1]);B[1].quaternion.copy(qc.copy(B[0].quaternion).invert().multiply(keep))}

 if(!full&&u.k!==-1&&(ch.n==='Sprint_Loop'||ch.n==='Jog_Fwd_Loop')){if(parseInt(u.w)>=100){for(const i of[11,12,13,14,15,16])set(i)}else{for(const i of[14,15,16])set(i);B[11].quaternion.premultiply(qUp.setFromAxisAngle(AXX,ch.n==='Sprint_Loop'?.95:.4))}}
 if(!full){const o=u.hitT&&t0-u.hitT<340?{n:u.hitH?'Hit_Head':'Hit_Chest',tt:(t0-u.hitT)/1000,arms:0}:u.mel&&t0-u.mel.t<u.mel.d?{n:u.mel.n,tt:(t0-u.mel.t)/1000*u.mel.sp,arms:1}:null;
  if(o&&AN.c[o.n]){const P2=SN2;clipPose(o.n,0,o.tt,P2);const qp=new T.Quaternion();
   const idx=o.arms?[1,2,3,4,11,12,13,14,15,16]:[1,2,3,4];
   for(const i of idx){const p=PAR[i];if(p===0)B[i].quaternion.copy(B[0].quaternion).invert().multiply(P2.q[i]);else B[i].quaternion.copy(P2.q[p]).invert().multiply(P2.q[i])}}}
 const hide=full?1:0;if(u.gunMesh&&(A.gun|0)!==hide){A.gun=hide;u.gunMesh.visible=!hide}
 return full}

// ---- cuerpo universal (Quaternius Universal Base Characters): un solo cuerpo + ropa y equipo por clase/equipo ----
const MG=new T.Matrix4(),MQ=new T.Quaternion(),MS=new T.Vector3(1,1,1),MP=new T.Vector3(),ME=new T.Euler();
function gearGeo(list){ // list: [geo,color,x,y,z,rx,ry,rz,sx,sy,sz]
 const P=[],N=[],C=[],col=new T.Color();const nm=new T.Matrix3();
 for(const[g0,c,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1]of list){const g=g0.index?g0.toNonIndexed():g0.clone();MG.compose(MP.set(x,y,z),MQ.setFromEuler(ME.set(rx,ry,rz)),MS.set(sx,sy,sz));g.applyMatrix4(MG);nm.getNormalMatrix(MG);const p=g.attributes.position,n=g.attributes.normal;col.set(c);
  for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));const v=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);C.push(col.r,col.g,col.b)}g.dispose()}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));return g}
const BX=(w,h,d)=>new T.BoxGeometry(w,h,d),CY=(r,h,n=8)=>new T.CylinderGeometry(r,r,h,n),SP=(r,a=0,b=Math.PI)=>new T.SphereGeometry(r,10,7,0,Math.PI*2,a,b);
function addRigid(bone,J,bi,geo,mat){const m=new T.Mesh(geo,mat);m.position.set(-J[bi].x,-J[bi].y,-J[bi].z);bone.add(m);return m}
const LM=new T.MeshLambertMaterial({vertexColors:true});
function paint(g,z,pal){const n=z.length,col=new Float32Array(n*3),c=new T.Color();for(let i=0;i<n;i++){c.set(pal[z[i]]);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}g.setAttribute('color',new T.BufferAttribute(col,3))}
function buildU(female,k,team,variant,zomb){const d=DATA[female?'f':'m'];if(!d)return null;const C=CACHE[female?'f':'m']||(CACHE[female?'f':'m']={J:null,...(()=>{const J=[];for(let i=0;i<17;i++)J.push(V(d.j.slice(i*3,i*3+3)));return{J,arm:armQ(J,GUN),zarm:armQ(J,ZOM)}})()}),J=C.J;
 const K={...KIT[team===1?1:0],...WEAR[team===1?1:0][k]},look=zomb?{}:(LOOK[k]||LOOK[1]),skinC=zomb?0x6f9060:SKIN[(variant+k)%4],hairC=HAIR[(variant+k)%3];
 const bones=STD.map((n,i)=>{const b=new T.Bone();b.name=n;b.position.copy(J[i]);if(PAR[i]>=0)b.position.sub(J[PAR[i]]);return b});
 PAR.forEach((p,i)=>{if(p>=0)bones[p].add(bones[i])});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(d.si,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(d.sw,4));g.setIndex(d.i);
 const sh=new T.Color(K.cloth).multiplyScalar(.8).getHex(),pal=zomb?[skinC,0x4a4036,0x2a2a26,0x1c1a18,skinC]:[skinC,team===1?K.cloth:sh,K.legs||(team===1?0x2c2e32:0x66663f),team===1?0x1c1d20:0x3a2e22,K.gear];paint(g,d.z,pal);
 const mesh=new T.SkinnedMesh(g,new T.MeshLambertMaterial({vertexColors:true}));mesh.frustumCulled=false;mesh.name='piel';mesh.userData.zd=d.z;mesh.userData.pal0=pal;
 const root=new T.Group();root.add(bones[0]);root.add(mesh);root.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones),new T.Matrix4());
 const hx=J[4].x,hy=J[4].y,hz=J[4].z,cy=(J[2].y+J[1].y)/2,hipY=J[0].y;
 // ojos
 const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(d.eye.p,3));eg.setIndex(d.eye.i);eg.computeVertexNormals();
 {const n=eg.attributes.position.count,c=new Float32Array(n*3),e=new T.Color(zomb?0xd8d8a0:0x20160f);for(let i=0;i<n;i++){c[i*3]=e.r;c[i*3+1]=e.g;c[i*3+2]=e.b}eg.setAttribute('color',new T.BufferAttribute(c,3));const em=new T.Mesh(eg,LM);em.position.set(0,0,0);bones[4].add(em)}
 const headG=[],chestG=[],hipG=[];const tint=K;
 const hat=look.hat;
 if(!zomb&&EQ&&!window.NOEQ){const add=(g,bi,cond)=>{if(!cond)return;const q=EQ[g],ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(q.p,3));ge.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));ge.setAttribute('color',new T.Float32BufferAttribute(q.c,3));const m=new T.Mesh(ge,LM);m.userData.gear=g;m.userData.k=k;gearAdj(m,g,k);bones[bi].add(m)};
  add('head',4,hat==='casco'||hat==='capucha');add('chest',2,K.vest!==undefined);add('back',2,true);add('hips',0,true)}
 else if(false){
  if(hat==='casco'){headG.push([SP(.128,0,Math.PI*.58),K.helm,hx,hy+.1,hz-.005,0,0,0,1,.9,1.12],[CY(.135,.03,12),K.helm,hx,hy+.108,hz-.01,0,0,0,1,1,1.15]);if(look.nvg)headG.push([BX(.05,.04,.05),0x15181a,hx,hy+.2,hz-.14])}
  else if(hat==='gorra'){headG.push([SP(.118,0,Math.PI*.5),K.cloth2,hx,hy+.1,hz,0,0,0,1,.9,1.05],[BX(.2,.012,.1),K.cloth2,hx,hy+.108,hz-.15])}
  else if(hat==='capucha'){headG.push([SP(.145,0,Math.PI*.78),K.cloth2,hx,hy+.09,hz+.015,.25,0,0,1,1,1.05])}
  if(look.glass||look.nvg&&0)headG.push([BX(.19,.045,.05),0x16181a,hx,hy+.065,hz-.115],[BX(.17,.03,.01),0x4a7a8a,hx,hy+.065,hz-.142]);
  if(look.mask)headG.push([BX(.17,.1,.1),K.cloth2,hx,hy-.01,hz-.07]);
  // vest / equipo
  if(K.vest!==undefined){chestG.push([BX(.36,.36,.21),K.vest,0,cy+.02,hz-.004],[BX(.07,.12,.23),K.vest,.13,cy+.2,hz],[BX(.07,.12,.23),K.vest,-.13,cy+.2,hz]);
   for(let q=-1;q<2;q++)chestG.push([BX(.095,.13,.06),K.pouch,q*.115,cy-.04,hz-.125]);
   if(look.radio)chestG.push([BX(.06,.1,.05),0x222426,-.17,cy+.12,hz-.13],[CY(.006,.26,5),0x111111,-.17,cy+.3,hz-.12])}
  // mochila
  chestG.push([BX(.3,k===3?.42:.32,k===3?.2:.14),K.gear,0,cy+.02,hz+.17]);if(k===3)chestG.push([CY(.07,.34,8),K.pouch,0,cy-.28,hz+.2,0,0,Math.PI/2]);
  // cinturón
  hipG.push([BX(.36,.07,.24),K.gear,0,hipY+.05,hz+.0],[BX(.08,.12,.07),K.pouch,.2,hipY-.03,hz-.04],[BX(.08,.12,.07),K.pouch,-.2,hipY-.03,hz-.04]);
 }
 if(headG.length)addRigid(bones[4],J,4,gearGeo(headG),LM);
 if(chestG.length)addRigid(bones[2],J,2,gearGeo(chestG),LM);
 if(hipG.length)addRigid(bones[0],J,0,gearGeo(hipG),LM);
 // pelo
 if(PELO&&(zomb?variant%3===0:(!hat||hat==='pelo'||hat==='gorra'))){const names=female?['Hair_Long','Hair_Buns','Hair_BuzzedFemale']:['Hair_Buzzed','Hair_SimpleParted','Hair_Buzzed'];const p=PELO[zomb?'Hair_Buzzed':names[(variant+k)%3]];
  if(p){const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(p.p,3));pg.setAttribute('normal',new T.Float32BufferAttribute(p.n,3));pg.setIndex(p.i);const nn=p.p.length/3,c=new Float32Array(nn*3),e=new T.Color(zomb?0x2a241c:hairC);for(let i=0;i<nn;i++){c[i*3]=e.r;c[i*3+1]=e.g;c[i*3+2]=e.b}pg.setAttribute('color',new T.BufferAttribute(c,3));const hm=new T.Mesh(pg,LM);hm.position.set(0,0,0);bones[4].add(hm)}}
 if(!zomb&&!female&&look.beard&&PELO&&PELO.Hair_Beard){const p=PELO.Hair_Beard,pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(p.p,3));pg.setAttribute('normal',new T.Float32BufferAttribute(p.n,3));pg.setIndex(p.i);const nn=p.p.length/3,c=new Float32Array(nn*3),e=new T.Color(hairC);for(let i=0;i<nn;i++){c[i*3]=e.r;c[i*3+1]=e.g;c[i*3+2]=e.b}pg.setAttribute('color',new T.BufferAttribute(c,3));const hm=new T.Mesh(pg,LM);hm.position.set(0,0,0);bones[4].add(hm)}
 if(!zomb)for(const s of'RL'){const b=new T.Mesh(new T.BoxGeometry(.11,.09,.11),new T.MeshLambertMaterial({color:colors[team===1?1:0]}));const up=ix('upper'+s),fo=ix('fore'+s);b.position.copy(J[fo]).sub(J[up]).multiplyScalar(.35);bones[up].add(b)}
 root.userData={bones,J,arm:C.arm,zarm:C.zarm,rest:bones.map(b=>b.position.clone())};return root}
const E=new T.Euler(),Q=new T.Quaternion(),Q2=new T.Quaternion();
function sync(m){const u=m.userData,r=u.rig;if(!r)return;const R=r.userData,B=R.bones,J=R.J;
 const hipY=u.joints[0].hip.position.y;
 B[0].position.copy(R.rest[0]);B[0].position.y+=hipY-.95;
 B[1].position.copy(R.rest[1]);B[1].position.y+=u.torso.position.y-hipY;
 B[1].quaternion.setFromEuler(E.set(u.torso.rotation.x,u.torso.rotation.y,u.torso.rotation.z,'XYZ'));
 B[3].quaternion.setFromEuler(E.set(u.neck.rotation.x,u.neck.rotation.y,u.neck.rotation.z,'XYZ'));
 for(let i=0;i<2;i++){const j=u.joints[i],th=ix(i?'thighR':'thighL'),sh=th+1,ft=th+2;
  B[th].quaternion.setFromEuler(E.set(j.hip.rotation.x,0,j.hip.rotation.z,'XYZ'));
  B[sh].quaternion.setFromEuler(E.set(j.k.rotation.x,0,j.k.rotation.z,'XYZ'));
  B[ft].quaternion.setFromEuler(E.set(-(j.hip.rotation.x+j.k.rotation.x)*.75,0,0,'XYZ'))}
 for(const s of'RL'){const a=u.k===-1&&R.zarm?R.zarm[s]:ARMF(R,u)[s];B[ix('upper'+s)].quaternion.copy(a.up);B[ix('fore'+s)].quaternion.copy(a.fore)}
 if(AN&&m.visible!==false)try{mocap(m,R,performance.now())}catch(e){if(!window.__mce){window.__mce=1;console.error(e)}}}
const j0=joints;joints=function(m){const r=j0.apply(this,arguments);try{if(m.userData.rig){const d2=m.position.distanceToSquared(cam.position);if(d2>9000)return r;if(d2>2000){const u=m.userData;u.fbPoseTick=(u.fbPoseTick||0)+1;if(u.fbPoseTick%2)return r}if(window.POSE_EXTRA)window.POSE_EXTRA(m);sync(m)}}catch(e){}return r};
function dressS(g,team,k,variant){const female=((variant|0)+k*2)%4===1,r=buildU(female,k|0,team,variant|0,false);if(!r)return false;
  const gm=g.userData.gunMesh;g.traverse(o=>{if(o.isMesh&&o.name!=='lod'&&!(gm&&(o===gm||gm.getObjectById(o.id))))o.material=HID});
  g.add(r);g.userData.rig=r;g.userData.dressed=1;sync(g);
  const on=ren.shadowMap&&ren.shadowMap.enabled;r.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=!!on});return true}
const s0=soldier;soldier=function(team,w,a,k,variant){const g=s0.apply(this,arguments);
 try{if(!DATA.m||!DATA.f){LATE.push([g,0,team,k,variant]);g.visible=g.visible;return g}dressS(g,team,k,variant)}catch(e){console.error(e)}
 return g};

const an0=animate;animate=function(m,dt,shot){const u=m.userData;try{if(u.rig&&dt){const y=m.position.y;if(u.ly===undefined)u.ly=y;const vy=(y-u.ly)/dt;u.ly=y;let gy=y;try{gy=floor(m.position.x,m.position.z,y)}catch(_){}const air=(y-gy>.35||vy<-3)&&u.state==='stand'&&!u.seated;if(u.air&&!air)u.landT=performance.now();u.air=air;if(shot&&shot!==u.sh){u.sh=shot;const wi=parseInt(u.w);if(wi>=100&&u.k!==-1){const stab=wi===100;u.mel={t:performance.now(),n:stab?'Punch_Jab':'Sword_Attack',d:stab?500:650,sp:stab?1.4:1.8}}}
  const wl=typeof CM!=='undefined'&&CM&&CM.e?CM.e.wl:null;u.swim=wl!=null&&y<wl-.8}}catch(e){}return an0.apply(this,arguments)};

const dB=damageBot;damageBot=function(b,d,by,i){const hp=b&&b.hp;const r=dB.apply(this,arguments);try{if(b&&b.m&&b.m.userData.rig&&d>0&&(b.hp<hp||b.down)){const u=b.m.userData;u.hitT=performance.now();u.hitH=!!(i&&i.hs)}}catch(e){}return r};
try{NETX.on('dano',m=>{const o=typeof others!=='undefined'&&others.get(m.to);if(o&&o.m&&o.m.userData.rig){const u=o.m.userData;u.hitT=performance.now();u.hitH=!!(m.i&&m.i.hs)}})}catch(e){}
const p0=pose;pose=function(m,d,c){const u=m.userData,was=u.state==='down';p0.apply(this,arguments);
 if(u.rig&&d){if(!was){u.an=u.an||{};u.an.t0=performance.now()}u.tx=0;if(!u.live){m.rotation.x=0}}};
function dressZ(g,v){const r=buildU(v%3===2,0,1,v|0,true);if(!r)return false;g.traverse(o=>{if(o.isMesh&&o.name!=='lod')o.material=HID});g.add(r);g.userData.rig=r;g.userData.dressed=1;sync(g);const on=ren.shadowMap&&ren.shadowMap.enabled;r.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=!!on});return true}
const z0=zombie;zombie=function(v){const g=z0.apply(this,arguments);
 try{if(!DATA.m||!DATA.f){LATE.push([g,1,v]);return g}dressZ(g,v)}catch(e){console.error(e)}
 return g};
try{if(typeof clearStage==='function'&&phase!=='juego')clearStage()}catch(e){}
Promise.all(LOADP).then(()=>{try{if(typeof clearStage==='function'&&phase!=='juego')clearStage()}catch(e){}for(const l of LATE.splice(0)){try{const g=l[0];if(g.userData.rig)continue;if(l[1])dressZ(g,l[2]);else dressS(g,l[2],l[3],l[4])}catch(e){console.error("late",e)}}});
window.SOLDADOS={KMAP};
})();
