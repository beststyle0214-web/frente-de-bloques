// ENTREGA 96 — Bots médicos: ~40% de los bots llevan 2 botiquines. Si no ven enemigos y hay un compañero (o tú)
// herido cerca, corren hacia él y lo curan 2,5 s (+35 de vida). Usa el sistema de órdenes del bot (ordStep).
(function(){
 const ub0=updateBots,os0=window.ordStep;
 const nom=b=>{try{return entry(b.id).n||'Un bot'}catch(e){return'Un bot'}};
 const fin=m=>{if(m.ord&&m.ord.medic)m.ord=m._ord0||null;m._ord0=null;m.cure=null;m.cureT=3};
 updateBots=function(dt){try{decide(dt)}catch(e){if(!window._me){window._me=1;console.error('medicos',e)}}return ub0.apply(this,arguments)};
 function decide(dt){if(!playing||!isHost||mode==='zombis')return;
  for(const m of bots){if(m.down||isZ(m.t))continue;if(m.kit===undefined)m.kit=Math.random()<.4?2:0;if(m.kit<=0)continue;
   if(m.cure){const c=m.cure;if(m.seen!=null||m.kit<=0||(c.o&&(c.o.down||c.o.hp>=80))||(c.me&&(down||hp>=80||hp<=0))||(m.ord&&!m.ord.medic))fin(m);continue}
   m.cureT=(m.cureT||0)-dt;if(m.cureT>0||m.seen!=null||(m.ord&&!m.ord.medic))continue;m.cureT=1.2;
   const p=m.m.position;let best=null,bd=16;
   for(const o of bots){if(o===m||o.down||o.t!==m.t||o.hp>=65)continue;const d=Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(d<bd){bd=d;best={o}}}
   if(team===m.t&&!down&&hp>0&&hp<65){const d=Math.hypot(pos.x-p.x,pos.z-p.z);if(d<bd){best={me:true}}}
   if(best){m.cure=best;m.cureW=0;m.healT=0;m._ord0=m.ord;m.ord={medic:1}}}}
 window.ordStep=function(b,dt){if(!(b.ord&&b.ord.medic&&b.cure))return os0?os0(b,dt):-1;
  const c=b.cure,p=b.m.position,tp=c.me?pos:c.o.m.position,dx=tp.x-p.x,dz=tp.z-p.z,l=Math.hypot(dx,dz)||1;
  if(l>1.8){sidestep(b,dx/l*5.8,dz/l*5.8,dt);b.m.rotation.y=Math.atan2(-dx,-dz);b.cureW+=dt;if(b.cureW>9)fin(b);return 0}
  b.m.rotation.y=Math.atan2(-dx,-dz);b.healT+=dt;
  if(b.healT>2.5){b.kit--;if(c.me){hp=Math.min(100,hp+35);try{say(nom(b)+' te curó')}catch(e){}}else c.o.hp=Math.min(100,c.o.hp+35);fin(b)}
  return 1};
})();
