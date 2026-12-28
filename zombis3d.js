// ENTREGA 94 — Zombis nuevos (paquete "Polyart zombies") con esqueleto y animación propia.
// Hay 10 zombis distintos (z0..z9). Cada uno se carga cuando se necesita; mientras llega se ve el zombi viejo.
// El paquete trae una sola animación (un ciclo de 2,3 s con arremetida); se reproduce más lenta quieto y más rápida al correr.
(function(){
 const T=THREE,CACHE={},NZ=10;let TEX=null;
 function textura(){if(TEX)return TEX;const im=new Image();TEX=new T.Texture(im);TEX.flipY=false;TEX.magFilter=T.NearestFilter;im.onload=()=>{TEX.needsUpdate=true};im.src='/modelos/glb/zombis/zombis_tex.png';return TEX}
 function cargar(k){return CACHE[k]||(CACHE[k]=fetch('/modelos/glb/zombis/z'+k+'.json').then(r=>r.json()).catch(()=>null))}
 const M4=a=>new T.Matrix4().fromArray(a);
 function construye(d,tinte){
  const bones=d.bones.map(b=>{const o=new T.Bone();o.name=b.n;o.position.set(...b.t);o.quaternion.set(...b.q);o.scale.set(...b.s);return o});
  d.bones.forEach((b,i)=>{if(b.p>=0)bones[b.p].add(bones[i])});
  const raiz=new T.Group();raiz.matrixAutoUpdate=false;raiz.matrix.copy(M4(d.rootW));raiz.add(bones[0]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.u,2));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(d.j,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(d.w,4));g.setIndex(d.i);g.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({map:textura(),color:tinte,side:T.DoubleSide});
  const mesh=new T.SkinnedMesh(g,mat);mesh.frustumCulled=false;mesh.raycast=()=>{};
  const sk=new T.Skeleton(bones,d.ibm.map(M4));
  const w=new T.Group();w.add(raiz);w.add(mesh);mesh.bind(sk,new T.Matrix4());
  // centrar en x/z y apoyar los pies en y=0; el modelo mira a +Z y el juego usa -Z
  const b=d.bb,cx=(b[0]+b[3])/2,cz=(b[2]+b[5])/2,h=new T.Group();w.position.set(-cx,-b[1],-cz);h.add(w);h.rotation.y=Math.PI;
  const s=1.12;h.scale.setScalar(s);
  const o=new T.Group();o.add(h);o.updateMatrixWorld(true);
  // ejes de las piernas: el balanceo al caminar se hace alrededor del eje izquierda-derecha del modelo
  const inv=new T.Matrix4().copy(h.matrixWorld).invert(),legs=[];
  bones.forEach(b=>{const n=b.name;const th=/Thigh/.test(n),ca=/Calf/.test(n);if(!(th||ca)||!b.parent||!b.parent.isBone)return;
   const m=new T.Matrix4().multiplyMatrices(inv,b.parent.matrixWorld),q=new T.Quaternion().setFromRotationMatrix(m.clone().extractRotation?m.clone():m);
   q.setFromRotationMatrix(new T.Matrix4().extractRotation(m));const ax=new T.Vector3(1,0,0).applyQuaternion(q.invert()).normalize();
   legs.push({i:bones.indexOf(b),th,left:/\bL\b|L Thigh|L Calf/.test(n),ax})});
  o.userData.zr={d,bones,t:Math.random()*2.3,nf:d.nf,mesh,legs,ph:Math.random()*6.28,mode:'idle',chk:0};return o}
 const q0=new T.Quaternion(),q1=new T.Quaternion();
 // coloca los huesos en el instante t (segundos) del ciclo
 function posar(z,t){const d=z.d,nf=d.nf,f=((t*30)%nf+nf)%nf,a=f|0,b=(a+1)%nf,k=f-a;
  for(let i=0;i<z.bones.length;i++){const r=d.rq[i];if(r){q0.fromArray(r[a]);q1.fromArray(r[b]);z.bones[i].quaternion.copy(q0).slerp(q1,k)}
   const tr=d.tr[i];if(tr){const A=a*3,B=b*3;z.bones[i].position.set(tr[A]+(tr[B]-tr[A])*k,tr[A+1]+(tr[B+1]-tr[A+1])*k,tr[A+2]+(tr[B+2]-tr[A+2])*k)}}}
 function pon(g,v){const k=(v|0)%NZ,u=g.userData;if(u.zr3||u.zr3==='x')return;u.zr3='x';
  cargar(k).then(d=>{if(!d||!g.parent&&!g.userData.dressed&&false)return;
   const hijo=construye(d,0xe8f0d8);g.add(hijo);u.zr3=hijo;
   // el zombi viejo queda invisible (sigue ahí para los disparos), el nuevo lo reemplaza
   for(const c of g.children)if(c!==hijo)c.visible=false;
   const on=window.ren&&ren.shadowMap&&ren.shadowMap.enabled;hijo.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=!!on})})}
 const z0=zombie;zombie=function(v){const g=z0.apply(this,arguments);try{pon(g,v)}catch(e){console.error('zombi3d',e)}return g};
 // animación: se actualiza junto con la del resto de personajes
 // ---- estados: quieto (balanceo), caminar/correr (piernas) y atacar (arremetida del paquete) ----
 const qs=new T.Quaternion();
 const cerca=(m)=>{const p=m.position;let best=1e9;
  if(typeof down!=='undefined'&&!down&&!(typeof isZ==='function'&&isZ(team)))best=Math.hypot(pos.x-p.x,pos.z-p.z);
  for(const o of bots){if(o.down||!o.m||o.m===m||(typeof isZ==='function'&&isZ(o.t)))continue;const d=Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(d<best)best=d}
  for(const o of others.values()){if(o.down||!o.m||o.m===m||(typeof isZ==='function'&&isZ(o.t)))continue;const d=Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(d<best)best=d}
  return best};
 const an0=animate;animate=function(m,dt){const r=an0.apply(this,arguments);try{const u=m.userData,h=u.zr3;if(h&&h.userData&&h.userData.zr&&dt){
   const z=h.userData.zr;if(u.rig)u.rig.visible=false;
   {const dd=Math.hypot(m.position.x-pos.x,m.position.z-pos.z);z.skip=(z.skip||0)+1;if(dd>55&&z.skip%4)return r;if(dd>28&&z.skip%2)return r}   // lejos: se anima menos seguido
   if(u.state!=='down'){
    // ¿hay alguien al alcance? (se mira 4 veces por segundo)
    z.chk-=dt;if(z.chk<=0){z.chk=.25;z.near=cerca(m)<2.3}
    const sp=u.speed||0;
    if(z.near){z.mode='atk';z.t+=dt*1.25;const tt=.5+((z.t*1)%.6);posar(z,tt)}
    else{z.mode=sp>.4?'walk':'idle';z.t+=dt*(.5+Math.min(1,sp/6)*.3);
     const L=1.05,x=z.t%(2*L),tt=1.15+(x<L?x:2*L-x);posar(z,tt);   // vaivén suave del tramo tranquilo del ciclo
     if(sp>.4){z.ph+=dt*sp*2.1;const k=Math.min(1,sp/3),A=(sp>4.6?.85:.6)*k;
      for(const l of z.legs){const f=Math.sin(z.ph+(l.left?0:Math.PI));const ang=l.th?-f*A:Math.max(0,f)*A*1.3+.05;
       qs.setFromAxisAngle(l.ax,ang);const b=z.bones[l.i];b.quaternion.premultiply(qs)}}}}}}catch(e){}return r};
 window.ZOMBIS3D={cargar,NZ,construye,posar};
})();
