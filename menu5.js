// ENTREGA 171 — ARTE DE GEMINI EN LAS DEMÁS PANTALLAS (fondo de acero, barra de título, botones verde/dorado/gris,
// categorías normal/seleccionada y casillas). Solo CSS: las funciones no cambian. Se aplica a Armamento y Tienda;
// el fondo y la barra también a Inventario, Mapa, Misiones, Sala y pantalla final.
(function(){
 const F='fotos/';
 // pieza en 3 partes (extremos sin deformar): img, alto h, ancho del extremo en px de la imagen original (sl) y alto original (oh)
 const b3=(img,h,sl,oh)=>`--h:${h};height:var(--h)!important;min-height:0!important;box-sizing:border-box!important;border:0 solid transparent!important;border-width:0 calc(var(--h)*${(sl/oh).toFixed(3)})!important;border-image:url(${F}${img}) 0 ${sl} 0 ${sl} fill/0 calc(var(--h)*${(sl/oh).toFixed(3)}) 0 stretch!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding-top:0!important;padding-bottom:0!important`;
 const btn=img=>b3(img,'clamp(30px,10vh,40px)',48,122);
 const cat=img=>b3(img,'clamp(34px,10.5vh,44px)',48,95);
 const st=document.createElement('style');
 st.textContent=`
/* fondos de acero (Armamento y Soldado conservan su fondo con el soldado) */
#tnd,#inv,#selmapa,#mis,#sala,#fin{background:linear-gradient(#0008,#0008),url(${F}ui_fondo.jpg) center/cover!important}
/* barra de título */
#arm .cab,#tnd .cab,#inv .cab,#selmapa .cab,#mis .cab,#sala .cab,#sl2 .cab{${b3('ui_barra.png','min(14vh,54px)',50,119)};border-width:0 calc(var(--h)*.42)!important;display:flex;align-items:center;gap:10px;margin:2px 6px 0;height:var(--h)!important;padding:0 4px!important}
#arm .cab h2,#tnd .cab h2{margin-left:2px}
/* categorías laterales de la Tienda y de Armamento */
#tnd .lat button,#arm .cats button{${cat('ui_cat.png')};justify-content:flex-start;padding:0!important}
#tnd .lat button.on,#arm .cats button.on{border-image-source:url(${F}ui_cat_on.png)!important;color:#ffe9a6!important}
#arm .cats button{height:min(14vh,56px)!important;border-width:0 calc(min(14vh,56px)*.5)!important}
/* pestañas ARMAMENTO 1/2/3 y botones secundarios */
#arm .b2{${btn('ui_cat.png')};color:#fff}
#arm .b2.on{border-image-source:url(${F}ui_cat_on.png)!important;color:#ffe9a6!important}
#arm .oro{${btn('ui_btn_oro.png')};color:#2a1a00!important;font-weight:800}
/* botón COMPRAR / USAR / EN USO de la Tienda */
#tnd .pr button{${b3('ui_btn_verde.png','clamp(24px,7.5vh,30px)',48,122)};min-width:80px;color:#0d2a00!important;font-weight:800;font-size:12px}
#tnd .pr button.no{border-image-source:url(${F}ui_btn_gris.png)!important;color:#c8d0d8!important}
#tnd .pr button.on,#tnd .pr button.us{border-image-source:url(${F}ui_btn_oro.png)!important;color:#2a1a00!important}
/* tarjetas y casillas de equipo */
#arm .fl>div{background:none!important;border:0 solid transparent!important;border-width:8px!important;border-image:url(${F}ui_casilla.png) 70 fill/8px stretch!important;border-radius:0!important}
#tnd .tk{border:0 solid transparent!important;border-width:7px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/7px stretch!important;border-radius:0!important;background:none!important}
#tnd .tk .im{height:min(16vh,76px)!important}#tnd .tk .nm{padding-bottom:2px}
`;
 document.head.appendChild(st);
})();
