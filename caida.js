// ENTREGA 96 — Caída libre: el cuerpo va boca abajo con brazos y piernas abiertos (estrella).
// Se aplica justo antes de dibujar, porque la animación normal del esqueleto lo pisaba y los brazos quedaban pegados.
(function(){
 const o=ren.render;
 ren.render=function(){try{const R=window.ROYALE;
  if(R&&R.on&&R.air==='cae'&&!R.chute&&typeof me3!=='undefined'&&me3){
   const g=n=>me3.getObjectByName(n),t=performance.now()/1000;
   me3.rotation.order='YXZ';me3.rotation.y=yaw;me3.rotation.x=-Math.PI/2+Math.max(-.4,Math.min(.2,(pitch+.5)*.3));me3.rotation.z=0;
   const fl=Math.sin(t*9)*.08;
   for(const [n,s] of [['upperR',1],['upperL',-1]]){const a=g(n);if(a){a.rotation.set(0,0,s*(.95+fl))}}
   for(const n of ['foreR','foreL']){const a=g(n);if(a)a.rotation.set(0,0,0)}
   for(const [n,s] of [['thighR',1],['thighL',-1]]){const a=g(n);if(a)a.rotation.set(.1,0,s*(.5+fl))}}
 }catch(e){}return o.apply(this,arguments)};
})();
// ENTREGA 97 — Con el paracaídas (o en caída) puedes girar la vista arrastrando el dedo en CUALQUIER parte libre de la pantalla,
// y el paracaídas planea hacia donde miras (+5 m/s) para que puedas dirigirte solo girando.
(function(){const dr=new Map();
 const libre=t=>!(t.closest&&t.closest('button,#joy,#pomo,.btn,[id^="b"],input,select,#panel,#carga,#splash'))&&t.tagName!=='CANVAS';
 const aire=()=>{const R=window.ROYALE;return R&&R.on&&R.air};
 document.addEventListener('pointerdown',e=>{if(!aire()||!libre(e.target))return;dr.set(e.pointerId,[e.clientX,e.clientY])},true);
 document.addEventListener('pointermove',e=>{const p=dr.get(e.pointerId);if(!p)return;look(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY},true);
 const fin=e=>dr.delete(e.pointerId);document.addEventListener('pointerup',fin,true);document.addEventListener('pointercancel',fin,true);
})();
