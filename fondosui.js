// ENTREGA 122: fondos nuevos: menú, carga (y Oleadas), pantalla de victoria/derrota y tienda (fotos/*.jpg).
(function(){
 const css=document.createElement('style');css.textContent=`
#rew.fin{background:#05080c url(fotos/fondo_victoria.jpg) center/cover no-repeat}
#rew.fin.perdio{background-image:url(fotos/fondo_derrota.jpg)}
#rew.fin .w{background:linear-gradient(#1a2430c8,#0a0f14d8)!important}
#splash img{width:min(62vw,380px)!important;height:auto!important;border-radius:0!important;box-shadow:none!important;filter:drop-shadow(0 4px 14px #000a)}
.tienda{background:linear-gradient(#0a0f14d0,#0a0f14ea),url(fotos/fondo_tienda.jpg) center/cover no-repeat}`;
 document.head.appendChild(css);
 const r0=reward;reward=function(){const r=r0.apply(this,arguments);try{const e=document.getElementById('rew');if(e&&lastReward){e.classList.add('fin');e.classList.toggle('perdio',!lastReward.won)}}catch(x){}return r};
 const rp=resetPersonal;resetPersonal=function(){try{const e=document.getElementById('rew');if(e)e.classList.remove('fin','perdio')}catch(x){}return rp.apply(this,arguments)};
})();
