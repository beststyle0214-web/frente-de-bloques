// Modos de juego, puntuación, experiencia, monedas Mole, zombis, minimapa y podio
const MODES={conquista:{n:'Conquista',d:'Dos equipos pelean por las zonas A, B y C.',time:720},dm:{n:'Todos contra todos',d:'Sin equipos. Gana quien llegue a 20 bajas.',time:480},domina:{n:'Dominación',d:'Una sola zona activa que cambia de sitio cada 60 s. El equipo que la domina suma puntos.',time:600},colina:{n:'Rey de la colina',d:'Solo cuenta la zona central B: el equipo que la domina suma puntos.',time:600},franco:{n:'Francotiradores',d:'Todos contra todos, solo con rifles de francotirador. Gana quien llegue a 15 bajas.',time:480},equipos:{n:'Combate por equipos',d:'Dos equipos, sin zonas. Gana el equipo que llegue primero a las bajas indicadas.',time:600},bandera:{n:'Capturar la bandera',d:'Roba la bandera enemiga y llévala a tu base. Tu bandera debe estar en casa para capturar.',time:600},zombis:{n:'Zombis',d:'Sobrevive hasta que se acabe el tiempo. Si un zombi te derriba, te conviertes.',time:240}};
const BOTNAMES=['Lince','Roca','Búho','Trueno','Zorro','Puma','Halcón','Toro','Cobra','Nube','Jaguar','Faro','Rayo','Lobo'];
const HILL=()=>mode==='colina'||mode==='domina',CQ=()=>mode==='conquista'||mode==='colina'||mode==='domina'||mode==='bandera'||mode==='equipos',ffOn=()=>!!(S.opt&&S.opt.ff)&&mode!=='zombis'&&!DM(),DM=()=>mode==='dm'||mode==='franco'||mode==='royale'||mode==='royaled'||mode==='royalec';
let mode=MODES[S.mode]?S.mode:'conquista',fillOn=S.fill!==false,tleft=0,infected=false,board=new Map(),result=null,streak=0,match={k:0,hs:0,xp:0},lastReward=null;
// ajustes de la partida (los manda quien dirige)
const DEFPTS={equipos:40,conquista:200,colina:100,domina:100,bandera:3,dm:20,franco:15},remote={pl:null};
const matchTime=m=>(S.mo.time[m]||MODES[m].time/60)*60,ptsLim=()=>isHost||remote.pl==null?(S.mo.pts[mode]||DEFPTS[mode]||0):remote.pl,botCount=()=>Math.max(0,Math.min(32,S.mo.bots??12));
const teamBots=t=>{const n=botCount(),share=.5+(t===0?1:-1)*S.mo.bal*.15;return Math.round(n*share)};
const enemy=(t,i,u,j)=>(window.ROYALE&&window.ROYALE.isD())?window.ROYALE.sq(i)!==window.ROYALE.sq(j):DM()?i!==j:t!==u;
const isZ=t=>mode==='zombis'&&t===1;
const make=(t,w,a,k,v)=>isZ(t)?zombie(v|0):soldier(t===1?1:0,guns[w]?w:0,a||{},k,v|0);
function entry(pid){let e=board.get(pid);if(!e){e={id:pid,n:'',k:0,d:0,hs:0,pts:0,t:0,cls:1,w:0,v:0};board.set(pid,e)}
 const b=bots.find(b=>b.id===pid),o=others.get(pid);if(pid===id)Object.assign(e,{n:myName,t:team,cls,w:mainW});else if(b)Object.assign(e,{n:b.name,t:b.t,cls:b.cls,w:botW(b),v:+b.id.slice(1)});else if(o)Object.assign(e,{n:people.get(pid)?.name||'Jugador '+pid,t:o.t,cls:o.cls??1,w:o.w??0,v:pid});return e}
// solo lo ejecuta quien dirige la partida
function record(by,victim,i={}){if(!playing)return;entry(victim).d++;if(by==null||by===victim)return;const k=entry(by);k.k++;k.pts+=100+(i.hs?50:0)+(i.st?75:0)+(i.far?50:0)+(i.mel?25:0);if(i.hs)k.hs++;if(DM()&&k.k>=ptsLim())finish()}
function gain(xp,w){S.stats.xp+=xp;match.xp+=xp;if(w!==undefined)S.wxp[w]=(S.wxp[w]||0)+xp;S.cxp[cls]=(S.cxp[cls]||0)+xp;save()}
const weaponLevel=i=>1+Math.floor(Math.sqrt((S.wxp[i]||0)/250)),classLevel=i=>1+Math.floor(Math.sqrt((S.cxp[i]||0)/400));
function kill(i={}){S.stats.kills++;match.k++;streak++;let xp=100;const t=[mode==='zombis'&&!isZ(team)?'Zombi abatido':'Enemigo abatido'];const add=(n,v)=>{xp+=v;t.push(n)};
 if(i.hs){add('Tiro a la cabeza',50);match.hs++;S.stats.headshots=(S.stats.headshots||0)+1}if(i.st)add('Sigilo',75);if(i.far)add('Larga distancia',50);if(i.mel)add('Cuerpo a cuerpo',25);if(streak%3===0)add('Racha de '+streak,60);
 gain(xp,i.w);say(t.join(' · ')+'  +'+xp+' XP')}
function resetPersonal(){match={k:0,hs:0,xp:0};streak=0;lastReward=null}
function newMatch(){[...bots].forEach(removeBot);score[0]=score[1]=0;for(const z of zones){z.p=0;z.o=-1}board.clear();result=null;infected=false;if(mode==='bandera')ctfInit();rollSky();tleft=matchTime(mode);paint();
 if(mode==='zombis'&&!people.size)fillOn=true;
 if(phase==='juego'){clearField();begin()}else setPhase('juego');
 if(mode==='zombis'&&fillOn)for(let i=0;i<botCount();i++)addBot(0,[1,2,3,4,5,0][i%6]);else for(let i=0;i<botCount()+2;i++)fillBots();
 send({t:'nueva'});entry(id)}
function fillBots(){if(mode==='zombis')return;const humans=t=>(team===t?1:0)+[...people.values()].filter(p=>p.team===t).length;
 if(DM()){const want=fillOn?botCount():0;if(bots.length<want)addBot(bots.length%2,[1,2,3,5,0,4][bots.length%6]);else if(bots.length>want)removeBot(bots[bots.length-1]);return}
 for(const t of[0,1]){const mine=bots.filter(b=>b.t===t),want=fillOn?teamBots(t):0;if(mine.length<want){const have=mine.map(b=>b.cls);addBot(t,[2,0,3,1,5,4].find(c=>!have.includes(c))??1)}else if(mine.length>want)removeBot(mine[mine.length-1])}}
function infectBot(b){const p=b.m.position.clone(),r=b.m.rotation.y;dropSoldier(b.m);b.t=1;b.m=zombie(+b.id.slice(1));shadowOne(b.m);b.m.position.set(p.x,floor(p.x,p.z,p.y+.3),p.z);b.m.rotation.y=r;b.down=0;b.hp=150;b.seen=null}
function startOutbreak(){infected=true;const hs=[id,...people.keys()],bs=bots.filter(b=>b.t===0);let n=Math.max(1,Math.round((hs.length+bs.length)/5));
 while(n>0&&bs.length){const b=bs.splice(Math.random()*bs.length|0,1)[0];infectBot(b);b.m.position.copy(spawn(1));n--}
 if(n>0&&!bots.length){const h=hs[Math.random()*hs.length|0];if(h===id)becomeZombie();else send({t:'infectado',to:h})}
 say('¡Han aparecido los zombis!');send({t:'aviso',x:'¡Han aparecido los zombis!'})}
function becomeZombie(){team=1;respawn(spawn(1));say('¡Eres un zombi! Caza a los supervivientes')}
function updateMatch(dt){tleft-=dt;fillT-=dt;if(fillT<=0){fillT=1;fillBots()}
 const all=everyone();
 if(CQ()){const alive=all.filter(a=>!a.down);for(const z of zones){if(mode==='bandera'||mode==='equipos'||(HILL()&&z!==zones[1]))continue;const here=alive.filter(a=>Math.hypot(a.p.x-z.x,a.p.z-z.z)<7),n=here.filter(a=>a.t===0).length-here.filter(a=>a.t===1).length;
   if(n){const was=z.o;z.p=Math.max(-1,Math.min(1,z.p+Math.sign(n)*Math.min(3,Math.abs(n))*dt/8));if(z.p===1)z.o=0;else if(z.p===-1)z.o=1;else if((z.o===0&&z.p<=0)||(z.o===1&&z.p>=0))z.o=-1;if(z.o>=0&&z.o!==was)for(const a of here)if(a.t===z.o)entry(a.id).pts+=60}}
  if(mode==='bandera')ctfUpdate(dt,all);paint();pointT+=dt;if(pointT>=2){pointT-=2;if(mode!=='equipos')for(const z of zones)if(z.o>=0&&(!HILL()||z===zones[1]))score[z.o]+=HILL()?2:1}
  if(score.some(s=>s>=ptsLim())||tleft<=0)finish()}
 else if(mode==='zombis'){if(!infected&&tleft<=matchTime('zombis')-12)startOutbreak();const left=all.filter(a=>a.t===0).length;score[0]=left;score[1]=all.length-left;if(infected&&(!left||tleft<=0))finish()}
 else if(tleft<=0)finish()}
function finish(){if(!playing||!isHost)return;const all=everyone();for(const a of all){const e=entry(a.id);if(mode==='zombis'&&a.t===0)e.pts+=500}
 const list=[...board.values()].sort((a,b)=>b.pts-a.pts||b.k-a.k||a.d-b.d);
 let w;if(CQ())w=score[0]>=score[1]?0:1;else if(mode==='zombis')w=all.some(a=>a.t===0)?0:1;else w=[...list].sort((a,b)=>b.k-a.k||b.pts-a.pts)[0]?.id;
 result={w,top:list.slice(0,3).map(e=>({...e})),all:list.map(e=>e.id),name:list.find(e=>e.id===w)?.n||'',rows:list.map(e=>({id:e.id,n:e.n,t:e.t,cls:e.cls,k:e.k,d:e.d,hs:e.hs,pts:Math.round(e.pts),a:e.a|0,dmg:Math.round(e.dmg||0)}))};winner=w;setPhase('fin');send(world())}
function reward(){if(lastReward||!result)return;S.cards=(S.cards||0)+1;const won=DM()?((window.ROYALE&&window.ROYALE.isD())?window.ROYALE.sq(result.w)===window.ROYALE.sq(id):result.w===id):result.w===team,rank=result.top.findIndex(e=>e.id===id);
 const mole=15+match.k*2+(won?45:10)+(rank>=0&&result.top[rank].pts>0?[50,35,20][rank]:0),xp=won?300:150;S.coins+=mole;S.stats.matches++;if(won)S.stats.wins++;gain(xp);
 lastReward={mole,xp:match.xp,won};S.history.unshift({f:new Date().toLocaleDateString('es'),m:mode,k:match.k,hs:match.hs,xp:match.xp,mole,g:won?1:0});S.history.length=Math.min(30,S.history.length);save()}
// ---------- zombis: civiles de pocos polígonos, cada uno distinto ----------
const ZSKIN=[0x8fa07a,0xa3a695,0x7e9071,0x9c9a8c],ZLOOK=[
 {n:'obrero',shirt:0x6a7078,pants:0x40506a,hat:0xf2c21a,vest:0xd7e832},{n:'oficinista',shirt:0x2e3138,pants:0x26282e,tie:0x2f8f8a},{n:'policía',shirt:0x2c4a78,pants:0x1f2c44,cap:0x1f2c55},
 {n:'deportista',shirt:0xe8891f,pants:0xe8e6e0,helmet:0xd8761a,num:1},{n:'turista',shirt:0xe7a238,pants:0x9a8460,brim:0xb59a6a},{n:'protección',shirt:0xe3c619,pants:0xe3c619,hood:0xe3c619},
 {n:'punk',shirt:0x25262a,pants:0x3a4560,mohawk:0xd43a2a},{n:'enfermera',shirt:0xe9ecee,pants:0x9fd0d6,hair:0xd8b568,bun:1},{n:'leñador',shirt:0x7fae4e,pants:0xb08a58,beard:0xc07a2e,hair:0xc07a2e},{n:'marinero',shirt:0xe6e4dc,pants:0x35476a,stripes:0x2d333f,hair:0x30241c}];
function zombie(v){const g=new T.Group();g.rotation.order='YXZ';const L=ZLOOK[v%ZLOOK.length],skin=ZSKIN[v%4],blood=0x9a1410,shoe=0x2a2624,black=0x141414;let s=v*97+13;const r=()=>(s=s*16807%2147483647)/2147483647;
 const splat=(list,n,x,y,z,w,h)=>{for(let i=0;i<n;i++)list.push(['b',.03+r()*.07,.03+r()*.1,.012,x+(r()-.5)*w,y+(r()-.5)*h,z,blood,0,0,r()*3])};
 const B=[['s',.18,.24,[0,.94,0],[0,1.3,0],L.shirt],['s',.24,.19,[0,1.3,0],[0,1.54,0],L.shirt],['c',.07,.12,0,1.58,0,skin,0],['b',.4,.08,.3,0,.97,0,L.pants]];
 if(L.vest)B.push(['b',.42,.36,.42,0,1.27,0,L.vest],['b',.43,.05,.43,0,1.2,0,0xdddddd]);if(L.tie)B.push(['b',.16,.34,.02,0,1.36,-.215,0xe8e8e8],['b',.06,.34,.025,0,1.32,-.23,L.tie]);if(L.stripes)for(let y=1.08;y<1.5;y+=.11)B.push(['b',.45,.04,.43,0,y,0,L.stripes]);if(L.num)B.push(['b',.04,.16,.02,-.05,1.33,-.235,0xffffff],['b',.1,.16,.02,.07,1.33,-.235,0xffffff],['b',.62,.11,.28,0,1.5,0,L.shirt]);
 const armParts=[];
 for(const sx of[-1,1]){const A=[],sh=[sx*.26,1.45,0],el=[sx*(.3+r()*.08),1.33+r()*.1,-.28],hd=[sx*.2,1.33+r()*.18,-.62];
  A.push(['d',.095,...sh,L.shirt],['s',.085,.065,sh,el,L.shirt],['s',.062,.042,el,hd,skin],['d',.06,...hd,skin,1,.8,1.2]);for(let k=-1;k<2;k++)B.push(['b',.018,.018,.07,hd[0]+k*.028,hd[1]-.01,hd[2]-.07,skin,.3]);splat(A,2,hd[0],hd[1],hd[2]-.04,.08,.06);armParts.push({pivot:sh,mesh:merged(A)})}
 splat(B,7,0,1.28,-.236,.34,.4);splat(B,3,0,1.3,.236,.3,.4);const body=merged(B);body.name='cuerpo';
 const H=[['d',.16,0,1.76,0,skin,.95,1.14,1],['b',.2,.1,.13,0,1.66,-.06,skin,.15],['b',.12,.06,.03,0,1.668,-.145,0x2a0606],['b',.1,.018,.02,0,1.7,-.158,0xd9d2b8],['b',.15,.05,.02,0,1.63,-.135,blood],['b',.03,.07,.05,0,1.745,-.165,skin],
  ['b',.05,.032,.012,-.06,1.785,-.152,0xf0f0e6],['b',.05,.032,.012,.06,1.785,-.152,0xf0f0e6],['b',.07,.018,.02,-.065,1.815,-.15,black,0,0,-.3],['b',.07,.018,.02,.065,1.815,-.15,black,0,0,.3]];
 splat(H,4,0,1.73,-.16,.2,.18);if(L.hair||(!L.hat&&!L.helmet&&!L.hood&&!L.cap&&!L.mohawk))H.push(['d',.165,0,1.86,.03,L.hair||0x2b211a,1,.62,1.02]);if(L.bun)H.push(['d',.09,0,1.84,.19,L.hair],['b',.18,.05,.2,0,1.95,0,0xf4f4f4]);
 if(L.beard)H.push(['d',.1,0,1.62,-.07,L.beard,1.2,.8,.8]);if(L.hat)H.push(['d',.19,0,1.88,0,L.hat,1,.68,1],['b',.4,.03,.42,0,1.85,-.02,L.hat]);if(L.cap)H.push(['d',.17,0,1.88,0,L.cap,1,.55,1],['b',.22,.03,.14,0,1.87,-.19,black],['b',.05,.05,.02,0,1.91,-.165,0xe0b83a]);
 if(L.brim)H.push(['c',.28,.025,0,1.88,0,L.brim,0],['c',.15,.13,0,1.94,0,L.brim,0]);if(L.helmet){H.push(['d',.2,0,1.82,.03,L.helmet,1,1,1.05],['b',.06,.03,.4,0,2.01,.03,0xffffff]);for(const y of[1.65,1.71])H.push(['b',.26,.016,.016,0,y,-.2,0x777777]);H.push(['b',.016,.09,.016,0,1.68,-.2,0x777777])}
 if(L.hood)H.push(['d',.215,0,1.8,.05,L.hood,1,1.1,1],['b',.27,.2,.02,0,1.76,-.19,0x77b8c8]);if(L.mohawk)for(let i=0;i<6;i++)H.push(['b',.03,.17-Math.abs(i-2)*.015,.05,0,1.98-Math.abs(i-2.5)*.02,-.1+i*.05,L.mohawk,(i-2.5)*.25]);
 if(L.hood){H.splice(6,4);H.push(['b',.05,.035,.012,-.06,1.785,-.215,0xf0f0e6],['b',.05,.035,.012,.06,1.785,-.215,0xf0f0e6],['b',.12,.04,.012,0,1.69,-.215,blood])}
 const head=merged(H);head.name='cabeza';
 const leg=(sx,k,a,t)=>{const l=[['s',.115,.085,[sx*.11,0,0],k,L.pants],['d',.088,...k,L.pants],['s',.085,.062,k,a,L.pants],['b',.14,.1,.26,t[0],t[1],t[2],shoe]];splat(l,3,k[0],k[1],k[2]-.095,.13,.4);return l};
 const legs=[-1,1].map(sx=>{const knee=[sx*.13,-.43,-.02],L=leg(sx,knee,[sx*.14,-.84,.01],[sx*.14,-.89,-.05]);return{x:sx*.11,knee,thigh:merged(L.slice(0,1)),shin:merged(L.slice(1))}});
 const w=100+(v%4),gun=gunModel(w);gun.name='arma';
 g.userData={w:'z',team:1,k:-1,v};skeleton(g,{body,head,gun:null,legs,arms:armParts});gun.position.set(.2-.26,1.4-1.45,-.66);g.userData.arms[1].add(gun);shadowOne(g);scene.add(g);return g}
// ---------- minimapa: foto aérea inclinada del mapa ----------
const mini=document.createElement('canvas');mini.id='mapa';mini.className='hud';mini.width=mini.height=220;document.body.append(mini);
const MAPH=WH+4,SEEN=42,topCam=new T.OrthographicCamera(-1,1,1,-1,1,600),topImg=document.createElement('canvas');topImg.width=topImg.height=1024;
// foto aérea del mapa (se toma una vez); en pantalla solo se ve un trozo alrededor del jugador, girando con él
function shootMap(){Object.assign(topCam,{left:-MAPH,right:MAPH,top:MAPH,bottom:-MAPH});topCam.position.set(0,300,0);topCam.up.set(0,0,-1);topCam.lookAt(0,0,0);topCam.updateProjectionMatrix();topCam.updateMatrixWorld();
 const hidden=scene.children.filter(o=>o.visible&&(o.userData.legs||o.userData.veh||o===cam)),fog=scene.fog,bg=scene.background.clone(),sz=ren.getSize(new T.Vector2()),pr=ren.getPixelRatio();setSky(false,0);hidden.forEach(o=>o.visible=false);scene.fog=null;
 ren.setPixelRatio(1);ren.setSize(1024,1024,false);ren.render(scene,topCam);topImg.getContext('2d').drawImage(ren.domElement,0,0,1024,1024,0,0,1024,1024);
 ren.setPixelRatio(pr);ren.setSize(sz.x,sz.y);hidden.forEach(o=>o.visible=true);scene.fog=fog;setSky(night,storm);scene.background.copy(bg)}
let mapCX=0,mapCZ=0,mapRot=0;const mapScale=110/SEEN;
function mapPoint(x,y,z){const dx=x-mapCX,dz=z-mapCZ,c=Math.cos(mapRot),s=Math.sin(mapRot);return[110+(dx*c-dz*s)*mapScale,110+(dx*s+dz*c)*mapScale]}
function drawMap(){const c=mini.getContext('2d');c.clearRect(0,0,220,220);mapCX=pos.x;mapCZ=pos.z;mapRot=yaw;const now=performance.now();
 c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();c.fillStyle='#c8a974';c.fillRect(0,0,220,220);
 c.translate(110,110);c.rotate(mapRot);c.scale(mapScale,mapScale);c.translate(-mapCX,-mapCZ);const k=1024/(2*MAPH);c.drawImage(topImg,-MAPH,-MAPH,2*MAPH,2*MAPH);c.restore();
 const edge=(x,y,r)=>{const dx=x-110,dy=y-110,l=Math.hypot(dx,dy);return l>r?[110+dx/l*r,110+dy/l*r,true]:[x,y,false]};
 if(mode==='bandera')for(const f of FL){const[x0,y0]=mapPoint(f.pos.x,1,f.pos.z),[x,y]=edge(x0,y0,98);c.fillStyle=f.t?'#ff5a40':'#4a86ff';c.font='bold 20px sans-serif';c.textAlign='center';c.strokeStyle='#000';c.lineWidth=3;c.strokeText('⚑',x,y+7);c.fillText('⚑',x,y+7)}
 if(CQ()&&mode!=='bandera'&&mode!=='equipos')for(const z of zones){const[x0,y0]=mapPoint(z.x,1,z.z),[x,y]=edge(x0,y0,98);c.fillStyle=z.o<0?'#fff':z.o?'#ff5a40':'#4a86ff';c.font='bold 17px sans-serif';c.textAlign='center';c.strokeStyle='#000';c.lineWidth=3;c.strokeText(z.n,x,y+6);c.fillText(z.n,x,y+6)}
 const dot=(p,col,alpha)=>{const[x,y]=mapPoint(p.x,p.y+1,p.z);if(Math.hypot(x-110,y-110)>104)return;c.globalAlpha=alpha;c.fillStyle=col;c.beginPath();c.arc(x,y,5,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=1.5;c.stroke();c.globalAlpha=1};
 for(const v of vehs){if(v.hp<=0)continue;const[x,y]=mapPoint(v.x,v.y+1,v.z),own=v.seats.every(o=>o===null)?'#ddd':!DM()&&v.tm===team?'#4a9bff':null;if(own&&Math.hypot(x-110,y-110)<102){c.fillStyle=own;c.fillRect(x-4,y-4,8,8);c.strokeStyle='#000';c.lineWidth=1;c.strokeRect(x-4,y-4,8,8)}}
 for(const o of[...bots,...others.values()]){if(o.down)continue;if(!enemy(team,id,o.t,o.id))dot(o.m.position,mode==='zombis'&&team?'#8be04a':'#4a9bff',1);else{const age=now-(o.shot||-1e9);if(age<3000)dot(o.m.position,'#ff3020',Math.min(1,(3000-age)/1200))}}
 c.save();c.translate(110,110);c.fillStyle='#ffe23c';c.strokeStyle='#000';c.lineWidth=2;c.beginPath();c.moveTo(0,-11);c.lineTo(7,7);c.lineTo(0,3);c.lineTo(-7,7);c.closePath();c.stroke();c.fill();c.restore();
 c.strokeStyle='#fffc';c.lineWidth=3;c.beginPath();c.arc(110,110,108,0,7);c.stroke()}
