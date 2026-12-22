// ENTREGA 98 — Daño por partes del cuerpo: un disparo que no es a la cabeza puede herirte una PIERNA (cojeas: vas más lento, sin correr)
// o un BRAZO (el pulso te tiembla al apuntar). Dura unos segundos o hasta que te vendas / uses un botiquín.
(function(){
 let LIMP=0,ARM=0,hpAnt=100;const ahora=()=>performance.now();
 const aviso=t=>{try{say(t)}catch(e){}};
 const h0=hurt;hurt=function(d,from,i={}){const antes=hp;const r=h0.apply(this,arguments);
  try{if(playing&&!down&&hp>0&&hp<antes&&from!=null&&from!==id&&!i.fall&&!i.hs&&d>=6&&d<=45&&!(typeof mine_==='function'&&mine_())){const q=Math.random();
    if(q<.22){const nuevo=LIMP<ahora();LIMP=ahora()+14000;if(nuevo)aviso('¡Pierna herida! Vas más lento · véndate para curarla');try{setRunOff()}catch(e){}}
    else if(q<.38){const nuevo=ARM<ahora();ARM=ahora()+12000;if(nuevo)aviso('¡Brazo herido! Te tiembla el pulso · véndate para curarlo')}}}catch(e){}return r};
 // pierna: se frena el desplazamiento horizontal y no se puede correr
 const sp0=stepPlayer;stepPlayer=function(dt){const lim=LIMP>ahora()&&playing&&!down&&!swimming&&!(typeof mine_==='function'&&mine_());let x=0,z=0;if(lim){x=pos.x;z=pos.z;if(run)try{setRunOff()}catch(e){}}
  const r=sp0.apply(this,arguments);if(lim){pos.x=x+(pos.x-x)*.62;pos.z=z+(pos.z-z)*.62}return r};
 // brazo: temblor al apuntar; pierna: balanceo al caminar. Se limpia con curación (salto de vida ≥ 20) o al morir.
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{const t=ahora();
  if(hp-hpAnt>=20||down||!playing||hp<=0){LIMP=ARM=0}hpAnt=hp;
  if(ARM>t&&playing&&!down){const k=aim?1.6:.7;yaw+=(Math.random()-.5)*.0042*k;pitch+=(Math.random()-.5)*.0034*k}}catch(e){}return r};
 const or=ren.render;ren.render=function(){try{if(LIMP>ahora()&&playing&&!down&&!third){const t=ahora()/1000,mv=Math.min(1,Math.hypot(jx,jy)+(keys.KeyW?1:0));cam.position.y-=Math.abs(Math.sin(t*5))*.06*mv;cam.rotation.z+=Math.sin(t*5)*.018*mv}}catch(e){}return or.apply(this,arguments)};
 window.HERIDAS={limp:()=>LIMP>ahora(),arm:()=>ARM>ahora(),set:(l,a)=>{LIMP=l?ahora()+14000:0;ARM=a?ahora()+12000:0}};
})();
