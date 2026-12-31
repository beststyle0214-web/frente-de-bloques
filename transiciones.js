// ENTREGA 163 — TRANSICIONES SUAVES. Las pantallas (tienda, armería, soldado, inventario, mapas, misiones, sala, resultados) entran con un
// desvanecido corto + deslizamiento de 10 px; las pestañas y botones del menú "se hunden" al tocarlos; el menú MÁS aparece con suavidad.
// Solo CSS (lo hace la tarjeta gráfica). Se apaga con "reducir movimiento" del teléfono o S.opt.sinVidaMenu.
(function(){
 try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(S&&S.opt&&S.opt.sinVidaMenu)return}catch(e){}
 const st=document.createElement('style');
 st.textContent='@keyframes mvIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}@keyframes mvIn2{from{opacity:0}to{opacity:1}}'
 +'#tnd,#arm,#sl2,#inv,#selmapa,#mis,#sala,#fin{animation:mvIn2 .22s ease-out}'     // al aparecer (display none → visible) se repite sola
 +'#arm.tr>.eq,#arm.tr>.mj{animation:mvIn .22s ease-out}'                           // cambio entre equipamiento y mejora de armas
 +'#mp .mas2{animation:mvIn .15s ease-out}'
 +'#mp .tabs button,#mp .start,#mp .clk,#mp .cam,#mp .eng{transition:transform .12s ease,filter .15s ease}'
 +'#mp .tabs button:active,#mp .start:active,#mp .clk:active,#mp .eng:active{transform:scale(.96)}';
 document.head.appendChild(st);
})();
