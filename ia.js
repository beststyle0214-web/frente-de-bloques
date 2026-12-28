// Navegación en 3D e inteligencia de bots y zombis: suben escaleras y techos, buscan cobertura, se agachan y corren
const CS=.6,GN=420,OFF=126,CDX=[1,-1,0,0,1,1,-1,-1],CDZ=[0,0,1,-1,1,-1,1,-1];
let FOC={},bfsBudget=2;const INV=new Map(),DIFR=[1.7,1,.75],DIFV=[.8,1,1.1],DIFH=[.7,1,1.25],dif=()=>S.opt.botdif===undefined?1:S.opt.botdif;
let nav=null,fieldT=0,fieldDirty=true,huntT=0,hunt=null;const zoneF=[],hideF=[],hidePts=[];
const cellOf=v=>Math.max(0,Math.min(GN-1,Math.floor((v+OFF)/CS))),mid=i=>(i+.5)*CS-OFF;
function buildNav(){const doorSet=new Set(doors.map(d=>d.bid)),cw=Array.from({length:GN*GN},()=>[]);
 for(const w of walls){if(doorSet.has(w.bid))continue;for(let i=cellOf(w.x-w.w-.28);i<=cellOf(w.x+w.w+.28);i++)for(let j=cellOf(w.z-w.d-.28);j<=cellOf(w.z+w.d+.28);j++)if(Math.abs(mid(i)-w.x)<w.w+.28&&Math.abs(mid(j)-w.z)<w.d+.28)cw[i*GN+j].push(w)}
 const first=new Int32Array(GN*GN+1),H=[],C=[];
 for(let c=0;c<GN*GN;c++){first[c]=H.length;const list=cw[c],tops=[];for(const w of list)if(w.h<12&&!tops.includes(w.h))tops.push(w.h);
  for(const y of tops)if(!list.some(w=>w.h>y+.45&&w.y0<y+1.1)){H.push(y);C.push(c)}}
 first[GN*GN]=H.length;const n=H.length,next=new Int32Array(n*8).fill(-1),rev=Array.from({length:n},()=>[]);
 const pick=(c,y)=>{let b=-1;for(let m=first[c];m<first[c+1];m++){const d=H[m]-y;if(d<=.85&&d>=-3.6&&(b<0||Math.abs(H[m]-y)<Math.abs(H[b]-y)))b=m}return b};
 for(let m=0;m<n;m++){const i=C[m]/GN|0,j=C[m]%GN;for(let k=0;k<8;k++){const u=i+CDX[k],v=j+CDZ[k];if(u<0||v<0||u>=GN||v>=GN)continue;
   if(k>3){const a=pick(u*GN+j,H[m]),b=pick(i*GN+v,H[m]);if(a<0||b<0||Math.abs(H[a]-H[m])>.45||Math.abs(H[b]-H[m])>.45)continue}
   const t=pick(u*GN+v,H[m]);if(t>=0){next[m*8+k]=t;rev[t].push(m)}}}
 nav={first,H,C,next,rev,n}}
function nodeAt(x,y,z,r=4){const i=cellOf(x),j=cellOf(z);for(let q=0;q<=r;q++)for(let a=-q;a<=q;a++)for(let b=-q;b<=q;b++){if(Math.max(Math.abs(a),Math.abs(b))!==q)continue;const u=i+a,v=j+b;if(u<0||v<0||u>=GN||v>=GN)continue;const c=u*GN+v;let best=-1;for(let m=nav.first[c];m<nav.first[c+1];m++)if(nav.H[m]<=y+.7&&(best<0||nav.H[m]>nav.H[best]))best=m;if(best>=0&&(q===0||y-nav.H[best]<1.2))return best}return-1}
// mapa de distancias desde varios objetivos
function field(points){const f=new Int32Array(nav.n).fill(1e9),q=new Int32Array(nav.n);let t=0;for(const p of points){const m=nodeAt(p.x,p.y||0,p.z,8);if(m>=0&&f[m]){f[m]=0;q[t++]=m}}
 for(let h=0;h<t;h++){const c=q[h];for(const m of nav.rev[c])if(f[m]>f[c]+1){f[m]=f[c]+1;q[t++]=m}}return f}
function reachable(){const seen=new Uint8Array(nav.n),q=[nodeAt(NAVSTART[0],NAVSTART[1],NAVSTART[2],8)];seen[q[0]]=1;for(let h=0;h<q.length;h++)for(let k=0;k<8;k++){const t=nav.next[q[h]*8+k];if(t>=0&&!seen[t]){seen[t]=1;q.push(t)}}return seen}
function buildFields(){buildNav();zoneF.length=0;if(typeof flagF!=='undefined')flagF.length=0;for(const z of zones)zoneF.push(field([-3,0,3].flatMap(a=>[-3,0,3].map(b=>({x:z.x+a,y:z.y||0,z:z.z+b})))));
 // escondites: techos altos repartidos por el mapa
 if(!hidePts.length){const high=[],can=reachable();for(let m=0;m<nav.n;m++)if(can[m]&&nav.H[m]>2.9&&nav.H[m]<7&&zoneF[1][m]<1e9)high.push({x:mid(nav.C[m]/GN|0),y:nav.H[m],z:mid(nav.C[m]%GN)});
  if(high.length){hidePts.push(high[0]);while(hidePts.length<7){let best=high[0],bd=-1;for(const p of high){const d=Math.min(...hidePts.map(h=>Math.hypot(h.x-p.x,h.z-p.z)));if(d>bd){bd=d;best=p}}hidePts.push(best)}}else hidePts.push({x:0,y:0,z:0})}
 hideF.length=0;for(const p of hidePts)hideF.push(field([p]))}
// avanzar por el mapa de distancias; devuelve false si ya llegó o no hay camino
function follow(b,f,speed,dt){const p=b.m.position;let m=nodeAt(p.x,p.y,p.z);if(m<0||!f)return false;
 if(f[m]===0||f[m]>=1e9)return false;let best=m;
 for(let s=0;s<3;s++){let nx=-1;for(let k=0;k<8;k++){const t=nav.next[best*8+k];if(t>=0&&f[t]<(nx<0?f[best]:f[nx]))nx=t}if(nx<0||(s&&Math.abs(nav.H[nx]-nav.H[best])>.05))break;const jump=Math.abs(nav.H[nx]-nav.H[best])>.05;best=nx;if(jump)break}
 if(best===m)return false;walkTo(b,mid(nav.C[best]/GN|0),nav.H[best],mid(nav.C[best]%GN),speed,dt);return true}
function walkTo(b,x,y,z,speed,dt){speed*=PACE;const p=b.m.position,dx=x-p.x,dz=z-p.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,speed*dt);
 if(y>p.y+.05){p.y=Math.min(y,p.y+(y-p.y>.5?3.5:6)*dt);if(y-p.y>.5)return}else if(y<p.y)p.y=Math.max(y,p.y-7*dt);
 p.x+=dx/l*s;p.z+=dz/l*s;b.m.rotation.y=Math.atan2(-dx,-dz)}
function sidestep(b,dx,dz,dt){dx*=PACE;dz*=PACE;const p=b.m.position,x=p.x,z=p.z;move(p,dx*dt,dz*dt,p.y,1.7,.45);const f=floor(p.x,p.z,p.y,.45,.2);if(p.y-f>.6){p.x=x;p.z=z}else p.y=f}
function findCover(b,eye){const p=b.m.position;for(let k=0;k<18;k++){const a=Math.random()*7,r=1.5+Math.random()*6,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r;if(Math.abs(x)>WH-2||Math.abs(z)>WH-2||blocked(x,z,p.y,1.1,.45))continue;
  const to=new T.Vector3(x,p.y+.9,z);if(!sees(eye,to)&&sees(p.clone().setY(p.y+.6),to.clone().setY(p.y+.6)))return{x,z}}return null}
function everyone(){const l=[...bots.map(b=>({b,id:b.id,t:b.t,down:b.down,p:b.m.position,h:1.2}))];for(const o of others.values())l.push({o,id:o.id,t:o.t,down:o.down,p:o.m.position,h:o.m.rotation.x?.15:1.2});
 l.push({me:true,id,t:team,down,p:new T.Vector3(pos.x+Math.cos(yaw)*leanA*.45,py,pos.z-Math.sin(yaw)*leanA*.45),h:eyeH-.35});for(const a of l)a.in=armored(a.id);return l}
function attack(b,f,d,info){if(isZ(b.t)&&isZ(f.t))return;if(f.me)hurt(d,b.id,info);else if(f.o)send({t:'dano',to:f.id,d,bot:1,by:b.id});else damageBot(f.b,d,b.id,info)}

function botInvestigate(b,dt){const p=b.m.position;b.invCrouch=0;
 if(b.pk){if(b.memory>0){const q=b.pk;q.t-=dt;const tg=q.ph===0?b.cover:b.home;if(tg){const dx=tg.x-p.x,dz=tg.z-p.z,l=Math.hypot(dx,dz);if(l>.3)sidestep(b,dx/l*5.8,dz/l*5.8,dt);else if(q.ph===0)b.invCrouch=1}if(q.t<=0){q.ph^=1;q.t=1.2+Math.random()*1.2}return true}b.pk=null}
 if(!b.inv){if(b.memory>0&&b.last)b.inv={x:b.last.x,y:b.last.y,z:b.last.z,t:9};
  else if(b.cls!==2&&typeof NZ!=='undefined'&&Math.random()<dt*1.5)for(const n of NZ){if(n.claim>=2||!(n.tm!==b.t||mode==='dm'))continue;const d=Math.hypot(n.x-p.x,n.z-p.z);if(d<Math.min(n.r*.6,38)&&d>6&&Math.random()<.4){n.claim=(n.claim||0)+1;b.inv={x:n.x,y:n.y,z:n.z,t:10};break}}}
 const v=b.inv;if(!v)return false;v.t-=dt;const dx=v.x-p.x,dz=v.z-p.z,d=Math.hypot(dx,dz);
 if(v.t<=0||v.wait>2.5){b.inv=null;return false}
 if(d<3.5||v.arr){v.arr=1;v.wait=(v.wait||0)+dt;b.m.rotation.y+=Math.sin(performance.now()/500+(+b.id.slice(1)))*dt*1.6;b.invCrouch=v.wait>1.2?1:0;return true}
 const key=Math.round(v.x/4)+','+Math.round(v.z/4),now=performance.now();let F=INV.get(key);
 if((!F||now-F.t>8000)&&bfsBudget>=1&&nav){bfsBudget--;F={f:field([{x:v.x,y:v.y,z:v.z}]),t:now};INV.set(key,F);if(INV.size>6)INV.delete(INV.keys().next().value)}
 if(F&&follow(b,F.f,4.6,dt))return true;
 if(F&&!(follow(b,F.f,4.6,dt))){v.arr=1;return true}
 sidestep(b,dx/d*4.4,dz/d*4.4,dt);b.m.rotation.y=Math.atan2(-dx,-dz);return true}
function updateBots(dt){fieldT-=dt;if(!nav||(fieldT<=0&&fieldDirty)){fieldT=5;fieldDirty=false;buildFields()}
 window.__doorT=(window.__doorT||0)-dt;if(window.__doorT<=0){window.__doorT=.15;/* ENTREGA 153: puertas se revisan cada .15 s */ for(const d of doors)if(!d.open&&!broken.has(d.bid)&&bots.some(b=>!b.down&&Math.abs(b.m.position.y-d.y+1.22)<1.2&&Math.hypot(d.x-b.m.position.x,d.z-b.m.position.z)<1.7))useDoor(d)}
 const all=everyone();const hum=all.filter(a=>a.me||a.o).map(a=>a.p);FOC={};for(const b of bots)if(b.seen!=null&&!b.down)FOC[b.t+':'+b.seen]=(FOC[b.t+':'+b.seen]||0)+1;bfsBudget=Math.min(2,bfsBudget+dt*4);
 if(mode==='zombis'){huntT-=dt;if(huntT<=0){huntT=.8;{const ap=zAlertPts(all);hunt=ap.length?field(ap):null}}}
 const ZH=mode==='zombis'?all.filter(a=>!isZ(a.t)&&(!a.down||(a.me&&crawl()))&&!a.in):null; /* ENTREGA 153: humanos vivos calculados una vez por imagen */
 zFrame();for(const b of bots){b.fast=(+b.id.slice(1))%3===0;b.m.userData.boost=isZ(b.t)?(b.fast?.85:.6):1.4;if(b.down){b.veh=false;downBot(b,dt);continue}if(b.veh)continue;if(b.stun>0){b.stun-=dt;b.seen=null;b.m.rotation.y+=Math.sin(b.stun*7)*dt*4;b.c=1;pose(b.m,false,1);continue}
  let under=floor(b.m.position.x,b.m.position.z,b.m.position.y,.1,.3);{const sw=swimLvl(under);if(sw!==null)under=sw-1.1}if(b.m.position.y-under>1)b.m.position.y=Math.max(under,b.m.position.y-8*dt);const p=b.m.position,zom=isZ(b.t),eye=p.clone().setY(p.y+1.55),n=+b.id.slice(1);
  const foes=(zom&&ZH?ZH:all).filter(a=>a.id!==b.id&&(!a.down||(a.me&&crawl()))&&!a.in&&enemy(b.t,b.id,a.t,a.id)&&!(isZ(b.t)&&isZ(a.t))).sort((a,c)=>a.p.distanceToSquared(p)-c.p.distanceToSquared(p));
  b.look=(b.look||0)-dt;if(b.look<=0){const dH=hum.reduce((m,h)=>Math.min(m,Math.hypot(h.x-p.x,h.z-p.z)),1e9);b.look=(.22+Math.random()*.12)*(zom?1:DIFR[dif()])*(dH>120?6:dH>70?3:1);const cand=foes.slice(0,6).filter(f=>f.p.distanceTo(p)<(zom?30:46*DIFV[dif()]*(1-.6*storm)*(night?.75:1))&&sees(eye,f.p.clone().setY(f.p.y+f.h)));const v=zom?cand[0]:cand.sort((a,c)=>(a.p.distanceTo(p)-7*(FOC[b.t+':'+a.id]||0))-(c.p.distanceTo(p)-7*(FOC[b.t+':'+c.id]||0)))[0];b.seen=v?v.id:null;if(v){b.memory=4;b.last=v.p.clone()}}
  const f=b.seen!=null&&foes.find(f=>f.id===b.seen);b.cool-=dt;b.memory=(b.memory||0)-dt;b.act=(b.act||0)-dt;let crouch=0;
  if(zom){const t=f||foes[0];if(!t)continue;if(!zAware(b,t,f,dt)){zIdle(b,dt);continue}const d=Math.hypot(t.p.x-p.x,t.p.z-p.z),dy=Math.abs(t.p.y-p.y);
   if(d<1.7&&dy<1.3&&(()=>{const o=new T.Vector3(p.x,p.y+1.2,p.z),v=new T.Vector3(t.p.x-p.x,t.p.y+1.1-p.y-1.2,t.p.z-p.z),L=v.length()||1;v.divideScalar(L);return wallDist(o,v,L)>=L-.2})()){b.m.rotation.y=Math.atan2(p.x-t.p.x,p.z-t.p.z);if(b.cool<=0){b.cool=.95;b.shot=performance.now();send({t:'tirobot',i:b.id,z:1});sfx('swipe',p);attack(b,t,34,{mel:1})}}
   else{const speed=(b.jefe?.75:1)*(b.fast?.72:.48)*(d<18?6:4.4);   /* ENTREGA 141: zombis ~28 % más lentos (antes 1.0 / .65) */
    if(f&&dy<.6&&d<14){const zig=Math.sin(performance.now()/260+n*2)*(d>4?.8:0),a=Math.atan2(t.p.x-p.x,t.p.z-p.z)+zig;const x=p.x,z=p.z;sidestep(b,Math.sin(a)*speed,Math.cos(a)*speed,dt);b.m.rotation.y=a+Math.PI;if(Math.hypot(p.x-x,p.z-z)<speed*dt*.3)follow(b,hunt,speed,dt);else if(d>9&&Math.sin(performance.now()/900+n)>.8)crouch=1}
    else if(!follow(b,hunt,speed,dt)){const q=zTgt(b,t,f),dd=Math.hypot(q.x-p.x,q.z-p.z)||1;sidestep(b,(q.x-p.x)/dd*speed,(q.z-p.z)/dd*speed,dt);b.m.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);if(dd<1.6&&!f&&b.al>1.5)b.al=1.5}}}
  else if(f){const fe=f.p.clone().setY(f.p.y+f.h),d=fe.distanceTo(eye),face=Math.atan2(p.x-f.p.x,p.z-f.p.z);if(b.nades>0&&d>9&&d<24&&Math.random()<dt*.09)botThrow(b,f);
   if(b.act<=0){b.act=.7+Math.random();const r=Math.random();b.plan=b.hp<45?'cubrir':mode==='zombis'&&d<8?'huir':r<.28?'lado':r<.45?'agachado':r<.7&&d>7?'asomar':r<(FOC[b.t+':'+b.seen]>1?.92:.82)&&d>12?'flanco':d>16?'avanzar':'lado';b.side=Math.random()<.5?-1:1;if(window.botPlan)b.plan=botPlan(b,d,f);if(b.plan==='cubrir')b.cover=findCover(b,fe);if(b.plan==='asomar'){b.cover=findCover(b,fe);if(b.cover){b.home=p.clone();b.pk={ph:0,t:.8+Math.random()*1.2};b.act=7}else b.plan='lado'}if(b.plan==='huir')b.hide=(Math.random()*hideF.length)|0}
   if(b.plan==='huir'){follow(b,hideF[b.hide],6,dt)}
   else if(b.plan==='cubrir'&&b.cover){const dx=b.cover.x-p.x,dz=b.cover.z-p.z,l=Math.hypot(dx,dz);if(l>.3)sidestep(b,dx/l*5.8,dz/l*5.8,dt);else{crouch=1;b.hp=Math.min(100,b.hp+8*dt)}}
   else if(b.plan==='asomar'&&b.pk){const q=b.pk;q.t-=dt;const tg=(q.ph===0?b.cover:b.home)||b.cover||b.home||p,dx=tg.x-p.x,dz=tg.z-p.z,l=Math.hypot(dx,dz);if(l>.3)sidestep(b,dx/l*5.8,dz/l*5.8,dt);else if(q.ph===0)crouch=1;if(q.t<=0){q.ph^=1;q.t=q.ph?1.2+Math.random():1.2+Math.random()*1.2}}
   else if(b.plan==='flanco')sidestep(b,Math.cos(face)*3.2*b.side-Math.sin(face)*2.4,-Math.sin(face)*3.2*b.side-Math.cos(face)*2.4,dt);
   else if(b.plan==='lado')sidestep(b,Math.cos(face)*2.6*b.side,-Math.sin(face)*2.6*b.side,dt);else if(b.plan==='avanzar')sidestep(b,-Math.sin(face)*4,-Math.cos(face)*4,dt);else crouch=1;
   if(b.plan!=='huir')b.m.rotation.y=face;
   if(b.cool<=0&&!(b.plan==='cubrir'&&crouch)&&!(b.plan==='asomar'&&b.pk&&b.pk.ph===0&&crouch)){b.cool=.6+Math.random()*.8;b.shot=performance.now();remoteTracer(p,face);window.NT=b.t;sfxGun(guns[botW(b)]||guns[0],p);window.NT=undefined;send({t:'tirobot',i:b.id,w:botW(b)});if(Math.random()<Math.max(.22,.66-d/80)*(crouch?1.15:1)*DIFH[dif()]*(window.botSkill?botSkill(b):1))attack(b,f,isZ(f.t)?26:15,{})}}
  else if(mode==='zombis'&&!(b.ord&&b.ord.oleada!==undefined)){if(b.hide===undefined)b.hide=n%hideF.length;if(!follow(b,hideF[b.hide],5.6,dt)){crouch=1;b.m.rotation.y+=Math.sin(performance.now()/800+n)*dt;b.wait=(b.wait||0)+dt;if(b.wait>25){b.wait=0;b.hide=(Math.random()*hideF.length)|0}}}
  else if(b.ord&&(()=>{const r=ordStep(b,dt);if(r<0)return false;crouch=r;return true})()){}
  else if(botInvestigate(b,dt)){crouch=b.invCrouch||0}
  else{const down_=CQ()&&b.cls===2&&all.find(a=>a.id!==b.id&&a.t===b.t&&a.down&&a.p.distanceTo(p)<20);
   if(down_){if(down_.p.distanceTo(p)<1.8){crouch=1;b.help+=dt;if(b.help>2){b.help=0;if(down_.me)revived();else if(down_.o)send({t:'revive',to:down_.id});else upBot(down_.b)}}else{const l=down_.p.distanceTo(p);sidestep(b,(down_.p.x-p.x)/l*4.6,(down_.p.z-p.z)/l*4.6,dt);b.m.rotation.y=Math.atan2(p.x-down_.p.x,p.z-down_.p.z)}}
   else{if(b.goal===undefined||b.act<=-14){b.act=0;if(CQ()){const list=HILL()?[1]:[0,1,2].filter(k=>zones[k].o!==b.t);b.goal=list.length?list[(n+(Math.random()*2|0))%list.length]:Math.random()*3|0}else b.goal=Math.random()*(3+hideF.length)|0}
    const g=(mode==='bandera'&&ctfGoal(b,n))||(b.goal<3?zoneF[b.goal]:hideF[b.goal-3]),m=nodeAt(p.x,p.y,p.z),far=m>=0&&g&&g[m]>40;
    if(!follow(b,g,far?5.8:3.8,dt)){if(!CQ())b.goal=undefined;else{b.roam=(b.roam||0)-dt;if(b.roam<=0){b.roam=1+Math.random()*2.5;b.dir=Math.random()*7;b.still=Math.random()<.4}if(b.still)crouch=1;else{sidestep(b,-Math.sin(b.dir)*2.5,-Math.cos(b.dir)*2.5,dt);b.m.rotation.y=b.dir}if(zones[b.goal]&&zones[b.goal].o===b.t&&b.roam<.05)b.goal=undefined}}}}
  b.c=crouch;pose(b.m,false,crouch)}}

// ENTREGA 140: si ya eres zombi, el daño que venga de un zombi (bot) se ignora (por si un mensaje de red llega con tu equipo viejo)
{const h0=hurt;hurt=function(d,from,i){try{if(mode==='zombis'&&isZ(team)&&from!=null){const b=bots.find(b=>b.id===from);if(b&&isZ(b.t))return}}catch(e){}return h0.apply(this,arguments)}}
