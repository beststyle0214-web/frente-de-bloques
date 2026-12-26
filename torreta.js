// ENTREGA 136 — TORRETA AUTOMÁTICA en Oleadas (mansión): se compra con puntos en la sala principal, se coloca delante de ti
// y dispara sola a los zombis que ve (alcance 16 m, sin disparar a través de paredes ni tablones). Dura 80 s; máximo 3 a la vez.
// El anfitrión calcula el daño; los demás jugadores la ven apuntar y disparar por red (mensaje 't:tor').
(function(){
 const T_=window.THREE||T,LIFE=80,RANGE=16,DMG=24,CAD=.22,MAXT=3;
 const TR=[];const ON=()=>window.OLE&&OLE.on();
 function modelo(x,y,z){const g=new T_.Group();g.position.set(x,y,z);
  const mat=c=>new T_.MeshLambertMaterial({color:c}),B=(w,h,d,c,px,py,pz,p=g)=>{const m=new T_.Mesh(new T_.BoxGeometry(w,h,d),mat(c));m.position.set(px,py,pz);p.add(m);return m};
  B(.9,.12,.9,0x444444,0,.06,0);B(.14,.5,.14,0x555555,0,.37,0);                 // base y pie
  const cab=new T_.Group();cab.position.set(0,.7,0);g.add(cab);
  B(.5,.3,.5,0x3a6a3a,0,0,0,cab);B(.12,.12,.7,0x222222,.12,.02,-.5,cab);B(.12,.12,.7,0x222222,-.12,.02,-.5,cab);B(.2,.2,.2,0xd04030,0,.25,0,cab);   // cabeza, doble cañón, luz roja
  scene.add(g);return{g,cab}}
 function pon(i,x,y,z,own){if(TR.some(t=>t.i===i))return;while(TR.length>=MAXT)quita(TR[0]);const m=modelo(x,y,z);TR.push({i,x,y,z,own,life:LIFE,cool:.5,tgt:null,look:0,ang:0,g:m.g,cab:m.cab})}
 function quita(t){const k=TR.indexOf(t);if(k>=0)TR.splice(k,1);scene.remove(t.g);t.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}
 function buscar(t){const o=new T_.Vector3(t.x,t.y+1.1,t.z);let best=null,bd=RANGE;
  for(const b of bots){if(!isZ(b.t)||b.down)continue;const p=b.m.position,d=Math.hypot(p.x-t.x,p.z-t.z);if(d>=bd||Math.abs(p.y-t.y)>2.6)continue;
   const to=new T_.Vector3(p.x,p.y+1.1,p.z),dir=to.clone().sub(o),L=dir.length();dir.normalize();let ok=true;try{ok=wallDist(o,dir,L)>=L-.8}catch(e){}
   if(ok){bd=d;best=b}}return best}
 // lo que el jugador compra: se coloca 1.6 m delante
 window.TORRETA={compra(){const x=pos.x-Math.sin(yaw)*1.6,z=pos.z-Math.cos(yaw)*1.6,y=floor(x,z,py+.6,.3,.3),i='t'+id+'-'+(Date.now()%1e6);pon(i,x,y,z,id);try{send({t:'tor',a:'pon',i,x,y,z})}catch(e){}return true},list:TR};
 NETX.on('tor',m=>{if(!ON())return;if(m.a==='pon')pon(m.i,m.x,m.y,m.z,m.f);else if(m.a==='ap'){const t=TR.find(t=>t.i===m.i);if(t){t.ang=m.r;t.flash=.08}}});
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);
  if(!TR.length)return;if(!ON()||!playing||phase!=='juego'){for(const t of TR.slice())quita(t);return}
  for(const t of TR.slice()){t.life-=dt;if(t.life<=0){quita(t);continue}
   t.cab.rotation.y=t.ang;t.cab.children[3].material.color.setHex(t.flash>0?0xffe040:(t.tgt?0xff2010:0x802010));if(t.flash>0)t.flash-=dt;
   if(!isHost)continue;
   t.look-=dt;t.cool-=dt;if(t.look<=0){t.look=.35;t.tgt=buscar(t)}
   if(t.tgt&&(t.tgt.down||!bots.includes(t.tgt)))t.tgt=null;
   if(!t.tgt)continue;const p=t.tgt.m.position,want=Math.atan2(-(p.x-t.x),-(p.z-t.z));let df=((want-t.ang+9.4248)%6.2832)-3.1416;t.ang+=Math.max(-9*dt,Math.min(9*dt,df));
   if(Math.abs(df)<.2&&t.cool<=0){t.cool=CAD;t.flash=.08;try{send({t:'tor',a:'ap',i:t.i,r:t.ang})}catch(e){}
    spark(new T_.Vector3(p.x,p.y+1.1,p.z),0xb02020,3);spark(new T_.Vector3(t.x-Math.sin(t.ang)*.8,t.y+.8,t.z-Math.cos(t.ang)*.8),0xffd040,2);sound(.05,500,.12);
    try{damageBot(t.tgt,DMG,id,{})}catch(e){}}}};
})();
