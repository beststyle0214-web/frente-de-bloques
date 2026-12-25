// ENTREGA 117: medallas al abatir (doble baja, tiro a la cabeza, racha...) y cámara de muerte (ves a quien te eliminó).
(function(){
 const css=document.createElement('style');css.textContent=`
#medallas{position:fixed;left:50%;top:28%;transform:translateX(-50%);z-index:58;display:flex;gap:10px;pointer-events:none}
.medalla{display:flex;flex-direction:column;align-items:center;width:92px;animation:medIn .35s ease-out,medOut .5s ease-in 2.4s forwards}
.medalla .ic{width:54px;height:54px;border-radius:50%;border:3px solid #f2c94c;background:radial-gradient(circle at 35% 30%,#4a5a3a,#1c2a1c);display:flex;align-items:center;justify-content:center;box-shadow:0 0 14px #f2c94c88}
.medalla svg{width:30px;height:30px;stroke:#f2c94c;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.medalla .mi{width:64px;height:64px;image-rendering:pixelated;filter:drop-shadow(0 2px 4px #000a)}
.medalla b{margin-top:4px;font:700 12px sans-serif;color:#fff;text-shadow:0 1px 3px #000;text-align:center;line-height:1.1}
@keyframes medIn{from{transform:scale(.3);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes medOut{to{opacity:0;transform:translateY(-12px)}}
#killcam{position:fixed;left:0;right:0;top:0;z-index:57;display:none;pointer-events:none;text-align:center;color:#fff;font-family:sans-serif;text-shadow:0 1px 4px #000}
#killcam .rep{display:inline-block;margin-top:96px;padding:2px 10px;background:#b02020cc;font-size:12px;letter-spacing:2px;border-radius:3px}
#killcam .nom{font-size:22px;font-weight:700}#killcam .det{font-size:13px;opacity:.9}
#killcam .borde{position:fixed;inset:0;box-shadow:inset 0 0 90px #000d;pointer-events:none}`;
 document.head.appendChild(css);
 const box=document.createElement('div');box.id='medallas';document.body.appendChild(box);
 const kc=document.createElement('div');kc.id='killcam';kc.innerHTML='<div class="borde"></div><div class="rep">REPETICIÓN</div><div class="nom"></div><div class="det"></div>';document.body.appendChild(kc);
 const ICON={
  estrella:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  mira:'<circle cx="12" cy="12" r="7"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  cabeza:'<circle cx="12" cy="10" r="6"/><circle cx="9.5" cy="9.5" r="1"/><circle cx="14.5" cy="9.5" r="1"/><path d="M9 20h6M10 16v4M14 16v4"/>',
  puno:'<path d="M7 11V6a2 2 0 014 0v4M11 10V5a2 2 0 014 0v5M15 10V7a2 2 0 014 0v8a6 6 0 01-6 6h-2a6 6 0 01-6-6v-3a2 2 0 014 0"/>',
  llama:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-5 1-9z"/>',
  rayo:'<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>'};
 const cola=[];let usado=0;
 function medalla(nombre,ic,img,pre){const m=document.createElement('div');m.className='medalla';m.innerHTML=img?'<img class="mi" src="fotos/'+(pre||'medalla_')+img+'.png" alt=""><b>'+nombre+'</b>':'<div class="ic"><svg viewBox="0 0 24 24">'+ICON[ic]+'</svg></div><b>'+nombre+'</b>';box.appendChild(m);
  while(box.children.length>4)box.removeChild(box.firstChild);setTimeout(()=>m.remove(),2950);
  try{S.stats.medals=(S.stats.medals||0)+1}catch(e){}}
 // ---- medallas ----
 let T=[];   // instantes de las últimas bajas
 const k0=kill;
 kill=function(i){const r=k0.apply(this,arguments);try{i=i||{};const now=performance.now();T=T.filter(t=>now-t<4500);T.push(now);const n=T.length;
   if(!(window.OLE&&OLE.on())||true){
    if(match.k===1&&mode!=='zombis')medalla('Primera sangre','llama','primera_sangre');
    if(n===2)medalla('Doble baja','rayo','doble_baja');else if(n===3)medalla('Triple baja','rayo','triple_baja');else if(n>=4)medalla('Multibaja ×'+n,'rayo','multibaja');
    if(i.hs)medalla('Cabezazo','cabeza','cabezazo');
    if(i.far)medalla('Largo alcance','mira','largo_alcance');
    if(i.mel)medalla('Cuerpo a cuerpo','puno','cuerpo_a_cuerpo');
    if(i.st)medalla('Sigilo','estrella','sigilo');
    if(streak>=3&&streak%3===0){const q=streak>=9?'10':streak>=6?'5':'1';medalla(streak>=9?'Racha letal ×'+streak:streak>=6?'En llamas ×'+streak:'Racha ×'+streak,'estrella','baja_'+q,'racha_')}
    if(streak===5)medalla('Imparable ×5','estrella','imparable');else if(streak===10)medalla('Leyenda ×10','estrella','leyenda');else if(streak===15)medalla('Dios de la guerra','estrella','dios_guerra')}}catch(e){}
  return r};
 // ---- cámara de muerte ----
 let KC=null;
 const h0=hurt;
 hurt=function(d,from,i){const antes=!down&&hp>0&&playing;const r=h0.apply(this,arguments);
  try{if(antes&&hp<=0&&down>0&&from!=null&&from!==id)iniciaKC(from,i||{})}catch(e){}return r};
 function iniciaKC(from,i){const a=everyone().find(a=>a.id===from);if(!a||a.me)return;
  let arma='';try{if(a.b)arma=(guns[botW(a.b)]||{}).n||'';else if(i.w!=null&&guns[i.w])arma=guns[i.w].n||''}catch(e){}
  const nombre=(a.b&&a.b.name)||(a.o&&a.o.name)||'Enemigo';
  KC={id:from,t:2.6,nombre,arma,yo:new T_.Vector3(pos.x,py+1,pos.z),dist:Math.hypot(a.p.x-pos.x,a.p.z-pos.z)};
  kc.style.display='block'}
 const T_=THREE;
 const rr=ren.render;
 ren.render=function(){
  if(KC){try{const a=everyone().find(a=>a.id===KC.id);
    if(!a||hp>0||down<=0){KC=null;kc.style.display='none'}
    else{const eye=new T_.Vector3(a.p.x,a.p.y+1.55,a.p.z),sp=cam.position.clone(),sq=cam.quaternion.clone(),gv=cam.children.map(c=>c.visible);
     const tgt=KC.yo.clone();cam.position.copy(eye);cam.lookAt(tgt);for(const c of cam.children)c.visible=false;
     try{return rr.apply(this,arguments)}finally{cam.position.copy(sp);cam.quaternion.copy(sq);cam.children.forEach((c,i)=>c.visible=gv[i])}}}catch(e){KC=null;kc.style.display='none'}}
  return rr.apply(this,arguments)};
 setInterval(()=>{if(KC){KC.t-=.1;if(KC.t<=0||hp>0||down<=0){KC=null;kc.style.display='none'}}},100);
 window.MEDALLAS={medalla,iniciaKC,KC:()=>KC};
})();
