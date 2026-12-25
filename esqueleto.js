// Esqueleto de los personajes, sensación de movimiento, inclinación y apariciones seguras
// ----- esqueleto: torso, cuello, caderas y rodillas -----
function skeleton(g,{body,head,gun,legs,arms}){
 const torso=new T.Group();torso.position.y=.95;g.add(torso);body.position.y-=.95;torso.add(body);
 const neck=new T.Group();neck.position.y=.62;head.position.y-=1.57;neck.add(head);torso.add(neck);
 if(gun){gun.position.y-=.95;torso.add(gun)}
 const joints=legs.map(({x,knee,thigh,shin})=>{const hip=new T.Group();hip.position.set(x,.95,0);thigh.position.set(-x,0,0);const k=new T.Group();k.position.set(knee[0]-x,knee[1],knee[2]);shin.position.set(-knee[0],-knee[1],-knee[2]);k.add(shin);hip.add(thigh,k);g.add(hip);return{hip,k}});
 const arm=(arms||[]).map(({pivot,mesh})=>{const a=new T.Group();a.position.set(pivot[0],pivot[1]-.95,pivot[2]);mesh.position.set(-pivot[0],-pivot[1],-pivot[2]);a.add(mesh);torso.add(a);return a});
 Object.assign(g.userData,{legs:joints.map(j=>j.hip),joints,torso,neck,arms:arm,step:Math.random()*6,speed:0,state:'stand',tx:0,lean:0,emote:0,last:null,live:false,seated:false})}
function joints(m,k,t=0,shot=0){const u=m.userData,s=u.step,zomb=u.k===-1,amp=u.seated?0:Math.min(1,u.speed/3),run=u.seated?0:Math.max(0,Math.min(1,(u.speed-4)/1.6)),
 P={hy:.95,trx:-(.05*amp+.24*run),try_:Math.sin(s)*.09*amp,trz:-u.lean*.34,ty:Math.abs(Math.cos(s))*.055*amp*(1+run*.5)+Math.sin(t/620+u.v)*.006,nrx:.04*amp+.16*run,nrz:0,legs:[0,1].map(i=>{const p=s+i*Math.PI;return{x:Math.sin(p)*(.55+.38*run)*amp,z:0,k:-(Math.max(0,Math.cos(p))*(.95+.75*run)+.12)*amp,kz:0}})};
 if(u.state==='crouch'){P.hy=.56;P.trx=-.24;P.nrx=.22;P.ty*=.5;
  if(amp>.12)P.legs=[0,1].map(i=>{const p=s+i*Math.PI;return{x:1.12+Math.sin(p)*.42,z:0,k:-1.9-Math.max(0,Math.cos(p))*.45+Math.sin(p)*.2,kz:0}});
  else{P.trx=-.08;P.legs=[{x:1.45,z:0,k:-1.6,kz:0},{x:.05,z:0,k:-1.52,kz:0}]}}
 else if(u.state==='prone'){const a=amp>.05?1:0;P.trx=0;P.trz=Math.sin(s)*.13*a-u.lean*.25;P.try_=Math.sin(s)*.24*a;P.ty=Math.abs(Math.sin(s))*.03*a;P.nrx=1.12;
  P.legs=[0,1].map(i=>{const side=i?1:-1,w=Math.max(0,Math.sin(s+i*Math.PI))*a;return{x:0,z:side*(.13+w*.85),k:0,kz:-side*w*1.45}})}
 else if(u.state==='slide'){P.hy=.4;P.trx=.55;P.try_=0;P.trz=-u.lean*.2;P.ty=0;P.nrx=-.45;P.legs=[{x:1.5,z:0,k:-.1,kz:0},{x:.35,z:.1,k:-1.9,kz:0}]}
 else if(u.state==='vault'){P.hy=.78;P.trx=-.75;P.try_=0;P.ty=0;P.nrx=.5;P.legs=[{x:1.35,z:0,k:-1.5,kz:0},{x:1.1,z:0,k:-1.8,kz:0}]}
 else if(u.state==='down'){P.trx=0;P.try_=0;P.trz=0;P.ty=0;P.nrx=.1;P.nrz=.45;P.legs=[{x:.05,z:-.2,k:-.1,kz:0},{x:.35,z:.22,k:-.75,kz:0}]}
 if(zomb){if(u.state==='stand'){P.trx-=.14+.3*run;P.nrz=Math.sin(t/430+u.v*2)*.18*(1-run*.6);P.try_*=1.8;P.legs[1].x*=.55+.45*run}
  const hit=Math.max(0,1-(t-shot)/430);u.arms.forEach((a,i)=>{const want=u.state==='down'?0:hit>0?Math.sin(hit*Math.PI*1.6)*.95-.1:Math.sin(s+i*Math.PI)*.34*amp-run*1.15+Math.sin(t/520+i*2.4+u.v)*.09+(u.state==='prone'?1.2+Math.sin(s+i*Math.PI)*.5*amp:0);a.rotation.x+=(want-a.rotation.x)*Math.min(1,k*1.2)})}
 else if(u.gunMesh){const kick=Math.max(0,1-(t-shot)/110);u.gunMesh.position.z=u.gunZ+kick*.06;u.gunMesh.rotation.x+=((run>.5?-.45:0)+kick*.07-u.gunMesh.rotation.x)*Math.min(1,k);u.gunMesh.rotation.y+=((run>.5?.55:0)-u.gunMesh.rotation.y)*Math.min(1,k);u.gunMesh.rotation.z+=(0-u.gunMesh.rotation.z)*Math.min(1,k)}
 if(u.emote>0&&u.state==='stand'){const e=t/1000,id=u.eid||1,sw=(x)=>Math.sin(x),ab=(x)=>Math.abs(Math.sin(x)),lg=(a,b)=>[a,b];let gx=null;
  if(id===1){const q=e*9;P.try_=sw(q)*.55;P.trz=Math.cos(q*.5)*.25;P.ty=ab(q)*.1;P.nrz=sw(q*.5)*.3;P.legs=[0,1].map(i=>({x:Math.max(0,sw(q+i*Math.PI))*.9,z:(i?1:-1)*.12,k:-Math.max(0,sw(q+i*Math.PI))*1.4,kz:0}));gx=.7+sw(q)*.4}
  else if(id===2){P.trx=.05;P.nrx=.1;P.try_=.1;gx=1.35;P.nrz=sw(e*3)*.1;if(u.gunMesh)u.gunMesh.rotation.z=sw(e*10)*.35}
  else if(id===3){const b=Math.min(1,sw(Math.min(e*1.2,Math.PI/2)))*.9;P.trx=-b*1.05;P.nrx=b*.3;P.legs=[{x:-.1*b,z:0,k:-.1,kz:0},{x:-.1*b,z:0,k:-.1,kz:0}]}
  else if(id===4){const j=ab(e*3.2);P.ty=j*.45;P.legs=[0,1].map(i=>({x:.5*j,z:(i?1:-1)*.3*j,k:-1.5*j,kz:0}));gx=1.1+j*.4;P.nrx=-.15}
  else if(id===5){P.try_=sw(e*1.6)*1.1;P.nry=sw(e*1.6)*.6;P.nrx=.05}
  else if(id===6){P.trx=.18;P.nrx=-.25;P.ty=ab(e*4)*.08;gx=1.6+sw(e*8)*.1;P.legs=[0,1].map(i=>({x:.2,z:(i?1:-1)*.3,k:-.1,kz:0}))}
  else if(id===7){const d=ab(e*2.2);P.hy=.95-.38*d;P.trx=-.25*d;P.legs=[0,1].map(i=>({x:1.05*d,z:(i?1:-1)*.12,k:-1.9*d,kz:0}))}
  else if(id===8){P.try_=sw(e*7)*.7;P.trx=-.12;P.hy=.85;P.legs=[{x:.5,z:-.3,k:-.7,kz:0},{x:-.2,z:.3,k:-.4,kz:0}];gx=.6+sw(e*7)*.5}
  else if(id===9){P.trx=-.65;P.nrx=.55;P.trz=sw(e*.9)*.18;P.hy=.9;P.nrz=sw(e*.9)*.2;gx=-.2}
  else if(id===10){const q=e*5;P.trz=sw(q)*.4;P.try_=Math.cos(q)*.6;P.ty=ab(q)*.05;P.legs=[0,1].map(i=>({x:.15,z:(i?1:-1)*(.2+sw(q+i*Math.PI)*.2),k:-.3,kz:0}))}
  else if(id===11){const q=ab(e*2.4);P.trx=.1;P.legs=[{x:1.5*q,z:0,k:-.2*(1-q),kz:0},{x:0,z:.05,k:-.3,kz:0}];gx=.5}
  else if(id===12){const c=(e*1.1)%1,q=Math.sin(c*Math.PI);P.trx=-.1-.12*q;P.nrx=.38*q+.1;P.try_=.18*Math.sin(c*Math.PI*2);P.nrz=.08*Math.sin(c*Math.PI*2);gx=.55+.5*q;if(u.gunMesh){u.gunMesh.rotation.z=(c<.35?c/.35:c<.7?1-(c-.35)/.35*1.6:-.6+(c-.7)/.3*.6)*.45}}
  else if(id===13){const b=Math.sin(e*5)*.5+.5;P.hy=.8;P.trx=-.42;P.nrx=.3+b*.1;P.try_=.12*Math.sin(e*2.5);P.nrz=.05;gx=1.25+b*.15;P.legs=[{x:.5,z:-.1,k:-.9,kz:0},{x:-.15,z:.1,k:-.5,kz:0}]}
  else{P.hy=.52;P.trx=-.2;P.legs=[{x:1.45,z:0,k:-1.6,kz:0},{x:.05,z:0,k:-1.52,kz:0}];P.nrz=sw(e*1.4)*.2}
  if(u.gunMesh&&gx!==null)u.gunMesh.rotation.x=gx}
 const go=(o,key,v)=>o[key]+=(v-o[key])*k;
 go(u.torso.rotation,'x',P.trx);go(u.torso.rotation,'y',P.try_);go(u.torso.rotation,'z',P.trz);go(u.torso.position,'y',P.hy+P.ty);go(u.neck.rotation,'x',P.nrx);go(u.neck.rotation,'y',P.nry||0);go(u.neck.rotation,'z',P.nrz);
 u.joints.forEach((j,i)=>{const l=P.legs[i];go(j.hip.position,'y',P.hy);go(j.hip.rotation,'x',l.x);go(j.hip.rotation,'z',l.z);go(j.k.rotation,'x',l.k);go(j.k.rotation,'z',l.kz)})}
function pose(m,d,c){const u=m.userData;u.state=d?'down':c===2?'prone':c===1?'crouch':c===3?'slide':c===4?'vault':'stand';u.tx=d||c===2?-Math.PI/2:0;if(!u.live){m.rotation.x=u.tx;joints(m,1)}}
// animación según lo que se haya movido
function animate(m,dt,shot){const u=m.userData,p=m.position;if(!u.last)u.last=p.clone();const d=Math.hypot(p.x-u.last.x,p.z-u.last.z);u.last.copy(p);u.live=true;if(!dt)return;
 // los compañeros por wifi llegan a saltos de red, por eso se suaviza la velocidad
 const v=d<1.5?d/dt*(u.boost||1):0;u.speed+=(Math.min(9,v)-u.speed)*Math.min(1,dt*(v>u.speed?9:6));if(u.speed<.08)u.speed=0;
 if(!u.seated)u.step+=dt*u.speed*(u.state==='prone'?4.4:u.state==='crouch'?3.9:u.speed>4.6?1.9:2.5);u.emote=Math.max(0,u.emote-dt);
 m.rotation.x+=(u.tx-m.rotation.x)*Math.min(1,dt*(u.state==='down'?8:11));joints(m,Math.min(1,dt*15),performance.now(),shot||0)}
const ownerOf=(list,obj)=>list.find(o=>{for(let q=obj;q;q=q.parent)if(q===o.m)return true;return false});
// ----- sensación en primera persona -----
const PACE=.9;let lean=0,leanA=0,fireT=0,dip=0,wasAir=false,lagX=0,lagY=0,lastYaw=0,lastPitch=0,freeLook=false,fyaw=0,fpitch=0,third=false,inspectT=0,emoteT=0,punchT=0,emoteId=1;
const sprinting=()=>run&&fireT<=0&&!aim&&slide<=0;
function setLean(v){if(down||mine_())return;lean=lean===v?0:v;if(lean)setRunOff();toggle('inclizq',lean<0);toggle('incder',lean>0)}
function resetFeel(){lean=leanA=fireT=dip=lagX=lagY=inspectT=emoteT=punchT=0;freeLook=false;fyaw=fpitch=0;toggle('inclizq',false);toggle('incder',false)}
function preFire(dt){if(firing||punchT>0){if(run&&fireT<=0)cool=Math.max(cool,.13);fireT=.45}else fireT-=dt;if(lean&&run&&Math.hypot(jx,jy)>.5)setLean(lean);emoteT-=dt;inspectT=firing||aim||reload?0:inspectT-dt}
function viewFeel(dt){const g=guns[gi],mx=jx+(keys.KeyD||0)-(keys.KeyA||0),mag=Math.min(1,Math.hypot(mx,jy+(keys.KeyS||0)-(keys.KeyW||0))),moving=vy||slide>0||down?0:mag,spr=sprinting()&&moving>.2,
  mode_=prone?'prone':duck?'crouch':spr?'run':'walk',s=Math.sin(bob),c=Math.cos(bob),still=performance.now()/900;
 const A={prone:.034,crouch:.011,run:.04,walk:.017}[mode_]*moving*(aim?.18:1);
 let dy=((yaw-lastYaw+9.425)%6.283)-3.1416,dp=pitch-lastPitch;lastYaw=yaw;lastPitch=pitch;if(Math.abs(dy)>1)dy=0;
 lagX+=(Math.max(-.07,Math.min(.07,dy*.7))*(aim?.15:1)-lagX)*Math.min(1,dt*9);lagY+=(Math.max(-.05,Math.min(.05,-dp*.7))*(aim?.15:1)-lagY)*Math.min(1,dt*9);
 const air=!!vy;if(wasAir&&!air)dip=.16;wasAir=air;dip=Math.max(0,dip-dt*.7);
 slash=Math.max(0,slash-dt*3.2);punchT=Math.max(0,punchT-dt);const cut=Math.sin(slash*Math.PI),ins=inspectT>0?Math.sin(Math.min(1,(2.4-inspectT)/.4,inspectT/.4)*Math.PI/2):0,jab=punchT>0?Math.sin((1-punchT/.35)*Math.PI):0;
 const rl=reload>0&&!g.melee&&g.rl?Math.min(1,1-reload/g.rl):-1,tl=!reload?0:rl<0?1:rl<.18?rl/.18:rl<.76?1:Math.max(0,1-(rl-.76)/.2);reloadAnim(rl);useAnim(dt);
 const sprintPose=spr&&!g.melee;{const aL=view&&view.getObjectByName&&view.getObjectByName('armL');if(aL)aL.visible=!sprintPose&&!armHide}const k=Math.min(1,dt*(fireT>0?20:sprintPose?7:Math.max(7,3.5/g.ads)));
 const wd=wallDist(cam.position,cam.getWorldDirection(wdV),1.6),wp=Math.max(0,Math.min(1,(1.15-wd)/.85));wpS+=(wp-wpS)*Math.min(1,dt*14);
 const tx=(reload&&!g.melee?RLP.x*tl:0)+(aim?0:sprintPose?.17:g.melee?.21:.19)+s*A+lagX-cut*.2-ins*.08,
  ty=-wpS*.1-ul*.5+(reload&&!g.melee?RLP.y*tl:0)+(aim&&!g.melee?-((view?view.userData.sight:.1)+((view&&view.userData.dot)?.0:(window.ADSY===undefined?.05:window.ADSY))):g.melee?-.13:-.19)-Math.abs(c)*A*.9+(aim?0:Math.sin(still)*.003)+lagY-.12*tl-(vault?.25:0)-dip*.35+(sprintPose?.05:0)+ins*.05,
  tz=(reload&&!g.melee?RLP.z*tl:0)+wpS*.42+(g.melee?-.6:aim?-(window.ADSZ||.58):-.5)-cut*.18+(mode_==='prone'?s*A*1.3:0)+(sprintPose?.06:0)-jab*.28-(rl>.74&&rl<.92?Math.sin((rl-.74)/.18*Math.PI)*.08:0);
 gunMesh.position.x+=(tx-gunMesh.position.x)*k;gunMesh.position.y+=(ty-gunMesh.position.y)*k;gunMesh.position.z+=(tz-gunMesh.position.z)*k;
 const rx=g.melee?.25-cut*1.3:(reload?RLP.rx*tl:sprintPose?.2+Math.abs(c)*A*1.2:0)+lagY*1.5+ins*.35,ry=g.melee?.15+cut*.9:(sprintPose?.5+s*A*2:0)+lagX*1.8+ins*1.1,rz=(reload?RLP.rz*tl:slide>0?.3:sprintPose?.2+s*A*2:0)+(mode_==='prone'?s*A*4:0)-leanA*.1-lagX+ins*.4+jab*.5;
 gunMesh.rotation.x=g.melee?rx:gunMesh.rotation.x+(rx+wpS*.75-gunMesh.rotation.x)*k;gunMesh.rotation.y=g.melee?ry:gunMesh.rotation.y+(ry-gunMesh.rotation.y)*k;gunMesh.rotation.z+=(rz-gunMesh.rotation.z)*k;
 leanA+=((down||mine_()?0:lean)-leanA)*Math.min(1,dt*9);
 const H={prone:.045,crouch:.032,run:.085,walk:.04}[mode_]*moving*(aim?.25:1);
 return{y:Math.abs(s)*H-H*.5-dip,side:c*H*.35+leanOffset(),roll:s*({prone:.022,run:.014}[mode_]||.005)*moving*(aim?.2:1)-mx*.012*(aim?.3:1)+(slide>0?.07:0)-leanA*.16,drop:Math.abs(leanA)*.05}}
function leanOffset(){const w=leanA*(prone?.28:.52);if(Math.abs(w)<.01)return 0;const s=Math.sign(w),from=new T.Vector3(pos.x,py+eyeH,pos.z),dir=new T.Vector3(Math.cos(yaw)*s,0,-Math.sin(yaw)*s);return s*Math.max(0,Math.min(Math.abs(w),wallDist(from,dir,1)-.22))}
function placeCamera(dt){const f=viewFeel(dt),r=Math.cos(yaw),n=-Math.sin(yaw);camY=Math.abs(camY-py)>2||vault?py:camY+(py-camY)*Math.min(1,dt*18);
 if(!freeLook){fyaw*=Math.max(0,1-dt*12);fpitch*=Math.max(0,1-dt*12)}
 cam.position.set(pos.x+r*f.side,camY+eyeH+f.y-f.drop,pos.z+n*f.side);cam.rotation.set(pitch+fpitch,yaw+fyaw,f.roll)}
// cámara en tercera persona (botón TPP/FPP)
let me3=null;
function thirdCamera(dt){const on=(third||emoteT>0)&&!mine_()&&!down&&!(aim&&adsT>.5);if(!on){if(me3){dropSoldier(me3);me3=null}return}
 const key=team+'.'+cls+'.'+mainW+'.'+isZ(team);if(me3&&me3.userData.key!==key){dropSoldier(me3);me3=null}if(!me3){me3=make(team,mainW,myLoad,cls,1);if(!isZ(team))dress(me3);me3.userData.key=key;me3.userData.veh=1;shadowOne(me3)}
 me3.position.set(pos.x,py,pos.z);me3.rotation.y=yaw;me3.userData.lean=leanA;pose(me3,false,prone?2:vault?4:slide>0?3:duck?1:0);const act=use&&use.type==='kit'?13:reload>0?12:0;me3.userData.eid=act||emoteId;if(act)me3.userData.emote=.5;else if(emoteT>0&&me3.userData.emote<=0)me3.userData.emote=emoteT;animate(me3,dt,firing?performance.now():0);
 const pivot=new T.Vector3(pos.x,py+(prone?.8:duck?1.35:1.85),pos.z),back=new T.Vector3(.65,.15,2.7).applyEuler(new T.Euler(pitch+fpitch,yaw+fyaw,0,'YXZ')),len=back.length();back.divideScalar(len);
 cam.position.copy(pivot).addScaledVector(back,Math.max(.3,Math.min(len,wallDist(pivot,back,len)-.25)));cam.position.y=Math.max(cam.position.y,floor(cam.position.x,cam.position.z,py,.55,.1)+.15);gunMesh.visible=false}
// en tercera persona las balas salen a la altura del jugador, no de la cámara
function aimRay(d){const o=cam.position.clone();if(me3){const head=new T.Vector3(pos.x,py+1.5,pos.z);o.addScaledVector(d,Math.max(0,head.sub(o).dot(d)))}return o}
// ----- apariciones seguras y desatascar -----
let canReach=null;
function freeAt(x,z,y=0){if(blocked(x,z,y,1.75,.1,.55)||Math.abs(floor(x,z,y,.1,.3)-y)>.1)return false;
 if(vehs.some(v=>v.hp>0&&Math.abs(v.y-y)<2&&Math.hypot(v.x-x,v.z-z)<VTYPES[v.type].len/2+.9))return false;
 if([[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].filter(([a,b])=>!blocked(x+a,z+b,y,1.7)&&!blocked(x+a/2,z+b/2,y,1.7)).length<3)return false;
 if(canReach&&nav){const n=nodeAt(x,y,z);if(n<0||!canReach[n])return false}return true}
function spawn(t){if(CM){const list=(CQ()?(CM.sp&&CM.sp[t?'b':'a']):mode==='zombis'?(CM.sp&&CM.sp[t===0?'s':'z']):null)||[];const free=(x,z)=>freeAt(x,z);
  for(let k=0;k<200;k++){let x,z;if(list.length){const p=list[(Math.random()*list.length)|0];x=p[0]+(Math.random()-.5)*10;z=p[1]+(Math.random()-.5)*10}else{x=(Math.random()-.5)*2*(WH-6);z=(Math.random()-.5)*2*(WH-6)}
   if(Math.abs(x)>WH-3||Math.abs(z)>WH-3)continue;if(free(x,z)&&(mode!=='zombis'||t===0||list.length||Math.abs(x)+Math.abs(z)>40))return new T.Vector3(x,cmHeight(x,z),z)}
  return new T.Vector3(0,cmHeight(0,0),0)}
const base=CQ(),hide=mode==='zombis'&&t===0,at=()=>base?[(Math.random()-.5)*56,(t?-1:1)*(96+Math.random()*14)]:hide?[(Math.random()-.5)*30,(Math.random()-.5)*18+6]:[(Math.random()-.5)*2*(WH-6),(Math.random()-.5)*2*(WH-6)];
 for(let k=0;k<200;k++){const[x,z]=at();if(freeAt(x,z)&&(mode!=='zombis'||hide||Math.abs(x)+Math.abs(z)>70))return new T.Vector3(x,0,z)}
 const[cx,cz]=base?[0,t?-100:100]:[0,8];for(let r=0;r<40;r+=.7)for(let a=0;a<6.28;a+=.35){const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(freeAt(x,z))return new T.Vector3(x,0,z)}return new T.Vector3(cx,0,cz)}
function unstick(){const h=bodyH();if(!blocked(pos.x,pos.z,py,h))return false;if(h>1.1&&!blocked(pos.x,pos.z,py,1.1)){duck=true;toggle('agacha',true);return true}
 for(let r=.15;r<5;r+=.15)for(let a=0;a<6.28;a+=.39){const x=pos.x+Math.cos(a)*r,z=pos.z+Math.sin(a)*r;if(Math.abs(x)<WH-.5&&Math.abs(z)<WH-.5&&!blocked(x,z,py,h)&&floor(x,z,py)<=py+STEP){pos.x=x;pos.z=z;return true}}
 pos.copy(spawn(team));py=0;return true}
function relocate(){if(!mine_()&&!freeAt(pos.x,pos.z,py)){pos.copy(spawn(team));py=0;vy=0}if(isHost)for(const b of bots){const p=b.m.position;if(!b.veh&&!freeAt(p.x,p.z,p.y))p.copy(spawn(b.t))}}


// ----- curas y placas en primera persona: baja el arma y las manos sacan el botiquin o la placa -----
let ul=0;const useG=new T.Group();cam.add(useG);useG.visible=false;
const uHandR=box(.085,.085,.13,0xd5a27e,.07,0,0,useG),uHandL=box(.085,.085,.13,0xd5a27e,-.07,0,0,useG),uItem=box(.16,.1,.1,0xeeeeee,0,0,0,useG),uCross=box(.07,.02,.02,0xcc2222,0,.052,0,uItem),uCross2=box(.02,.02,.07,0xcc2222,0,.052,0,uItem),uBand=box(.17,.035,.11,0xe8dcc0,0,.0,0,uItem);
function useAnim(dt){const u=typeof use!=='undefined'&&use&&!down?use:null;ul+=((u?1:0)-ul)*Math.min(1,dt*9);if(!u){useG.visible=false;return}
 const kit=u.type==='kit',p=Math.min(1,u.t/u.need),sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)},r=sm(0,.14,p)*(1-sm(.9,1,p)),t=u.t;
 useG.visible=r>.02;uItem.scale.set(kit?1:.9,kit?1:.45,kit?1:1.3);uItem.material.color.set(kit?0xf2f2f2:0x3b4046);uCross.visible=uCross2.visible=kit;uBand.visible=kit;
 const y=-.6+.5*r;useG.position.set(0,y,-.46);
 uItem.position.set(0,-.01+(kit?0:.02)+Math.sin(t*8)*(kit?0:.012),0);uItem.rotation.set(kit?-.5:-1.0+Math.sin(t*6)*.15,kit?.3:0,0);
 uHandR.position.set(.1,-.02+Math.sin(t*5)*.01,.03);uHandR.rotation.set(-.4,-.3,0);
 const ang=t*(kit?7:5);uHandL.position.set(-.1+(kit?Math.cos(ang)*.05:0),(kit?Math.sin(ang)*.025:Math.abs(Math.sin(ang))*-.07),.03);uHandL.rotation.set(-.4,.3,0)}

// ----- recarga en primera persona (ENTREGA 115) -----
// La mano izquierda suelta el arma, saca el cargador (que cae al suelo), va a la cartuchera, trae uno nuevo, lo mete desde abajo,
// da un golpecito y tira de la palanca de montar. El cargador es una pieza separada del modelo del arma.
let wpS=0;const wdV=new T.Vector3();let armHide=false;
const RAn={v:null,old:null,nw:null,C:new T.Vector3(0,-.12,-.05),size:[.04,.1,.06],fake:false,pend:false,dropped:false};
const manoG=new T.Group();{const gl=0x3b4a33,sk=0xd9a679,tmp=new T.Group();
 // palma, dedos, pulgar y antebrazo con manga
 manoG.add(box(.075,.04,.09,gl,0,0,0,tmp),box(.07,.03,.045,gl,0,-.005,-.065,tmp),box(.03,.03,.06,gl,.045,.0,-.03,tmp),box(.07,.012,.09,sk,0,.024,.0,tmp));
 const arm=box(.055,.055,.22,0x4a5a3a,-.03,-.03,.15,tmp);arm.rotation.set(.3,-.25,0);manoG.add(arm);manoG.visible=false}
window.RLP=window.RLP||{x:-.05,y:.3,rx:.1,rz:.8,z:.05};
const sm_=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function preparaReload(){
 if(RAn.v===view)return;RAn.v=view;RAn.dropped=false;
 for(const o of[RAn.old,RAn.nw])if(o&&o.parent&&o!==(view.userData&&view.userData.mag))o.parent.remove(o);
 const mg=view.userData&&view.userData.mag,w=WEAPONS[gi]||{};
 if(mg){mg.geometry.computeBoundingBox();const b=mg.geometry.boundingBox,c=b.getCenter(new T.Vector3()),sz=b.getSize(new T.Vector3());
  RAn.C.copy(c);RAn.size=[sz.x,sz.y,sz.z];RAn.old=mg;RAn.nw=new T.Mesh(mg.geometry,mg.material);RAn.nw.visible=false;view.add(RAn.nw);RAn.fake=false;RAn.pend=true}
 else if(w.pistol){const mk=()=>{const m=box(.04,.11,.05,0x2a2a2e,0,-.215,.06,view);m.visible=false;return m};RAn.old=mk();RAn.nw=mk();RAn.C.set(0,-.215,.06);RAn.size=[.04,.11,.05];RAn.fake=true;RAn.pend=true}
 else{RAn.old=RAn.nw=null;RAn.C.set(0,-.1,-.05);RAn.pend=false}}
function reloadAnim(rl){if(manoG.parent!==gunMesh)gunMesh.add(manoG);
 if(rl<0||!view){manoG.visible=false;armHide=false;if(view)view.position.set(0,0,0);if(RAn.v===view&&view){if(RAn.old&&!RAn.fake){RAn.old.visible=true;RAn.old.position.set(0,0,0)}if(RAn.fake&&RAn.old){RAn.old.visible=RAn.nw.visible=false}if(RAn.nw&&!RAn.fake)RAn.nw.visible=false}RAn.dropped=false;return}
 preparaReload();
 const C=RAn.C,P=new T.Vector3(-.17,-.3,.08),grip=new T.Vector3(C.x-.04,C.y,C.z),B=new T.Vector3(C.x-.04,C.y-.2,C.z),K=new T.Vector3(-.04,.045,C.z>0?.0:-.02),F=new T.Vector3(-.07,-.07,-.27);
 const h=new T.Vector3(),old=RAn.old,nw=RAn.nw,mv=!!old;let kick=0;
 const slideOld=-.17;
 if(rl<.10){h.lerpVectors(P,grip,sm_(rl/.10));if(mv){old.visible=!RAn.fake;if(!RAn.fake)old.position.set(0,0,0)}}
 else if(rl<.22){const k=sm_((rl-.10)/.12);h.copy(grip);h.y=grip.y+slideOld*k;if(mv){old.visible=true;old.position.set(0,slideOld*k,-.01*k)}}
 else if(rl<.30){const k=sm_((rl-.22)/.08);const g2=grip.clone();g2.y+=slideOld;h.lerpVectors(g2,P.clone().add(new T.Vector3(.05,.1,0)),k);if(mv){old.visible=true;old.position.set(h.x-grip.x,h.y-grip.y,h.z-grip.z)}}
 else if(rl<.46){const k=sm_((rl-.30)/.16);h.lerpVectors(P.clone().add(new T.Vector3(.05,.1,0)),P,k);
  if(mv&&!RAn.dropped){RAn.dropped=true;old.visible=false;scene.updateMatrixWorld();const wp=new T.Vector3(C.x,C.y+slideOld,C.z);old.parent.localToWorld(wp);const m=box(RAn.size[0],RAn.size[1],RAn.size[2],0x2a2a2e,wp.x,wp.y,wp.z);fx.push({m,life:1.2,v:new T.Vector3((Math.random()-.5)*.8,-.4,(Math.random()-.5)*.8)});try{sfx('magout')}catch(e){}}}
 else if(rl<.62){const k=sm_((rl-.46)/.16);h.lerpVectors(P,B,k);if(mv){nw.visible=true;nw.position.set(h.x-grip.x,h.y-grip.y,h.z-grip.z)}}
 else if(rl<.68){const k=sm_((rl-.62)/.06);h.lerpVectors(B,grip,k);if(mv){nw.visible=true;nw.position.set(h.x-grip.x,h.y-grip.y,h.z-grip.z)}kick=k}
 else if(rl<.78){const k=sm_((rl-.68)/.10);h.lerpVectors(grip,P,k);if(mv){nw.position.set(0,0,0);if(RAn.fake){old.visible=nw.visible=false}else{old.visible=true;old.position.set(0,0,0);nw.visible=false}}}
 else if(rl<.90){const k=(rl-.78)/.12,a=sm_(k*1.4);h.lerpVectors(P,K,a);const pull=k>.35&&k<.75?Math.sin((k-.35)/.4*Math.PI)*.08:0;h.z+=pull;if(pull>0&&view)view.position.z=pull*.5;if(mv&&RAn.fake){old.visible=nw.visible=false}}
 else{const k=sm_((rl-.90)/.10);h.lerpVectors(K,F,k);if(view)view.position.z*=.7}
 if(rl<.78||rl>.9){if(view&&rl>=.78)view.position.z=0}
 manoG.visible=rl<.97;armHide=rl<.97;manoG.position.copy(h);manoG.rotation.set(-.2,.15,rl>.78&&rl<.9?.3:-.25);
 if(!mv&&rl<.97){manoG.position.set(-.07,-.11+Math.sin(rl*20)*.03,-.08)}
 if(kick>.9&&view)view.position.y=-.012;else if(view&&rl>.68)view.position.y*=.8;
}
