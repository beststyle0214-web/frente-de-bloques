// ENTREGA 95 — "Que se sienta una guerra": supresión, penetración de balas, ensordecimiento y onda de choque,
// ambiente de combate lejano, daño y humo en vehículos, zoom en armas de vehículo, parte de bajas con cámara de muerte,
// bots con puntería/agresividad distintas y táctica de escuadra básica.
(function(){
 const T=THREE,nowMs=()=>performance.now();
 const st=document.createElement('style');st.textContent=`
#supr{position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 38%,rgba(10,8,6,.78) 100%)}
#mato{position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:60;pointer-events:none;display:none;text-align:center;color:#fff;font-weight:800;letter-spacing:.04em;text-shadow:0 2px 8px #000;background:rgba(120,10,10,.55);border:1px solid #ff6a5a88;padding:8px 18px;border-radius:8px}
#mato small{display:block;font-weight:600;opacity:.85;letter-spacing:0}
#vmira{position:fixed;inset:0;z-index:5;pointer-events:none;display:none}
#vmira svg{width:100%;height:100%}
body.zoomveh #vmira{display:block}#vmira *{vector-effect:non-scaling-stroke}body.zoomveh #mira{display:none}`;document.head.appendChild(st);
 const supr=document.createElement('div');supr.id='supr';document.body.appendChild(supr);
 const mato=document.createElement('div');mato.id='mato';document.body.appendChild(mato);
 const vmira=document.createElement('div');vmira.id='vmira';
 vmira.innerHTML='<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid meet" fill="none" stroke="#9cff9c" stroke-width="1.6" opacity=".85"><circle cx="80" cy="45" r="16"/><path d="M80 14v22M80 54v22M30 45h42M88 45h42M62 45h4M94 45h4M80 62v3M80 70v3"/><circle cx="80" cy="45" r=".7" fill="#9cff9c"/><path d="M4 4h18M4 4v14M156 4h-18M156 4v14M4 86h18M4 86V72M156 86h-18M156 86V72"/></svg>';document.body.appendChild(vmira);
 let SUP=0,DEAF=0,KB=null,ZOOM=false,killT=0,DC=null;
 const hostil=o=>{try{return enemy(team,id,o.t,o.id)}catch(e){return true}};
 // ---------- 1. SUPRESIÓN: balas que pasan cerca ----------
 const rt0=remoteTracer;remoteTracer=function(p,rotY,range){try{if(playing&&!down&&hp>0){
   const dx=-Math.sin(rotY),dz=-Math.cos(rotY),px=pos.x-p.x,pz=pos.z-p.z,along=px*dx+pz*dz;
   if(along>2&&along<(range||45)+10){const lat=Math.abs(px*dz-pz*dx);if(lat<2.4){
     let sh=null,bd=1.4;for(const o of[...bots,...others.values()]){const q=Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z);if(q<bd){bd=q;sh=o}}
     if(sh&&hostil(sh)){SUP=Math.min(1,SUP+(lat<1?.32:.16));try{sfx('whiz',new T.Vector3(pos.x-dz*lat,py+1.4,pos.z+dx*lat),.9,.1)}catch(e){}}}}}}catch(e){}
  return rt0.apply(this,arguments)};
 // ---------- 2. PENETRACIÓN de balas en madera, chapa fina y con munición perforante ----------
 const slabOut=(w,o,d)=>{let t1=1e9;const ax=[[w.x-w.w,w.x+w.w,o.x,d.x],[w.y0,w.h,o.y,d.y],[w.z-w.d,w.z+w.d,o.z,d.z]];for(const[a,b,oo,dd]of ax){if(Math.abs(dd)<1e-6)continue;const ta=(a-oo)/dd,tb=(b-oo)/dd;t1=Math.min(t1,Math.max(ta,tb))}return t1};
 function penetra(g,from,d,wd){try{const p=from.clone().addScaledVector(d,wd+.03);
   const w=walls.find(w=>!w.hard&&w.m!==null&&p.x>=w.x-w.w-.03&&p.x<=w.x+w.w+.03&&p.z>=w.z-w.d-.03&&p.z<=w.z+w.d+.03&&p.y>=w.y0-.03&&p.y<=w.h+.03);if(!w)return;
   const base=wallBase(w),ap=(g.muni|0)===1,thick=slabOut(w,p,d);if(!(thick>0)||thick>(ap?.9:.45))return;
   if(!(base<=150||(ap&&base<=300)))return;
   const mult=(base<=150?.6:.4)+(ap?.15:0),E=p.clone().addScaledVector(d,thick+.05);
   ray.set(E,d);const targets=foesOfMine(),hit=ray.intersectObjects(targets.map(o=>o.m),true).find(h=>h.object.visible);if(!hit)return;
   if(hit.distance>=wallDist(E,d,70))return;const o=ownerOf(targets,hit.object);if(!o)return;
   const hs=hit.object.name==='cabeza',dmg=Math.round(g.dmg*(hs?2:1)*mult);
   spark(E,0xffd080,3);spark(hit.point,0xb02020);bloodFx(hit.point,d,hs?10:6);hitMark();hitTarget(o);strike(o,dmg,info(o,hit.distance+wd,hs))}catch(e){}}
 // se reemplaza fireRay: igual que el original + supresión a bots cercanos + penetración
 fireRay=function(g,sp){const d=new T.Vector3((Math.random()-.5)*sp,(Math.random()-.5)*sp,-1).normalize().applyQuaternion(cam.quaternion);const from=aimRay(d);ray.set(from,d);scene.updateMatrixWorld();
  const targets=foesOfMine(),hit=ray.intersectObjects(targets.map(o=>o.m),true).find(h=>h.object.visible),wd=wallDist(from,d,150),vh=vehicleHit(from,d,Math.min(wd,hit?hit.distance:150),mine_()?.v);
  try{const tn=nowMs();for(const o of targets){const v=o.m.position,rx=v.x-from.x,rz=v.z-from.z,al=rx*d.x+rz*d.z;if(al>1&&al<90&&Math.abs(rx*d.z-rz*d.x)<2.2)o.sup=tn+1800}}catch(e){}
  if(!g.quiet){const mz=view&&gunMesh.visible?view.localToWorld(new T.Vector3(0,.018,view.userData.muzzle)):from.clone().addScaledVector(d,.8);{const tp=from.clone().addScaledVector(d,Math.min(wd,hit?hit.distance:150)),dd=tp.clone().sub(mz).normalize();tracerFx(mz.clone().addScaledVector(dd,4),dd,Math.min(wd,hit?hit.distance:150)-4)}}
  if(vh){const t=VTYPES[vh.v.type];spark(vh.p,0xffe080,4);if(t.bala&&vh.v.seats.every(o=>o===null||o!==id)&&(DM()||vh.v.tm!==team)){hitMark();vdamage(vh.v.i,Math.round(g.dmg*t.bala),id)}return}
  const pr=propRay(from,d,Math.min(wd,hit?hit.distance:150));if(pr){spark(from.clone().addScaledVector(d,pr.d),0xffd080,4);hitMark();propDamage(pr.i,g.dmg,id,[d.x,d.y,d.z]);return}
  if(!hit||wd<hit.distance){if(wd<150){dust.burst(from.clone().addScaledVector(d,wd-.1),3,1.2,.8,.6);hole(from.clone().addScaledVector(d,wd),d);spark(from.clone().addScaledVector(d,wd-.05),0xd8c49c,4);sfx('impact',from.clone().addScaledVector(d,wd-.05),.6);penetra(g,from,d,wd)}return}
  const o=ownerOf(targets,hit.object);if(!o)return;hitTarget(o);const hs=hit.object.name==='cabeza',fall=hit.distance>g.range?Math.max(.55,1-(hit.distance-g.range)/g.range*.5):1,dmg=Math.round(g.dmg*(hs?2:1)*fall);
  spark(hit.point,0xb02020);bloodFx(hit.point,d,hs?14:9);sfx('hit',hit.point,.8);hitMark();strike(o,dmg,info(o,hit.distance,hs))};
 // ---------- 3. EXPLOSIONES: onda de choque, ensordecimiento y zumbido ----------
 const ex0=explosion;explosion=function(c,type){const r=ex0.apply(this,arguments);try{
   if(type!=='flash'&&playing&&!down&&hp>0){const dx=pos.x-c.x,dz=pos.z-c.z,d=Math.hypot(dx,dz);
    if(d<14){const k=1-d/14;SUP=Math.max(SUP,.35+k*.5);DEAF=Math.max(DEAF,nowMs()+800+k*4200);
     try{if(aMaster){aMaster.gain.cancelScheduledValues(ac.currentTime);aMaster.gain.setTargetAtTime(.1,ac.currentTime,.03)}
      const o=ac.createOscillator(),gn=ac.createGain();o.type='sine';o.frequency.value=3300;gn.gain.value=.0001;gn.gain.linearRampToValueAtTime(.02*S.opt.vol,ac.currentTime+.05);gn.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+.8+k*3.5);o.connect(gn).connect(ac.destination);o.start();o.stop(ac.currentTime+5)}catch(e){}}
    if(d<9&&d>.2){const s=(1-d/9)*7;KB={x:dx/d*s,z:dz/d*s,t:.3}}}}catch(e){}return r};
 // ---------- 4. PARTE DE BAJAS en pantalla + cámara de muerte ----------
 const hu0=hurt;hurt=function(d,from,i){const was=hp;const r=hu0.apply(this,arguments);try{
   if(was>0&&hp<=0&&from!=null&&from!==id){const e=(typeof entry==='function'&&entry(from))||{},bo=bots.find(b=>b.id===from),ot=others.get(from),k=bo||ot;
    const wn=(i&&i.w!==undefined&&guns[i.w])?guns[i.w].n:(bo&&guns[botW(bo)]?guns[botW(bo)].n:'');
    const dist=k?Math.round(Math.hypot(k.m.position.x-pos.x,k.m.position.z-pos.z)):0;
    mato.innerHTML='TE ELIMINÓ '+(e.n||'un enemigo').toUpperCase()+'<small>'+(wn?wn+' · ':'')+dist+' m'+(i&&i.hs?' · disparo a la cabeza':'')+'</small>';mato.style.display='block';killT=nowMs()+4200;
    if(k)DC={o:k,t:nowMs()+3500}}}catch(e){}return r};
 // ---------- 5. bots: puntería y agresividad propias, supresión ----------
 // (en ia.js la probabilidad de acertar se multiplica por b.sk y baja si el bot está bajo fuego)
 window.botSkill=b=>{if(b.sk===undefined)b.sk=.72+Math.random()*.56;return b.sk*((b.sup||0)>nowMs()?.55:1)};
 // táctica de escuadra: de los que ven al enemigo, uno cubre (fuego de supresión) y otro rodea
 setInterval(()=>{try{if(!playing||!isHost||mode==='zombis')return;for(const t of[0,1]){const g=bots.filter(b=>b.t===t&&!b.down&&b.seen!=null);if(g.length<3)continue;
   g.sort((a,b)=>a.id<b.id?-1:1);const c=g[(Math.random()*g.length)|0],f=g[(Math.random()*g.length)|0];
   if(c){c.plan='cubrir';c.act=Math.max(c.act||0,2.5)}if(f&&f!==c){f.plan='lado';f.act=Math.max(f.act||0,3)}}}catch(e){}},3000);
 // ---------- 6. AMBIENTE DE GUERRA: combate y explosiones lejanas, columnas de humo ----------
 let nextAmb=0,cols=[];
 function sembrar(){cols=[];if(typeof WH==='undefined')return;for(let k=0;k<3;k++){const a=Math.random()*6.28,r=WH*(.6+Math.random()*.3),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x-pos.x,z-pos.z)<60)continue;
   const y=floor(x,z,40,.2,.2);const w=(typeof CM!=='undefined'&&CM&&CM.e&&CM.e.wl!=null)?CM.e.wl:-9;if(y<w+.3)continue;cols.push([x,y,z])}}
 const nm0=newMatch;newMatch=function(){const r=nm0.apply(this,arguments);setTimeout(()=>{try{sembrar()}catch(e){}},4000);return r};
 // ---------- 7. VEHÍCULOS: zoom con retícula (se usa el botón Torreta cuando ya estás en el puesto de tiro) ----------
 const vT=document.getElementById('vTor');
 if(vT){const f=vT.onpointerdown;vT.onpointerdown=function(e){try{const m=mine_();if(m&&!down&&weaponOf(m)&&(m.t.gun?m.s===1:m.s===0)){e.stopPropagation();ZOOM=!ZOOM;say(ZOOM?'Zoom activado':'Zoom desactivado');return}}catch(er){}return f&&f.apply(this,arguments)}}
 const vc0=vehicleCamera;vehicleCamera=function(){const r=vc0.apply(this,arguments);try{const m=mine_(),on=!!(m&&!down&&weaponOf(m)&&ZOOM&&(m.t.gun?m.s===1:m.s===0));
   document.body.classList.toggle('zoomveh',on);if(on){cam.fov=m.t.fly||m.t.cannon?30:38;cam.updateProjectionMatrix()}else if(!m)ZOOM=false}catch(e){}return r};
 // ---------- reloj general (cada fotograma, colgado de la actualización de vehículos) ----------
 let acc=0,ambT=0,sm=0;const prev=new Map();
 const uv0=updateVehicles;updateVehicles=function(dt){const r=uv0.apply(this,arguments);try{tick(dt)}catch(e){if(!window._ge){window._ge=1;console.error('guerra',e)}}return r};
 function tick(dt){const t=nowMs();
  // supresión: se apaga sola; viñeta y temblor
  SUP=Math.max(0,SUP-dt*.45);supr.style.opacity=Math.min(.95,SUP*.95);
  if(SUP>.05&&playing&&!down&&hp>0&&!mine_()){yaw+=(Math.random()-.5)*SUP*.0045;pitch+=(Math.random()-.5)*SUP*.0035}
  // oído: vuelve poco a poco
  if(DEAF&&t>DEAF){DEAF=0;try{if(aMaster)aMaster.gain.setTargetAtTime(.6,ac.currentTime,.7)}catch(e){}}
  window.SORDO=DEAF;
  // onda de choque
  if(KB&&KB.t>0&&playing&&!down){KB.t-=dt;try{move(pos,KB.x*dt,KB.z*dt,py,bodyH())}catch(e){}}else KB=null;
  // herido de gravedad: no puede correr
  if(hp<30&&hp>0&&playing&&!down&&run&&!mine_())setRunOff();
  // parte de bajas / cámara de muerte
  if(killT&&t>killT){killT=0;mato.style.display='none'}
  if(DC){if(t>DC.t||hp>0||!playing){DC=null}else try{const k=DC.o.m.position,ty=Math.atan2(-(k.x-pos.x),-(k.z-pos.z));let df=((ty-yaw+9.4248)%6.2832)-3.1416;yaw+=df*Math.min(1,dt*3.5)}catch(e){DC=null}}
  // ambiente de guerra
  if(playing&&hp>0){ambT-=dt;if(ambT<=0){ambT=7+Math.random()*12;try{const a=Math.random()*6.28,r=70+Math.random()*60,p=new T.Vector3(pos.x+Math.cos(a)*r,py+1.5,pos.z+Math.sin(a)*r);
    if(Math.random()<.45){sfxBoom(Math.random()<.5?'obus':'frag',p)}else{const n=3+(Math.random()*6|0);for(let k=0;k<n;k++)setTimeout(()=>{try{sfxGun(guns[1+(Math.random()*3|0)]||guns[0],p)}catch(e){}},k*110+Math.random()*60)}}catch(e){}}}
  sm-=dt;if(sm<=0&&playing){sm=.25;for(const c of cols)if(Math.hypot(c[0]-pos.x,c[2]-pos.z)<170){smoke.emit(c[0]+(Math.random()-.5)*2,c[1]+.5,c[2]+(Math.random()-.5)*2,.4,2.2,.2,5);if(Math.random()<.35)fire.emit(c[0],c[1]+.3,c[2],0,.4,0,.7)}}
  // vehículos: humo y fuego según el daño, inclinación por el terreno y al girar
  acc+=dt;const emit=acc>.12;if(emit)acc=0;
  for(const v of vehs){const ty=VTYPES[v.type];if(!ty)continue;
   if(emit){const f=v.hp/ty.hp;const fx=v.x-Math.sin(v.r)*ty.len*.28,fz=v.z-Math.cos(v.r)*ty.len*.28;
    if(v.hp>0&&f<.5)smoke.emit(fx,v.y+ty.h*.7,fz,0,1.4+(.5-f)*3,0,f<.25?1.6:1.1);
    if(v.hp>0&&f<.25)fire.emit(fx,v.y+ty.h*.55,fz,(Math.random()-.5)*.3,.6,0,.35);
    if(v.hp<=0&&v.gone>0&&Math.hypot(v.x-pos.x,v.z-pos.z)<120){smoke.emit(v.x,v.y+1,v.z,0,2.4,0,2.6);if(Math.random()<.5)fire.emit(v.x+(Math.random()-.5)*ty.w*.6,v.y+.8,v.z,0,.5,0,.45)}}
   if(v.hp>0&&!ty.fly&&!ty.boat&&Math.hypot(v.x-pos.x,v.z-pos.z)<90){
    const q=prev.get(v)||{r:v.r,s:v.s,px:0,rz:0};const dr=((v.r-q.r+9.4248)%6.2832-3.1416)/Math.max(dt,.001),da=(v.s-q.s)/Math.max(dt,.001);
    const L=ty.len*.45,sx=Math.sin(v.r),cz=Math.cos(v.r),fy=floor(v.x-sx*L,v.z-cz*L,v.y+1,.3,.3),by=floor(v.x+sx*L,v.z+cz*L,v.y+1,.3,.3);
    const slope=Math.max(-.45,Math.min(.45,Math.atan2(fy-by,L*2)));
    const pxT=-slope*.9-Math.max(-.05,Math.min(.05,da*.0035)),rzT=Math.max(-.09,Math.min(.09,dr*Math.abs(v.s)*.004));
    q.px+=(pxT-q.px)*Math.min(1,dt*6);q.rz+=(rzT-q.rz)*Math.min(1,dt*5);q.r=v.r;q.s=v.s;prev.set(v,q);
    v.g.rotation.x=(ty.armor?.5:1)*q.px;v.g.rotation.z=(ty.armor?.4:1)*q.rz}}}
 // medidor de rendimiento junto a los FPS (dibujos y triángulos) para ver dónde se va el tiempo
 setInterval(()=>{try{if(!S.opt.fps)return;const e=document.getElementById('fps');if(!e||!window.ren)return;const i=ren.info.render;if(!/ dib/.test(e.textContent))e.textContent+=' · '+i.calls+' dib · '+Math.round(i.triangles/1000)+'k△'}catch(e){}},1100);
})();
