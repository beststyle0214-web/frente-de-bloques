// ENTREGA 162 — MENÚ CON VIDA. Fondo animado: cámara lenta (acerca/aleja), humo que cruza, resplandor de los incendios que parpadea y chispas que suben.
// Todo son capas de CSS que usan la tarjeta gráfica (casi no gastan procesador) y viven DENTRO de #fondoMenu, así que se detienen solas cuando el menú se oculta (al jugar).
// Se desactiva si el teléfono pide "reducir movimiento" o si S.opt.sinVidaMenu está activo.
(function(){
 const f=document.getElementById('fondoMenu');if(!f)return;
 try{if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;if(S&&S.opt&&S.opt.sinVidaMenu)return}catch(e){}
 const st=document.createElement('style');
 let css='#fondoMenu{overflow:hidden}#fondoMenu .mv{position:absolute;pointer-events:none}'
 +'#fondoMenu .fz{position:absolute;inset:-5%;background:url(/fotos/fondo_menu.jpg) center/cover no-repeat;animation:mvZoom 40s ease-in-out infinite alternate;will-change:transform}'
 +'@keyframes mvZoom{from{transform:scale(1) translate(0,0)}to{transform:scale(1.07) translate(-1.2%,.8%)}}'
 +'#fondoMenu .hum{width:60vw;height:38vh;border-radius:50%;background:radial-gradient(closest-side,#2a211c99,#2a211c00);animation:mvHum linear infinite;will-change:transform,opacity;opacity:0}'
 +'@keyframes mvHum{0%{transform:translateX(-70vw) scale(.9);opacity:0}15%{opacity:.9}85%{opacity:.8}100%{transform:translateX(110vw) scale(1.25);opacity:0}}'
 +'#fondoMenu .fue{width:26vw;height:26vw;border-radius:50%;background:radial-gradient(closest-side,#ff7a1fa6,#ff5a0f44 55%,#ff5a0f00);mix-blend-mode:screen;animation:mvFue 1.7s ease-in-out infinite alternate;will-change:opacity,transform}'
 +'@keyframes mvFue{0%{opacity:.35;transform:scale(.92)}35%{opacity:.85}60%{opacity:.5;transform:scale(1.02)}100%{opacity:.95;transform:scale(1.08)}}'
 +'#fondoMenu .chi{width:4px;height:4px;border-radius:50%;background:#ffc16b;box-shadow:0 0 6px 2px #ff8a1fcc;bottom:-2vh;opacity:0;animation:mvChi linear infinite;will-change:transform,opacity}'
 +'@keyframes mvChi{0%{transform:translate(0,0) scale(1);opacity:0}10%{opacity:.95}100%{transform:translate(var(--dx),-105vh) scale(.3);opacity:0}}';
 st.textContent=css;document.head.appendChild(st);
 const mk=(c,s)=>{const d=document.createElement('div');d.className='mv '+c;d.style.cssText=s;f.appendChild(d);return d};
 const fz=document.createElement('div');fz.className='fz mv';f.insertBefore(fz,f.firstChild);   // la imagen de fondo que se acerca y aleja
 // humo: 5 nubes con tamaños, alturas y velocidades distintos
 [[4,42,0],[12,55,-14],[22,38,-27],[30,60,-8],[8,48,-36]].forEach(([top,dur,del],i)=>mk('hum','top:'+top+'%;animation-duration:'+dur+'s;animation-delay:'+del+'s;'+(i%2?'width:48vw;height:30vh':'')));
 // incendios (donde están en el fondo: derecha)
 [[28,66,22],[5,74,30],[38,88,18]].forEach(([top,left,w],i)=>mk('fue','top:'+top+'%;left:'+left+'%;width:'+w+'vw;height:'+w+'vw;animation-duration:'+(1.3+i*.45)+'s;animation-delay:-'+(i*.6)+'s'));
 // chispas
 for(let i=0;i<16;i++){const left=40+Math.random()*58,dx=(Math.random()*16-4)+'vw';mk('chi','left:'+left+'%;animation-duration:'+(6+Math.random()*7).toFixed(1)+'s;animation-delay:-'+(Math.random()*12).toFixed(1)+'s;--dx:'+dx+';'+(Math.random()<.4?'width:3px;height:3px':''))}
})();
