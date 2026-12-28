// ENTREGA 140: DENTRO DE UN VEHÍCULO solo se ven los botones del vehículo.
//  · se ocultan los de a pie: cambiar arma, barra de armas/rachas, granada, botiquín, órdenes al escuadrón...
//  · en helicóptero y avión los dos botones de altura llevan rótulo: "Despegar / subir" y "Bajar"
//  · si el vehículo tiene bombas (caza) se conserva el botón de lanzar
(function(){const st=document.createElement('style');
 st.textContent='body.jugando.envehiculo #arma,body.jugando.envehiculo #curar,body.jugando.envehiculo #ordbtn,body.jugando.envehiculo #vozbtn,body.jugando.envehiculo .wb,body.jugando.envehiculo .ps{display:none!important}'
  +'body.jugando.envehiculo:not(.enjet) #lanzar{display:none!important}'
  +'body.jugando.enaire #salto::after,body.jugando.enaire #agacha::after{position:absolute;left:50%;transform:translateX(-50%);bottom:-15px;white-space:nowrap;font:bold 12px sans-serif;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000;pointer-events:none}'
  +'body.jugando.enaire #salto::after{content:"Despegar / subir"}body.jugando.enaire #agacha::after{content:"Bajar"}'
  +'body.jugando.enaire #salto,body.jugando.enaire #agacha{overflow:visible!important}';
 document.head.appendChild(st)})();
