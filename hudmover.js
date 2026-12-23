// ENTREGA 109 — El panel del editor de HUD (más grande / más pequeño / ocultar...) se puede MOVER arrastrando su barra superior.
(function(){
 const ed=document.getElementById('editor');if(!ed)return;
 const h=document.createElement('div');h.id='edmover';h.textContent='⠿ Mover panel (arrastra aquí)';
 h.style.cssText='width:100%;text-align:center;font-size:13px;padding:6px 0;background:#ffffff22;border-radius:8px;touch-action:none;cursor:grab;user-select:none';
 ed.insertBefore(h,ed.firstChild);
 let dx=0,dy=0,on=false;
 h.addEventListener('pointerdown',e=>{on=true;const r=ed.getBoundingClientRect();dx=e.clientX-r.left;dy=e.clientY-r.top;
  ed.style.transform='none';ed.style.left=r.left+'px';ed.style.top=r.top+'px';h.setPointerCapture(e.pointerId);e.stopPropagation();e.preventDefault()});
 h.addEventListener('pointermove',e=>{if(!on)return;const w=ed.offsetWidth,hh=ed.offsetHeight;
  ed.style.left=Math.max(0,Math.min(innerWidth-w,e.clientX-dx))+'px';ed.style.top=Math.max(0,Math.min(innerHeight-hh,e.clientY-dy))+'px';e.stopPropagation()});
 const fin=e=>{on=false;e.stopPropagation()};h.addEventListener('pointerup',fin);h.addEventListener('pointercancel',fin);
})();
