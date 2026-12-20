// ENTREGA 94 — Indicadores de impacto con dirección (como Call of Duty) + pantalla roja que se quita al ponerte a cubierto y te cura 30.
(function(){
 const css=document.createElement('style');css.textContent=`
 #sangre{position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at center,rgba(120,0,0,0) 38%,rgba(150,0,0,.55) 78%,rgba(190,0,0,.9) 100%)}
 #hitdir{position:fixed;left:50%;top:50%;width:0;height:0;pointer-events:none;z-index:7}
 #hitdir i{position:absolute;left:-46px;top:-150px;width:92px;height:56px;background:radial-gradient(ellipse at 50% 100%,rgba(255,40,30,.95),rgba(255,40,30,0) 70%);clip-path:polygon(50% 0,100% 100%,0 100%);transform-origin:46px 150px;transition:opacity .25s}`;
 document.head.appendChild(css);
 const sg=document.createElement('div');sg.id='sangre';document.body.appendChild(sg);
 const hd=document.createElement('div');hd.id='hitdir';document.body.appendChild(hd);
 let marks=[],lastHurt=-99,budget=0,hpAnt=100;
 const maxHp=()=>{try{return isZ(team)?150:100}catch(e){return 100}};
 // posición del que dispara (jugador remoto o bot)
 function origen(from,i){try{if(from===null||from===undefined)return i&&i.at?i.at:null;if(typeof from==='string'&&from==='fire')return null;
   const o=others.get(from);if(o&&o.m)return o.m.position;const b=bots.find(b=>b.id===from);if(b&&b.m)return b.m.position}catch(e){}return null}
 const oh=hurt;hurt=function(d,from,i={}){const antes=hp;const r=oh.apply(this,arguments);
  try{if(hp<antes){lastHurt=performance.now()/1000;budget=30;const p=origen(from,i);if(p){const src=p.clone();let m=marks.find(m=>m.from===from);if(!m){const e=document.createElement('i');hd.appendChild(e);m={from,e,src,t:0};marks.push(m)}m.src=src;m.t=1.6}}}catch(e){}return r};
 setInterval(()=>{try{
  const now=performance.now()/1000,dt=.05;
  // al apuntar con la mira del arma no se muestra la cruz de la cadera
  {const mi=document.getElementById('mira');if(mi)mi.style.visibility=(aim&&playing&&!down&&!guns[gi].melee)?'hidden':''}
  // flechas de dirección: giran con la cámara
  for(const m of marks){m.t-=dt;if(m.t<=0){m.e.remove();continue}
   const dx=m.src.x-pos.x,dz=m.src.z-pos.z,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
   const a=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz);m.e.style.transform='rotate('+a+'rad)';m.e.style.opacity=Math.min(1,m.t*1.4)}
  marks=marks.filter(m=>m.t>0);
  // pantalla roja: crece con el daño y desaparece unos segundos después de que dejan de dispararte
  const peligro=playing&&!down&&hp>0?Math.max(0,Math.min(1,(75-hp)/50)):0,seg=now-lastHurt,seguro=Math.max(0,Math.min(1,(seg-3)/3));
  sg.style.opacity=String(peligro*(1-seguro)*(hp<=0?0:1));
  // a cubierto (4 s sin daño): recuperas hasta 30 puntos de salud
  if(playing&&!down&&hp>0&&seg>4&&budget>0&&hp<maxHp()){const g=Math.min(budget,12*dt,maxHp()-hp);hp+=g;budget-=g}
  if(hp<=0||!playing){sg.style.opacity='0';marks.forEach(m=>m.e.remove());marks=[];budget=0}
 }catch(e){}},50);
})();
