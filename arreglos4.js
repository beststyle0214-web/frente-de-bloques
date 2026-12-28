// ============================================================================
// Mundo vivo y extras de IA (arreglos4.js). Todo offline. Se puede quitar sin tocar el resto.
//   Hordas errantes, explosiones que atraen, voz de amigos que oyen los zombis,
//   fuego que se expande, sangre y huellas, puertas que se barricadean,
//   linterna con batería y sombras falsas, voz con tono y efecto de radio,
//   refugio con defensores, "te aprenden" el flanqueo y ahorro de IA si baja el FPS.
// ============================================================================
(function(){
const R=Math.random,now=()=>performance.now(),ZM=()=>mode==='zombis';
const live=()=>playing&&phase==='juego';
window.AIW={horda:0,fuego:0,sangre:0,huella:0,barri:0,voz:0,sombra:0,refu:0,flanco:0,lite:0};
const dec=[];        // manchas en el suelo (sangre y huellas)
const flat=(g,col,op)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-Math.PI/2;scene.add(m);return m};
const GC=new T.CircleGeometry(.55,10),GP=new T.PlaneGeometry(.11,.26);
function stain(x,z,y,kind,rot){if(dec.length>70){const o=dec.shift();scene.remove(o.m);o.m.material.dispose()}
 const m=kind==='b'?flat(GC,0x4a0a0a,.6):flat(GP,0x30261a,.45);m.position.set(x,floor(x,z,y+.4,.3,.2)+.03,z);if(kind==='b')m.scale.set(.6+R()*.8,.6+R()*.8,1);else m.rotation.z=rot;dec.push({m,t:kind==='b'?60:22,max:kind==='b'?60:22,op:kind==='b'?.6:.45})}
setInterval(()=>{for(let i=dec.length-1;i>=0;i--){const d=dec[i];d.t-=.2;d.m.material.opacity=Math.max(0,d.op*Math.min(1,d.t/(d.max*.4)));if(d.t<=0){scene.remove(d.m);d.m.material.dispose();dec.splice(i,1)}}},200);
// sangre al caer un zombi o un soldado
const odb=damageBot;damageBot=function(b,d,by,i){const was=!b.down,r=odb.apply(this,arguments);try{if(was&&b.down&&live()){stain(b.m.position.x,b.m.position.z,b.m.position.y,'b');AIW.sangre++}}catch(e){}return r};
// huellas del jugador (cada ~1 m)
let lx=0,lz=0,sd=1;setInterval(()=>{try{if(!live()||down)return;const d=Math.hypot(pos.x-lx,pos.z-lz);if(d>1&&d<4&&!vy&&py<=floor(pos.x,pos.z,py)+.1){sd=-sd;const c=Math.cos(yaw),s=Math.sin(yaw);stain(pos.x+c*.12*sd,pos.z-s*.12*sd,py,'h',yaw);AIW.huella++}if(d>1){lx=pos.x;lz=pos.z}}catch(e){}},100);

// ---------- fuego que se expande tras las explosiones ----------
const fires=[],FM=[0xff5a14,0xff9a1e,0xffd23c].map(c=>new T.MeshBasicMaterial({color:c,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false})),FG=new T.ConeGeometry(.28,1,6);
function fire(x,y,z,gen){if(fires.length>=8)return;const g=new T.Group();g.position.set(x,floor(x,z,y+.4,.3,.2),z);for(let k=0;k<3;k++){const m=new T.Mesh(FG,FM[k]);m.position.set((R()-.5)*.6,.4+k*.1,(R()-.5)*.6);g.add(m)}scene.add(g);fires.push({g,x,z,y:g.position.y,t:8,gen,sp:1.2+R()});AIW.fuego++}
const oex=explosion;explosion=function(c,type,own,mine,big){const r=oex.apply(this,arguments);try{if(type!=='flash'){noise(c.x,c.y,c.z,75,own?own.t:team);if(['frag','obus','impacto','proximidad','c4'].includes(type)&&R()<.7)fire(c.x,c.y,c.z,0)}}catch(e){}return r};
window.__fire=fire;window.__fires=fires;let ft=0;setInterval(()=>{try{ft+=.1;for(let i=fires.length-1;i>=0;i--){const f=fires[i];f.t-=.1;f.g.children.forEach((m,k)=>{m.scale.set(1,.7+R()*.9,1)});f.g.scale.setScalar(Math.max(.2,Math.min(1,f.t/2)));
  if(f.t<=0){scene.remove(f.g);fires.splice(i,1);continue}
  if(f.gen<3&&(f.sp-=.1)<=0&&fires.length<8){f.sp=1.6+R()*1.2;const a=R()*6.28,x=f.x+Math.cos(a)*2.2,z=f.z+Math.sin(a)*2.2;if(!blocked(x,z,f.y,1,.3,.2))fire(x,f.y,z,f.gen+1)}
  if(ft%.5<.1)for(const b of bots){if(b.down)continue;if(Math.hypot(b.m.position.x-f.x,b.m.position.z-f.z)<1.6&&Math.abs(b.m.position.y-f.y)<2)damageBot(b,6,'fire',0)}
  if(ft%.5<.1&&playing&&!down&&Math.hypot(pos.x-f.x,pos.z-f.z)<1.6&&Math.abs(pos.y-f.y)<2.2)hurt(5,'fire',{force:true})}}catch(e){}},100);

// ---------- puertas que se barricadean (agáchate junto a una puerta cerrada y úsala) ----------
{const ou=useDoor,os=setDoor;useDoor=function(d){if(duck&&!d.open&&!(d.bar>now())&&Math.hypot(d.x-pos.x,d.z-pos.z)<3.4){d.bar=now()+30000;say('Puerta barricadeada (30 s)');AIW.barri++;try{sound(.15,300,.5)}catch(e){}return}window.__pl=1;try{return ou.apply(this,arguments)}finally{window.__pl=0}};
 setDoor=function(d,open){if(open&&d.bar>now()){if(!window.__pl)return;d.bar=0;say('Rompes la barricada')}return os.apply(this,arguments)}}

// ---------- hordas errantes y voz de amigos que oyen los zombis ----------
setInterval(()=>{try{if(!live()||!ZM()||!isHost||!S.opt.zsense&&S.opt.zsense!==undefined)return;const a=R()*6.28,d=55+R()*45,x=pos.x+Math.cos(a)*d,z=pos.z+Math.sin(a)*d;noise(x,py,z,48,0);AIW.horda++}catch(e){}},40000);
let vc=null;const AN=new Map();
setInterval(()=>{try{if(!live()||!ZM()||S.opt.micsense===false)return;for(const [pid,p] of peers){if(!p.audio||!p.audio.srcObject)continue;let a=AN.get(pid);if(!a||a.s!==p.audio.srcObject){vc=vc||((typeof ac!=='undefined'&&ac)||new(window.AudioContext||window.webkitAudioContext)());const an=vc.createAnalyser();an.fftSize=256;try{vc.createMediaStreamSource(p.audio.srcObject).connect(an)}catch(e){continue}a={an,s:p.audio.srcObject,buf:new Uint8Array(128)};AN.set(pid,a)}
  a.an.getByteTimeDomainData(a.buf);let m=0;for(const v of a.buf)m=Math.max(m,Math.abs(v-128));m/=128;const o=others.get(pid);
  if(m>.18&&o&&o.m){noise(o.m.position.x,o.m.position.y,o.m.position.z,m>.5?60:m>.3?32:14,0);AIW.voz++}}}catch(e){}},500);

// ---------- linterna con batería y sombras que engañan ----------
let bat=100;const bd=document.createElement('div');bd.style.cssText='position:fixed;left:8px;top:122px;z-index:55;font:11px sans-serif;color:#ffe9a8;display:none;pointer-events:none';document.body.appendChild(bd);
const rr0=ren.render.bind(ren);let flk=0;
ren.render=function(s,c){if(s===scene&&c===cam&&live()){const night=flashlight.intensity>0;if(night){bat=Math.max(0,bat-.016/3);flashlight.intensity=bat<=0?0:bat<20?(R()<.35?.2:1.5):1.5;bd.style.display='block';bd.textContent=bat<=0?'🔦 Sin pilas':'🔦 '+(bat|0)+'%'}else{bat=Math.min(100,bat+.016/8);bd.style.display=bat<100&&flashlight.visible?'none':'none'}}else if(s===scene&&c===cam)bd.style.display='none';return rr0(s,c)};
window.pilas=()=>{bat=100};
const sh=new T.Mesh(new T.CylinderGeometry(.26,.3,1.75,8),new T.MeshBasicMaterial({color:0x000000,transparent:true,opacity:.85,depthWrite:false}));sh.visible=false;scene.add(sh);let shT=0,nxt=40+R()*40;
setInterval(()=>{try{if(!live()||down||!(flashlight.intensity>0)||!ZM()){sh.visible=false;return}
 if(sh.visible){shT-=.1;const dx=sh.position.x-pos.x,dz=sh.position.z-pos.z,ang=Math.abs(Math.atan2(-dx,-dz)-yaw+Math.PI*2)%(Math.PI*2);const look=Math.min(ang,Math.PI*2-ang)<.14;sh.material.opacity=Math.max(0,.85*Math.min(1,shT/.4));if(shT<=0||look)sh.visible=false;return}
 if((nxt-=.1)<=0){nxt=45+R()*60;const a=yaw+(R()<.5?-1:1)*(1+R()*.5),d=14+R()*8;sh.position.set(pos.x-Math.sin(a)*d,floor(pos.x-Math.sin(a)*d,pos.z-Math.cos(a)*d,py,.3,.2)+.9,pos.z-Math.cos(a)*d);sh.visible=true;shT=1.4;AIW.sombra++}}catch(e){}},100);

// ---------- voz con tono según la situación y efecto de radio ----------
if(window.speechSynthesis){const sp=speechSynthesis.speak.bind(speechSynthesis);let ac2=null;
 speechSynthesis.speak=function(u){try{const st=DIR&&DIR.stress||0,low=hp<35;if(low){u.pitch=Math.min(2,u.pitch*1.25);u.rate=Math.min(1.6,u.rate*1.2)}else if(st>.6){u.rate=Math.min(1.6,u.rate*1.15);u.volume=Math.min(1,u.volume*1.2)}else if(st<.2){u.rate*=.95}
  ac2=ac2||((typeof ac!=='undefined'&&ac)||new(window.AudioContext||window.webkitAudioContext)());const n=ac2.createBuffer(1,ac2.sampleRate*.12,ac2.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(R()*2-1)*.25*(1-i/d.length);const s=ac2.createBufferSource(),g=ac2.createGain(),f=ac2.createBiquadFilter();f.type='bandpass';f.frequency.value=1800;g.gain.value=.5*(u.volume||1);s.buffer=n;s.connect(f);f.connect(g);g.connect(ac2.destination);s.start()}catch(e){}return sp(u)}}

// ---------- refugio con defensores (opción en Opciones > bots) ----------
function refugio(){try{if(!S.opt.refu||!isHost||!['conquista','colina','domina','puntos'].includes(mode)||!zones||zones.length<2)return;const z=zones[1],def=bots.filter(b=>b.t!==team&&!isZ(b.t)&&!b.down);if(!def.length)return;if(!nav)buildFields();AIW.refu++;
 const pt=(i,n,r)=>({x:z.x+Math.cos(i/n*6.28)*r,y:z.y||0,z:z.z+Math.sin(i/n*6.28)*r});
 let turn=0;
 def.forEach((b,i)=>{const p=pt(i,def.length,10);b.ord={k:'ir',f:field([p]),x:p.x,z:p.z,hold:1,own:id,refu:1}});
 // trampas: cuatro minas alrededor del refugio
 for(let k=0;k<4;k++){const p=pt(k,4,6+R()*2);if(!blocked(p.x,p.z,p.y,1,.3,.2)){const d=[p.x,floor(p.x,p.z,p.y+.3,.3,.2),p.z,'mina',newUid(),def[0].t,def[0].id];plant(d,true);send({t:'mina',d})}}
 // turnos de guardia: cada 40 s cambia quién se queda quieto como centinela
 const iv=setInterval(()=>{if(!live()||!S.opt.refu){clearInterval(iv);return}turn=(turn+1)%3;def.forEach((b,i)=>{if(b.down||!b.ord||!b.ord.refu&&b.ord.k!=='quieto')return;if((i+turn)%3===0)b.ord={k:'quieto',refu:1};else{const p=pt(i,def.length,9+R()*3);b.ord={k:'ir',f:field([p]),x:p.x,z:p.z,hold:1,own:id,refu:1}}})},40000)}catch(e){console.error(e)}}
{const osp=setPhase;setPhase=function(p){const r=osp.apply(this,arguments);if(p==='juego')setTimeout(refugio,3500);return r}}
{const op=options;options=function(){op.apply(this,arguments);try{if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b)onoff(b,'Refugio: los enemigos defienden la zona B con minas y centinelas','refu')}}catch(e){}}}

// ---------- te aprenden: si siempre flanqueas por un lado, un compañero te cubre ese lado ----------
let px_=0,pz_=0,LS=0,LN=0,sideB=0;
setInterval(()=>{try{if(!live()||down){return}const dx=pos.x-px_,dz=pos.z-pz_;px_=pos.x;pz_=pos.z;const eng=bots.some(b=>b.t===team&&b.seen!=null&&!b.down);if(!eng||Math.hypot(dx,dz)>6)return;const lat=dx*Math.cos(yaw)-dz*Math.sin(yaw);if(Math.abs(lat)>1.2){LS+=Math.sign(lat);LN++;if(LN>40){LS*=.7;LN*=.7}}
 sideB=LN>=10&&Math.abs(LS)/LN>.6?Math.sign(LS):0;window.__flk=[LS,LN,sideB,isHost];
 if(sideB&&isHost&&!DM()){const b=bots.filter(b=>b.t===team&&!b.down&&!b.veh&&(!b.ord||b.ord.learn||b.ord.k==='seguir')).sort((a,c)=>a.m.position.distanceTo(cam.position)-c.m.position.distanceTo(cam.position))[0];
  if(b&&b.m.position.distanceTo(cam.position)<60){if(!nav)buildFields();const x=pos.x+Math.cos(yaw)*sideB*6-Math.sin(yaw)*3,z=pos.z-Math.sin(yaw)*sideB*6-Math.cos(yaw)*3;if(!(b.ord&&b.ord.learn))b._po=b.ord;b.ord={k:'ir',f:field([{x,y:py,z}]),x,z,hold:1,own:id,learn:1};AIW.flanco++;clearTimeout(b._lt);b._lt=setTimeout(()=>{if(b.ord&&b.ord.learn)b.ord=b._po||null},7000)}}}catch(e){}},1000);

// ---------- límite de rendimiento: si el FPS baja, la IA se pone en modo ahorro ----------
let fc=0,lw=0,t0=now();const tick=()=>{fc++;requestAnimationFrame(tick)};tick();
setInterval(()=>{const f=fc/((now()-t0)/1000);fc=0;t0=now();window.__fps=f;if(live()){if(f<22){if(++lw>=8&&!window.AILITE){window.AILITE=1;AIW.lite++;try{say('Rendimiento bajo: IA en modo ahorro')}catch(e){}}}else{lw=Math.max(0,lw-1);if(f>40&&window.AILITE&&lw===0)window.AILITE=0}}},1000);
const oAT=window.AITEST;window.AITEST=function(){const r=oAT?oAT():{};r.mundo={...AIW};r.fps=+(window.__fps||0).toFixed(1);r.memoriaMB=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null;r.modoAhorro=!!window.AILITE;return r};
})();

// ===== zombis y bots ya no se amontonan ni se quedan pegados =====
;(function(){
 if(typeof updateBots!=='function')return;
 const ou=updateBots;let fr=0;
 updateBots=function(dt){ou.apply(this,arguments);
  try{fr++;if(fr%2)return;const L=bots.filter(b=>!b.veh&&!b.down&&b.m.visible);const n=L.length;if(n<2)return;
   for(let i=0;i<n;i++){const a=L[i],pa=a.m.position;
    for(let j=i+1;j<n;j++){const b=L[j],pb=b.m.position;
     const R=(isZ(a.t)&&isZ(b.t))?1.05:.8;let dx=pa.x-pb.x,dz=pa.z-pb.z;const d2=dx*dx+dz*dz;if(d2>=R*R||Math.abs(pa.y-pb.y)>1.2)continue;
     let d=Math.sqrt(d2);if(d<.02){const q=Math.random()*6.283;dx=Math.cos(q)*.02;dz=Math.sin(q)*.02;d=.02}
     const push=(R-d)*.5,nx=dx/d,nz=dz/d,tx=-nz*push*.5*((a.id<b.id)?1:-1)*(1),tz=nx*push*.5*((a.id<b.id)?1:-1);   // empujón + deslizamiento lateral para que no se traben
     const k=Math.min(1,dt*30);   // suavizado
     move(pa,(nx*push+tx)*k,(nz*push+tz)*k,pa.y,1.5);move(pb,(-nx*push-tx)*k,(-nz*push-tz)*k,pb.y,1.5)}}
  }catch(e){}};
})();

// ===== la barra de ruido y la batería de la linterna ya no tapan el minimapa: van a su derecha =====
;(function(){
 setInterval(()=>{try{const m=document.getElementById('mapa');if(!m)return;const r=m.getBoundingClientRect();if(!r.width)return;
  const a=document.getElementById('alerta');if(a){a.style.left=(r.right+6)+'px';a.style.top=(r.top+r.height*.35)+'px';a.style.width='110px'}
  for(const e of document.body.children){if(e.tagName==='DIV'&&e.style&&e.style.cssText.indexOf('color: rgb(255, 233, 168)')>=0){e.style.left=(r.right+6)+'px';e.style.top=(r.top+r.height*.12)+'px'}}
 }catch(e){}},700);
})();
