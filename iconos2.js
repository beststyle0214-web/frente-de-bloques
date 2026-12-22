// ENTREGA 97 — Iconos exactos: cada uniforme (skin), accesorio, manga y pulsera se dibuja con el MODELO REAL del soldado
// vestido con esa pieza (no un dibujo genérico); las granadas y explosivos usan su color real del juego.
// Se generan una sola vez (fuera de pantalla) y se guardan; mientras el modelo no esté cargado se muestra el icono simple y se reintenta.
(function(){
 const cache=new Map();let R=null,pend=false;
 const STD=['hips','spine','chest','neck','head','thighR','shinR','footR','thighL','shinL','footL','upperR','foreR','handR','upperL','foreL','handL'];
 function listo(){return !!(window.GLBM&&GLBM.listo('ropa'))}
 function render(t,i){
  if(!listo())return null;
  let m=null;try{m=soldier(1,0,{},1,1)}catch(e){return null}
  try{const cos={};cos[t]=i;dress(m,cos);if(!m.userData.rig){dropSoldier(m);return null}
   m.userData.state='stand';for(let k=0;k<3;k++)animate(m,.05);try{if(m.userData.gunMesh)m.userData.gunMesh.visible=false;if(m.userData.rig){const gm=m.userData.rig.getObjectByName&&m.userData.rig.getObjectByName('arma');if(gm)gm.visible=false}}catch(e){}
   if(!R){R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(192,192,false)}
   if(R.getContext().isContextLost()){R=null;dropSoldier(m);return null}
   const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x667788,1.5));const l=new T.DirectionalLight(0xffffff,.9);l.position.set(-1,2,-3);sc.add(l);
   m.position.set(0,0,0);m.rotation.y=0;sc.add(m);m.updateMatrixWorld(true);
   const ca=new T.PerspectiveCamera(26,1,.1,30),P=(x,y,z,lx,ly,lz,f)=>{ca.position.set(x,y,z);ca.fov=f||26;ca.updateProjectionMatrix();ca.lookAt(lx,ly,lz)};
   if(t==='skin')P(0,1.0,-4.2,0,.95,0,22);
   else if(t==='acc'){if(i===2)P(.4,1.3,2.4,0,1.2,0,30);else if(i===4)P(1.8,1.45,1.9,0,1.3,0,30);else P(0,1.6,-1.6,0,1.56,0,30)}
   else if(t==='sleeve')P(-1.4,1.3,-1.4,0,1.22,0,20);
   else{const B=m.userData.rig.userData.bones,h=B[STD.indexOf('handR')]||B[12],v=new T.Vector3();h.getWorldPosition(v);P(v.x-.45,v.y+.1,v.z-.55,v.x,v.y,v.z,24)}
   R.setClearColor(0,0);R.render(sc,ca);const url=R.domElement.toDataURL();dropSoldier(m);
   if(url.length<2500)return null;return url}
  catch(e){try{dropSoldier(m)}catch(x){}console.error('icono',e);return null}}
 window.opIcon=function(t,i){const k=t+i;if(cache.has(k))return cache.get(k);const u=render(t,i);if(u){cache.set(k,u);return u}
  if(!pend){pend=true;setTimeout(()=>{pend=false;try{const tn=document.getElementById('tnd');if(tn&&tn.style.display==='block')shop();else if(window.inv&&inv.style.display==='block')drawInv&&drawInv()}catch(e){}},1500)}return null};
 const e0=eqImg;eqImg=function(t,i){const r=e0.apply(this,arguments);if(r)return r;if(i>0&&(t==='skin'||t==='acc'||t==='sleeve'||t==='band'))return window.opIcon(t,i);return null};
 // ---- granadas y explosivos: dibujo con el color real que tienen en el juego ----
 const hx=c=>'#'+(c>>>0).toString(16).padStart(6,'0');
 window.nadeIcon=function(k){let c=0x888888;try{c=COLOR[k]||c}catch(e){}const f=hx(c);
  const g=k==='mina'?`<ellipse cx="50" cy="62" rx="34" ry="12" fill="#222"/><ellipse cx="50" cy="55" rx="32" ry="12" fill="${f}" stroke="#000" stroke-width="2"/><circle cx="50" cy="52" r="5" fill="#d33"/>`
   :k==='c4'?`<rect x="14" y="36" width="72" height="34" rx="3" fill="${f}" stroke="#000" stroke-width="2"/><rect x="22" y="42" width="30" height="14" fill="#1b1b1b"/><circle cx="68" cy="49" r="4" fill="#e33"/><path d="M86 52 q10 -6 6 -20" stroke="#d9a" stroke-width="2.4" fill="none"/>`
   :`<ellipse cx="50" cy="60" rx="22" ry="26" fill="${f}" stroke="#000" stroke-width="2.4"/><rect x="42" y="28" width="16" height="10" fill="#333"/><path d="M58 30 q18 -8 20 8" stroke="#bbb" stroke-width="3" fill="none"/><circle cx="62" cy="33" r="4" fill="none" stroke="#ccc" stroke-width="2"/>${k==='flash'?'<path d="M30 56 l14 0 -6 10 14 0 -10 16" stroke="#fff" stroke-width="3" fill="none"/>':k==='proximidad'?'<circle cx="50" cy="62" r="7" fill="#e33"/>':k==='impacto'?'<path d="M36 52h28M36 62h28M36 72h28" stroke="#0006" stroke-width="3"/>':'<path d="M34 50h32M34 60h32M34 70h32M42 40v40M58 40v40" stroke="#0005" stroke-width="2"/>'}`;
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${g}</svg>`)};
})();
