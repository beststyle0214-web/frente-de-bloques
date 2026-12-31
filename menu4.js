// ENTREGA 166 — ARTE DE GEMINI EN EL MENÚ PRINCIPAL. Solo CSS: cambia el fondo de BATALLA, píldoras (pestañas, perfil, monedas, CAMBIAR),
// tarjetas (9 cortes: las esquinas no se deforman), círculos de ajustes/regalo con su engranaje y su caja. Las funciones no cambian.
(function(){
 const F='fotos/';
 const st=document.createElement('style');
 // cápsula en 3 partes: los dos extremos redondos (mitad del alto) no se estiran; solo el centro se alarga. h = alto de la pieza.
 const cap=(img,h)=>`--h:${h};height:var(--h)!important;min-height:0!important;box-sizing:border-box!important;border:0 solid transparent!important;border-width:0 calc(var(--h)/2)!important;border-image:url(${F}${img}) 0 80 0 80 fill/0 calc(var(--h)/2) 0 stretch!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding-top:0!important;padding-bottom:0!important;display:flex;align-items:center`;
 const pil=cap('ui_pildora.png','clamp(30px,9.5vh,38px)');
 st.textContent=`
/* BATALLA */
#mp .cR .start{${cap('ui_batalla.png','clamp(44px,15vh,58px)')};flex-direction:column;justify-content:center;filter:drop-shadow(0 0 10px #b6e83c88);color:#16300a!important;text-shadow:0 1px 0 #ffffff66}
#mp .cR .start small{color:#2a4a12!important}
/* pestañas */
#mp .tabs{${cap('ui_pildora.png','clamp(32px,10.5vh,40px)')};padding:0!important;gap:0}
#mp .tabs button{background:none!important}
#mp .tabs button.on{${cap('ui_pildora_oro.png','clamp(24px,8vh,30px)')};color:#2a1a00!important;justify-content:center;padding:0!important}#mp .tabs button{padding:0 clamp(8px,1.6vh,12px);height:clamp(24px,8vh,30px)}
/* perfil, monedas, aviso */
/* ENTREGA 169: monedas con arte propio (normal dorada, premium gema azul) */.mon i,.pr i{background:url(${F}ui_moneda.png) center/contain no-repeat!important;border:0!important;color:transparent!important;font-size:0!important;border-radius:0!important;filter:drop-shadow(0 1px 2px #000a)}.mon i.gm,.pr i.gm{background-image:url(${F}ui_gema.png)!important}#mp .mon i{width:26px!important;height:26px!important}#mp .mon{gap:6px!important}#mp .mon i.gm{margin-left:6px}.gmas{width:22px;height:22px;padding:0;margin-left:2px;border-radius:50%;border:1px solid #bfffb0aa;background:radial-gradient(#7be34a,#2f8a1c);color:#0a2a00;display:flex;align-items:center;justify-content:center;flex:none}.gmas svg{width:14px;height:14px;stroke-width:3}.gmas:active{transform:scale(.9)}#mp .perfil,#mp .mon{${pil}}#mp .hint{${cap('ui_pildora.png','clamp(26px,7.8vh,32px)')};font-size:clamp(9px,1.9vh,11.5px);justify-content:center}
#mp .perfil{padding:0 4px 0 0!important;gap:7px}#mp .mon{padding:0!important;gap:8px}#mp .hint{--h:clamp(26px,7.8vh,32px)!important;height:var(--h)!important;padding:0!important}
/* CAMBIAR */
#mp .modo .v,#mp .mapac .v{${cap('ui_pildora.png','clamp(18px,5.2vh,22px)')};padding:0!important;color:#e8eef5;justify-content:center;font-size:9px;line-height:1}
/* círculos: ajustes y regalo */
#mp .eng{background:url(${F}ui_circulo.png) center/100% 100% no-repeat!important;border:0!important;border-radius:0!important;width:38px!important;height:38px!important}
#mp .eng svg,#mp .eng img{opacity:0}
#mp #mpOpc{background:url(${F}ui_engrane.png) center/58% no-repeat,url(${F}ui_circulo.png) center/100% 100% no-repeat!important}
#mp #mpReg{background:url(${F}ui_regalo.png) center/62% no-repeat,url(${F}ui_circulo.png) center/100% 100% no-repeat!important}
/* tarjetas: marco de 9 cortes */
#mp .esc,#mp .armac,#mp .reto,#mp .modo{border:clamp(8px,2.8vh,12px) solid transparent!important;border-image:url(${F}ui_tarjeta.png) 30 fill/clamp(8px,2.8vh,12px) stretch!important;border-radius:0!important;background-clip:padding-box;box-shadow:none!important;background-color:transparent}
#mp .reto.listo{filter:drop-shadow(0 0 8px #f2c230cc)}
#mp .cR .modo{height:max(min(33vh,138px),112px)}
#mp .modo .mapac{height:min(11vh,44px)!important}#mp .modo .chips{bottom:calc(min(11vh,44px) + 5px)!important}
#mp .modo{overflow:hidden}
@media(max-height:340px){#mp .modo small{display:none}#mp .modo b{font-size:15px}#mp .cR .start small{display:none}#mp .cR .start{height:44px!important}#mp .modo .chips{bottom:calc(min(11vh,44px) + 3px)!important}}
`;
 document.head.appendChild(st);
})();
