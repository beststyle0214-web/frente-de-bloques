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
 let sp=null,tm=0;
 function mostrar(ms){if(!sp){sp=document.createElement('div');sp.id='splash';sp.innerHTML='<img src="fotos/icono.png" alt=""><div class="pt"><i></i><i></i><i></i></div>';document.body.appendChild(sp)}
  sp.style.display='flex';sp.style.opacity='1';clearTimeout(tm);tm=setTimeout(()=>{sp.style.opacity='0';setTimeout(()=>{if(sp)sp.style.display='none'},380)},ms)}
 const ol=loading;loading=function(text,steps,done,kind){mostrar(kind==='reaparecer'?700:1500);return ol.apply(this,arguments)};
})();
