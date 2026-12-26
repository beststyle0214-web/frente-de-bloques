// ENTREGA 97 — Física del jugador: daño por caída, paracaídas de emergencia, brazos nadando, lancha sin soldados gigantes
// y apuntado que se quita al morir / terminar la partida.
(function(){
 const R=()=>window.ROYALE;
 const enAire=()=>{const r=R();return !!(r&&r.on&&r.air)};
 // ---------- apuntar: al morir, reaparecer o acabar la partida se quita el modo apuntar ----------
 const sp0=setPhase;setPhase=function(p){const r=sp0.apply(this,arguments);try{if(p!=='juego'){setAim(false);adsT=0;holding=false}}catch(e){}return r};
 const di0=die;die=function(){const r=di0.apply(this,arguments);try{setAim(false);adsT=0}catch(e){}return r};
 const rs0=respawn;respawn=function(){const r=rs0.apply(this,arguments);try{setAim(false);adsT=0;minVy=0}catch(e){}return r};
 // ---------- daño por caída ----------
 // v = velocidad al tocar el suelo (m/s). 11 m/s ≈ 3,5 m de altura (sin daño); 17 ≈ 7 m (techo bajo) ≈ 50 de daño; 23 ≈ 13 m = muerte.
 let minVy=0;
 function caida(v){const d=Math.round((v-11)*8);if(d<=0)return;
  try{sound(.35,90,.8)}catch(e){}try{navigator.vibrate&&navigator.vibrate([60,40,90])}catch(e){}
  dip=Math.max(dip,.5);
  hurt(d,null,{fall:1});try{say('Caída: −'+d)}catch(e){}}
 const st0=stepPlayer;stepPlayer=function(dt){const r=st0.apply(this,arguments);
  try{if(enAire()||down||swimming||chute||(typeof mine_==="function"&&mine_())){minVy=0;return r}
   if(vy<minVy)minVy=vy;
   if(vy===0){const v=-minVy;minVy=0;if(v>11&&!chute)caida(v)}}catch(e){}return r};
 // ---------- paracaídas de emergencia: en una caída larga, SALTAR abre el paracaídas ----------
 const alto=()=>py-floor(pos.x,pos.z,py);
 const puede=()=>playing&&!down&&!swimming&&!enAire()&&!(typeof mine_==='function'&&mine_())&&!chute&&vy<-6&&alto()>5;
// automático: si caes rápido desde alto, el paracaídas se abre solo (antes había que pulsar SALTAR a tiempo)
 const puede2=()=>!enAire()&&!(typeof mine_==='function'&&mine_())&&!chute;
 const abre=()=>{try{openChute();return true}catch(e){return false}};
 const jb0=jumpButton;jumpButton=function(){if(puede()&&abre())return;return jb0.apply(this,arguments)};
 const sb=$('salto');if(sb){const old=sb.onpointerdown;sb.onpointerdown=function(e){if(puede()&&abre())return;return old&&old.apply(this,arguments)}}
 let avisado=0;setInterval(()=>{try{if(vy<-9&&alto()>7&&puede()){if(!avisado){avisado=1;say('¡Pulsa SALTAR para abrir el paracaídas!')}}else if(vy>=-2)avisado=0}catch(e){}},200);
 // el paracaídas necesita actualizarse siempre (antes solo si había vehículos en el mapa)
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{if(chute)updateChute();else if(playing&&!down&&!swimming&&vy<-8&&alto()>2.5&&puede2())abre();boteSinSoldados()}catch(e){}return r};
 // ---------- nadando no se puede disparar ni atacar ----------
 {const sh=shoot;shoot=function(){if(swimming&&playing&&!(typeof mine_==='function'&&mine_())){firing=false;return}return sh.apply(this,arguments)};
  const sw=swing;swing=function(){if(swimming&&playing&&!(typeof mine_==='function'&&mine_()))return;return sw.apply(this,arguments)}}
 // ---------- la lancha: quien va dentro no se dibuja (se ve solo la lancha; las armas siguen funcionando) ----------
 function boteSinSoldados(){if(!vehs.length)return;for(const o of[...bots,...others.values()]){const s=seatOf(o.id);if(s&&s.t.boat&&o.m)o.m.visible=false}
  const m=mine_();if(m&&m.t.boat&&typeof myModelVisible!=='undefined'&&myModelVisible.m)myModelVisible.m.visible=false}
 // ---------- nadar en primera persona: brazadas alternas delante de la cámara ----------
 const piel=new T.MeshLambertMaterial({color:0xd9a679}),manga=new T.MeshLambertMaterial({color:0x3b4a32});
 const cj=(w,h,d,m,x,y,z,pa,rx,rz)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(rz)o.rotation.z=rz;pa.add(o);return o};
 // ENTREGA 127: brazo con forma real: manga, antebrazo, muñeca, palma abierta, 4 dedos y pulgar (ya no son bloques)
 const nb=[];for(const s of[-1,1]){const g=new T.Group(),h=new T.Group();h.position.z=-.3;g.add(h);
  cj(.095,.095,.7,manga,0,0,.4,h);cj(.085,.075,.3,piel,0,0,-.1,h);cj(.065,.05,.05,piel,0,0,-.25,h);
  cj(.1,.035,.1,piel,0,0,-.31,h);
  for(let k=0;k<4;k++){const x=-.036+k*.024,l=k===1||k===2?.09:.075;cj(.021,.026,l,piel,x,0,-.36-l/2+.04,h)}
  cj(.03,.028,.07,piel,s*.065,-.004,-.3,h,0,s*-.6);
  g.scale.setScalar(.7);g.position.set(s*.18,-.42,-.45);g.visible=false;cam.add(g);nb.push(g)}
 const or=ren.render;ren.render=function(){try{const nad=swimming&&playing&&!down&&!third&&!enAire()&&!(typeof mine_==='function'&&mine_());const t=performance.now()/1000,mv=Math.min(1,Math.hypot(jx,jy)+(keys.KeyW?1:0));
  nb.forEach((g,i)=>{g.visible=nad;if(nad){const f=t*(2.2+mv*2.2)+i*Math.PI,s=Math.sin(f);g.rotation.x=-.02+s*(.3+mv*.25);g.rotation.z=(i?-1:1)*(.12+Math.max(0,Math.cos(f))*.25);g.position.y=-.36+Math.max(0,s)*.12*(1+mv);g.position.z=-.5-Math.max(0,-s)*.1*mv}});
  if(nad&&typeof gunMesh!=='undefined')gunMesh.visible=false;
  if(nad){cam.rotation.z+=Math.sin(t*2.2)*.012;cam.position.y+=Math.sin(t*1.6)*.015}
 }catch(e){}return or.apply(this,arguments)};
})();
