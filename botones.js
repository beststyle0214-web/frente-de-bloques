// ENTREGA 120: botones del juego con el arte nuevo (fotos/btn_*.png). En vehículos se dejan los iconos de siempre
// (porque cambian: bajar, bomba...). Para volver a los iconos antiguos, borra la línea de botones.js en index.html.
(function(){
 const M={fuego:'disparar',fuego2:'disparar',apuntar:'apuntar',rec:'recargar',salto:'saltar',agacha:'agacharse',tirar:'tumbarse',granada:'granada',lanzar:'granada',botiquin:'curar',ordbtn:'ordenes',arma:'cambiar_arma',inclizq:'inclinar_izq',incder:'inclinar',mochila:'mochila',deslizar:'deslizar',correr:'correr',gesto:'gesto',golpe:'golpe'};
 let css='';
 for(const id in M){const s='body:not(.envehiculo) #'+id;
  css+=s+'{background:url(fotos/btn_'+M[id]+'.png) center/100% 100% no-repeat!important;border:none!important;box-shadow:0 3px 8px #0008!important}'
   +s+' svg,'+s+' .gicon{opacity:0!important}'
   +s+'.on,'+s+'.act,'+s+':active{filter:brightness(1.35) drop-shadow(0 0 6px #f2c94c)}';}
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
})();
