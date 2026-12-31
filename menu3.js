// ENTREGA 164 — MENÚ PRINCIPAL REORGANIZADO (formas redondeadas, columnas iguales).
//  - Arriba: ajustes y regalo (esquina izquierda), pestañas en cápsula (centro), perfil y monedas en píldoras (derecha).
//  - Columna izquierda: arma equipada + reto. Columna derecha: modo y mapa + escuadra + BATALLA (abajo, donde cae el pulgar).
//  - Mismo margen (12 px) y mismo espacio entre tarjetas (8 px) en toda la pantalla; botones más pequeños.
(function(){
 const st=document.createElement('style');
 st.textContent=`
#mp .top{height:min(14vh,52px);padding:0 12px;align-items:center}
#mp .izqb{display:flex;gap:8px;align-items:center}
#mp .eng{width:34px;height:34px;border-radius:50%;background:#0a0f14dd;border:1px solid var(--lin)}#mp .eng svg{width:19px;height:19px}
#mp .eng .dot{right:1px;top:1px}
#mp .tabs{top:8px;border:1px solid var(--lin);border-radius:999px;padding:3px;gap:2px;background:#0a0f14d9}
#mp .tabs button{border-bottom:0;border-radius:999px;padding:6px 11px;font-size:clamp(9.5px,1.8vh,12.5px);letter-spacing:.8px;position:relative}
#mp .tabs button.on{background:linear-gradient(#f4c63a,#c89418);color:#1b1500}
#mp .tabs .dot{right:3px;top:2px}
#mp .der{margin-left:auto;display:flex;gap:8px;align-items:center;height:34px}
#mp .perfil{height:34px;padding:2px 12px 2px 2px;border-radius:999px;gap:7px;background:#0a0f14dd}
#mp .perfil .av{width:30px;height:30px;border-radius:50%;overflow:hidden}#mp .perfil .av svg{width:20px;height:20px}
#mp .nom b{font-size:13px}#mp .nom small{font-size:9.5px;gap:4px}#mp .lv{font-size:10px;padding:0 4px}
#mp .xpb{width:84px;height:3px;margin-top:1px;border-radius:2px}#mp .xpb u{border-radius:2px}
#mp .mon{height:34px;padding:0 12px 0 5px;border-radius:999px;background:#0a0f14dd;border:1px solid var(--lin);font-size:15px}
#mp .mon i{width:22px;height:22px}
/* columnas */
#mp .cL,#mp .cR{position:absolute;top:min(15vh,58px);bottom:12px;width:min(31vw,268px);display:flex;flex-direction:column;gap:8px}
#mp .cL{left:12px;justify-content:space-between}#mp .cR{right:12px}
#mp .cL .armac{position:static;width:auto;margin:0}
#mp .cL .reto{flex:none;max-width:none;height:auto;padding:7px 12px 9px}
#mp .armac,#mp .reto,#mp .esc,#mp .modo{border-radius:18px}
#mp .armac{padding:8px 12px}#mp .armac img{height:min(12vh,48px)}
#mp .reto small.rt{white-space:nowrap;font-size:clamp(8px,1.7vh,9.5px)}#mp .reto small.rt em{font-size:clamp(8px,1.7vh,9.5px)}
#mp .reto .pb{height:6px;border-radius:3px;overflow:hidden}#mp .reto .pb u{border-radius:3px}
#mp .cR .modo{height:max(min(29vh,122px),104px)}#mp .cR .modo .chips span{border-radius:999px;padding:1px 8px}
#mp .modo .tx{padding:8px 12px}
#mp .modo .v,#mp .mapac .v{border-radius:999px;padding:2px 9px;font-size:9px}
#mp .modo>.v{right:10px;top:8px!important}
#mp .modo .chips{left:10px}
#mp .modo .mapac .tx{padding:6px 12px}#mp .modo .mapac .v{right:10px}
#mp .cR .esc{padding:5px 12px;min-height:0;flex:none}
#mp .esc .yo,#mp .esc .mas{width:30px;height:30px}
#mp .esc .fila{justify-content:space-around;gap:6px}
#mp .cR .start{order:0;margin:auto 0 0 0;width:100%;height:min(15vh,58px);border-radius:999px;font-size:clamp(20px,5.4vh,30px);letter-spacing:2px;border-width:2px}
#mp .cR .start small{font-size:clamp(9px,1.9vh,11px);margin-top:2px}
/* ENTREGA 165: arma equipada y reto escondidos; salen al tocar al soldado */
#mp .cL{opacity:0;transform:translateX(-16px);pointer-events:none;transition:opacity .22s ease,transform .22s ease}
#mp.info .cL{opacity:1;transform:none}#mp.info .cL>*{pointer-events:auto}
#mp .zsold{position:absolute;left:34%;width:30%;top:min(15vh,58px);bottom:8%;pointer-events:auto;-webkit-tap-highlight-color:transparent}
#mp .hint{position:absolute;left:12px;bottom:12px;padding:6px 12px;border-radius:999px;background:#0a0f14cc;border:1px solid var(--lin);font-size:clamp(9px,1.9vh,11.5px);color:#cfd8e1;letter-spacing:.5px;pointer-events:auto;transition:opacity .2s}
#mp .hint .dot{position:static;display:inline-block;margin-right:6px;vertical-align:middle}
#mp.info .hint{opacity:0;pointer-events:none}
@media(orientation:portrait){#mp .cL,#mp .cR{left:10px;right:10px;width:auto}#mp .cR{top:58px;bottom:auto}#mp .cL{top:auto;bottom:10px}}
`;
 document.head.appendChild(st);
})();
