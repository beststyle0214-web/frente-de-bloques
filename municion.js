// ENTREGA 92 — Tipos de munición (el jugador toca el ICONO DEL ARMA en el marcador de munición para cambiar):
//  0 Normal · 1 Perforante (la placa absorbe poco) · 2 Trazadora (estela gruesa y visible) ·
//  3 Incendiaria (quema 4 s tras el impacto, algo menos de daño directo) · 4 Punta hueca (+20 % sin placa, la placa absorbe más)
(function(){
 const TIPOS=[{n:'Normal'},{n:'Perforante',k:'PERF',dm:.92},{n:'Trazadora',k:'TRAZ',dm:1},{n:'Incendiaria',k:'INCE',dm:.85},{n:'Punta hueca',k:'HUECA',dm:1}];
 let T_=0;window.AMMOT=()=>T_;
 const q=s=>document.querySelector(s);
 // cambiar de tipo al tocar el icono del arma (el resto del marcador sigue cambiando auto/tiro a tiro)
 const hook=()=>{const im=q('#hd .cw img');if(!im||im._mun)return;im._mun=1;
  im.addEventListener('pointerdown',e=>{e.stopPropagation();if(!playing||down)return;const g=guns[gi];if(g.melee)return;T_=(T_+1)%TIPOS.length;say('Munición: '+TIPOS[T_].n)},true)};
 setInterval(hook,1000);
 // etiqueta en el marcador (CSS ::after: el HUD reescribe el texto, el atributo se conserva)
 const css=document.createElement('style');css.textContent='#hd .cw .r[data-mun]::after{content:" · " attr(data-mun);color:#ffd34d}';document.head.appendChild(css);
 setInterval(()=>{try{const r=q('#hd .cw .r');if(!r)return;const g=guns[gi];if(T_&&!g.melee)r.setAttribute('data-mun',TIPOS[T_].k);else r.removeAttribute('data-mun')}catch(e){}},250);
 // daño según el tipo (solo disparos con arma de fuego)
 const os=strike;strike=function(o,dmg,i){const g=guns[gi];
  if(T_&&g&&!g.melee&&!(i&&i.burn)){const t=TIPOS[T_];i=Object.assign({},i);dmg=Math.round(dmg*(t.dm||1));if(T_===1)i.ap=1;if(T_===4)i.hh=1;
   if(T_===3){for(let k=1;k<=4;k++)setTimeout(()=>{try{if(!playing||o.down||(o.hp!==undefined&&o.hp<=0))return;spark(o.m.position.clone().setY(o.m.position.y+1),0xff8020,6);os(o,4,{burn:1})}catch(e){}},k*1000)}}
  return os.call(this,o,dmg,i)};
 // estela más gruesa para trazadora (y normal para el resto)
 const ot=tracerFx;tracerFx=function(from,dir,dist){ot.apply(this,arguments);try{const t=TR[trI];if(t&&t.m){const k=T_===2?3:1;t.m.scale.x=t.m.scale.y=k;if(T_===2)t.m.scale.z*=1.8}}catch(e){}};
})();
