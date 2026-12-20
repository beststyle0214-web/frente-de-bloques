// ENTREGA 94 — Ajustes ordenados por categoría. Toma las piezas que ya arman los demás archivos
// (pestañas viejas) y las reparte en: Gráficos · Audio · Sensibilidad · Controles · Juego · Cuenta.
(function(){
 const OLD=options;let ajTab=0;
 const TABS=['Gráficos','Audio','Sensibilidad','Controles','Juego','Cuenta'];
 const tx=e=>(e.textContent||'').trim();
 // dibuja una pestaña vieja y devuelve sus piezas
 const cosecha=t=>{optTab=t;OLD();const c=document.querySelector('#pcuerpo .cont');return c?[...c.children]:[]};
 // ¿esta sección de "Sonidos y más" es de audio?
 const AUD=/Música|voces|Voces|Órdenes por voz|Radio|Sonidos|Micrófono/;
 options=function(){
  const g=[0,1,2,3,4,5,6,7].map(cosecha);
  const esBtn=e=>e.tagName==='BUTTON';
  const reset=g[4].filter(e=>esBtn(e)&&/Restablecer/.test(tx(e)));
  const mira=g[4].filter(e=>!reset.includes(e));
  const lobby=g[5].filter(e=>esBtn(e)&&/lobby/i.test(tx(e)));
  const hud=g[5].filter(e=>!lobby.includes(e));
  // pestaña 7: separar en secciones por <h3>
  const secs=[];let cur={h:null,n:[]};secs.push(cur);
  g[7].forEach(e=>{if(e.tagName==='H3'){cur={h:e,n:[e]};secs.push(cur)}else cur.n.push(e)});
  const audio=[],juego=[];
  secs.forEach(s=>{const t=s.h?tx(s.h):'';const esA=s.h?AUD.test(t)&&!/IA|Zombis|zombis|Charla/.test(t):s.n.every(e=>/Sonidos|Misiones/.test(tx(e)));
   // "Misiones" va a Juego, "Sonidos" a Audio
   if(!s.h){s.n.forEach(e=>(/Misiones/.test(tx(e))?juego:audio).push(e));return}
   (esA?audio:juego).push(...s.n)});
  const vib=g[1].filter(e=>/Vibraci/.test(tx(e))),vol=g[1].filter(e=>!vib.includes(e));
  const c=openPanel('Opciones');
  const b=split(c,TABS.map((t,i)=>[i,t]),ajTab,v=>{ajTab=v;options()});
  const H=t=>{const h=document.createElement('h3');h.textContent=t;b.appendChild(h)};
  const add=a=>a.forEach(e=>b.appendChild(e));
  if(ajTab===0)add(g[0]);
  else if(ajTab===1){add(vol);add(audio)}
  else if(ajTab===2)add(g[2]);
  else if(ajTab===3){add(g[3]);add(vib);H('Mira');add(mira);H('Pantalla de juego (HUD)');add(hud)}
  else if(ajTab===4)add(juego);
  else add(g[6]);
  // pie: restablecer y salir al lobby, fuera de todas las pestañas
  const pie=document.createElement('div');pie.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin-top:16px;padding-top:10px;border-top:1px solid #fff3';
  reset.forEach(e=>{e.classList.add('rojo');pie.appendChild(e)});
  if(typeof phase!=='undefined'&&phase!=='menu'){lobby.forEach(e=>{e.classList.add('rojo');pie.appendChild(e)})}
  c.appendChild(pie)};
 $('bopciones').onclick=options;$('pausa').onclick=options;
})();
