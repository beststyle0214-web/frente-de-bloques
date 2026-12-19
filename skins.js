// ENTREGA 92 — Skins: uniformes (colores y camuflaje) + accesorios (pasamontañas, mochila, capucha).
// Se compran/usan en la tienda (OPERADORES) y los demás jugadores te ven con tu skin (viaja en el código de aspecto).
(function(){
 // c=chaqueta, l=pantalón, b=botas, g=equipo; camo = manchas de camuflaje [tono1,tono2,tono3]
 const SK=[null,
  {n:'Selva',p:350,c:0x4a5a32,l:0x3a4a28,b:0x2a2418,g:0x2d3a20,camo:[0x56683a,0x3b4a2a,0x2a3820]},
  {n:'Desierto',p:350,c:0xb89a62,l:0xa88a52,b:0x6a5a38,g:0x7a6a40,camo:[0xc4a86e,0x9a7e4a,0x8a6e3e]},
  {n:'Nieve',p:500,c:0xdfe6ea,l:0xc8d0d6,b:0x6a7580,g:0x9aa5ad,camo:[0xeef3f6,0xc4ccd2,0xaab4bc]},
  {n:'Urbano',p:500,c:0x5a5f66,l:0x3a3e44,b:0x1c1d20,g:0x22252a,camo:[0x6a7078,0x4a4f56,0x33373c]},
  {n:'Noche',p:700,c:0x1c1d20,l:0x17181a,b:0x0c0c0e,g:0x0f1012},
  {n:'Comando rojo',p:900,c:0x8a2a24,l:0x2c2e32,b:0x141415,g:0x3a1a18},
  {n:'Naval',p:700,c:0x2a4a7a,l:0x1d2f4a,b:0x10141c,g:0x14202f},
  {n:'Oro',p:1500,c:0xc9a13a,l:0x7a6420,b:0x2a2210,g:0x5a4818}];
 const ACC=[null,{n:'Pasamontañas',p:250},{n:'Mochila táctica',p:400},{n:'Capucha',p:300},{n:'Pasamontañas y mochila',p:600}];
 window.SKINU=SK;window.ACCU=ACC;
 // tienda: nuevas categorías
 SK.forEach((s,i)=>{if(s)SHOP.push(['skin',i,s.n,s.p])});SHOP.push(['skin',0,'Uniforme estándar',0]);
 ACC.forEach((s,i)=>{if(s)SHOP.push(['acc',i,s.n,s.p])});SHOP.push(['acc',0,'Sin accesorios',0]);
 try{CT.ope.push('skin','acc')}catch(e){}
 try{SHOPT.push(['skin','Uniformes'],['acc','Accesorios'])}catch(e){}
 // código de aspecto: 2 dígitos más (skin y accesorio) para que los demás te vean con tu skin
 const CK=['head','face','pants','boots','pack','belt','knee','vest','glove','sleeve','watch','band','skin','acc'];
 window.cosCode=()=>CK.map(k=>(S.cos[k]|0)%10).join('');
 window.cosDecode=q=>{const o={};if(typeof q==='string'&&q.length>=12)CK.forEach((k,i)=>o[k]=+q[i]||0);return o};
 // ----- color por zonas del cuerpo + camuflaje por manchas (según posición del vértice) -----
 const hash=(x,y,z)=>{let h=(Math.floor(x*6)*73856093)^(Math.floor(y*6)*19349663)^(Math.floor(z*6)*83492791);h=(h^(h>>>13))*1274126177;return((h^(h>>>16))>>>0)/4294967295};
 function pinta(m,id){const r=m.userData.rig;if(!r)return false;const p=r.getObjectByName('piel');if(!p||!p.userData.zd)return false;
  const s=SK[id|0],g=p.geometry,z=p.userData.zd,pal=p.userData.pal0.slice(),n=z.length,col=new Float32Array(n*3),c=new THREE.Color(),pos=g.attributes.position;
  if(s){pal[1]=s.c;pal[2]=s.l;pal[3]=s.b;pal[4]=s.g}
  for(let i=0;i<n;i++){let hx=pal[z[i]];
   if(s&&s.camo&&(z[i]===1||z[i]===2)){const h=hash(pos.getX(i),pos.getY(i),pos.getZ(i));hx=s.camo[h<.38?0:h<.72?1:2]}
   c.set(hx);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  g.setAttribute('color',new THREE.BufferAttribute(col,3));return true}
 window.pintaSkin=pinta;

 // ----- accesorios (piezas del paquete de ropa pegadas a los huesos del soldado) -----
 // k: partes del modelo, b: hueso (4 cabeza, 2 pecho), h: alto en metros, y/z: desplazamiento respecto al hueso
 const AP={mask:{k:['mask_'],b:4,h:.3,y:.02,z:.02},pack:{k:['backpack_.001','streps_.001','coveres_.003'],b:2,h:.6,y:-.12,z:-.4},hood:{k:['hood out__jacket','hood in__jacket'],b:4,w:.42,y:-.05,z:-.05}};
 window.ACCP=AP;
 const ACCS=[[],['mask'],['pack'],['hood'],['mask','pack']];
 function ponAcc(m,id){const r=m.userData.rig;if(!r||!window.GLBM||!GLBM.listo('ropa'))return false;const R=r.userData;if(!R||!R.bones)return false;
  R.bones.forEach(b=>{for(let i=b.children.length-1;i>=0;i--){if(b.children[i].userData.accE)b.remove(b.children[i])}});
  (ACCS[id|0]||[]).forEach(n=>{const a=AP[n],g=GLBM.make('ropa',a.w?{only:a.k,w:a.w}:{only:a.k,h:a.h});if(!g)return;g.userData.accE=1;g.position.set(0,a.y,a.z);R.bones[a.b].add(g)});return true}
 window.ponAcc=ponAcc;
 const od=window.dress;window.dress=function(m,cs){const c=cs||S.cos||{};try{const sk=c.skin|0;if(m&&m.userData&&m.userData.skinId!==sk){if(pinta(m,sk))m.userData.skinId=sk}}catch(e){console.error('skin',e)}try{const ac=c.acc|0;if(m&&m.userData&&m.userData.accId!==ac){if(ponAcc(m,ac))m.userData.accId=ac}}catch(e){console.error('acc',e)}return od.apply(this,arguments)};
})();
