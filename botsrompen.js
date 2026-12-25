// ENTREGA 113b: los bots disparan a cristales y paredes finas para abrir paso o alcanzar a un enemigo que no ven.
(function(){
 let tk=0,rr=0;
 const ub=updateBots;
 updateBots=function(dt){ub.apply(this,arguments);
  if(!window.DESTR||!playing||phase!=='juego'||mode==='zombis')return;
  tk-=dt;if(tk>0)return;tk=.4;
  try{
   const lista=bots.filter(b=>!b.down&&!b.veh&&!b.lad&&!isZ(b.t)&&!(b.stun>0));if(!lista.length)return;
   const todos=everyone();
   for(let n=0;n<4;n++){const b=lista[(rr++)%lista.length];if(performance.now()<(b.rompeT||0))continue;
    const p=b.m.position,eye=p.clone().setY(p.y+1.55);
    const foe=todos.filter(a=>!a.down&&!a.in&&enemy(b.t,b.id,a.t,a.id)&&a.p.distanceTo(p)<24).sort((a,c)=>a.p.distanceToSquared(p)-c.p.distanceToSquared(p))[0];
    if(!foe)continue;
    const tp=foe.p.clone().setY(foe.p.y+foe.h*.8),dir=tp.clone().sub(eye),L=dir.length();dir.divideScalar(L||1);
    if(sees(eye,tp))continue;                       // ya lo ve: la IA normal dispara
    if(!(b.memory>0||L<14))continue;                // no sabe dónde está
    const d0=wallDist(eye,dir,L);if(d0===Infinity||d0<.6)continue;
    const q=eye.clone().addScaledVector(dir,d0);
    b.rompeT=performance.now()+1600;b.m.rotation.y=Math.atan2(-dir.x,-dir.z);
    // ráfaga corta contra el punto de la pared
    for(let k=0;k<3;k++)DESTR.impacto(q,dir,{dmg:26,cat:2});
    send({t:'tirobot',i:b.id});b.shot=performance.now();try{farSound(eye,.15,1800,.6)}catch(e){}
   }
  }catch(e){}
 };
})();
