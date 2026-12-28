// ENTREGA 101 · Confirmación de impactos: hitmarker distinto por tipo, zonas del cuerpo (hitbox), golpe crítico y confirmación de baja.
// Marcador: blanco = impacto, naranja = pierna/brazo, rojo grande = cabeza, dorado = crítico (por la espalda), rojo con calavera = baja.
(function(){
let el=null,tm=0,ultimo=null;
function crea(){if(el)return;el=document.createElement('div');el.style.cssText='position:fixed;pointer-events:none;z-index:45;width:0;height:0;display:none';
 for(let k=0;k<4;k++){const l=document.createElement('i');l.style.cssText='position:absolute;left:0;top:0;width:11px;height:3px;background:currentColor;border-radius:2px;box-shadow:0 0 3px #000;transform-origin:0 50%;transform:rotate('+(45+k*90)+'deg) translateX(7px)';el.appendChild(l)}
 const s=document.createElement('b');s.style.cssText='position:absolute;left:-12px;top:-34px;font-size:22px;display:none';s.textContent='💀';el.appendChild(s);el.skull=s;document.body.appendChild(el)}
const TIPOS={n:['#ffffff',1,880,.06],p:['#ffa030',1,700,.07],h:['#ff3a2a',1.45,1500,.1],c:['#ffd34a',1.3,1200,.09],k:['#ff2a2a',1.7,420,.18]};
function marca(t){try{crea();const T=TIPOS[t]||TIPOS.n,m=document.getElementById('mira'),r=m?m.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
 const ok=r.width>0;el.style.left=(ok?r.left+r.width/2:innerWidth/2)+'px';el.style.top=(ok?r.top+r.height/2:innerHeight/2)+'px';/* ENTREGA 143: al apuntar la mira normal está oculta y el marcador salía en la esquina: ahora va al centro */el.style.color=T[0];el.style.transform='scale('+T[1]+')';el.style.display='block';el.skull.style.display=t==='k'?'block':'none';
 clearTimeout(tm);tm=setTimeout(()=>el.style.display='none',t==='k'?420:160);
 if(typeof sound==='function')sound(T[3],T[2],.35);if(t==='h'||t==='k'){if(S.opt&&S.opt.vibrate)navigator.vibrate?.(t==='k'?60:25)}}catch(e){}}
window.HITFB={marca};
// guarda el punto exacto del último impacto (la chispa roja de sangre) para saber la zona del cuerpo
{const sp=spark;spark=function(p,c){if(c===0xb02020&&p)ultimo=p.clone?p.clone():p;return sp.apply(this,arguments)}}
// hitbox: piernas pegan menos, golpe por la espalda es crítico (+50 %), cabeza ya pega doble (nombre "cabeza")
{const st=strike;strike=function(o,dmg,i){i=i||{};let tipo='n';
 try{if(ultimo&&o&&o.m&&dmg<900&&!i.mel){const h=ultimo.y-o.m.position.y,alto=(o.m.rotation&&o.m.rotation.x)?.6:1;
   if(!i.hs&&h<.85*alto){dmg=Math.round(dmg*.75);tipo='p';i.zona='pierna'}
   if(i.hs){tipo='h';i.zona='cabeza'}
   // crítico: el objetivo te da la espalda
   const dx=o.m.position.x-pos.x,dz=o.m.position.z-pos.z,r=o.m.rotation.y,d=Math.hypot(dx,dz),atras=-Math.sin(r)*dx-Math.cos(r)*dz>.4*d;   // misma regla que "por la espalda" del juego
   if(!i.hs&&atras&&d>2&&!i.mel){dmg=Math.round(dmg*1.5);tipo='c';i.crit=1}}
 }catch(e){}ultimo=null;marca(tipo);return st.call(this,o,dmg,i)};}
// confirmación de baja
{const k=kill;kill=function(){const r=k.apply(this,arguments);marca('k');return r}}
})();
