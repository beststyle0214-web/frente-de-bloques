// ENTREGA 121: iconos de los modos de juego (fotos/modo_*.png) en el menú principal y en el panel "Modo de juego".
(function(){
 const IC={conquista:'conquista',dm:'todos',colina:'colina',domina:'colina',equipos:'equipos',bandera:'bandera',zombis:'zombis',franco:'francotiradores',royale:'royale',royaled:'royale',royalec:'royale'};
 const css=document.createElement('style');css.textContent='.mico{width:32px;height:32px;vertical-align:middle;margin-right:6px;image-rendering:pixelated}#bmodo .mico{width:22px;height:22px}';document.head.appendChild(css);
 const img=k=>IC[k]?'<img class="mico" src="fotos/modo_'+IC[k]+'.png" alt="">':'';
 const ml=modeLabel;modeLabel=function(){ml.apply(this,arguments);try{const b=document.getElementById('bmodo');if(b&&!b.querySelector('.mico')&&img(mode))b.insertAdjacentHTML('afterbegin',img(mode))}catch(e){}};
 const mp=modePanel;modePanel=function(){const r=mp.apply(this,arguments);
  try{const g=document.querySelector('#pcuerpo .grupo');if(g){const porNombre={};for(const k in MODES)porNombre[MODES[k].n]=k;
   for(const b of g.querySelectorAll('button')){const k=porNombre[b.textContent.trim()];if(k&&img(k)&&!b.querySelector('.mico'))b.insertAdjacentHTML('afterbegin',img(k))}}}catch(e){}
  return r};
 window.ICONOSMODO={IC};
})();
