// ENTREGA 111 — MISILES GUIADOS Y AVIONES
//  · "LC Lanza AT": su misil es GUIADO: sigue hacia donde apunta tu mira (gira con suavidad). Si lo sueltas hacia el cielo se autodestruye a los 8 s.
//    Explota al tocar pared, suelo, soldado o vehículo. Ves la estela de humo; los demás jugadores ven la explosión.
//  · Aviones de combate que cruzan el cielo de vez en cuando en las partidas de guerra (solo decoración, no hacen daño).
(function(){
 const G=[],v=new T.Vector3(),want=new T.Vector3(),tmp=new T.Vector3();
 const lr=launchRocket;
 launchRocket=function(g){if(!g||g.n!=='LC Lanza AT')return lr.apply(this,arguments);
  const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),from=aimRay(d),m=new T.Group();
  box(.16,.16,.9,0x55603a,0,0,0,m);box(.2,.2,.25,0xc03020,0,0,-.55,m);box(.5,.03,.18,0x2a2c30,0,0,.3,m);box(.03,.5,.18,0x2a2c30,0,0,.3,m);m.userData.veh=1;scene.add(m);
  m.position.copy(from).addScaledVector(d,1.4);m.lookAt(from.clone().add(d));
  G.push({m,d:d.clone(),sp:g.speed||75,life:8,age:0});
  dust.burst(cam.position.clone().addScaledVector(d,-1.2),10,2.4,.8,.8);smoke.burst(cam.position.clone().addScaledVector(d,-1.5),8,2,1,1.2)};
 function explota(r,i,p){scene.remove(r.m);r.m.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});G.splice(i,1);
  const q=p.clone();explosion(q,'cohete',{id,t:team},true);send({t:'boom',k:'cohete',x:q.x,y:q.y,z:q.z})}
 function paso(dt){for(let i=G.length-1;i>=0;i--){const r=G[i],p=r.m.position;r.age+=dt;r.life-=dt;
   // objetivo = punto al que apunta tu mira (si la mira apunta cerca, sigue recto)
   if(r.age>.35&&hp>0&&!down){cam.getWorldDirection(want);const w=Math.min(200,wallDist(cam.position,want,200));
    if(w>10&&w<Infinity)tmp.copy(cam.position).addScaledVector(want,w);else tmp.copy(cam.position).addScaledVector(want,120);
    v.copy(tmp).sub(p).normalize();const ang=r.d.angleTo(v),k=Math.min(1,1.5*dt/Math.max(.001,ang));r.d.lerp(v,k).normalize()}
   const st=r.sp*dt;let hit=false;const wd=wallDist(p,r.d,st+.4);
   if(wd<st+.4){p.addScaledVector(r.d,Math.max(0,wd-.1));hit=true}
   else{p.addScaledVector(r.d,st);
    if(p.y<floor(p.x,p.z,p.y+.6,.1,.2)+.15)hit=true;
    if(!hit)for(const o of foesOfMine()){const q=o.m.position;if(Math.abs(q.y+1-p.y)<1.6&&Math.hypot(q.x-p.x,q.z-p.z)<1.4){hit=true;break}}
    if(!hit){const vh=vehicleHit(p,r.d,st+.5,mine_()?.v);if(vh)hit=true}}
   r.m.lookAt(tmp.copy(p).add(r.d));
   smoke.emit(p.x,p.y,p.z,0,.3,0,1.6);fire.emit(p.x,p.y,p.z,0,0,0,.18);
   if(hit||r.life<=0)explota(r,i,p)}}
 // ---- aviones que cruzan el cielo ----
 let tJet=40+Math.random()*40;const J=[];
 function pasaAvion(){if(typeof apJet!=='function')return;const m=apJet(),a=Math.random()*6.283,R=Math.min(260,(typeof WH!=='undefined'?WH*1.6:200)),h=70+Math.random()*30;
  const d=new T.Vector3(-Math.sin(a),0,-Math.cos(a));m.position.set(Math.sin(a)*R+pos.x,h,Math.cos(a)*R+pos.z);m.rotation.y=Math.atan2(d.x,d.z);m.scale.setScalar(1.6);J.push({m,d,sp:95,life:2*R/95})}
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);
  try{if(G.length)paso(dt);
   for(let i=J.length-1;i>=0;i--){const j=J[i];j.m.position.addScaledVector(j.d,j.sp*dt);j.life-=dt;if(j.life<=0){scene.remove(j.m);J.splice(i,1)}}
   if(playing&&phase==='juego'&&typeof mode!=='undefined'&&['conquista','colina','domina','dm','tdm','equipos'].includes(mode)&&!(window.OLE&&OLE.on&&OLE.on())){tJet-=dt;if(tJet<=0){tJet=70+Math.random()*80;if(J.length<1&&(!window.GOB||GOB.nivel<3))pasaAvion()}}
  }catch(e){}};
 // al empezar otra partida desaparecen
 const nm=newMatch;newMatch=function(){try{for(const r of G)scene.remove(r.m);G.length=0;for(const j of J)scene.remove(j.m);J.length=0}catch(e){}return nm.apply(this,arguments)};
 window.GUIADOS={G,J,pasaAvion};
})();
