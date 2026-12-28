// Mapa vivo: día y noche, tormentas de arena, partículas, físicas y fauna
const hemi=scene.children.find(o=>o.isHemisphereLight);
let night=false,storm=0,stormOn=false,stormT=35,skyN=false,clock=0;
const timeChoice=()=>(CM&&CM.e&&CM.e.night)||S.times[mode]||'dia',weatherChoice=()=>S.weather!==false&&!(CM&&CM.e&&CM.e.weather===false);
function rollSky(){const t=timeChoice();night=t==='noche'||t==='azar'&&Math.random()<.5;storm=0;stormOn=false;stormT=25+Math.random()*30}
function updateWeather(dt){stormT-=dt;if(!weatherChoice()){stormOn=false}else if(stormT<=0){stormOn=!stormOn;stormT=stormOn?24+Math.random()*14:45+Math.random()*45;const x=stormOn?'¡Se acerca una tormenta de arena!':'La tormenta se calma';say(x);send({t:'aviso',x})}
 storm=Math.max(0,Math.min(1,storm+(stormOn?dt/6:-dt/6)))}
// ----- luz y cielo -----
const flashlight=new T.SpotLight(0xfff2d0,0,42,.5,.5,1.2);flashlight.position.set(.15,-.1,0);flashlight.target.position.set(0,-.05,-1);cam.add(flashlight,flashlight.target);
const col=(a,b,k)=>new T.Color(a).lerp(new T.Color(b),k);
const stars=(()=>{const p=[];for(let i=0;i<420;i++){const a=Math.random()*6.283,h=Math.random()*.95+.05,r=Math.sqrt(1-h*h);p.push(Math.cos(a)*r*180,h*180,Math.sin(a)*r*180)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const s=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false}));s.userData.veh=1;scene.add(s);return s})();
const moon=new T.Mesh(new T.DodecahedronGeometry(7,1),new T.MeshBasicMaterial({color:0xeef2ff,fog:false}));moon.position.set(-90,100,-110);moon.userData.veh=1;scene.add(moon);
const bulbs=[],glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'#fff');g.addColorStop(.4,'#fff8');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
function lampAt(x,y,z){const b=new T.Mesh(new T.BoxGeometry(.22,.22,.22),new T.MeshBasicMaterial({color:0xffd27a}));b.position.set(x,y,z);scene.add(b);const g=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffa840,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending}));g.position.set(x,y,z);g.scale.set(3.4,3.4,1);g.userData.veh=1;scene.add(g);bulbs.push({b,g,under:y<0})}
for(const[x,z]of[[-40,8],[-40,-8],[0,9],[0,-9],[40,8],[40,-8],[-14,56],[14,-56],[-55,30],[55,-30]]){deco([['c',.07,3.4,0,1.7,0,0x4a3322,0],['b',.5,.1,.1,.2,3.4,0,0x4a3322]],x,0,z);lampAt(x+.4,3.2,z)}
for(const p of pits)if(p.tunnel)for(let u=-p.len/2+5;u<p.len/2-4;u+=4)lampAt(p.cx+(p.ax==='x'?u:.68),-.75,p.cz+(p.ax==='x'?.68:u));

// ===== cielo con degradado y nubes =====
const skyU={top:{value:new T.Color(0x3d7fc4)},hor:{value:new T.Color(0xcfe0ee)}};
const skyDome=new T.Mesh(new T.SphereGeometry(185,16,10),new T.ShaderMaterial({uniforms:skyU,side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top;uniform vec3 hor;varying float h;void main(){float k=smoothstep(-.05,.65,h);gl_FragColor=vec4(mix(hor,top,k),1.);}'}));skyDome.renderOrder=-10;skyDome.frustumCulled=false;scene.add(skyDome);
const cloudTex=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');for(let i=0;i<14;i++){const px=20+Math.random()*88,py=26+Math.random()*14,r=12+Math.random()*14,g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,64)}return new T.CanvasTexture(c)})();
const cloudMat=new T.MeshBasicMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,opacity:.9}),cloudG=new T.Group(),CLN=typeof lowEnd!=='undefined'&&lowEnd?8:14;
for(let i=0;i<CLN;i++){const m=new T.Mesh(new T.PlaneGeometry(70+Math.random()*50,34+Math.random()*20),cloudMat),a=i/CLN*6.283+Math.random()*.4,r=70+Math.random()*90;m.position.set(Math.cos(a)*r,50+Math.random()*30,Math.sin(a)*r);m.rotation.x=Math.PI/2;m.rotation.z=Math.random()*6.28;m.renderOrder=-9;cloudG.add(m)}scene.add(cloudG);
function skyFollow(dt){skyDome.position.set(cam.position.x,0,cam.position.z);cloudG.position.set(cam.position.x,0,cam.position.z);cloudG.rotation.y+=dt*.006}
function setSky(n,s){const bg=col(col(0xa9c6df,0x0a1230,n?1:0).getHex(),n?0x4a3b2a:0xc99a62,s);scene.background.copy(bg);skyU.top.value.copy(col(col(0x3b78c0,0x050a1c,n?1:0).getHex(),n?0x201a18:0x6b6f78,s));skyU.hor.value.copy(col(col(0xcfe2f0,0x16264a,n?1:0).getHex(),n?0x4a3b2a:0xc99a62,s));cloudMat.color.copy(col(col(0xffffff,0x3a4258,n?1:0).getHex(),0x777b82,s));cloudMat.opacity=.55+.45*(1-(n?.55:0))+(s>0?.2:0);scene.fog.color.copy(n||s>0?bg:new T.Color(CM&&CM.e&&CM.e.fog!=null?CM.e.fog:0xc9c4bc));scene.fog.near=((n?28:55)*(1-s)+3*s)*Math.min(1,distK);scene.fog.far=((n?125:170)*(1-s)+36*s)*(s>0?1:distK);
 hemi.intensity=(n?.34:.85)*(1-s*.15);hemi.color.set(n?0x8ea6ff:0xdfe8ff);sun.intensity=(n?.2:.65)*(1-s*.6);sun.color.set(n?0x9db4ff:0xffe2b8);flashlight.intensity=n?1.5:0;stars.visible=moon.visible=n&&s<.4;
 for(const l of bulbs)l.g.visible=n||l.under}
// ----- partículas -----
function pool(n,color,size,opacity,grav=0){const P=new Float32Array(n*3).fill(-999),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.PointsMaterial({color,size,map:glowTex,transparent:true,opacity,depthWrite:false}));m.frustumCulled=false;m.userData.veh=1;scene.add(m);const q=Array.from({length:n},()=>({l:0,v:[0,0,0]}));let at=0;
 return{m,emit(x,y,z,vx,vy,vz,life){const i=at=(at+1)%n,j=i*3;P[j]=x;P[j+1]=y;P[j+2]=z;const a=q[i];a.l=life;a.v[0]=vx;a.v[1]=vy;a.v[2]=vz},burst(p,k,spread,up,life){k=Math.max(1,Math.round(k*(S.opt.part||1)));for(let i=0;i<k;i++)this.emit(p.x+(Math.random()-.5)*spread*.4,p.y+Math.random()*.4,p.z+(Math.random()-.5)*spread*.4,(Math.random()-.5)*spread,Math.random()*up,(Math.random()-.5)*spread,life*(.6+Math.random()*.7))},
  step(dt){for(let i=0;i<n;i++){const a=q[i];if(a.l<=0)continue;a.l-=dt;const j=i*3;P[j]+=(a.v[0]+storm*9)*dt;P[j+1]+=a.v[1]*dt;P[j+2]+=a.v[2]*dt;a.v[0]*=1-dt;a.v[2]*=1-dt;a.v[1]*=1-dt*1.5;a.v[1]-=grav*dt;if(a.l<=0)P[j+1]=-999}g.attributes.position.needsUpdate=true},clear(){for(const a of q)a.l=0;P.fill(-999);g.attributes.position.needsUpdate=true}}}
const dust=pool(380,0xd9b98a,.85,.5),smoke=pool(360,0x4a4640,2.6,.55),fire=pool(200,0xff8a20,1.7,.9),motes=pool(120,0xfff0cc,.07,.7),blood=pool(160,0xa00c0c,.2,.95,9),ember=pool(80,0xffd060,.12,1,6);
const PARTICLE_POOLS=[dust,smoke,fire,motes,blood,ember];
// sangre al herir: salpica en la dirección del tiro
function bloodFx(p,dir,n=9){if(!S.opt.blood)return;const k=Math.max(2,Math.round(n*(S.opt.part||1)));for(let i=0;i<k;i++){const s=1.5+Math.random()*3.5;blood.emit(p.x,p.y,p.z,(dir?dir.x*s:0)+(Math.random()-.5)*2.2,(Math.random()*2.2)+.3,(dir?dir.z*s:0)+(Math.random()-.5)*2.2,.35+Math.random()*.4)}}
// bola de fuego y columnas de humo que se quedan ardiendo
const balls=[],cols=[];
function fireball(c,R){const m=new T.Mesh(new T.SphereGeometry(1,10,8),new T.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.85,depthWrite:false,fog:false}));m.position.copy(c);m.userData.veh=1;scene.add(m);balls.push({m,t:0,R})}
function updateBlasts(dt){for(let i=balls.length-1;i>=0;i--){const b=balls[i];b.t+=dt;const k=b.t/.5;if(k>=1){removeMesh(b.m);balls.splice(i,1);continue}const s=b.R*(.25+.75*Math.sqrt(k));b.m.scale.setScalar(s);b.m.material.opacity=.85*(1-k);b.m.material.color.setHex(k<.35?0xffd060:k<.7?0xff7a1c:0x802010)}
 for(let i=cols.length-1;i>=0;i--){const c=cols[i];c.t-=dt;if(c.t<=0){cols.splice(i,1);continue}c.a+=dt;if(c.a>.07){c.a=0;const p=c.p;smoke.emit(p.x+(Math.random()-.5)*c.r,p.y+.3,p.z+(Math.random()-.5)*c.r,(Math.random()-.5)*.8,1.8+Math.random()*1.4,(Math.random()-.5)*.8,2.4+Math.random()*1.4);if(c.t>c.f&&Math.random()<.6)fire.emit(p.x+(Math.random()-.5)*c.r,p.y+.1,p.z+(Math.random()-.5)*c.r,(Math.random()-.5)*.6,1.2+Math.random(),(Math.random()-.5)*.6,.45)}}}
const sand=(()=>{const n=900,P=new Float32Array(n*3);for(let i=0;i<n*3;i+=3){P[i]=Math.random()*40-20;P[i+1]=Math.random()*12-4;P[i+2]=Math.random()*40-20}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.PointsMaterial({color:0xe3bd80,size:.13,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;m.userData.veh=1;scene.add(m);return{m,P,g}})();
const precip=(()=>{const n=900,P=new Float32Array(n*3);for(let i=0;i<n*3;i+=3){P[i]=Math.random()*40-20;P[i+1]=Math.random()*22-6;P[i+2]=Math.random()*40-20}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));const m=new T.Points(g,new T.PointsMaterial({color:0xffffff,size:.14,transparent:true,opacity:.85,depthWrite:false}));m.frustumCulled=false;m.userData.veh=1;m.visible=false;scene.add(m);return{m,P,g,k:''}})();
function updatePrecip(dt){const k=(CM&&CM.e&&CM.e.precip)||'';if(!k||EDIT3D||phase!=='juego'){precip.m.visible=false;return}
 if(precip.k!==k){precip.k=k;precip.m.material.color.set(k==='nieve'?0xffffff:0xb4cbe6);precip.m.material.size=k==='nieve'?.14:.07;precip.m.material.opacity=k==='nieve'?.85:.55}
 precip.m.visible=true;precip.m.position.copy(cam.position);const P=precip.P,sp=k==='nieve'?2.2:24;for(let i=0;i<P.length;i+=3){P[i+1]-=(sp+(i%5)*.15*sp/3)*dt;if(k==='nieve'){P[i]+=Math.sin(clock*1.3+i)*.6*dt;P[i+2]+=Math.cos(clock+i)*.4*dt}else P[i]-=3*dt;if(P[i+1]<-6){P[i+1]+=22;P[i]=Math.random()*40-20;P[i+2]=Math.random()*40-20}if(P[i]<-20)P[i]+=40}precip.g.attributes.position.needsUpdate=true}
function blastFx(c,type){const big=type==='c4'||type==='bomba'||type==='obus'||type==='cohete';fireball(c,big?4.2:2.6);fire.burst(c,big?60:34,big?9:6,5.5,.7);smoke.burst(c,big?70:36,big?6:4,4.5,3.6);dust.burst(c,big?46:24,big?13:8,2.5,1.5);ember.burst(c,big?30:16,big?12:8,7,.9);cols.push({p:c.clone(),t:big?6:3.6,f:big?3:1.4,a:0,r:big?2.4:1.4});
 const f=floor(c.x,c.z,c.y,.4,.2);if(c.y-f<1.2){const m=new T.Mesh(new T.CircleGeometry(big?2.4:1.4,14),new T.MeshBasicMaterial({color:0x1c140c,transparent:true,opacity:.55,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(c.x,f+.035,c.z);m.userData.veh=1;scene.add(m);scorch.push(m);if(scorch.length>24)removeMesh(scorch.shift())}}
const scorch=[],chunks=[];const removeMesh=m=>{scene.remove(m);m.geometry.dispose();m.material.dispose()};
// escombros que caen, rebotan y ruedan
function debris(p,color=0xb59a7c,n=3){for(let i=0;i<n;i++){if(chunks.length>70)removeMesh(chunks.shift().m);const k=.12+Math.random()*.25,m=box(k,k*.7,k,color,p.x+(Math.random()-.5),p.y+(Math.random()-.5),p.z+(Math.random()-.5));m.userData.veh=1;chunks.push({m,k,life:7+Math.random()*4,v:new T.Vector3((Math.random()-.5)*7,Math.random()*5,(Math.random()-.5)*7),spin:Math.random()*9-4.5})}}
function bounce(p,v,r,dt,rest){v.y-=15*dt;let hit=false;const x=p.x+v.x*dt;if(blocked(x,p.z,p.y-r,r*2,.2,r)){v.x*=-rest;hit=true}else p.x=x;const z=p.z+v.z*dt;if(blocked(p.x,z,p.y-r,r*2,.2,r)){v.z*=-rest;hit=true}else p.z=z;p.y+=v.y*dt;const f=floor(p.x,p.z,p.y-r,.35,r*.5)+r;if(p.y<=f){p.y=f;if(v.y<-2){v.y*=-rest;hit=true}else v.y=0;v.x*=1-Math.min(1,dt*3);v.z*=1-Math.min(1,dt*3)}return hit}
// ----- rodadoras, pájaros y remolinos -----
const weeds=Array.from({length:7},(_,i)=>{const L=[];for(let k=0;k<26;k++)L.push(['b',.03,.62,.03,(Math.random()-.5)*.3,(Math.random()-.5)*.3,(Math.random()-.5)*.3,0x8a6a38,Math.random()*3,Math.random()*3,Math.random()*3]);const m=merged(L);m.userData.veh=1;scene.add(m);m.position.set(-110+i*35,.4,Math.sin(i*5)*100);return{m,v:new T.Vector3(),hop:0}});
const birds=Array.from({length:9},(_,i)=>{const g=new T.Group();g.userData.veh=1;const w=[-1,1].map(s=>{const p=new T.Group();const m=box(.8,.05,.28,0x2a2018,s*.42,0,0,p);g.add(p);return p});box(.18,.14,.5,0x2a2018,0,0,0,g);scene.add(g);return{g,w,a:i*.4+(i>5?3:0),r:20+(i%3)*7+(i>5?22:0),h:20+(i%4)*2.5}});
let devil={t:12,x:0,z:0,life:0};
// ----- objetos con física: barriles explosivos, cajas y balones -----
const PK={tanque:{r:1.6,hp:90,push:0,fix:1},barril:{r:.42,hp:35,push:.5},caja:{r:.36,hp:999,push:.8},balon:{r:.27,hp:999,push:1.5}};let props=[];
function propModel(k,rt){const L=k==='tanque'?(rt?rot90:(q=>q))([['c',1.6,7,0,1.9,0,0xb0301f],['c',1.64,.2,2.4,1.9,0,STEEL],['c',1.64,.2,-2.4,1.9,0,STEEL],['b',.4,.5,7,0,.25,0,STEEL],['b',.2,.6,.2,0,3.8,0,STEEL],['c',.08,.6,0,3.9,.8,STEEL,0]]):k==='barril'?[['c',.38,.82,0,0,0,0xb0301f,0],['c',.4,.06,0,.22,0,0x3a3a3c,0],['c',.4,.06,0,-.22,0,0x3a3a3c,0],['c',.3,.04,0,.42,0,0x8a2418,0],['b',.28,.24,.02,0,0,.385,0xf2c21a],['b',.06,.14,.02,0,.02,.397,0x1a1a1a]]
 :k==='caja'?[['b',.64,.64,.64,0,0,0,0xa8713c],...[-.3,.3].flatMap(u=>[['b',.68,.08,.68,0,u,0,0x6a4426],['b',.08,.68,.68,u,0,0,0x6a4426]])]
 :[['d',.27,0,0,0,0xe8e4da],...[[.22,0,0],[-.22,0,0],[0,.22,0],[0,-.22,0],[0,0,.22],[0,0,-.22]].map(([x,y,z])=>['d',.09,x,y,z,0x222222])];const m=merged(L);m.userData.veh=1;scene.add(m);return m}
function resetProps(){for(const p of props){scene.remove(p.m);p.m.geometry.dispose()}props=[];for(const e of EXTRA){const K=PK[e.k],fix=K.fix,p={k:e.k,m:propModel(e.k,e.r),v:new T.Vector3(),hp:K.hp,gone:0,home:new T.Vector3(e.x,fix?0:K.r,e.z),by:null,wall:e.wall};if(e.wall){e.wall.w0=e.wall.w;e.wall.d0=e.wall.d}p.m.position.copy(p.home);props.push(p)}let s=4321;const r=()=>(s=s*16807%2147483647)/2147483647,spots=[[-40,0],[0,0],[40,0],[-20,30],[20,-30],[0,55],[0,-55],[-50,-30],[50,30]];
 for(let i=0;i<30;i++){const k=i<14?'barril':i<26?'caja':'balon',c=spots[i%spots.length],R=PK[k].r;for(let n=0;n<60;n++){const x=c[0]+(r()-.5)*22,z=c[1]+(r()-.5)*22;if(blocked(x,z,0,1.2,.1,R+.25)||floor(x,z,0,.1,R)!==0)continue;const p={k,m:propModel(k),v:new T.Vector3(),hp:PK[k].hp,gone:0,home:new T.Vector3(x,R,z),by:null};p.m.position.copy(p.home);props.push(p);break}}}
function propDamage(i,d,by,dir){if(!isHost){send({t:'prop',i,d,by,v:dir});return}const p=props[i];if(!p||p.gone>0)return;if(dir){const k=PK[p.k].push*4.5;p.v.x+=dir[0]*k;p.v.z+=dir[2]*k;p.v.y+=1.4*PK[p.k].push}p.by=by;p.hp-=d}
function propsBlast(c,R,by){for(let i=0;i<props.length;i++){const p=props[i];if(p.gone>0)continue;const d=p.m.position.clone().sub(c),l=d.length();if(l>R+1)continue;const f=(1-l/(R+1))*14*PK[p.k].push;d.y=0;d.normalize();p.v.addScaledVector(d,f);p.v.y+=f*.55+1;p.by=by;if(p.k==='barril'||p.k==='tanque')p.hp-=120*(1-l/(R+1))}}
function propRay(o,dir,max){let best=null;for(let i=0;i<props.length;i++){const p=props[i];if(p.gone>0)continue;const to=p.m.position.clone().sub(o);if(p.k==='tanque')to.y+=1.9;const t=to.dot(dir);if(t<0||t>max+(p.k==='tanque'?4:0))continue;if(to.addScaledVector(dir,-t).length()<PK[p.k].r*(p.k==='tanque'?.9:1.05)&&(!best||t<best.d))best={i,d:t}}return best}
const lastAt=new Map();
const moverPos=new T.Vector3(),moverVehicle=new T.Vector3();
const propMovers=[],propPlayer=new T.Vector3(),propVehiclePositions=new WeakMap();let propMoverCount=0;
function addPropMover(id,p,R=0,k=0){let a=propMovers[propMoverCount];if(!a)a=propMovers[propMoverCount]={};a.id=id;a.p=p;a.R=R;a.k=k;propMoverCount++}
function moverDust(id,p,v,dt){
 const l=lastAt.get(id);
 if(!l){lastAt.set(id,{p:p.clone(),t:0});return}
 const speed=Math.hypot(p.x-l.p.x,p.z-l.p.z)/(dt||1);l.p.copy(p);l.t-=dt;if(l.t>0)return;
 if(v&&VTYPES[v.type].fly===1&&(v.seats[0]!==null||v.y>.3)&&v.y<9){l.t=.05;const an=Math.random()*6.283;dust.emit(p.x+Math.cos(an)*2.5,.15,p.z+Math.sin(an)*2.5,Math.cos(an)*7,.8,Math.sin(an)*7,.9)}
 else if(speed>(v?3:6.5)&&speed<60&&p.y<.2){l.t=v ? .06 : .17;dust.emit(p.x+Math.random()-.5,p.y+.15,p.z+Math.random()-.5,0,.6,0,v?1.3:.7)}
}
let pcull=0;function updateProps(dt){if((pcull-=dt)<0){pcull=.4;const R2=(typeof lowEnd!=='undefined'&&lowEnd?45:75)**2;for(const p of props)if(!(p.gone>0))p.m.visible=(p.m.position.x-pos.x)**2+(p.m.position.z-pos.z)**2<R2}if(!isHost)return;
 propMoverCount=0;
 for(const b of bots)if(!b.down&&!seatOf(b.id)&&b.m)addPropMover(b.id,b.m.position);
 for(const o of others.values())if(!o.down&&!seatOf(o.id)&&o.m)addPropMover(o.id,o.m.position);
 if(!down&&!seatOf(id))addPropMover(id,propPlayer.set(pos.x+Math.cos(yaw)*leanA*.45,py,pos.z-Math.sin(yaw)*leanA*.45));
 for(const v of vehs)if(v.hp>0&&Math.abs(v.s)>1){let p=propVehiclePositions.get(v);if(!p){p=new T.Vector3();propVehiclePositions.set(v,p)}p.set(v.x,v.y,v.z);addPropMover(v.seats[0],p,VTYPES[v.type].w/2+.4,Math.abs(v.s))}
 for(let i=0;i<props.length;i++){const p=props[i],K=PK[p.k],q=p.m.position;if(p.gone>0){p.gone-=dt;if(p.gone<=0){q.copy(p.home);if(p.wall){p.wall.w=p.wall.w0;p.wall.d=p.wall.d0}p.v.set(0,0,0);p.hp=K.hp;p.m.visible=true}continue}
  for(let j=0;j<propMoverCount;j++){const a=propMovers[j],dx=q.x-a.p.x,dz=q.z-a.p.z,l=Math.hypot(dx,dz),R=K.r+(a.R||.4);if(l<R&&Math.abs(q.y-a.p.y-.6)<1.4){const f=(a.k?a.k*.9:3.2)*K.push;p.v.x+=dx/(l||1)*f*dt*9;p.v.z+=dz/(l||1)*f*dt*9;if(a.k){p.v.y=Math.max(p.v.y,a.k*.25);if(p.k==='barril'&&a.k>7){p.hp-=40;p.by=a.id}}}}
  const sp=p.v.length();if(sp>14)p.v.multiplyScalar(14/sp);if(storm>.5&&p.k==='balon')p.v.x+=storm*3*dt;
  if(!K.fix&&(sp>.05||q.y>floor(q.x,q.z,q.y-K.r,.1,K.r*.5)+K.r+.02)){bounce(q,p.v,K.r,dt,p.k==='balon'?.75:.3);p.m.rotation.x+=p.v.z*dt*(p.k==='caja'?.5:2);p.m.rotation.z-=p.v.x*dt*(p.k==='caja'?.5:2);if(p.k!=='balon'&&p.v.length()<.4){p.m.rotation.x*=1-dt*8;p.m.rotation.z*=1-dt*8}}
  if(p.hp<=0){p.gone=p.k==='tanque'?90:40;p.m.visible=false;if(p.wall){p.wall.w=0;p.wall.d=0}const c=q.clone();if(p.k==='tanque')c.y+=1.8;const own={id:p.by,t:-1},kk=p.k==='tanque'?'obus':'barril';debris(c,0x7a2a1c,p.k==='tanque'?16:8);explosion(c,kk,own,true,p.k==='tanque');send({t:'boom',k:kk,x:c.x,y:c.y,z:c.z})}}}
const propState=()=>props.map(p=>[+p.m.position.x.toFixed(2),+p.m.position.y.toFixed(2),+p.m.position.z.toFixed(2),p.gone>0?1:0]);
function applyProps(l){if(!l)return;l.forEach(([x,y,z,g],i)=>{const p=props[i];if(!p)return;const q=p.m.position;p.m.rotation.x+=(z-q.z)*1.8;p.m.rotation.z-=(x-q.x)*1.8;q.set(x,y,z);p.gone=g;p.m.visible=!g})}
function resetAmbient(){clearHoles();resetProps();for(const m of scorch.splice(0))removeMesh(m);for(const c of chunks.splice(0))removeMesh(c.m);for(const p of PARTICLE_POOLS)p.clear();for(const b of balls.splice(0))removeMesh(b.m);cols.length=0;lastAt.clear()}
// ----- sonido del viento -----
let wind=null;
function windSound(){if(!ac)return;if(!wind){const n=ac.sampleRate*2,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=buf;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=420;f.Q.value=.6;const g=ac.createGain();g.gain.value=0;s.connect(f).connect(g).connect(ac.destination);s.start();wind={f,g}}
 wind.g.gain.value=playing?(.015+storm*.3)*S.opt.vol:0;wind.f.frequency.value=380+storm*300+Math.sin(clock*1.7)*90}
function updateAmbient(dt){clock+=dt;updatePrecip(dt);skyFollow(dt);if(isHost&&playing)updateWeather(dt);setSky(night,storm);skyN=true;windSound();
 // arena en el aire
 const P=sand.P;sand.m.material.opacity=Math.min(.9,storm*1.1);sand.m.visible=storm>.02;if(sand.m.visible){sand.m.position.copy(cam.position);for(let i=0;i<P.length;i+=3){P[i]+=(15+(i%7))*dt;P[i+1]+=Math.sin(clock*3+i)*dt*.8;if(P[i]>20)P[i]-=40}sand.g.attributes.position.needsUpdate=true}
 if(Math.random()<dt*14)motes.emit(cam.position.x+Math.random()*16-8,cam.position.y+Math.random()*4-1.5,cam.position.z+Math.random()*16-8,.35+Math.random()*.4,(Math.random()-.5)*.15,(Math.random()-.5)*.3,4);
 if(storm>.2&&Math.random()<dt*30*storm)dust.emit(cam.position.x-12+Math.random()*8,Math.random()*2.5,cam.position.z+Math.random()*24-12,9,.2,0,2);
 // polvo al correr, rodar y volar: reutiliza posiciones y evita listas temporales por fotograma
 moverDust('yo',moverPos.set(pos.x,py,pos.z),null,dt);
 for(const o of bots)if(o.m)moverDust(o.id,o.m.position,null,dt);
 for(const o of others.values())if(o.m)moverDust(o.id,o.m.position,null,dt);
 for(const v of vehs)if(v.hp>0)moverDust('v'+v.i,moverVehicle.set(v.x,v.y,v.z),v,dt);
 // remolinos de polvo
 devil.t-=dt;if(devil.t<=0){devil={t:22+Math.random()*25,x:Math.random()*200-100,z:Math.random()*200-100,life:11}}if(devil.life>0){devil.life-=dt;devil.x+=dt*2.4;devil.z+=Math.sin(clock)*dt*2;for(let k=0;k<2;k++){const h=Math.random()*5,an=clock*9+h*2+k*3,r=.4+h*.28;dust.emit(devil.x+Math.cos(an)*r,h,devil.z+Math.sin(an)*r,-Math.sin(an)*4,1.2,Math.cos(an)*4,.45)}}
 for(const w of weeds){const q=w.m.position;w.v.x+=((2.2+storm*9)-w.v.x)*dt;w.v.z+=Math.sin(clock*.7+q.x*.1)*dt*1.5;w.hop-=dt;if(w.hop<=0){w.hop=.7+Math.random()*2;w.v.y=1.5+Math.random()*(2+storm*4)}if(bounce(q,w.v,.33,dt,.5)&&Math.abs(w.v.x)<1){w.v.y=4;w.v.z+=Math.random()*6-3}w.m.rotation.z-=w.v.x*dt*2.5;w.m.rotation.x+=w.v.z*dt*2.5;if(q.x>WH-4||Math.abs(q.z)>WH-4||q.y<-3){q.set(-WH+5,1,Math.random()*2*(WH-10)-WH+10);w.v.set(2,0,0)}}
 for(const b of birds){b.g.visible=!night&&storm<.4;b.a+=dt*(.22+.002*b.r);b.g.position.set(Math.cos(b.a)*b.r+(b.r>35?25:-10),b.h+Math.sin(clock+b.r)*.8,Math.sin(b.a)*b.r);b.g.rotation.y=-b.a+Math.PI;const f=Math.sin(clock*7+b.r*3)*.55;b.w[0].rotation.z=-f;b.w[1].rotation.z=f}
 for(const z of zones)z.flag.rotation.y=Math.sin(clock*(3+storm*6)+z.x)*(.18+storm*.2);
 for(let i=chunks.length-1;i>=0;i--){const c=chunks[i];c.life-=dt;if(c.v.lengthSq()>.04||c.m.position.y>floor(c.m.position.x,c.m.position.z,c.m.position.y,.1,.05)+c.k){bounce(c.m.position,c.v,c.k*.4,dt,.35);c.m.rotation.x+=c.spin*dt;c.m.rotation.z+=c.spin*dt*.7}if(c.life<=0){removeMesh(c.m);chunks.splice(i,1)}}
 updateProps(dt);for(const p of PARTICLE_POOLS)p.step(dt);updateBlasts(dt)}
function ambientOff(){if(wind)wind.g.gain.value=0;if(!skyN)return;skyN=false;setSky(false,0);sand.m.visible=false;precip.m.visible=false;for(const p of PARTICLE_POOLS)p.clear();for(const b of balls.splice(0))removeMesh(b.m);cols.length=0}
setSky(false,0);

// ----- balas trazadoras y casquillos -----
const TR=[],CS_=[];let trI=0,csI=0;
{const tg=new T.BoxGeometry(.08,.08,1),tm=new T.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:1,depthWrite:false});
 for(let i=0;i<28;i++){const m=new T.Mesh(tg,tm);m.visible=false;m.frustumCulled=false;scene.add(m);TR.push({m,a:0,v:new T.Vector3(),end:0,at:0})}
 const cg=new T.BoxGeometry(.012,.012,.04),cm=new T.MeshLambertMaterial({color:0xd8a83a});
 for(let i=0;i<40;i++){const m=new T.Mesh(cg,cm);m.visible=false;scene.add(m);CS_.push({m,a:0,v:new T.Vector3(),w:new T.Vector3()})}}

// ===== marcas de bala que se quedan en paredes, suelo y estructuras =====
const HOLES=[];let hoI=0,holeMat=null,holeGeo=null;
function holeInit(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(8,6,4,.95)');g.addColorStop(.35,'rgba(20,14,10,.75)');g.addColorStop(.7,'rgba(40,30,20,.25)');g.addColorStop(1,'rgba(40,30,20,0)');x.fillStyle=g;x.beginPath();for(let i=0;i<20;i++){const a=i/20*6.283,r=i%2?22:30;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r)}x.closePath();x.fill();x.fillStyle='rgba(0,0,0,.9)';x.beginPath();x.arc(32,32,6,0,6.283);x.fill();
 holeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});holeGeo=new T.PlaneGeometry(.2,.2)}
function hitNormal(p,d){let best=.09,n=null;const i0=Math.floor(p.x/GC),j0=Math.floor(p.z/GC);
 for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const w of cellAt(i,j)){if(p.x<w.x-w.w-.1||p.x>w.x+w.w+.1||p.z<w.z-w.d-.1||p.z>w.z+w.d+.1||p.y<w.y0-.1||p.y>w.h+.1)continue;
  const c=[[Math.abs(p.x-(w.x-w.w)),-1,0,0],[Math.abs(p.x-(w.x+w.w)),1,0,0],[Math.abs(p.z-(w.z-w.d)),0,0,-1],[Math.abs(p.z-(w.z+w.d)),0,0,1],[Math.abs(p.y-w.h),0,1,0],[Math.abs(p.y-w.y0),0,-1,0]];
  for(const k of c)if(k[0]<best&&k[1]*d.x+k[2]*d.y+k[3]*d.z<0){best=k[0];n=new T.Vector3(k[1],k[2],k[3])}}
 return n}
function hole(p,d){if(!holeMat)holeInit();let n=hitNormal(p,d);if(!n){if(Math.abs(p.y-floor(p.x,p.z,p.y+.3,.4,.2))<.2)n=new T.Vector3(0,1,0);else return}
 const cap=typeof lowEnd!=='undefined'&&lowEnd?24:70;let m=HOLES[hoI];if(!m){m=new T.Mesh(holeGeo,holeMat);m.renderOrder=2;scene.add(m);HOLES[hoI]=m}hoI=(hoI+1)%cap;
 m.position.copy(p).addScaledVector(n,.015);m.lookAt(p.x+n.x,p.y+n.y,p.z+n.z);m.rotateZ(Math.random()*6.28);const k=.6+Math.random()*.5;m.scale.set(k,k,1);m.visible=true}
function clearHoles(){for(const m of HOLES)if(m)m.visible=false;hoI=0}
function tracerFx(from,dir,dist){if(dist<6)return;const t=TR[trI=(trI+1)%TR.length];t.a=1;t.at=0;t.end=dist;t.v.copy(dir).multiplyScalar(240);t.m.position.copy(from);t.m.lookAt(from.clone().add(dir));t.m.scale.z=Math.min(3,dist*.2);t.m.visible=true;t.from=from.clone();t.dir=dir.clone()}
function casingFx(p,vel){const max=Math.max(4,Math.round(CS_.length*(S.opt.part||1))),c=CS_[csI=(csI+1)%max];c.a=1;c.m.position.copy(p);c.v.copy(vel);c.w.set(Math.random()*20-10,Math.random()*20-10,Math.random()*20-10);c.m.visible=true;c.life=3.5}
function remoteTracer(p,rotY,range=45){const d=new T.Vector3(-Math.sin(rotY)+(Math.random()-.5)*.06,(Math.random()-.5)*.03,-Math.cos(rotY)+(Math.random()-.5)*.06).normalize(),o=p.clone().setY(p.y+1.35).addScaledVector(d,.8),wd=wallDist(o,d,range);tracerFx(o,d,Math.min(range,wd));if(wd<range)hole(o.clone().addScaledVector(d,wd),d)}
function updateBallistics(dt){for(const t of TR){if(!t.m.visible)continue;t.at+=240*dt;const head=t.at,tail=Math.max(0,head-t.m.scale.z);if(tail>=t.end){t.m.visible=false;continue}t.m.position.copy(t.from).addScaledVector(t.dir,Math.min(head,t.end)-t.m.scale.z/2*0)}
 for(const c of CS_){if(!c.m.visible)continue;c.life-=dt;if(c.life<=0){c.m.visible=false;continue}c.v.y-=9.8*dt;const p=c.m.position;p.addScaledVector(c.v,dt);const f=floor(p.x,p.z,p.y+.3,.05,.1);if(p.y<f+.01){p.y=f+.01;c.v.y=Math.abs(c.v.y)>1.2?-c.v.y*.35:0;c.v.x*=.5;c.v.z*=.5;c.w.multiplyScalar(.4)}c.m.rotation.x+=c.w.x*dt;c.m.rotation.y+=c.w.y*dt;c.m.rotation.z+=c.w.z*dt}}
