// ENTREGA 113: los bots usan las escaleras de bombero de las garitas: caminan a la base, trepan, vigilan arriba un rato y bajan.
(function(){
 const L=()=>window.LADDERS||[];let chk=3;const ON=()=>window.BOTLAD={};
 function activos(){return bots.filter(b=>b.lad)}
 function libre(b){return !b.down&&!b.veh&&!b.lad&&!isZ(b.t)&&!(b.stun>0)&&b.seen==null&&!(b.memory>0)&&b.m.position.y<1.2}
 function elegir(){
  const ls=L();if(!ls.length||mode==='zombis')return;const act=activos();if(act.length>=2)return;
  for(const b of bots){if(!libre(b)||Math.random()>.08)continue;const p=b.m.position;
   const c=ls.filter(l=>l.y1>2.5&&!act.some(a=>a.lad.l===l)&&!bots.some(o=>o!==b&&!o.down&&o.m.position.y>l.y1-.5&&Math.hypot(o.m.position.x-l.x,o.m.position.z-l.z)<2.5)&&Math.abs(p.y-l.y0)<1.2&&Math.hypot(p.x-l.x,p.z-l.z)<35).sort((a,c)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-c.x,p.z-c.z))[0];
   if(c){b.lad={l:c,ph:0,t:0,arriba:25+Math.random()*25};return}}}
 function paso(b,dt){
  const D=b.lad,l=D.l,p=b.m.position;D.t+=dt;
  const colx=l.x+l.nx*.4,colz=l.z+l.nz*.4,cara=Math.atan2(l.nx,l.nz);
  if(D.ph===0){// camina a la base
   if(D.t>25||b.down||b.seen!=null){b.lad=null;return}
   const d=Math.hypot(colx-p.x,colz-p.z);if(d>.35){walkTo(b,colx,p.y,colz,3.6,dt);pose(b.m,true,0);return}
   D.ph=1;D.t=0;return}
  if(D.ph===1){// sube
   p.x=colx;p.z=colz;p.y+=2.1*dt;b.m.rotation.y=cara;
   if(p.y>=l.y1){p.y=l.y1;p.x=l.x-l.nx*1.0;p.z=l.z-l.nz*1.0;D.ph=2;D.t=0}return}
  if(D.ph===2){// vigila arriba con la IA normal
   if(D.t>D.arriba||b.down){D.ph=3;D.t=0}return}
  if(D.ph===3){// va al borde de la escalera
   const ex=l.x-l.nx*.7,ez=l.z-l.nz*.7,d=Math.hypot(ex-p.x,ez-p.z);
   if(d>.3&&D.t<8){walkTo(b,ex,p.y,ez,3,dt);pose(b.m,true,0);return}
   p.x=colx;p.z=colz;p.y=l.y1-.1;D.ph=4;D.t=0;return}
  if(D.ph===4){// baja
   p.x=colx;p.z=colz;p.y-=2.1*dt;b.m.rotation.y=cara;const g=floor(p.x,p.z,p.y,.3,.2);
   if(p.y<=g+.02){p.y=g;b.lad=null}}
 }
 const ub=updateBots;
 updateBots=function(dt){
  if(isHost!==false&&playing&&phase==='juego'){chk-=dt;if(chk<=0){chk=2.5;try{elegir()}catch(e){}}}
  const apartados=[];
  for(const b of bots)if(b.lad&&b.lad.ph!==2)apartados.push(b);
  for(const b of apartados){const i=bots.indexOf(b);if(i>=0)bots.splice(i,1)}
  try{ub.apply(this,arguments)}finally{for(const b of apartados)bots.push(b)}
  for(const b of apartados)try{if(b.down){b.lad=null;continue}paso(b,dt)}catch(e){b.lad=null}
  for(const b of bots)if(b.lad&&b.lad.ph===2)try{paso(b,dt)}catch(e){b.lad=null}
 };
 window.BOTLAD={activos,elegir};
})();
