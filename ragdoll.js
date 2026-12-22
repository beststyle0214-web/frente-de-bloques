// ENTREGA 97 — Ragdoll ligero: al morir, el cuerpo recibe el impulso real del disparo o de la explosión,
// sale despedido, rebota contra el suelo y las paredes, rueda y se queda quieto; los brazos y piernas quedan flojos
// (muelles amortiguados que se sacuden con cada golpe). Los zombis caen hacia atrás o hacia adelante con animación.
(function(){
 const RD=new Map(),HIT=new Map();let blast=null;
 const ahora=()=>performance.now();
 const quien=by=>{try{if(by===id)return pos;const o=others.get(by);if(o&&o.m)return o.m.position;const b=bots.find(b=>b.id===by);if(b&&b.m)return b.m.position}catch(e){}return null};
 // ---- se recuerda de dónde vino el último golpe y la última explosión ----
 const ex0=explosion;explosion=function(c,type){try{if(type!=='flash')blast={x:c.x,y:c.y,z:c.z,t:ahora()}}catch(e){}return ex0.apply(this,arguments)};
 const dB=damageBot;damageBot=function(b,d,by,i){try{if(b&&b.m&&!b.down){const s=quien(by);if(s){const dx=b.m.position.x-s.x,dz=b.m.position.z-s.z,l=Math.hypot(dx,dz)||1;HIT.set(b,{x:dx/l,z:dz/l,d,t:ahora()})}}}catch(e){}return dB.apply(this,arguments)};
 const nuevoMuelle=()=>({a:0,v:0});
 function empieza(m){const b=bots.find(b=>b.m===m);if(!b)return;const u=m.userData,zom=!!u.zr3,h=HIT.get(b);
  const fx=-Math.sin(m.rotation.y),fz=-Math.cos(m.rotation.y);
  let dx=-fx,dz=-fz,sp=1.6,vy=2.2,w=0;
  if(h&&ahora()-h.t<600){dx=h.x;dz=h.z;sp=Math.min(6,1.6+h.d*.035);vy=2+sp*.4}
  if(blast&&ahora()-blast.t<300){const ex=m.position.x-blast.x,ez=m.position.z-blast.z,ey=m.position.y-blast.y,dd=Math.hypot(ex,ez,ey)||1;if(dd<18){const k=1-dd/18;dx=ex/(Math.hypot(ex,ez)||1);dz=ez/(Math.hypot(ex,ez)||1);sp=4+k*13;vy=5+k*10;w=(Math.random()<.5?-1:1)*(4+k*8)}}
  const dot=dx*fx+dz*fz;                       // >0: el golpe vino por la espalda → cae hacia adelante
  const s={m,b,vx:dx*sp,vz:dz*sp,vy,air:true,th:0,w:w||0,fw:dot>0,zom,t:0,lm:Array.from({length:8},nuevoMuelle),ult:null,rig:!!u.rig&&!zom};
  if(zom&&!s.w)s.w=(s.fw?-1:1)*(3.5+sp*.5);
  // sacudida inicial de las extremidades
  for(const l of s.lm){l.v=(Math.random()-.5)*(6+sp*1.6)}
  m.rotation.order='YXZ';RD.set(m,s)}
 function paraDe(m){const s=RD.get(m);if(!s)return;RD.delete(m);try{if(s.ult)quita(s)}catch(e){}m.rotation.order='XYZ'}
 const p0=pose;pose=function(m,d,c){const was=m.userData.state==='down';const r=p0.apply(this,arguments);try{if(d&&!was)empieza(m);else if(!d&&was)paraDe(m)}catch(e){}return r};
 // ---- huesos que se mueven flojos (solo soldados con esqueleto) ----
 const HU=['upperR','upperL','foreR','foreL','thighR','thighL','shinR','shinL'],EJE=[2,2,0,0,0,0,0,0],K=[34,34,26,26,30,30,24,24];
 const STD=['hips','spine','chest','neck','head','thighR','shinR','footR','thighL','shinL','footL','upperR','foreR','handR','upperL','foreL','handL'];
 const qq=new T.Quaternion(),ee=new T.Euler();
 function aplica(s){const R=s.m.userData.rig;if(!R||!R.userData||!R.userData.bones)return;const B=R.userData.bones;s.ult=[];
  HU.forEach((n,i)=>{const bo=B[STD.indexOf(n)];if(!bo)return;const a=s.lm[i].a;ee.set(EJE[i]===0?a:0,0,EJE[i]===2?a*(i&1?-1:1):0,'XYZ');qq.setFromEuler(ee);bo.quaternion.multiply(qq);s.ult.push([bo,qq.clone().invert()])})}
 function quita(s){for(const [bo,inv] of s.ult)bo.quaternion.multiply(inv);s.ult=null}
 // ---- física: se ejecuta con la animación de cada personaje ----
 const an0=animate;animate=function(m,dt,shot){const s=RD.get(m);if(s&&s.ult){try{quita(s)}catch(e){s.ult=null}}
  const r=an0.apply(this,arguments);
  try{if(s&&dt){if(!s.b.down||!bots.includes(s.b)){RD.delete(m);m.rotation.order='XYZ';return r}
   dt=Math.min(.05,dt);s.t+=dt;const p=m.position;
   if(s.air||Math.hypot(s.vx,s.vz)>.15){const x0=p.x,z0=p.z,mx=s.vx*dt,mz=s.vz*dt;try{move(p,mx,mz,p.y,1.0,.35)}catch(e){p.x+=mx;p.z+=mz}
    if(Math.abs(p.x-x0-mx)>1e-3)s.vx*=-.25;if(Math.abs(p.z-z0-mz)>1e-3)s.vz*=-.25}
   let g=p.y;try{g=floor(p.x,p.z,p.y,.3,.2)}catch(e){}try{const sw=swimLvl(g);if(sw!==null)g=sw-.35}catch(e){}
   if(s.air||p.y>g+.02){s.vy-=21*dt;p.y+=s.vy*dt;s.air=true;
    if(p.y<=g){p.y=g;if(s.vy<-3.5){s.vy*=-.28;s.w*=.45;for(const l of s.lm)l.v+=(Math.random()-.5)*10;try{sound(.12,110,.4)}catch(e){}}else{s.vy=0;s.air=false}}}
   if(!s.air){const k=Math.exp(-5.5*dt);s.vx*=k;s.vz*=k}
   // giro del cuerpo (solo zombis, o cualquiera si sale volando por una explosión)
   if(s.zom||Math.abs(s.w)>5){
    if(s.air){s.th+=s.w*dt;if(s.zom&&Math.abs(s.th)>1.5707&&Math.abs(s.w)<6){s.th=Math.sign(s.th)*1.5707;s.w=0}}
    else{const cur=((s.th+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI,obj=s.zom?(s.th-cur+(cur>=0?Math.PI/2:-Math.PI/2)):0;s.th+=(obj-s.th)*Math.min(1,dt*9)}
    m.rotation.x=s.th}
   // extremidades flojas
   if(s.rig&&p.distanceToSquared(cam.position)<1600){s.lm.forEach((l,i)=>{l.v+=(-K[i]*l.a-4.5*l.v)*dt;l.a=Math.max(-1.1,Math.min(1.1,l.a+l.v*dt))});aplica(s)}}
  }catch(e){if(!window._rde){window._rde=1;console.error('ragdoll',e)}}
  return r};
 window.RAGDOLL={RD,HIT};
})();
