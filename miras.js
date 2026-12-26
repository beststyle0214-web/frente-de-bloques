// ENTREGA 129 — MIRAS NUEVAS (imágenes hechas con Gemini): sniper, x6, x4, x2, punto rojo y holográfica.
// La imagen se pone encima del juego cuando apuntas; la lente es transparente (se ve el mundo) y el resto del visor es el marco.
// Las miras "grandes" (sniper, x6, x4) tapan con negro todo lo de fuera del visor; punto rojo, holográfica y x2 dejan ver el mundo alrededor.
// Qué mira lleva cada arma: Armería → Mira (De hierro / Punto rojo / Holográfica / 4x / 6x / 2x). Los francotiradores traen la mira sniper de serie.
(function(){
 // f = archivo, v = alto de la lente en % de la altura de pantalla, fr = parte de la imagen que ocupa la lente, neg = negro por fuera
 const CFG={sniper:{ar:0.992,f:'mira_sniper',v:84,fr:.582,neg:1},x6:{ar:1.108,f:'mira_x6',v:80,fr:.571,neg:1},x4:{ar:1.093,f:'mira_x4',v:78,fr:.589,neg:1},
            x2:{ar:1.245,f:'mira_x2',v:62,fr:.527,neg:0},punto:{ar:1.035,f:'mira_punto',v:54,fr:.556,neg:0},holo:{ar:1.036,f:'mira_holo',v:40,fr:.345,neg:0}};
 const st=document.createElement('style');
 st.textContent='body.mirx #aviso{opacity:0!important}#mirx{position:fixed;inset:0;z-index:5;pointer-events:none;display:none;align-items:center;justify-content:center;opacity:0;transition:opacity .1s}#mirx.neg img{box-shadow:0 0 0 200vmax #000}#mirx img{position:absolute;display:block;max-width:none}body.mirx #lente,body.mirx #mira,body.mirx #vmira{display:none!important}.tc,.wb{transition:opacity .12s}body.mirx .tc,body.mirx .wb{opacity:0!important}'   /* al apuntar con mira se ocultan el reloj/marcador y la barra de armas y munición */;
 document.head.appendChild(st);
 const root=document.createElement('div');root.id='mirx';const im=document.createElement('img');im.alt='';im.draggable=false;root.appendChild(im);document.body.appendChild(root);
 for(const k in CFG){const p=new Image();p.src='fotos/'+CFG[k].f+'.png'}           // se precargan para que no haya parpadeo
 let cur=null;
 function show(k){if(k===cur)return;cur=k;const c=k&&CFG[k];
  if(!c){root.style.opacity=0;document.body.classList.remove('mirx');setTimeout(()=>{if(!cur)root.style.display='none'},120);return}
  const h=c.v/c.fr;im.src='fotos/'+c.f+'.png';im.style.width=h+'vh';im.style.height=(h*c.ar)+'vh';im.style.left='50%';im.style.marginLeft=(-h/2)+'vh';im.style.top='calc(50vh - '+(h/2)+'vh)';   // el centro de la lente queda en el centro de la pantalla; hacia abajo el soporte sale por el borde
  root.classList.toggle('neg',!!c.neg);
  root.style.display='flex';document.body.classList.add('mirx');requestAnimationFrame(()=>{if(cur)root.style.opacity=1})}
 window.MIRAS={show,CFG};
})();
