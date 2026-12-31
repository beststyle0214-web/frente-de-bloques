// Arreglos 2: granadas con temporizador, mira roja, arma cuerpo a cuerpo en el HUD, zonas que se llenan,
// botones de asiento y torreta en vehículos y ajustes de movimiento
(function(){
const $$=id=>document.getElementById(id);
const css=document.createElement('style');
css.textContent=`
#mira.enem{color:#ff2a2a!important}#mira.enem::after{color:#ff2a2a!important}
#mira.enem::before{background:#ff2a2a!important;box-shadow:calc(var(--r)*-9) 0 0 -1px #ff2a2a,calc(var(--r)*9) 0 0 -1px #ff2a2a,0 calc(var(--r)*-9) 0 -1px #ff2a2a,0 calc(var(--r)*9) 0 -1px #ff2a2a!important}
#hd .mele{position:absolute;left:calc(var(--r)*566);bottom:calc(var(--r)*34);width:calc(var(--r)*84);height:calc(var(--r)*54);transform:skewX(-8deg);background:linear-gradient(#262b30aa,#14171aaa);border:2px solid #7c848c88;pointer-events:auto;display:flex;align-items:center;justify-content:center}
#hd .mele.on{border-color:#ffd54a;background:linear-gradient(#4a4020cc,#241f0eaa)}#hd .mele img{max-width:80%;max-height:80%;object-fit:contain;filter:brightness(1.7);transform:skewX(8deg)}
#hd .zr{display:flex;justify-content:center;gap:calc(var(--r)*14);margin-top:calc(var(--r)*10)}
#hd .zr span{width:calc(var(--r)*52);height:calc(var(--r)*52);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:calc(var(--r)*28);color:#fff;border:2px solid #fff;text-shadow:0 0 4px #000;box-sizing:border-box}
#vAsi,#vTor,#lanSel{position:fixed;z-index:6;display:none;align-items:center;justify-content:center;border-radius:50%;border:2px solid #fff8;background:#1c2a1ccc;color:#fff;font-weight:700;text-align:center;line-height:1.05}
#vAsi,#vTor{width:calc(var(--r)*96);height:calc(var(--r)*96);font-size:calc(var(--r)*21);left:calc(var(--r)*1290)}
#vAsi{top:calc(var(--r)*220)}#vTor{top:calc(var(--r)*330)}
#lanSel{width:calc(var(--r)*46);height:calc(var(--r)*46);font-size:calc(var(--r)*28)}body.jugando #lanSel.v{display:flex}
body.envehiculo #vAsi.v,body.envehiculo #vTor.v{display:flex}
`;
document.head.appendChild(css);
const ok=()=>typeof playing!=='undefined'&&playing&&!(typeof editing!=='undefined'&&editing);

// ---------- granadas: mantén para sostener, suelta para lanzar ----------
const FUSE={frag:3.4,flash:2.6};
const tg0=throwG;throwG=function(g,mine){const n=flying.length;tg0.apply(this,arguments);if(g[11]!==undefined&&flying.length>n)flying[flying.length-1].t=g[11]};
let cook=null,lzDown=false;
function launchNade(type,held){
 if(down||!playing||isZ(team)||mine_())return;
 if(nades<1){say('Sin granadas');return}
 nades--;
 const pw=Math.min(1,held/.9),sp=(type==='impacto'?17:14)+12*pw;
 const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(sp);
 const rem=FUSE[type]?Math.max(.3,FUSE[type]-held):undefined;
 const g=[pos.x,py+eyeH-.1,pos.z,d.x,d.y+(type==='impacto'?3:4),d.z,type,newUid(),team,id,cls===4?1:0];
 if(rem!==undefined)g.push(rem);
 throwG(g,true);send({t:'granada',g})}
function inHand(type){
 cook=null;if(nades<1)return;nades--;
 const c=new T.Vector3(pos.x,py+1.2,pos.z);
 say(type==='flash'?'¡Te explotó la cegadora en la mano!':'¡La granada te explotó en la mano!');
 explosion(c,type,{id,t:team},true);send({t:'boom',k:type,x:c.x,y:c.y,z:c.z})}
const lz=$$('lanzar');
if(lz){
 lz.addEventListener('pointerdown',e=>{
  if(!ok()||down||isZ(team)||mine_())return;lzDown=true;
  const it=curL();if(it[5]!=='nade'){return}
  S.cos.nade=it[4];if(nades<1){say('Sin granadas');lzDown=false;return}
  cook={t0:performance.now(),type:NADES[it[4]].k};try{lz.setPointerCapture(e.pointerId)}catch(_){}});
 const rel=()=>{const was=lzDown;lzDown=false;
  if(cook){const c=cook;cook=null;launchNade(c.type,(performance.now()-c.t0)/1000);return}
  if(was&&ok()&&!down&&!isZ(team)&&!mine_()){const it=curL();if(it[5]==='boom'){S.cos.boom=it[4];$$('explosivo').onpointerdown()}}};
 lz.addEventListener('pointerup',rel);
 lz.addEventListener('pointercancel',()=>{cook=null;lzDown=false});
 // selector de lanzable (granadas equipadas y explosivos)
 const sel=document.createElement('button');sel.id='lanSel';sel.textContent='⇄';document.body.appendChild(sel);
 sel.onpointerdown=e=>{e.stopPropagation();if(ok())window.openLan&&window.openLan()};
 setInterval(()=>{const show=ok()&&!isZ(team)&&!mine_()&&!lz.classList.contains('oculto');sel.classList.toggle('v',show);if(show){const r=lz.getBoundingClientRect();sel.style.left=(r.right-sel.offsetWidth*.7)+'px';sel.style.top=(r.top-sel.offsetHeight*.3)+'px'}},400);
}
setInterval(()=>{if(!cook)return;if(!ok()||down){cook=null;return}
 const held=(performance.now()-cook.t0)/1000,f=FUSE[cook.type];
 if(f){if(held>=f){inHand(cook.type);return}say('Granada · '+Math.max(0,f-held).toFixed(1)+' s (suelta para lanzar)')}
 else say('Suelta para lanzar')},100);

// ---------- mira roja sobre enemigos ----------
const mira=$$('mira'),rc=new THREE.Raycaster();
setInterval(()=>{if(!mira)return;let red=false;
 try{if(ok()&&!down&&!mine_()){const d=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion);rc.set(cam.position,d);rc.far=160;
  const tg=[...bots,...others.values()].filter(o=>enemy(team,id,o.t,o.id)&&!o.down&&o.m&&o.m.visible);
  if(tg.length){scene.updateMatrixWorld();const h=rc.intersectObjects(tg.map(o=>o.m),true).find(h=>h.object.visible);if(h){const wd=wallDist(cam.position,d,h.distance+1);red=wd>=h.distance-.4}}}}catch(e){}
 mira.classList.toggle('enem',red)},90);

// ---------- movimiento con arma cuerpo a cuerpo un poco más rápido ----------
try{for(let i=100;i<110;i++)if(guns[i])guns[i].mob=1.22}catch(e){}

// ---------- HUD: arma cuerpo a cuerpo y zonas que se llenan ----------
(function(){const hd=$$('hd');if(!hd)return;
 const ml=document.createElement('div');ml.className='mele';ml.innerHTML='<img alt="">';(hd.querySelector('.ps')||hd).parentNode.appendChild(ml);
 ml.addEventListener('pointerdown',e=>{if(!ok()||down)return;e.stopPropagation();if(gi===meleeW)useSlot(mainW);else useSlot(meleeW)});
 let last='';
 const tc=hd.querySelector('.tc'),zr=document.createElement('div');zr.className='zr';if(tc)tc.appendChild(zr);
 setInterval(()=>{if(!playing)return;
  try{const s=typeof meleeW==='number'?thumb(meleeW,{}):'';ml.style.display=isZ(team)?'none':'flex';ml.classList.toggle('on',gi===meleeW);if(s&&s!==last){last=s;ml.querySelector('img').src=s}}catch(e){}
  try{let h='';
   if(CQ()&&mode!=='equipos'){
    if(mode==='bandera')h=FL.map(f=>`<span style="background:${f.t?'#c9462f':'#2f62c9'};${f.c!=null?'box-shadow:0 0 10px #fff':''}">${f.c!=null?'!':f.pos.distanceTo(f.home)<.6?'B':'↺'}</span>`).join('');
    else h=zones.filter(q=>!HILL()||q===zones[1]).map(q=>`<span style="background:conic-gradient(${q.p>0?'#2f62c9':'#c9462f'} ${Math.abs(q.p)*100}%,#000a 0);${q.o>=0?'box-shadow:0 0 12px '+(q.o?'#ff6a50':'#5a90ff'):''}">${q.n}</span>`).join('')}
   if(zr.dataset.h!==h){zr.dataset.h=h;zr.innerHTML=h}}catch(e){}},150);
})();

// ---------- vehículos: cambiar de asiento e ir a la torreta ----------
const bA=document.createElement('button'),bT=document.createElement('button');
bA.id='vAsi';bA.innerHTML='🔄<br>Asiento';bT.id='vTor';bT.innerHTML='🎯<br>Torreta';document.body.append(bA,bT);
let goSeat=null;
function seatLoop(){if(!goSeat)return;const m=mine_();if(!m||goSeat.n--<=0||m.s===goSeat.to){goSeat=null;return}askSeat(0,true);setTimeout(seatLoop,260)}
bA.onpointerdown=e=>{e.stopPropagation();if(mine_())askSeat(0,true)};
bT.onpointerdown=e=>{e.stopPropagation();const m=mine_();if(!m)return;const to=m.t.gun?1:0;if(m.s===to){say('Ya estás en el puesto de tiro');return}goSeat={to,n:m.t.seats.length};seatLoop()};
setInterval(()=>{const m=typeof mine_==='function'?mine_():null;const multi=!!m&&m.t.seats.length>1&&!down;bA.classList.toggle('v',multi);bT.classList.toggle('v',multi&&!!m.t.gun)},300);

// ---------- cámara al empezar ----------
try{if(S.opt.third===undefined)S.opt.third=false}catch(e){}

// ---------- retratos de los soldados nuevos para menús e inventario ----------
(function(){
let R=null,sc=null,cm=null;const cache={};
const st=document.createElement('style');st.textContent='#mp .perfil .av,#mp .esc .yo,#previa .pf .av,#vic .pl .av{overflow:hidden}#previa .cl button img{width:40px;height:40px;object-fit:cover;border-radius:50%;flex:none;background:#1b2630}';document.head.appendChild(st);
window.portrait=function(k,team,variant){
 const key=k+'|'+team+'|'+variant;if(cache[key])return cache[key];
 let m=null;
 try{
  if(!R){R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(160,160,false);R.setClearColor(0,0);sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x667788,1.7));const dl=new THREE.DirectionalLight(0xffffff,1.1);dl.position.set(-1.5,2,-3);sc.add(dl);cm=new THREE.PerspectiveCamera(22,1,.1,20)}
  m=soldier(team,0,{},k,variant);scene.remove(m);
  if(!m.userData.rig){dropSoldier(m);return null}
  sc.add(m);m.rotation.y=.35;const t=performance.now();for(let i=0;i<3;i++)joints(m,1,t+i*16,0);
  if(m.userData.gunMesh)m.userData.gunMesh.visible=false;
  m.updateMatrixWorld(true);
  cm.position.set(.15,1.55,-1.45);cm.lookAt(0,1.5,0);R.render(sc,cm);
  const u=R.domElement.toDataURL('image/png');cache[key]=u;return u}
 catch(e){return null}
 finally{if(m){sc&&sc.remove(m);try{dropSoldier(m)}catch(_){}}}};
window.PI=(k,t,v,fb)=>{try{const u=portrait(k,t||0,v||1+k);if(u)return '<img alt="" src="'+u+'" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">'}catch(e){}return fb||''};
setTimeout(()=>{window.PIOK=1},2500);
})();

// ---------- ahorro automático en teléfonos de 4 GB o menos ----------
try{if(!S.autoLow&&navigator.deviceMemory&&navigator.deviceMemory<=4){S.autoLow=1;S.opt.quality='baja';if(S.mo&&S.mo.bots===undefined)S.mo.bots=8;save();applyOpt()}}catch(e){}

// rotor del helicóptero del menú
setInterval(()=>{try{if(typeof stage==='undefined')return;for(const m of stage){const u=m.userData;if(u&&u.heli){if(u.rotor)u.rotor.rotation.y+=.6;if(u.tail)u.tail.rotation.x+=.6}}}catch(e){}},50);

// ---------- miniatura de vehículos para el inventario ----------
(function(){let R=null,sc=null,cm=null;const cache={};
window.vehThumb=function(type){if(cache[type])return cache[type];let vm=null;
 try{if(!R){R=new THREE.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});R.setSize(220,130,false);R.setClearColor(0,0);sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x667788,1.7));const dl=new THREE.DirectionalLight(0xffffff,1.1);dl.position.set(-2,3,-3);sc.add(dl);cm=new THREE.PerspectiveCamera(30,220/130,.1,80)}
  vm=vehicleModel(type,0);const g=vm.g;scene.remove(g);sc.add(g);g.position.set(0,0,0);g.rotation.set(0,2.4,0);g.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),d=Math.max(sz.x,sz.y*1.3,sz.z)*1.55+2;
  cm.position.set(c.x+d*.55,c.y+d*.35,c.z+d*.8);cm.lookAt(c);R.render(sc,cm);const u=R.domElement.toDataURL('image/png');cache[type]=u;sc.remove(g);
  try{vm.g.traverse(o=>{if(o.geometry)o.geometry.dispose()})}catch(_){}return u}
 catch(e){try{if(vm&&vm.g){sc&&sc.remove(vm.g);scene.remove(vm.g)}}catch(_){}return null}};
})();

// ---------- Eventos, temporada y clan ----------
(function(){
const st=document.createElement('style');st.textContent=`
#evt{position:fixed;inset:0;z-index:9;display:none;color:#fff;font-family:var(--tit);background:radial-gradient(120% 90% at 50% 0,#1d2a36,#0a0f14 70%);text-align:left}
#evt *{box-sizing:border-box}
#evt .cab{height:min(15vh,58px);display:flex;align-items:center;gap:10px;padding:0 10px;border-bottom:1px solid var(--lin);background:#0008}
#evt .cab button{height:38px;padding:0 14px;border:2px solid var(--am);background:none;color:var(--am);font-weight:700;border-radius:3px}
#evt .cab h2{margin:0;font-size:clamp(17px,3.8vh,24px);letter-spacing:1px}
#evt .tb{display:flex;gap:6px;margin-left:auto}#evt .tb button{border-color:var(--lin);color:#cfd8e1}#evt .tb button.on{border-color:var(--am);color:var(--am)}
#evt .cu{position:absolute;left:0;right:0;top:min(15vh,58px);bottom:0;overflow:auto;padding:12px}
#evt .card{background:#0b1218cc;border:1px solid var(--lin);border-radius:3px;padding:10px 12px;margin-bottom:10px}
#evt .card h3{margin:0 0 4px;font-size:clamp(15px,3.2vh,20px);letter-spacing:.5px}#evt .card p{margin:2px 0 8px;color:#aab6c3;font-size:clamp(12px,2.6vh,15px)}
#evt .pb{height:10px;background:#ffffff22;border-radius:2px;overflow:hidden}#evt .pb u{display:block;height:100%;background:linear-gradient(90deg,#f2c230,#ffdf7a)}
#evt .go{margin-top:8px;height:36px;padding:0 18px;background:linear-gradient(#ffd54a,#d8a410);border:1px solid #fff3b0;color:#1b1500;font-weight:700;border-radius:2px;text-transform:uppercase}#evt .go:disabled{opacity:.4}
#evt .niv{display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:6px}
#evt .nv{border:1px solid #ffffff33;background:#141c24;padding:6px 4px;text-align:center;font-size:12px;border-radius:2px}#evt .nv b{display:block;font-size:15px}#evt .nv.ok{border-color:#4cc35b}#evt .nv.can{border-color:var(--am);box-shadow:0 0 8px #f2c23066}
#evt input{height:34px;background:#0b1218;border:1px solid var(--lin);color:#fff;padding:0 8px;border-radius:2px;font-size:15px}
`;document.head.appendChild(st);
const el=document.createElement('div');el.id='evt';document.body.appendChild(el);
let tab=0;
const wk=()=>{const d=new Date(),j=new Date(d.getFullYear(),0,1);return d.getFullYear()+'-'+Math.floor(((d-j)/864e5+j.getDay())/7)};
const SEA=500,MAXL=20;
function ev(){const w=wk();if(!S.ev||S.ev.w!==w)S.ev={w,base:S.stats.kills||0,got:0};return S.ev}
function draw(){
 const e=ev(),kills=Math.max(0,(S.stats.kills||0)-e.base),need=60,xp=S.stats.xp||0,lv=Math.min(MAXL,Math.floor(xp/SEA)),cl=S.seaGot=S.seaGot||{},clan=S.clan=S.clan||{n:'',t:''};
 let h=`<div class="cab"><button id="evX">‹ Volver</button><h2>EVENTOS</h2><div class="tb">${['Evento','Temporada','Clan'].map((n,i)=>`<button data-i="${i}" class="${i===tab?'on':''}">${n}</button>`).join('')}</div></div><div class="cu">`;
 if(tab===0){h+=`<div class="card"><h3>Evento semanal: Cacería</h3><p>Consigue ${need} bajas esta semana (cuentan todos los modos). Se reinicia cada semana.</p><div class="pb"><u style="width:${Math.min(100,kills/need*100)}%"></u></div><p>${Math.min(kills,need)} / ${need}</p><button class="go" id="evGo" ${kills>=need&&!e.got?'':'disabled'}>${e.got?'Reclamado':'Reclamar 400 moles + 2 cajas + tarjeta XP'}</button></div>
  <div class="card"><h3>Reto de fin de semana</h3><p>Mejor racha, más XP: las rachas de 3 bajas dan +60 XP extra todo el año.</p></div>`}
 else if(tab===1){h+=`<div class="card"><h3>Temporada 1 · Nivel ${lv} / ${MAXL}</h3><p>Gana XP jugando (${SEA} XP por nivel). Cada nivel da una recompensa.</p><div class="pb"><u style="width:${lv>=MAXL?100:(xp%SEA)/SEA*100}%"></u></div></div><div class="niv">${Array.from({length:MAXL},(_,k)=>{const n=k+1,ok=cl[n],can=!ok&&lv>=n;const r=n%5===0?'1 caja + 100':'+'+(40+n*5);return `<div class="nv ${ok?'ok':can?'can':''}" data-n="${n}"><b>${n}</b>${r}<br><small>${ok?'✔':can?'RECLAMAR':'🔒'}</small></div>`}).join('')}</div>`}
 else{h+=`<div class="card"><h3>Tu clan</h3><p>${clan.n?'Eres parte de ['+clan.t+'] '+clan.n:'Todavía no tienes clan. Crea uno para llevar su etiqueta.'}</p><input id="cn" placeholder="Nombre del clan" maxlength="18" value="${clan.n}"> <input id="ct" placeholder="ETIQ" maxlength="4" style="width:80px" value="${clan.t}"><br><button class="go" id="cs">Guardar clan</button></div><div class="card"><h3>Escuadra por wifi</h3><p>Invita a tus amigos desde el menú principal (Escuadra Wifi). Los miembros del clan se identifican por la etiqueta.</p></div>`}
 el.innerHTML=h+'</div>';
 el.querySelector('#evX').onclick=()=>{el.style.display='none'};
 el.querySelectorAll('.tb button').forEach(b=>b.onclick=()=>{tab=+b.dataset.i;draw()});
 const g=el.querySelector('#evGo');if(g)g.onclick=()=>{if(e.got)return;e.got=1;S.coins+=400;S.boxes=(S.boxes||0)+2;S.cards=(S.cards||0)+1;save();try{wallet()}catch(_){}draw()};
 el.querySelectorAll('.nv.can').forEach(n=>n.onclick=()=>{const k=+n.dataset.n;if(cl[k])return;cl[k]=1;if(k%5===0){S.boxes=(S.boxes||0)+1;S.coins+=100}else S.coins+=40+k*5;save();try{wallet()}catch(_){}draw()});
 const cs=el.querySelector('#cs');if(cs)cs.onclick=()=>{clan.n=el.querySelector('#cn').value.trim();clan.t=el.querySelector('#ct').value.trim().toUpperCase();save();draw()};
}
window.openEventos=()=>{el.style.display='block';draw()};
})();

// ---------- botiquín 3D real (paquete PSX Medkit) en primera persona ----------
(function(){
let MK=null;
fetch('/modelos/objetos/botiquin.json').then(r=>r.json()).then(d=>{
 const q=d.medkit,ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(q.p,3));ge.setAttribute('normal',new T.Float32BufferAttribute(q.n,3));ge.setAttribute('uv',new T.Float32BufferAttribute(q.u,2));
 const tx=new T.TextureLoader().load('/modelos/objetos/botiquin.png');tx.magFilter=T.NearestFilter;tx.flipY=false;
 MK=new T.Mesh(ge,new T.MeshLambertMaterial({map:tx,side:T.DoubleSide}));MK.scale.setScalar(.2);MK.rotation.y=Math.PI;uItem.add(MK);MK.visible=false;uItem.material.transparent=true;
}).catch(()=>{});
const o=useAnim;
useAnim=function(dt){o(dt);if(!MK)return;const u=typeof use!=='undefined'&&use&&!down?use:null,kit=!!u&&u.type==='kit';MK.visible=kit;uItem.material.opacity=kit?0:1;if(u){const t=u.t,k=Math.sin(t*(kit?7:5));uHandR.scale.setScalar(.8);uHandL.scale.setScalar(.8);uHandR.position.set(.05,.05+k*.006,.04);uHandR.rotation.set(-.5,-.15,0);uHandL.position.set(.0,-.045+(kit?Math.sin(t*7)*.012:Math.abs(k)*-.03),.045);uHandL.rotation.set(-.5,.15,0);uItem.position.set(0,.0,-.02);useG.position.x=0;useG.position.y-=.05;useG.position.z=-.42}uCross.visible=uCross2.visible=false;if(typeof uBand!=='undefined')uBand.visible=false};
})();

// ---------- fondo del menú: base militar + solo el soldado elegido ----------
(function(){
const f=document.createElement('div');f.id='fondoMenu';f.style.cssText="position:fixed;inset:0;z-index:0;background:#0a0f14 url(/fotos/fondo_menu.jpg) center/cover no-repeat;display:none";document.body.prepend(f);
ren.domElement.style.position='relative';ren.domElement.style.zIndex=0;
const st=document.createElement('style');st.textContent='#fondoMenu{pointer-events:none}';document.head.appendChild(st);
const rr=ren.render.bind(ren);
ren.render=function(sc,ca){
 const m=!(typeof EDIT3D!=='undefined'&&EDIT3D)&&sc===scene&&typeof phase!=='undefined'&&(phase==='menu'||phase==='sala');
 f.style.display=m?'block':'none';
 if(!m){return rr(sc,ca)}
 const bg=scene.background,fg=scene.fog,hid=[];scene.background=null;scene.fog=null;
 for(const c of scene.children){if(c.isLight||stage.includes(c)||c===lamp)continue;if(c.visible){c.visible=false;hid.push(c)}}
 rr(sc,ca);
 for(const c of hid)c.visible=true;scene.background=bg;scene.fog=fg};
})();

// ---------- EDITOR de equipo y de agarre de armas ----------
(function(){
const og=gunModel;gunModel=function(i,a,h){{const kk=window.GRIPK!==undefined?window.GRIPK:(phase==='juego'?cls:next);ARMADJ=h&&S.grip&&S.grip[kk]?S.grip[kk][i]||null:null}try{return og(i,a,h)}finally{ARMADJ=null}};
const st=document.createElement('style');st.textContent=`
#edi{position:fixed;inset:0;z-index:12;display:none;background:radial-gradient(120% 90% at 40% 0,#1d2a36,#0a0f14 75%);color:#fff;font-family:var(--tit);text-align:left}
#edi *{box-sizing:border-box}
#edi .cab{height:44px;display:flex;align-items:center;gap:8px;padding:0 8px;background:#0008;border-bottom:1px solid var(--lin)}
#edi .cab h2{margin:0;font-size:17px;letter-spacing:1px}
#edi button{height:32px;padding:0 12px;border:1px solid var(--lin);background:#141c24;color:#dfe8f0;border-radius:3px;font-family:inherit;font-weight:700}
#edi button.on{border-color:var(--am);color:var(--am)}#edi .cab .x{margin-left:auto;border-color:var(--am);color:var(--am)}
#edi .vp{position:absolute;left:0;top:44px;bottom:0;width:52%;touch-action:none}
#edi .vp canvas{width:100%;height:100%;display:block}
#edi .vp small{position:absolute;left:8px;bottom:6px;color:#aab6c3;font-size:12px}
#edi .pn{position:absolute;right:0;top:44px;bottom:0;width:48%;overflow:auto;padding:8px 10px;background:#0b1218dd;border-left:1px solid var(--lin)}
#edi .tabs{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
#edi .r{display:grid;grid-template-columns:92px 1fr 46px;gap:6px;align-items:center;margin:5px 0;font-size:13px}
#edi .r input{width:100%;accent-color:#f2c230;height:26px}#edi .r b{font-weight:400;color:#f2c230;text-align:right;font-size:12px}
#edi h4{margin:10px 0 2px;font-size:13px;color:#f2c230;letter-spacing:.5px}
#edi select{height:32px;background:#141c24;color:#fff;border:1px solid var(--lin);border-radius:3px;max-width:100%}
`;document.head.appendChild(st);
const el=document.createElement('div');el.id='edi';document.body.appendChild(el);
let sk=0,rd=null,raf=0,mode='gear',sc,cam2,obj,rot=.5,pitch=.05,dist=3,piece='head',wi=0,drag=null,fpv=0;
const PIECES=[['head','Casco y gafas'],['chest','Chaleco'],['back','Mochila'],['hips','Cintura']];
function R(){if(!rd){rd=new T.WebGLRenderer({antialias:true,alpha:true});rd.setPixelRatio(1)}return rd}
function stop(){cancelAnimationFrame(raf);raf=0}
function build(){
 if(obj){sc.remove(obj)}
 if(mode==='gear'){obj=soldier(S.team==='1'?1:0,0,{},sk,sk);const u=obj.userData;u.live=true;u.speed=0;u.state='stand';sc.add(obj);joints(obj,1,performance.now(),0)}
 else{obj=gunModel(wi,wi===mainW?myLoad:{},true);const bb=new T.Box3().setFromObject(obj),c=bb.getCenter(new T.Vector3());obj.position.sub(c);const g=new T.Group();g.add(obj);obj=g;sc.add(obj)}
}
function frame(){raf=requestAnimationFrame(frame);const r=R(),vp=el.querySelector('.vp');if(!vp)return;const w=vp.clientWidth,h=vp.clientHeight;if(r.domElement.width!==w||r.domElement.height!==h){r.setSize(w,h,false)}
 cam2.aspect=w/h;cam2.updateProjectionMatrix();
 if(mode==='gear'){const hy=piece==='head'?1.62:piece==='hips'?.95:1.25,d=piece==='head'?1.3:2.6;obj.rotation.y=rot;cam2.position.set(0,hy+pitch*d,d);cam2.lookAt(0,hy-.02,0);obj.userData.step=0;joints(obj,1,performance.now(),0)}
 else{obj.rotation.y=rot;obj.rotation.x=pitch;cam2.position.set(1.5,.1,0);cam2.lookAt(0,0,0)}
 r.render(sc,cam2)}
function row(lbl,min,max,step,get,set,fmt){const d=document.createElement('div');d.className='r';const v=get();d.innerHTML=`<span>${lbl}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${v}"><b>${(+v).toFixed(fmt||2)}</b>`;const i=d.querySelector('input'),b=d.querySelector('b');i.oninput=()=>{set(+i.value);b.textContent=(+i.value).toFixed(fmt||2)};return d}
function gearApply(){obj.traverse(m=>{if(m.userData&&m.userData.gear)gearAdj(m,m.userData.gear,sk)})}
function panel(){
 const pn=el.querySelector('.pn');pn.textContent='';window.GRIPK=sk;
 {const t=document.createElement('div');t.className='tabs';const lb=document.createElement('span');lb.textContent='Soldado:';lb.style.cssText='align-self:center;font-size:12px;color:#aab6c3';t.appendChild(lb);classes.forEach((c,k)=>{const b=document.createElement('button');b.textContent=c.n;b.className=k===sk?'on':'';b.onclick=()=>{sk=k;window.GRIPK=k;if(mode==='gear')build();else build();panel()};t.appendChild(b)});pn.appendChild(t)}
 if(mode==='gear'){
  const t=document.createElement('div');t.className='tabs';PIECES.forEach(([k,n])=>{const b=document.createElement('button');b.textContent=n;b.className=k===piece?'on':'';b.onclick=()=>{piece=k;panel()};t.appendChild(b)});pn.appendChild(t);
  S.gear=S.gear||{};if(S.gear.head||S.gear.chest||S.gear.back||S.gear.hips)S.gear={};const GK=S.gear[sk]=S.gear[sk]||{};const A=GK[piece]=GK[piece]||{};
  const f=(l,k,mn,mx,s,def=0)=>pn.appendChild(row(l,mn,mx,s,()=>A[k]===undefined?def:A[k],v=>{A[k]=v;gearApply()}));
  f('Izq / Der','x',-.2,.2,.005);f('Arriba / Abajo','y',-.25,.25,.005);f('Atrás / Delante','z',-.25,.25,.005);f('Tamaño','s',.5,1.6,.01,1);f('Girar','ry',-1.6,1.6,.02);f('Inclinar','rx',-1,1,.02);
  const h2=document.createElement('h4');h2.textContent='ESTIRAR HACIA UN LADO';pn.appendChild(h2);
  f('Adelante','sf',0,.8,.01);f('Atrás','st',0,.8,.01);f('Derecha','sd',0,.8,.01);f('Izquierda','si',0,.8,.01);f('Arriba','sa',0,.8,.01);f('Abajo','sb',0,.8,.01);
  const g=document.createElement('div');g.style.marginTop='10px';g.innerHTML='<button id="eRs">Restablecer pieza</button> <button id="eRa">Restablecer todo</button>';pn.appendChild(g);
  g.querySelector('#eRs').onclick=()=>{GK[piece]={};save();gearApply();panel()};g.querySelector('#eRa').onclick=()=>{S.gear[sk]={};save();gearApply();panel()};
 }else{
  const sl=document.createElement('select');WEAPONS.forEach((w,i)=>{const o=document.createElement('option');o.value=i;o.textContent=w.n;if(i===wi)o.selected=true;sl.appendChild(o)});sl.onchange=()=>{wi=+sl.value;build();panel()};pn.appendChild(sl);
  S.grip=S.grip||{};if(S.grip[0]&&(S.grip[0].r||S.grip[0].l))S.grip={};const GG=S.grip[sk]=S.grip[sk]||{};const G=GG[wi]=GG[wi]||{};
  const side=(k,t)=>{const A=G[k]=G[k]||{d:[0,0,0],e:[0,0,0],c:0};const h=document.createElement('h4');h.textContent=t;pn.appendChild(h);
   const ax=['Izq / Der','Arriba / Abajo','Atrás / Delante'];
   ax.forEach((n,j)=>pn.appendChild(row('Mano · '+n,-.15,.15,.005,()=>A.d[j],v=>{A.d[j]=v;rb()})));
   ax.forEach((n,j)=>pn.appendChild(row('Codo · '+n,-.25,.25,.01,()=>A.e[j],v=>{A.e[j]=v;rb()})));
   pn.appendChild(row('Todos los dedos',-1,1,.05,()=>A.c||0,v=>{A.c=v;rb()}));
   pn.appendChild(row('Muñeca · giro',-1.6,1.6,.05,()=>A.roll||0,v=>{A.roll=v;rb()}));pn.appendChild(row('Muñeca · flexión',-1,1,.05,()=>A.flex||0,v=>{A.flex=v;rb()}));
   pn.appendChild(row('Brazo · lado',-1,1,.05,()=>A.sw||0,v=>{A.sw=v;rb()}));pn.appendChild(row('Brazo · altura',-1,1,.05,()=>A.el||0,v=>{A.el=v;rb()}));
   const FN=['Índice','Medio','Anular','Meñique','Pulgar'];A.f=A.f||[0,0,0,0,0];const sel=document.createElement('div');sel.className='tabs';const hold=document.createElement('div');
   const ds=j=>{hold.textContent='';hold.appendChild(row('Dedo '+FN[j].toLowerCase(),-1,1,.05,()=>A.f[j],v=>{A.f[j]=v;rb()}));[...sel.children].forEach((b,q)=>b.className=q===j?'on':'')};
   FN.forEach((n,j)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>ds(j);sel.appendChild(b)});const t2=document.createElement('div');t2.style.cssText='font-size:12px;color:#aab6c3;margin-top:6px';t2.textContent='Elige un dedo y ciérralo o ábrelo:';pn.appendChild(t2);pn.appendChild(sel);pn.appendChild(hold);ds(0)};
  let tm=0;const rb=()=>{clearTimeout(tm);tm=setTimeout(()=>{ARMADJ=null;build()},60)};
  side('r','MANO DERECHA (gatillo)');if(!WEAPONS[wi].pistol||true)side('l','MANO IZQUIERDA (apoyo)');
  const g=document.createElement('div');g.style.marginTop='10px';g.innerHTML='<button id="eRs">Restablecer arma</button>';pn.appendChild(g);g.querySelector('#eRs').onclick=()=>{delete GG[wi];save();build();panel()};
  const n=document.createElement('p');n.style.cssText='font-size:12px;color:#aab6c3';n.textContent='Primera persona: se aplica al cambiar de arma. Tercera persona: mano y codo (dedos y muñeca solo en primera).';pn.appendChild(n)}
}
function open(m){mode=m;sk=(typeof next==='number'?next:0)%classes.length;el.style.display='block';rot=m==='gear'?Math.PI+.35:0;pitch=.05;
 el.innerHTML=`<div class="cab"><h2>EDITOR · ${m==='gear'?'EQUIPO DEL SOLDADO':'AGARRE DE ARMAS'}</h2><button class="x" id="eX">Guardar y salir</button></div><div class="vp"><small>Arrastra para girar</small></div><div class="pn"></div>`;
 const vp=el.querySelector('.vp');vp.appendChild(R().domElement);
 sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x556677,1.1));const l=new T.DirectionalLight(0xffffff,.8);l.position.set(2,3,3);sc.add(l);cam2=new T.PerspectiveCamera(m==='gear'?35:30,1,.05,30);
 const rm=R();rm.setClearColor(0x000000,0);
 vp.onpointerdown=e=>{drag=[e.clientX,e.clientY];vp.setPointerCapture(e.pointerId)};vp.onpointermove=e=>{if(!drag)return;rot+=(e.clientX-drag[0])*.012;pitch=Math.max(-.6,Math.min(.6,pitch+(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]};vp.onpointerup=()=>{drag=null};
 el.querySelector('#eX').onclick=()=>{window.GRIPK=undefined;stop();el.style.display='none';save();if(typeof clearStage==='function')clearStage();try{setViewGun()}catch(_){}};
 if(m==='arma'&&wi>=WEAPONS.length)wi=0;
 build();panel();stop();frame()}
window.openEditor=open;
})();

// ---------- PREMIUM: fichas, compra por Transfermóvil (con código de activación) y objetos ----------
(function(){
let CFG=null;fetch('/modelos/pagos.json').then(r=>r.json()).then(d=>{CFG=d}).catch(()=>{});
const st=document.createElement('style');st.textContent=`
#pay{position:fixed;inset:0;z-index:14;background:#000c;display:none;align-items:center;justify-content:center;font-family:var(--tit);color:#fff;text-align:left}
#pay .bx{width:min(92vw,560px);max-height:92vh;overflow:auto;background:#0e151c;border:1px solid var(--am);border-radius:4px;padding:14px 16px}
#pay h3{margin:0 0 8px;font-size:20px;color:var(--am)}#pay p{margin:6px 0;font-size:14px;color:#cdd7e0}#pay b.k{color:#ffe27a;font-size:18px;letter-spacing:2px;user-select:all}
#pay input,#pay textarea{width:100%;background:#0a0f14;color:#fff;border:1px solid var(--lin);border-radius:3px;padding:8px;font-size:15px;font-family:inherit}#pay textarea{height:84px}
#pay button{height:38px;padding:0 14px;margin:6px 6px 0 0;border:1px solid var(--lin);background:#1a2530;color:#fff;font-weight:700;border-radius:3px;font-family:inherit}#pay button.p{background:linear-gradient(#f2c230,#b88a10);color:#1b1500;border:0}
#pay .ms{font-size:13px;min-height:18px;color:#7fd69a}#pay .ms.e{color:#ff8a80}
.fch{grid-column:1/-1;border:1px solid #ffb02a66;background:#1d1608;padding:8px;border-radius:3px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.fch small{color:#c9b98a}
`;document.head.appendChild(st);
const box=document.createElement('div');box.id='pay';document.body.appendChild(box);
const b64u=u8=>btoa(String.fromCharCode(...u8)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),u8b=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const rc=()=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';const r=crypto.getRandomValues(new Uint8Array(8));for(const x of r)s+=A[x%A.length];return s};
const msg=(t,e)=>{const m=box.querySelector('.ms');if(m){m.textContent=t;m.className='ms'+(e?' e':'')}};
const close=()=>{box.style.display='none'};
function openPay(pk){
 S.reqs=S.reqs||[];let rq=S.reqs.find(r=>!r.done&&r.f===pk.f&&Date.now()-r.t<6048e5);if(!rq){rq={c:rc(),f:pk.f,p:pk.p,t:Date.now()};S.reqs.push(rq);if(S.reqs.length>12)S.reqs.shift();save()}
 const c=CFG||{tarjeta:'(sin configurar)',whatsapp:'',moneda:'CUP'};
 box.style.display='flex';box.innerHTML=`<div class="bx"><h3>Comprar ${pk.f} fichas · ${pk.p} ${c.moneda}</h3>
 <p><b>1.</b> En <b>Transfermóvil</b> transfiere <b>${pk.p} ${c.moneda}</b> a:<br><b class="k">${c.tarjeta}</b></p>
 <p><b>2.</b> En el concepto o descripción escribe tu código:<br><b class="k">${rq.c}</b></p>
 <p><b>3.</b> Cuando pagues, anota el <b>número de transacción</b> y escríbelo aquí:</p>
 <input id="pTx" placeholder="Número de transacción" inputmode="numeric">
 <p><b>4.</b> Envíame el aviso por WhatsApp (adjunta la captura del pago). Te responderé con un <b>código de activación</b>.</p>
 <button class="p" id="pWa">Enviar por WhatsApp</button><button id="pCp">Copiar mensaje</button><button id="pYa">Ya tengo mi código</button><button id="pX">Cerrar</button>
 <div class="ms"></div></div>`;
 const text=()=>`Hola, quiero ${pk.f} fichas de Frente de Bloques.\nCódigo: ${rq.c}\nMonto: ${pk.p} ${c.moneda}\nTransacción: ${box.querySelector('#pTx').value||'(la envío en la captura)'}`;
 box.querySelector('#pWa').onclick=()=>{if(!c.whatsapp||/X/.test(c.whatsapp)){msg('Falta configurar el WhatsApp del vendedor (modelos/pagos.json).',1);return}location.href='https://wa.me/'+c.whatsapp+'?text='+encodeURIComponent(text())};
 box.querySelector('#pCp').onclick=()=>{try{navigator.clipboard.writeText(text());msg('Mensaje copiado. Pégalo en WhatsApp.')}catch(_){msg(text())}};
 box.querySelector('#pYa').onclick=openCode;box.querySelector('#pX').onclick=close}
async function verify(code){
 if(!(window.crypto&&crypto.subtle))throw new Error('Este modo de conexión no permite activar códigos. Abre el juego por localhost o por la dirección https.');
 const [p,s]=code.trim().split('.');if(!p||!s)throw new Error('Código incompleto');
 const pl=new TextDecoder().decode(u8b(p)),[r,f]=pl.split('-'),key=await crypto.subtle.importKey('jwk',CFG.pub,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
 const ok=await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,u8b(s),new TextEncoder().encode(pl));if(!ok)throw new Error('Código no válido');
 return{r,f:+f}}
function openCode(){
 box.style.display='flex';box.innerHTML=`<div class="bx"><h3>Código de activación</h3><p>Pega aquí el código que te mandó el vendedor:</p><textarea id="cIn" placeholder="Código"></textarea><button class="p" id="cOk">Activar</button><button id="cX">Cerrar</button><div class="ms"></div></div>`;
 box.querySelector('#cX').onclick=close;
 box.querySelector('#cOk').onclick=async()=>{try{if(!CFG)throw new Error('Sin conexión con la configuración, intenta de nuevo');const v=await verify(box.querySelector('#cIn').value);const rq=(S.reqs||[]).find(x=>x.c===v.r);if(!rq)throw new Error('Este código no es de una compra hecha en este teléfono');if(rq.done)throw new Error('Este código ya fue usado');if(rq.f!==v.f)throw new Error('El código no coincide con tu compra');rq.done=1;S.fichas=(S.fichas||0)+v.f;save();msg('¡Listo! +'+v.f+' fichas.');setTimeout(()=>{close();window.shop&&shop()},1200)}catch(e){msg(e.message,1)}}}
const CH=['Normal','Rojo','Negro','Dorado','Verde militar'],CHC=[null,0xd04030,0x35383c,0xe6b93a,0x6a7a44];
const ITEMS=[
 ...CH.slice(1).map((n,k)=>({id:'chute'+(k+1),n:'Paracaídas '+n.toLowerCase(),p:20,type:'chute',v:k+1})),
 {id:'box5',n:'Pack de 5 cajas de botín',p:40,type:'box',v:5,rep:1},{id:'card3',n:'3 tarjetas de XP',p:25,type:'card',v:3,rep:1},{id:'mol',n:'1000 moles',p:10,type:'mol',v:1000,rep:1},{id:'datos',n:'Tarjeta de datos',p:50,type:'datos',v:1,rep:1}];
window.drawPremium=function(g,redraw){
 const f=document.createElement('div');f.className='fch';f.innerHTML='<b>Tus diamantes: '+(S.fichas||0)+'</b><small>Los diamantes se compran con Transfermóvil. Elige un paquete:</small>';g.appendChild(f);
 const mk=(t,fn,cls)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='height:34px;padding:0 12px;font-weight:700;border-radius:3px;border:1px solid #e0b040;background:#2a2008;color:#ffe27a';if(cls)b.style.background='#3a2e0c';b.onclick=fn;return b};
 const pk=(CFG&&CFG.paquetes)||[{f:50,p:250},{f:120,p:550},{f:300,p:1300},{f:700,p:2800}];
 pk.forEach(x=>f.appendChild(mk(x.f+' diamantes · '+x.p+' '+((CFG&&CFG.moneda)||'CUP'),()=>openPay(x))));
 f.appendChild(mk('Ya tengo un código',openCode,1));
 ITEMS.forEach(it=>{const own=!it.rep&&S.owned[it.id],using=it.type==='chute'&&S.cos.chuteC===it.v,k=document.createElement('div');k.className='tk r4';
  k.innerHTML=`<span class="tg">Premium</span><div class="im" style="font-size:34px">${it.type==='chute'?'🪂':it.type==='box'?'📦':it.type==='card'?'🃏':it.type==='datos'?'<img class="ic2" src="fotos/ic_m_medalla.png" style="width:40px;height:40px">':'Ⓜ'}</div><div class="nm">${it.n}${it.type==='datos'?' ×'+(S.cdatos||0):''}</div><div class="pr">${own?'<b style="font-size:11px;color:#aab6c3">TUYO</b>':'<i class="gm">F</i><b>'+it.p+'</b>'}<button></button></div>`;
  const b=k.querySelector('button');b.textContent=using?'EN USO':own?'USAR':'COMPRAR';b.className=using?'us':own?'on':(S.fichas||0)<it.p?'no':'';
  b.onclick=()=>{if(!own){if((S.fichas||0)<it.p){say('No te alcanzan los diamantes');return}S.fichas-=it.p;if(it.type==='box')S.boxes=(S.boxes||0)+it.v;else if(it.type==='card')S.cards=(S.cards||0)+it.v;else if(it.type==='mol')S.coins+=it.v;else if(it.type==='datos')S.cdatos=(S.cdatos||0)+1;else S.owned[it.id]=1}
   if(it.type==='chute')S.cos.chuteC=using?0:it.v;save();try{wallet()}catch(_){}redraw()};
  g.appendChild(k)})};
// color del paracaídas
const oc=openChute;openChute=function(){oc.apply(this,arguments);const c=CHC[S.cos.chuteC|0];if(c&&chute&&chute.material){chute.material=chute.material.clone();chute.material.color.set(c)}};
})();

// ---------- voltereta: toca AGACHAR dos veces seguidas mientras caminas ----------
(function(){
let last=0,cd=0,rollT=0,ang=0,dir=[0,-1],iv=0;
window.__rollAng=0;
const bt=$('agacha'),prev=bt.onpointerdown;
bt.onpointerdown=function(e){const now=performance.now();
 if(!down&&!vault&&!prone&&slide<=0&&!swimmingNow()&&!(typeof flying_==='function'&&flying_())&&!(typeof mine_==='function'&&mine_())&&now-last<340&&cd<=0&&rollT<=0&&Math.hypot(jx,jy)>.25&&!vy&&py<=floor(pos.x,pos.z,py)+.08){last=0;start();return}
 last=now;return prev&&prev.call(this,e)};
function swimmingNow(){try{return !!swimming}catch(_){return false}}
function start(){if(duck&&canStand(1.7)){duck=false;toggle('agacha',false)}setRunOff&&setRunOff();rollT=.62;cd=2.2;const mx=jx,my=jy,m=Math.hypot(mx,my)||1;dir=[((mx*Math.cos(yaw)+my*Math.sin(yaw)))/m,((my*Math.cos(yaw)-mx*Math.sin(yaw)))/m];try{sound(.1,200,.2)}catch(_){}
 clearInterval(iv);let t0=performance.now();iv=setInterval(()=>{const t=performance.now(),dt=Math.min(.05,(t-t0)/1000);t0=t;cd-=dt;
  if(rollT>0){if(!playing||down||vault){rollT=0}else{rollT-=dt;const p=1-rollT/.62,v=(7.2*(1-p*.5))*dt;move(pos,dir[0]*v,dir[1]*v,py,duck?1.1:bodyH());window.__rollAng=Math.min(1,p*1.15)*Math.PI*2}
   if(rollT<=0){window.__rollAng=0}}
  else{window.__rollAng=0;if(cd<=-.1){clearInterval(iv);iv=0}}},16)}
const rr=ren.render.bind(ren);ren.render=function(s,c){if(s===scene&&c===cam&&window.__rollAng){const x=cam.rotation.x;cam.rotation.x=x-window.__rollAng;const o=rr(s,c);cam.rotation.x=x;return o}return rr(s,c)};
})();
})();
