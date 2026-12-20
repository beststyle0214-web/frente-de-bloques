// ENTREGA 93 — Tipos de munición: se eligen en Aditamentos > Munición:
//  0 Normal · 1 Perforante (la placa absorbe poco) · 2 Trazadora (estela gruesa y visible) ·
//  3 Incendiaria (quema 4 s tras el impacto, algo menos de daño directo) · 4 Punta hueca (+20 % sin placa, la placa absorbe más)
(function(){
 const TIPOS=[{n:'Normal'},{n:'Perforante',k:'PERF',dm:.92},{n:'Trazadora',k:'TRAZ',dm:1},{n:'Incendiaria',k:'INCE',dm:.85},{n:'Punta hueca',k:'HUECA',dm:1}];
 // el tipo se elige en la pantalla de ADITAMENTOS del arma (pieza "Munición"), igual que en Call of Duty; vale para toda la sesión con esa arma
 PARTS.municion.o=[['Normal',1,{}],['Perforante',2,{}],['Trazadora',1,{}],['Incendiaria',3,{}],['Punta hueca',2,{}]];
 const ogs=gunStats;gunStats=function(i,a){const g=ogs.apply(this,arguments);g.muni=g.pistol?0:((a&&a.municion)|0);return g};
 let T_=0;const act=()=>{const g=guns[gi];T_=(g&&!g.melee&&g.muni)|0;return T_};window.AMMOT=act;
 const q=s=>document.querySelector(s);
 // etiqueta en el marcador (CSS ::after: el HUD reescribe el texto, el atributo se conserva)
 const css=document.createElement('style');css.textContent='#hd .cw .r[data-mun]::after{content:" · " attr(data-mun);color:#ffd34d}';document.head.appendChild(css);
 setInterval(()=>{try{const r=q('#hd .cw .r');if(!r)return;const g=guns[gi];act();if(T_&&!g.melee)r.setAttribute('data-mun',TIPOS[T_].k);else r.removeAttribute('data-mun')}catch(e){}},250);
 // daño según el tipo (solo disparos con arma de fuego)
 const os=strike;strike=function(o,dmg,i){const g=guns[gi];act();
  if(T_&&g&&!g.melee&&!(i&&i.burn)){const t=TIPOS[T_];i=Object.assign({},i);dmg=Math.round(dmg*(t.dm||1));if(T_===1)i.ap=1;if(T_===4)i.hh=1;
   if(T_===3){for(let k=1;k<=4;k++)setTimeout(()=>{try{if(!playing||o.down||(o.hp!==undefined&&o.hp<=0))return;spark(o.m.position.clone().setY(o.m.position.y+1),0xff8020,6);os(o,4,{burn:1})}catch(e){}},k*1000)}}
  return os.call(this,o,dmg,i)};
 // estela más gruesa para trazadora (y normal para el resto)
 const ot=tracerFx;tracerFx=function(from,dir,dist){ot.apply(this,arguments);try{const t=TR[trI];if(t&&t.m){act();const k=T_===2?3:1;t.m.scale.x=t.m.scale.y=k;if(T_===2)t.m.scale.z*=1.8}}catch(e){}};
})();
