// ENTREGA 143 — ACELERAR Y FRENAR EN VEHÍCULOS DE TIERRA: dos botones; la palanca solo gira (izquierda/derecha).
//  · ACELERAR (verde): adelante. FRENAR (rojo): frena y, si sigues pulsando, va marcha atrás.
//  · solo aparecen cuando conduces (asiento de conductor) un vehículo terrestre; helicópteros, aviones y barcos siguen como antes.
//  · con teclado siguen funcionando W y S.
(function(){
 const st=document.createElement('style');
 st.textContent='.vb{position:fixed;z-index:30;display:none;align-items:center;justify-content:center;width:15vh;height:15vh;border-radius:50%;font:bold 2.4vh sans-serif;color:#fff;text-shadow:0 0 4px #000;touch-action:none;user-select:none;-webkit-user-select:none;pointer-events:auto;transform:translate(-50%,-50%)}'
  +'#vacel{left:93%;top:84%;background:#1d6a2ccc;border:3px solid #6cff8a;width:19vh;height:19vh}#vfren{left:77%;top:86%;background:#7a1c1ccc;border:3px solid #ff6a5a}'
  +'#vacel.on{background:#2fae48}#vfren.on{background:#c23030}body.jugando.enauto .vb{display:flex}';
 document.head.appendChild(st);
 const S_={a:0,f:0};
 const mk=(id,txt,k)=>{const b=document.createElement('div');b.id=id;b.className='vb';b.textContent=txt;
  const dn=e=>{e.preventDefault();e.stopPropagation();S_[k]=1;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}},up=e=>{S_[k]=0;b.classList.remove('on')};
  b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  b.addEventListener('touchstart',e=>{e.stopPropagation()},{passive:true});document.body.appendChild(b)};
 mk('vacel','ACELERAR','a');mk('vfren','FRENAR','f');
 // gas para el conductor: -1..1 (botones o teclas W/S)
 window.VBTN={gas:keys=>Math.max(-1,Math.min(1,S_.a-S_.f+((keys&&keys.KeyW)||0)-((keys&&keys.KeyS)||0))),pulsando:()=>S_.a||S_.f};
 // la clase del cuerpo marca "conduzco un vehículo terrestre"
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);try{const m=mine_(),on=!!(m&&m.s===0&&!m.t.fly&&!m.t.boat&&!down&&playing);if(document.body.classList.contains('enauto')!==on)document.body.classList.toggle('enauto',on);if(!on){S_.a=S_.f=0;$('vacel').classList.remove('on');$('vfren').classList.remove('on')}}catch(e){}};
})();
