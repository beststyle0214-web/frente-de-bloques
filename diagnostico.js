// ENTREGA 130 — DIAGNÓSTICO DE RENDIMIENTO (para medir en el teléfono de verdad).
// Ajustes → (pie del panel) "Medir rendimiento". Hay que estar dentro de una partida. Dura unos 35 s: no toques nada.
// Mide la partida real en 5 situaciones (normal, sin interfaz, mitad de resolución, sin soldados, sin decorado) y dice quién frena el juego:
//   procesador (JS), tarjeta gráfica (imagen), interfaz, soldados o decorado. Al final muestra un informe que puedes copiar o captura.
(function(){
 const D={rec:false,js:[],rd:[],pt:[]};
 const f0=frame;frame=function(t){if(!D.rec)return f0.apply(this,arguments);const n0=D.rd.length,s=performance.now();
  try{return f0.apply(this,arguments)}finally{if(D.rd.length>n0){D.js.push(performance.now()-s);D.pt.push(t)}}};
 const r0=ren.render;ren.render=function(){if(!D.rec)return r0.apply(this,arguments);const s=performance.now();const x=r0.apply(this,arguments);D.rd.push(performance.now()-s);return x};
 D.t={};const crono=(n,fn)=>function(){if(!D.rec)return fn.apply(this,arguments);const s0=performance.now();try{return fn.apply(this,arguments)}finally{D.t[n]=(D.t[n]||0)+performance.now()-s0}};
 try{updateBots=crono('ia',updateBots)}catch(e){}try{updateMatch=crono('partida',updateMatch)}catch(e){}try{updateVehicles=crono('veh',updateVehicles)}catch(e){}
 const st=document.createElement('style');
 st.textContent='body.dgnh *{visibility:hidden!important}body.dgnh canvas,body.dgnh #diag,body.dgnh #diag *{visibility:visible!important}#diag{position:fixed;z-index:99999;left:50%;top:8px;transform:translateX(-50%);background:#000c;color:#fff;font:600 13px/1.35 monospace;padding:8px 12px;border-radius:8px;max-width:92vw;text-align:center}#diag.rep{top:2vh;bottom:2vh;overflow:auto;text-align:left;white-space:pre-wrap;pointer-events:auto;background:#05080dee;font-size:12px;width:min(92vw,720px)}#diag button{font:700 13px sans-serif;margin:6px 6px 0 0;padding:8px 14px;border-radius:6px;border:0;background:#f2c230;color:#111}';
 document.head.appendChild(st);
 const pct=(a,p)=>{if(!a.length)return 0;const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*p))]};
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
 const dormir=ms=>new Promise(r=>setTimeout(r,ms));
 const box=()=>{let e=document.getElementById('diag');if(!e){e=document.createElement('div');e.id='diag';document.body.appendChild(e)}return e};
 async function medir(nombre,seg){D.js=[];D.rd=[];D.pt=[];D.rec=true;await dormir(1000);D.js=[];D.rd=[];D.pt=[];D.t={};await dormir(seg*1000);D.rec=false;const nf=Math.max(1,D.js.length),tt={ia:(D.t.ia||0)/nf,partida:(D.t.partida||0)/nf,veh:(D.t.veh||0)/nf};
  const dl=[];for(let i=1;i<D.pt.length;i++)dl.push(D.pt[i]-D.pt[i-1]);
  const per=avg(dl)||1;return{n:nombre,tt,fps:1000/per,per,jsAvg:avg(D.js),jsP95:pct(D.js,.95),rdAvg:avg(D.rd),p95:pct(dl,.95),frames:D.pt.length}}
 let corriendo=false;
 async function correr(){if(corriendo)return;corriendo=true;const e=box();e.className='';
  const gob=window.GOB_ON,q0=GOB.nivel;window.GOB_ON=false;      // el ajuste automático de calidad se apaga durante la prueba
  const R=[];const pr0=ren.getPixelRatio();
  try{
   e.textContent='Midiendo 1/5: partida normal… no toques nada';R.push(await medir('Normal',6));
   e.textContent='Midiendo 2/5: sin interfaz…';document.body.classList.add('dgnh');R.push(await medir('Sin interfaz (HUD)',5));document.body.classList.remove('dgnh');
   e.textContent='Midiendo 3/5: mitad de resolución…';ren.setPixelRatio(pr0*.5);R.push(await medir('Mitad de resolución',5));ren.setPixelRatio(pr0);
   e.textContent='Midiendo 4/5: sin soldados…';const sb=bots.map(b=>[b,b.m.visible]);sb.forEach(([b])=>b.m.visible=false);
   const ahor=setInterval(()=>bots.forEach(b=>b.m.visible=false),150);R.push(await medir('Sin soldados',5));clearInterval(ahor);sb.forEach(([b,v])=>b.m.visible=v);
   e.textContent='Midiendo 5/5: sin decorado…';
   const peq=[];const bm=new Set();bots.forEach(b=>b.m.traverse(o=>bm.add(o)));
   scene.children.forEach(c=>{if(c===cam||c.isCamera||c.isLight||bm.has(c)||(typeof vehs!=='undefined'&&vehs.some(v=>v.g===c)))return;
    try{const bb=new THREE.Box3().setFromObject(c),s=bb.getSize(new THREE.Vector3());if(isFinite(s.x)&&Math.max(s.x,s.y,s.z)<14&&c.visible)peq.push(c)}catch(_){}});
   peq.forEach(c=>c.visible=false);R.push(await medir('Sin decorado ('+peq.length+' objetos)',5));peq.forEach(c=>c.visible=true);
  }catch(err){e.textContent='Error en la prueba: '+err;corriendo=false;window.GOB_ON=gob;document.body.classList.remove('dgnh');return}
  window.GOB_ON=gob;ren.setPixelRatio(pr0);
  // ---- informe ----
  let calls=0,tris=0;try{calls=ren.info.render.calls;tris=ren.info.render.triangles}catch(_){}
  let n=0,nv=0,mesh=0;scene.traverse(o=>{n++;if(o.visible)nv++;if(o.isMesh)mesh++});
  let gl='?';try{const g=ren.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');gl=x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}catch(_){}
  const b0=R[0],f=x=>x.toFixed(1),L=[];
  L.push('INFORME DE RENDIMIENTO — Frente de Bloques');
  L.push('Pantalla '+innerWidth+'x'+innerHeight+' · píxel ratio juego '+pr0.toFixed(2)+' · calidad Q'+q0+' · núcleos '+(navigator.hardwareConcurrency||'?')+' · memoria '+(navigator.deviceMemory||'?')+' GB');
  L.push('GPU: '+gl);{const U=window.UNIR;L.push('Unir objetos: '+(U?U.candidatos+' candidatos, '+U.fijos+' fijos -> '+U.mallasNuevas+' mallas nuevas ('+U.ms+' ms)':'no se ejecutó (apagado o sin candidatos)'))}L.push('Mapa/modo: '+(typeof CM!=='undefined'&&CM&&(CM.name||CM.id)||'mapa por defecto')+' / '+mode+' · soldados '+bots.length);
  L.push('Objetos en escena '+n+' ('+nv+' visibles, '+mesh+' mallas) · dibujos por imagen '+calls+' · triángulos '+tris);L.push('');
  L.push('Situación                          FPS   ms/img  JS ms  dibujo ms  peor 5%');
  R.forEach(r=>L.push(r.n.padEnd(34).slice(0,34)+' '+f(r.fps).padStart(5)+'  '+f(r.per).padStart(6)+'  '+f(r.jsAvg).padStart(5)+'  '+f(r.rdAvg).padStart(8)+'  '+f(r.p95).padStart(7)));
  {const t=b0.tt,resto=Math.max(0,b0.jsAvg-t.ia-t.partida-t.veh-b0.rdAvg);L.push('');L.push('Dentro del JS (partida normal, ms por imagen): preparar el dibujo '+f(b0.rdAvg)+' · IA de soldados '+f(t.ia)+' · reglas de partida '+f(t.partida)+' · vehículos '+f(t.veh)+' · resto (HUD, físicas, sonido) '+f(resto));
   L.push('La IA ocupa el '+Math.round(t.ia/Math.max(.1,b0.jsAvg)*100)+' % del tiempo de JS.')}
  L.push('');L.push('CONCLUSIÓN:');
  const g=k=>R[k].fps/b0.fps-1;
  if(b0.jsAvg>b0.per*.6)L.push('• El PROCESADOR (lógica JS + preparar dibujo) ocupa el '+Math.round(b0.jsAvg/b0.per*100)+' % de cada imagen: es el cuello de botella.');
  else L.push('• El procesador solo ocupa el '+Math.round(b0.jsAvg/b0.per*100)+' % de cada imagen: el límite está en la tarjeta gráfica o en la pantalla.');
  if(g(2)>.25)L.push('• Bajar la resolución a la mitad da +'+Math.round(g(2)*100)+' % de FPS: pesa mucho la IMAGEN (relleno de pantalla).');else L.push('• Bajar la resolución casi no cambia los FPS ('+Math.round(g(2)*100)+' %): no es un problema de resolución.');
  if(g(1)>.12)L.push('• Sin interfaz +'+Math.round(g(1)*100)+' % de FPS: los botones/HUD pesan.');
  if(g(3)>.12)L.push('• Sin soldados +'+Math.round(g(3)*100)+' % de FPS: los soldados pesan (dibujo y/o IA).');
  if(g(4)>.12)L.push('• Sin decorado +'+Math.round(g(4)*100)+' % de FPS: árboles, rocas y objetos pequeños pesan → conviene unirlos.');
  if(Math.max(g(1),g(2),g(3),g(4))<.12&&b0.jsAvg<=b0.per*.6)L.push('• Ninguna prueba mejora mucho: puede que el teléfono limite a su frecuencia de pantalla o esté caliente / en ahorro de batería.');
  const txt=L.join('\n');window.__DIAG=txt;
  e.className='rep';e.textContent=txt;
  const bc=document.createElement('button');bc.textContent='Copiar informe';bc.onclick=()=>{try{navigator.clipboard.writeText(txt);bc.textContent='¡Copiado!'}catch(_){bc.textContent='No se pudo copiar'}};
  const bx=document.createElement('button');bx.textContent='Cerrar';bx.onclick=()=>e.remove();
  e.appendChild(document.createElement('br'));e.appendChild(bc);e.appendChild(bx);corriendo=false}
 window.DIAG={correr};
 // botón al pie de Ajustes
 const o0=options;options=function(){const r=o0.apply(this,arguments);try{
  const pie=[...document.querySelectorAll('#pcuerpo div')].find(d=>/border-top/.test(d.style.cssText));
  if(pie&&!pie.querySelector('.bdiag')){const b=document.createElement('button');b.className='bdiag';b.textContent='Medir rendimiento';b.onclick=()=>{
    if(typeof phase==='undefined'||phase!=='juego'||!playing){const e=box();e.className='';e.textContent='Entra primero a una partida y vuelve a pulsar «Medir rendimiento» (dura ~35 s).';setTimeout(()=>{if(!corriendo)e.remove()},4500);return}
    closePanel();setTimeout(correr,400)};pie.appendChild(b)}}catch(_){}return r};
 $('bopciones').onclick=options;$('pausa').onclick=options;
})();
