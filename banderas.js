// Capturar la bandera: dos banderas (una por equipo) en las bases. Quien dirige la partida decide quién la toma, la suelta o la devuelve.
const FL=[];let flBeam=null;
function flagHome(t){let x=0,z=(t?-1:1)*(WH-14);
 if(CM&&CM.sp){const l=CM.sp[t?'b':'a'];if(l&&l.length){x=l.reduce((s,p)=>s+p[0],0)/l.length;z=l.reduce((s,p)=>s+p[1],0)/l.length}}else z=(t?-1:1)*103;
 for(let r=0;r<30;r+=1.5)for(let a=0;a<6.28;a+=.52){const px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;if(Math.abs(px)<WH-4&&Math.abs(pz)<WH-4&&freeAt(px,pz)){const y=CM?cmHeight(px,pz):floor(px,pz,12);return new T.Vector3(px,y,pz)}}
 return new T.Vector3(x,CM?cmHeight(x,z):0,z)}
function ctfMesh(t){const g=new T.Group(),c=colors[t],mat=new T.MeshBasicMaterial({color:c});
 const pole=new T.Mesh(new T.CylinderGeometry(.07,.07,4.6,6),new T.MeshLambertMaterial({color:0xdddddd}));pole.position.y=2.3;g.add(pole);
 const cloth=new T.Mesh(new T.BoxGeometry(1.7,1.05,.05),mat);cloth.position.set(.9,4.0,0);g.add(cloth);
 const beam=new T.Mesh(new T.CylinderGeometry(.25,.25,60,8,1,true),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false}));beam.position.y=30;g.add(beam);g.userData.cloth=cloth;
 scene.add(g);return g}
function ctfInit(){for(const f of FL){scene.remove(f.m);scene.remove(f.ring)}FL.length=0;
 for(const t of[0,1]){const home=flagHome(t),ring=new T.Mesh(new T.RingGeometry(2.6,3.2,28),new T.MeshBasicMaterial({color:colors[t],side:T.DoubleSide,transparent:true,opacity:.7}));ring.rotation.x=-Math.PI/2;ring.position.set(home.x,home.y+.08,home.z);scene.add(ring);
  FL.push({t,home,pos:home.clone(),c:null,drop:0,m:ctfMesh(t),ring})}
 flagF.length=0}
function ctfShow(v){for(const f of FL){f.m.visible=f.ring.visible=v}}
function ctfFrame(dt){if(mode!=='bandera'||!playing){if(FL.length)ctfShow(false);return}if(!FL.length)ctfInit();ctfShow(true);const t=performance.now()/300;
 for(const f of FL){let p=f.pos,y=0;if(f.c!=null){const o=f.c===id?pos:(bots.find(b=>b.id===f.c)?.m.position||others.get(f.c)?.m.position);if(o){p=o;y=(f.c===id?py:o.y)+(f.c===id?0:0)}if(f.c===id)y=py}
  f.m.position.set(p.x,f.c!=null?y+.3:p.y,p.z);f.m.userData.cloth.rotation.y=Math.sin(t+f.t)*.3;f.m.scale.setScalar(f.c!=null?.6:1);f.m.children[2].visible=f.c==null||f.c!==id}}
// ---- lo que decide quien dirige la partida ----
function ctfUpdate(dt,all){if(!FL.length)ctfInit();
 for(const f of FL){const et=1-f.t;
  if(f.c!=null){const a=all.find(x=>x.id===f.c);
   if(!a||a.down){if(a)f.pos.copy(a.p);f.c=null;f.drop=20;ctfSay('¡La bandera '+(f.t?'ROJA':'AZUL')+' ha caído!')}
   else{f.pos.copy(a.p);const own=FL[a.t];if(own.c==null&&own.pos.distanceTo(own.home)<.6&&Math.hypot(a.p.x-own.home.x,a.p.z-own.home.z)<4){score[a.t]++;entry(a.id).pts+=250;f.c=null;f.pos.copy(f.home);f.drop=0;ctfSay('¡Bandera capturada por el equipo '+(a.t?'ROJO':'AZUL')+'!');if(a.t===team)streak=streak}}}
  else{const atHome=f.pos.distanceTo(f.home)<.6;
   const taker=all.find(a=>!a.down&&a.t===et&&Math.hypot(a.p.x-f.pos.x,a.p.z-f.pos.z)<2.2&&Math.abs(a.p.y-f.pos.y)<3);
   if(taker){f.c=taker.id;f.drop=0;ctfSay('¡La bandera '+(f.t?'ROJA':'AZUL')+' ha sido tomada!')}
   else if(!atHome){const r=all.find(a=>!a.down&&a.t===f.t&&Math.hypot(a.p.x-f.pos.x,a.p.z-f.pos.z)<2.2);f.drop-=dt;if(r||f.drop<=0){if(r)entry(r.id).pts+=50;f.pos.copy(f.home);f.drop=0;ctfSay('La bandera '+(f.t?'ROJA':'AZUL')+' volvió a su base')}}}}}
function ctfSay(x){say(x);send({t:'aviso',x})}
const ctfState=()=>FL.map(f=>[f.c,+f.pos.x.toFixed(2),+f.pos.y.toFixed(2),+f.pos.z.toFixed(2)]);
function ctfApply(a){if(!FL.length)ctfInit();a.forEach(([c,x,y,z],i)=>{if(FL[i]){FL[i].c=c;FL[i].pos.set(x,y,z)}})}
// ---- bots ----
const flagF=[],dynF={};
function homeF(t){if(!flagF[t]){const h=FL[t].home;flagF[t]=field([{x:h.x,y:h.y,z:h.z}])}return flagF[t]}
function chaseF(p){const k=Math.round(p.x/4)+','+Math.round(p.z/4),n=performance.now();let e=dynF[k];if(!e||n-e.t>4000){if(Object.keys(dynF).length>40)for(const q in dynF)delete dynF[q];e=dynF[k]={t:n,f:field([{x:p.x,y:p.y,z:p.z}])}}return e.f}
function ctfGoal(b,n){if(FL.length<2||!nav)return null;const mine=FL[b.t],en=FL[1-b.t],role=n%3;
 if(en.c===b.id)return homeF(b.t);
 if(mine.c!=null)return role===2?chaseF(mine.pos):role===1?homeF(b.t):chaseF(mine.pos);
 if(en.c!=null)return homeF(b.t);
 if(role===2)return mine.pos.distanceTo(mine.home)>.6?chaseF(mine.pos):homeF(b.t);
 return chaseF(en.pos)}
