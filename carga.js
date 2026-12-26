// ENTREGA 94 — Pantalla de carga: primero sale solo el icono del juego con puntos saltando (animado), y luego la pantalla de carga normal con su barra.
(function(){
 const css=document.createElement('style');css.textContent=`
 #splash{position:fixed;inset:0;z-index:130;background:radial-gradient(circle at 50% 40%,#1b2a38,#070b10);display:flex;flex-direction:column;align-items:center;justify-content:center;transition:opacity .35s}
 #splash img{width:min(30vh,150px);height:min(30vh,150px);border-radius:22%;box-shadow:0 0 30px #000a;animation:spl 1.6s ease-in-out infinite}
 #splash .pt{display:flex;gap:12px;margin-top:5vh}#splash .pt i{width:11px;height:11px;border-radius:50%;background:#f2c230;animation:sal .7s ease-in-out infinite}
 #splash .pt i:nth-child(2){animation-delay:.12s}#splash .pt i:nth-child(3){animation-delay:.24s}
 @keyframes sal{0%,100%{transform:translateY(0);opacity:.55}45%{transform:translateY(-14px);opacity:1}}
 @keyframes spl{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}`;
 document.head.appendChild(css);
 let sp=document.getElementById('splash'),vis=!!sp,t0=performance.now();if(vis)document.body.classList.add('cargando');
 const css2=document.createElement('style');css2.textContent='body.cargando>*:not(#splash):not(#carga):not(script):not(style){visibility:hidden!important}#carga #cfoto,#carga #cpie{display:none!important}#panel{z-index:110!important}';document.head.appendChild(css2);
 function crea(){if(!sp)sp=document.getElementById('splash');if(!sp){sp=document.createElement('div');sp.id='splash';sp.innerHTML='<img src="fotos/logo.png" alt="Frente de Bloques"><div class="pt"><i></i><i></i><i></i></div>';document.body.appendChild(sp)}return sp}
 // el icono se muestra SIEMPRE que la pantalla de carga antigua (barra) esté activa, en cualquier lugar donde salga; así no queda ninguna barra inmóvil.
 // mientras carga, todo lo demás (marcador del battle royale, chat, botones...) queda oculto.
 function tick(){try{const c=document.getElementById('carga'),on=!!c&&getComputedStyle(c).display!=='none';
  if(on&&!vis){vis=true;t0=performance.now();const e=crea();e.style.display='flex';e.style.opacity='1';document.body.classList.add('cargando')}
  else if(!on&&vis&&performance.now()-t0>600){vis=false;document.body.classList.remove('cargando');const e=sp;e.style.opacity='0';setTimeout(()=>{if(!vis)e.style.display='none'},380)}}catch(e){}}
 setInterval(tick,60);tick();
})();
