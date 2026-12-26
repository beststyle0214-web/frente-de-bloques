// ENTREGA 99 — RENDIMIENTO: objetivo 60 FPS estables.
//  1) Gobernador de calidad: mide el tiempo real de cada imagen. Si el juego baja de ~52 FPS, baja la calidad POR ESCALONES
//     (resolución → distancia de dibujo → vegetación → sombras) y cuando hay margen sube de nuevo despacio, sin saltos (histéresis).
//  2) Los soldados/zombis que están detrás de la cámara o más lejos de la distancia de dibujo NO se envían a la tarjeta gráfica.
//  3) Las mallas de hierba y arbustos tienen menos triángulos (ver modelos/glb) — ahorro de ~50 mil triángulos en el Mini Royale/Alcatraz.
// Con "Mostrar FPS" activado se ve el escalón actual (Q0 = máxima calidad … Q5 = mínima).
(function(){
 window.GOB={nivel:0,dk:1,veg:1};window.GOB_ON=true;
 const NIV=[{s:1,dk:1,v:1,sh:1},{s:.9,dk:1,v:1,sh:1},{s:.8,dk:.9,v:.7,sh:1},{s:.7,dk:.8,v:.5,sh:0},{s:.62,dk:.7,v:.3,sh:0},{s:.55,dk:.6,v:0,sh:0}];
 let tPrev=0,acc=0,n=0,okWin=0,cool=0,lockUp=0,lastDown=-99,lastUp=-99,sombraUser=null,antes=0,chk=false,tope=NIV.length-1,salta=0;
 const ahora=()=>performance.now()/1000;
 const objetivoMs=()=>1000/Math.min(60,S.opt.cap||60);
 function aplica(){const N=NIV[GOB.nivel];dynScale=N.s;GOB.dk=N.dk;GOB.veg=N.v;
  try{if(window.GRN){GRN.cx=1e9}}catch(e){}
  try{if(N.sh===0){if(ren.shadowMap.enabled){sombraUser=true;shadows(false)}}else if(sombraUser&&S.opt.shad){shadows(true);sombraUser=null}}catch(e){}
  try{applyOpt()}catch(e){}}
 // ENTREGA 132: calidad fija elegida por el jugador (S.opt.qfix: 0 = automática, 1..6 = nivel Q0..Q5 fijo; el gobernador no la cambia)
 window.GOB_FIJA=function(){const q=S.opt.qfix|0;if(q>0&&GOB.nivel!==q-1){GOB.nivel=Math.min(NIV.length-1,q-1);aplica()}else if(!q&&GOB.nivel){GOB.nivel=0;aplica()}};
 function paso(ms){const T0=objetivoMs(),t=ahora();
  if(S.opt.qfix>0){if(GOB.nivel!==S.opt.qfix-1)GOB_FIJA();return}
  if(window.GOB_ON===false)return;
  if(salta>0){salta--;return}      // las primeras imágenes tras un cambio de calidad no cuentan (el cambio mismo da un tirón)
  acc+=ms;n++;if(n<45)return;const media=acc/n;acc=n=0;
  // ENTREGA 127: si bajar la calidad NO mejoró los FPS (el móvil se limita por el procesador, no por la imagen), se deshace y no se baja más:
  // así no se queda siempre en Q5 (borroso, sin vegetación y sin lejanía) sin ganar nada.
  if(chk){chk=false;if(GOB.nivel>0&&media>antes*.93){GOB.nivel--;tope=GOB.nivel;lastUp=t;lastDown=t;lockUp=t+120;salta=12;aplica();return}}
  if(media>T0*1.15&&GOB.nivel<tope&&t-lastDown>2.2){
    if(t-lastUp<15)lockUp=t+40;      // subió hace poco y volvió a fallar: se queda abajo un buen rato
    antes=media;chk=true;GOB.nivel++;lastDown=t;okWin=0;salta=12;aplica();return}
  if(media<T0*1.04&&GOB.nivel>0&&t>lockUp&&t-lastDown>8&&t-lastUp>4){if(++okWin>=4){okWin=0;GOB.nivel--;lastUp=t;salta=12;aplica()}}else if(media>=T0*1.04)okWin=0}
 // ---- recorte de personajes fuera de cámara ----
 const fr=new T.Frustum(),mx=new T.Matrix4(),sp=new T.Sphere(new T.Vector3(),1.7);
 function recorta(){cam.updateMatrixWorld();mx.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(mx);
  const lim=cam.far*1.02;
  const f=o=>{const m=o&&o.m;if(!m||!m.userData)return;const u=m.userData,h=u.zr3||u.rig;if(!h)return;
   sp.center.set(m.position.x,m.position.y+1,m.position.z);const d=Math.hypot(m.position.x-cam.position.x,m.position.z-cam.position.z);
   const vis=d<lim&&(d<3||fr.intersectsSphere(sp));if(h.visible!==vis&&!(u.zr3&&h===u.rig))h.visible=vis};
  for(const b of bots)f(b);for(const o of others.values())f(o)}
 const or=ren.render;ren.render=function(){try{const t=performance.now();
   if(phase==='juego'&&playing){recorta();
    const c=document.getElementById('carga');
    if(tPrev&&!document.hidden&&(!c||c.style.display!=='flex')&&document.getElementById('panel').style.display!=='block'){const ms=t-tPrev;if(ms<250)paso(ms)}
    tPrev=t}else{tPrev=0;acc=n=0}}catch(e){}
  return or.apply(this,arguments)};
 // al empezar partida el gobernador parte desde la mejor calidad
 const nm=newMatch;newMatch=function(){try{if(S.opt.qfix>0)GOB_FIJA();else if(GOB.nivel){GOB.nivel=0;aplica()}tope=NIV.length-1;chk=false;salta=0;acc=n=0;okWin=0;lockUp=0}catch(e){}return nm.apply(this,arguments)};
 // nivel en el contador de FPS
 setInterval(()=>{try{const e=document.getElementById('fps');if(e&&S.opt.fps&&!/ Q\d/.test(e.textContent))e.textContent+=' Q'+GOB.nivel;else if(e&&/ Q\d/.test(e.textContent))e.textContent=e.textContent.replace(/ Q\d/,' Q'+GOB.nivel)}catch(x){}},500);
})();
