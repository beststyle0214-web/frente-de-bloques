// ENTREGA 140 — NÚMEROS DE DAÑO FLOTANTES (como los juegos modernos): al golpear a un enemigo sale encima de él el daño que le haces.
//  · BLANCO = daño a la vida · AMARILLO = daño al chaleco (placa) · más grande si es tiro a la cabeza
//  · los golpes seguidos al mismo enemigo (escopeta, ráfaga) se suman en un solo número
(function(){
 const box=document.createElement('div');box.id='danos';box.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:7;overflow:hidden';document.body.appendChild(box);
 const st=document.createElement('style');st.textContent='#danos b{position:absolute;transform:translate(-50%,-50%);font:800 20px/1 sans-serif;text-shadow:0 0 3px #000,0 0 3px #000,1px 1px 2px #000;white-space:nowrap;will-change:left,top,opacity}#danos b.hs{font-size:27px}';document.head.appendChild(st);
 const L=[];const V=new THREE.Vector3();
 function pon(obj,n,color,hs){n=Math.round(n);if(n<=0)return;const now=performance.now();
  for(const q of L)if(q.o===obj&&q.c===color&&now-q.t0<140){q.n+=n;q.t0=now;q.e.textContent=q.n;if(hs){q.e.classList.add('hs')}return}
  const e=document.createElement('b');e.textContent=n;e.style.color=color;if(hs)e.classList.add('hs');box.appendChild(e);
  const p=obj.m.position;L.push({o:obj,c:color,n,e,t0:now,born:now,x:p.x+(Math.random()-.5)*.5,y:p.y+2.1,z:p.z+(Math.random()-.5)*.5,dx:(Math.random()-.5)*30,ox:color==='#ffd23c'?26:-6})}
 // cuánto daño hizo cada golpe mío a un soldado/zombi: se mide antes y después
 const d0=damageBot;damageBot=function(b,d,by,i){const mine=(typeof id!=='undefined'&&by===id);if(!mine||!b||b.down)return d0.apply(this,arguments);
  const hp0=b.hp,pl0=b.plate||0;const r=d0.apply(this,arguments);
  try{const hs=!!(i&&i.hs);pon(b,pl0-(b.plate||0),'#ffd23c',hs);pon(b,Math.min(hp0,hp0)-Math.max(0,b.hp),'#ffffff',hs)}catch(e){}return r};
 // golpes a otros jugadores (red): solo se sabe el daño enviado
 const s0=strike;strike=function(o,dmg,i){const r=s0.apply(this,arguments);try{if(o&&o.m&&!(o.hp!==undefined&&false)&&bots.indexOf(o)<0)pon(o,dmg,'#ffffff',!!(i&&i.hs))}catch(e){}return r};
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);if(!L.length)return;const now=performance.now();
  for(let k=L.length-1;k>=0;k--){const q=L[k],a=(now-q.born)/950;if(a>=1){q.e.remove();L.splice(k,1);continue}
   V.set(q.x,q.y+a*.9,q.z).project(cam);if(V.z>1||V.z<-1){q.e.style.opacity=0;continue}
   q.e.style.left=((V.x+1)*50)+'%';q.e.style.top='calc('+((1-V.y)*50)+'% - '+(a*34)+'px)';q.e.style.marginLeft=(q.ox+q.dx*a)+'px';q.e.style.opacity=a<.65?1:1-(a-.65)/.35;
   const sc=a<.12?.6+a/.12*.5:1.1-Math.min(.1,(a-.12)*.2);q.e.style.transform='translate(-50%,-50%) scale('+sc+')'}};
})();
