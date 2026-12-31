// Pantalla de carga, lobby, sala wifi con chat y voz, tienda y podio
const TIPS=['Dispara a la cabeza para ganar más experiencia','Ataca por la espalda con el cuchillo para el bono de sigilo','En el minimapa los enemigos aparecen solo cuando atacan','Ganas monedas Mole al terminar cada partida','En modo Zombis, busca los techos y vigila las escaleras'];
const LK={inicio:['🎮','Preparando todo'],partida:['🗺️',''],reaparecer:['🪖','Reaparecer'],sala:['🛰️','Conectando a la sala'],fin:['🏆','Calculando resultados'],lobby:['🏠','Volviendo al lobby']};
function mapName(){return CM?CM.name:MAPS[0].n}
function emIndexSafe(){try{return JSON.parse(localStorage.getItem('fb_maps')||'[]')}catch(e){return[]}}
let lastCarga=-1;
function loading(text,steps,done,kind='inicio'){const c=$('carga');c.style.display='flex';c.dataset.k=kind;let n;do n=Math.random()*4|0;while(n===lastCarga);lastCarga=n;if(kind==='partida'&&window.OLE&&OLE.on())n=4;$('cfoto').style.backgroundImage='url(fotos/carga'+(n+1)+'.jpg)';$('cmapa').textContent=kind==='partida'?mapName()+' · '+MODES[mode].n:LK[kind][1];$('ctexto').textContent=text||'';$('consejo').innerHTML='<b>TIP:</b> '+TIPS[Math.random()*TIPS.length|0];$('cpct').textContent='0%';let i=0;
 const next=()=>{const p=Math.round(i/steps.length*100);$('cbarra').style.width=p+'%';$('cpct').textContent=p+'%';if(i<steps.length){const s=steps[i++];setTimeout(()=>{try{s()}catch(e){console.error(e)}next()},230)}else setTimeout(()=>{c.style.display='none';done&&done()},260)};next()}
function wallet(){$('moles').textContent=S.coins}
// ----- soldados del lobby y de la sala -----
let stage=[],stageKey='';
const SX=-4,SZ=-24,lamp=new T.PointLight(0xfff0dc,0,11);lamp.position.set(SX+1,2.6,SZ-2.8);scene.add(lamp);
function clearStage(){if(phase!=='juego')leaveAll();stage.forEach(dropSoldier);stage=[];stageKey='';lamp.intensity=0;$('nombres').textContent=''}
function setStage(key,list){if(key===stageKey)return;clearStage();stageKey=key;stage=list.map(l=>{if(l.heli){const vm=vehicleModel('heli',l.t||0),h=vm.g;h.position.set(SX+l.x,l.y||0,SZ+(l.dz||0));h.rotation.y=l.ry||0;h.userData.label=null;h.userData.heli=1;h.userData.rotor=vm.rotor;h.userData.tail=vm.tail;return h}const m=l.z?zombie(l.v):soldier(l.t===1?1:0,guns[l.w]&&l.w<100?l.w:0,l.a||{},l.k,l.v);m.position.set(SX+l.x,l.y||0,SZ+(l.dz||0));m.userData.label=l.label;m.userData.turn=l.turn||0;shadowOne(m);return m});
 for(const m of stage){const d=el('div','etiqueta'+(m.userData.label?.[2]?' primero':''),'',$('nombres'));if(!m.userData.label){d.style.display='none';continue}el('b','',m.userData.label[0],d);el('small','',m.userData.label[1],d)}}
function aimStage(far,high,side,fov){lamp.intensity=.8;const wide=innerWidth>innerHeight;cam.position.set(SX+side,high,SZ-(wide?far:far*1.7));cam.rotation.set(-.04,Math.PI,0);if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld()}
function labels(yy){[...$('nombres').children].forEach((d,i)=>{const m=stage[i];if(!m)return;const v=m.position.clone().setY(m.position.y+yy).project(cam);d.style.left=(v.x+1)*50+'%';d.style.top=(1-v.y)*50+'%'})}
function renderStage(t){gunMesh.visible=false;
 if(phase==='fin'&&result){const top=result.top;setStage('fin'+JSON.stringify(top.map(e=>e.id)),top.map((e,i)=>({x:[0,1.35,-1.35][i],dz:i?.45:0,t:e.t,w:e.w,k:e.cls,v:e.v,z:mode==='zombis'&&e.t===1,label:[['1.º','2.º','3.º'][i]+'  '+e.n,e.k+' bajas · '+e.pts+' puntos',i===0],turn:[0,-.3,.3][i]})));aimStage(4.6,.5,0,46);for(const m of stage)m.rotation.y=m.userData.turn+.25;labels(.85)}
 else if(phase==='sala'){const lo=loadout(next),tm=S.team==='1'?1:0,fr=[...people].slice(0,3),xs=[1.15,2.3,-1.15];
  setStage('menu'+tm+next+lo.w+JSON.stringify(lo.a)+'|'+JSON.stringify(fr.map(([i,p])=>[i,p.name,p.k,p.w,p.team])),[{x:0,t:tm,w:lo.w,a:lo.a,k:next,v:1},...fr.map(([i,p],j)=>({x:xs[j],dz:.35,t:p.team,w:p.w??0,a:{},k:p.k??1,v:i,label:[p.name,classes[p.k]?.n||'']}))]);aimStage(2+.55*fr.length,1.3,fr.length>1?-.6:0,46);stage.forEach((m,i)=>{m.rotation.y=i?.15-xs[i-1]*.12:.5+Math.sin(t/2600)*.45;if(!i){m.position.y=Math.sin(t/950)*.012}});labels(2.0)}
 else{const lo=loadout(next),tm=S.team==='1'?1:0;setStage('menu'+tm+next+lo.w+JSON.stringify(lo.a),[{x:0,t:tm,w:lo.w,a:lo.a,k:next,v:1}]);const wide=innerWidth>innerHeight;aimStage(2,wide?1.3:1.3,0,46);stage[0].rotation.y=.5+Math.sin(t/2600)*.45;stage[0].position.y=Math.sin(t/950)*.012;stage[0].scale.set(1,1+Math.sin(t/950)*.008,1)}
 ren.render(scene,cam)}
// ----- fases -----
function setPhase(p){if(p===phase)return;const was=phase;phase=p;playing=p==='juego';firing=holding=false;clearStage();
 document.body.classList.toggle('jugando',p==='juego');document.body.classList.toggle('ensala',p==='sala');$('menu').style.display=p==='menu'||p==='sala'?'block':'none';$('sala').style.display='none';/* ENTREGA 173: la sala wifi ya no es otra pantalla: se ve en el lobby */$('fin').style.display=p==='fin'?'block':'none';$('caido').style.display='none';$('lente').style.display='none';
 if(p==='juego'){resetPersonal();result=null;canReach=null;if(was!=='juego')loading('Entrando en '+MODES[mode].n,[()=>{clearField();hidePts.length=0},()=>{buildFields();canReach=reachable();relocate()},()=>shootMap()],()=>prematch(),'partida');begin()}
 
 if(p==='menu'&&(was==='juego'||was==='sala'||was==='fin'))loading('Regresando',[()=>{}],null,'lobby');
 if(p==='fin'){document.body.style.filter='';reward();const t=CQ()?'Gana el equipo '+(result.w?'ROJO':'AZUL'):mode==='zombis'?(result.w?'Ganan los ZOMBIS':'Ganan los SUPERVIVIENTES'):'Gana '+result.name;$('ganador').textContent=(lastReward?.won?'¡VICTORIA! · ':'')+t;
  $('premio').textContent=lastReward?`+${lastReward.xp} XP · +${lastReward.mole} Mole · ${match.k} bajas · ${match.hs} a la cabeza`:'';$('otra').style.display=isHost?'inline-block':'none';$('asala').style.display=isHost&&online?'inline-block':'none';$('espera2').style.display=isHost?'none':'block'}
 roster()}
function begin(){third=!!S.opt.third;team=mode==='zombis'?0:DM()?id%2:pref===''?(online?(id+1)%2:0):+pref;respawn()}
function roster(){if(phase!=='sala')return;$('lista').textContent=`En la sala: ${people.size+1}`;$('empezar').style.display=$('ajustes').style.display=isHost?'inline-block':'none';$('espera').textContent=isHost?'Tú creaste la sala. Elige y pulsa EMPEZAR.':'Esperando a que empiece quien creó la sala…';$('modosala').textContent=MODES[mode].n+(fillOn?' · con bots':' · sin bots')}
function world(){return{t:'mundo',mp:CM?CM.id:'',f:phase,m:mode,fl:fillOn,pl:ptsLim(),tl:Math.round(tleft),w:winner,res:phase==='fin'?result:null,s:score,z:zones.map(z=>[+z.p.toFixed(2),z.o]),b:bots.map(b=>({i:b.id,n:b.name,t:b.t,k:b.cls,x:+b.m.position.x.toFixed(2),y:+b.m.position.y.toFixed(2),z:+b.m.position.z.toFixed(2),r:+b.m.rotation.y.toFixed(2),d:+b.down.toFixed(1),h:b.hp,c:b.c||0})),v:vehState(),fg:mode==='bandera'?ctfState():0,n:night?1:0,st:+storm.toFixed(2),pr:propState(),br:[...broken],pu:doors.filter(d=>d.open).map(d=>d.bid)}}
function applyWorld(m){if((m.mp||'')!==(CM?CM.id:'')&&!applyWorld.warned){applyWorld.warned=1;setTimeout(()=>{if(confirm('El anfitrión juega en otro mapa. ¿Cambiar a ese mapa ahora?'))location.href=location.pathname+(m.mp?'?mapa='+m.mp:'')},300)}mode=m.m;fillOn=m.fl;remote.pl=m.pl;tleft=m.tl;winner=m.w;if(m.res)result=m.res;if(m.f==='fin'&&!result)return;setPhase(m.f);score[0]=m.s[0];score[1]=m.s[1];m.z.forEach(([p,o],i)=>{zones[i].p=p;zones[i].o=o});paint();if(m.fg)ctfApply(m.fg);
 const seen=new Set();for(const s of m.b){seen.add(s.i);let b=bots.find(b=>b.id===s.i);if(b&&(b.t!==s.t||b.cls!==s.k)){removeBot(b);b=null}if(!b){b=addBot(s.t,s.k,s.i)}b.name=s.n;b.hp=s.h;b.fast=(+s.i.slice(1))%3===0;b.m.userData.boost=isZ(b.t)?(b.fast?1.45:1.05):1.4;b.down=s.d;b.c=s.c;b.m.position.set(s.x,s.d?s.y+.05:s.y,s.z);b.m.rotation.y=s.r;pose(b.m,s.d>0,s.c)}
 for(const b of[...bots])if(!seen.has(b.id))removeBot(b);m.br.forEach(breakWall);if(playing){applyVehicles(m.v);applyProps(m.pr)}night=!!m.n;storm=m.st||0;for(const d of doors)setDoor(d,m.pu.includes(d.bid));roster()}
// ----- red -----
let es=null;
function chatLine(n,x){const d=el('div','','',$('chatlog'));el('b','',n+': ',d);d.append(x);$('chatlog').scrollTop=1e6;while($('chatlog').children.length>40)$('chatlog').firstChild.remove()}
function connect(){setPhase('sala');es=new EventSource('/eventos');es.onmessage=e=>{const m=JSON.parse(e.data);
 if(m.t==='hola'){id=m.id;online=true;team=pref===''?(id+1)%2:+pref;if(!myName||myName==='Recluta')myName='Jugador '+id;people.clear();for(const o of others.values())dropSoldier(o.m);others.clear();roster();return}
 if(m.t==='dirige'){isHost=m.id===id;roster()}
 if(m.t==='salio'){const o=others.get(m.id);if(o){dropSoldier(o.m);others.delete(m.id)}people.delete(m.id);closeVoice(m.id);clearDevices(m.id);roster()}
 if(m.t==='jugador'){const isNew=!people.has(m.id);people.set(m.id,{name:String(m.n).slice(0,12),team:m.team,k:m.k,w:m.w,listo:(people.get(m.id)||{}).listo|0});if(isNew){chatLine('Sala',String(m.n).slice(0,12)+' se unió');roster()}}
 if(m.t==='chat'){const n=String(m.n).slice(0,12),x=String(m.x).slice(0,120);chatLine(n,x);if(playing)say(n+': '+x)}
 if(m.t==='voz')voiceMessage(m);if(m.t==='listo'){const o=people.get(m.id);if(o&&o.listo!==(m.v?1:0)){o.listo=m.v?1:0;roster()}}
 if(m.t==='mundo'&&!isHost)applyWorld(m);
 if(m.t==='nueva'&&!isHost){clearDevices();if(phase==='juego'){clearField();resetPersonal();begin()}}
 if(m.t==='aviso')say(m.x);if(m.t==='infectado'&&m.to===id)becomeZombie();
 if(m.t==='tiro'){const o=others.get(m.id);if(o){if(!m.q){o.shot=performance.now();remoteTracer(o.m.position,o.m.rotation.y)}sfxGun(guns[m.w]||{cat:m.c??0,quiet:!!m.q},o.m.position)}}
 if(m.t==='caido'){if(m.by===id)kill(m.i||{});if(isHost)record(m.by,m.id,m.i||{})}
 if(m.t==='puerta'){const d=doors.find(d=>d.bid===m.n);if(d)setDoor(d,!!m.o)}
 if(m.t==='tirobot'){const b=bots.find(b=>b.id===m.i);if(b){b.shot=performance.now();if(m.z)sfx('swipe',b.m.position);else{remoteTracer(b.m.position,b.m.rotation.y);sfxGun(guns[m.w]||guns[0],b.m.position)}}}
 if(m.t==='pos'){let o=others.get(m.id);if(o&&(o.t!==m.team||o.cls!==m.k)){dropSoldier(o.m);others.delete(m.id);o=null}if(!o){o={m:make(m.team,m.w,m.a,m.k,m.id),t:m.team,id:m.id,cls:m.k};if(!isZ(m.team)&&m.q)dress(o.m,cosDecode(m.q));shadowOne(o.m);others.set(m.id,o)}if(!isZ(m.team))rearm(o.m,guns[m.g]?m.g:0,m.g<100?m.a||{}:{});o.w=m.w;o.m.userData.lean=+m.ln||0;if(m.e>=12){if(m.e===12&&o.m.userData.emote<=0&&typeof libReloadFx==='function')libReloadFx(o.m.position,1.8,false);o.m.userData.emote=.5;o.m.userData.eid=m.e}else if(m.e&&o.m.userData.emote<=0){o.m.userData.emote=3;o.m.userData.eid=m.e}o.down=m.d;o.hp=m.h;o.m.position.set(m.x,m.y+(m.d||m.c===2?.25:0),m.z);o.m.rotation.y=m.r;pose(o.m,m.d,m.c)}
 const bot=typeof m.to==='string'?bots.find(b=>b.id===m.to):null;
 if(m.t==='dano'){if(m.to===id)hurt(m.d,m.bot?m.by:m.id,m.i||{});else if(bot&&isHost)damageBot(bot,m.d,m.id,m.i||{})}
 if(m.t==='revive'){if(m.to===id&&down)revived();else if(bot&&isHost&&bot.down)upBot(bot)}
 if(m.t==='cura'){if(m.to===id&&!down)hp=Math.min(100,hp+40);else if(bot&&isHost)bot.hp=Math.min(100,bot.hp+40)}
 if(m.t==='caja')addBox(m.x,m.y,m.z,m.team);
 if(m.t==='barricada')barricade(m.x,m.z,m.w,m.d,m.bid,m.y||0);
 if(m.t==='romper')m.ids.forEach(breakWall);
 if(m.t==='prop'&&isHost)propDamage(m.i,m.d,m.by,m.v);
 if(m.t==='pedir'&&isHost)callVehicle(+m.x,+m.z,+m.r,m.team);
 if(m.t==='asiento')seatRequest(m.id,m.i,!!m.c);if(m.t==='veh')vehicleRemote(m);if(m.t==='vdano'&&isHost)vdamage(m.i,m.d,m.by);
 if(m.t==='granada'&&Array.isArray(m.g))throwG(m.g,false);
 if(m.t==='mina'&&Array.isArray(m.d))plant(m.d,false);if(m.t==='boom')remoteBoom(m);
 if(m.t==='baja'&&isHost&&CQ())score[1-m.team]++};
 es.onerror=()=>{if(!online){es.close();setPhase('menu');alertBox('No se pudo conectar. Abre el juego desde la dirección que muestra Termux.')}}}
function alertBox(t){const c=openPanel('Aviso');el('p','',t,c)}
// ----- chat de voz (necesita la dirección https para los amigos) -----
let mic=null;const peers=new Map();
function closeVoice(pid){const p=peers.get(pid);if(p){p.pc.close();p.audio.remove();peers.delete(pid)}}
function peer(pid){let p=peers.get(pid);if(p)return p;const pc=new RTCPeerConnection(),audio=document.createElement('audio');audio.autoplay=true;document.body.append(audio);for(const t of mic.getTracks())pc.addTrack(t,mic);
 pc.onicecandidate=e=>e.candidate&&send({t:'voz',to:pid,ice:e.candidate});pc.ontrack=e=>{audio.srcObject=e.streams[0];audio.play().catch(()=>{})};p={pc,audio,wait:[]};peers.set(pid,p);return p}
async function voiceMessage(m){if(!mic||(m.to!==undefined&&m.to!==id))return;try{
 if(m.hi){if(m.to===undefined){closeVoice(m.id);send({t:'voz',to:m.id,hi:1})}if(id<m.id&&!peers.has(m.id)){const{pc}=peer(m.id);await pc.setLocalDescription(await pc.createOffer());send({t:'voz',to:m.id,sdp:pc.localDescription})}return}
 const p=peer(m.id);if(m.sdp){await p.pc.setRemoteDescription(m.sdp);for(const c of p.wait.splice(0))await p.pc.addIceCandidate(c);if(m.sdp.type==='offer'){await p.pc.setLocalDescription(await p.pc.createAnswer());send({t:'voz',to:m.id,sdp:p.pc.localDescription})}}
 if(m.ice){if(p.pc.remoteDescription)await p.pc.addIceCandidate(m.ice);else p.wait.push(m.ice)}}catch(e){console.warn(e)}}
async function toggleVoice(){if(mic){const t=mic.getAudioTracks()[0];t.enabled=!t.enabled;voiceLabel();return}
 if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){chatLine('Sala','Para usar la voz, entra por la dirección que empieza con https:// que muestra Termux.');return}
 try{mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});send({t:'voz',hi:1});voiceLabel()}catch(e){chatLine('Sala','No se pudo usar el micrófono. Revisa el permiso en Chrome.')}}
function voiceLabel(){const on=mic?.getAudioTracks()[0].enabled;$('voz').textContent=!mic?'Activar voz':on?'Micrófono abierto':'Micrófono cerrado';$('voz').className='chip'+(on?' verde':'')}
// ----- menús -----
function modeLabel(){$('bmodo').textContent=MODES[mode].n+(fillOn?' · con bots':' · sin bots')+(timeChoice()==='noche'?' · noche':timeChoice()==='azar'?' · día o noche':'');roster()}
function modePanel(){const c=openPanel('Modo de juego');choices(c,'Modo',Object.entries(MODES).map(([k,v])=>[k,v.n]),mode,v=>{mode=S.mode=v;save();modePanel();modeLabel()});el('p','',MODES[mode].d,c);
 choices(c,'Rellenar con bots',[[true,'Sí'],[false,'No']],fillOn,v=>{fillOn=S.fill=v;save();modeLabel()});choices(c,'Momento del día ('+MODES[mode].n+')',[['dia','Día'],['noche','Noche'],['azar','Al azar']],timeChoice(),v=>{S.times[mode]=v;save();modeLabel()});choices(c,'Tormentas de arena',[[true,'Sí'],[false,'No']],weatherChoice(),v=>{S.weather=v;save()});
const rng=(label,get,set,min,max,step,fmt)=>{const r=row(c,label),i=el('input','',undefined,r),v=el('b','',fmt(get()),r);Object.assign(i,{type:'range',min,max,step});i.value=get();i.oninput=()=>{set(+i.value);v.textContent=fmt(+i.value);save();modeLabel()}};
 el('h3','','Ajustes de la partida (los aplica quien crea la sala)',c);
 rng('Duración',()=>S.mo.time[mode]||MODES[mode].time/60,v=>S.mo.time[mode]=v,2,30,1,v=>v+' min');
 if(mode!=='zombis')rng(DM()||mode==='equipos'?'Bajas para ganar':mode==='bandera'?'Capturas para ganar':'Puntos para ganar',()=>S.mo.pts[mode]||DEFPTS[mode],v=>S.mo.pts[mode]=v,mode==='equipos'?10:DM()?5:mode==='bandera'?1:50,mode==='equipos'?200:DM()?60:mode==='bandera'?10:600,mode==='equipos'?10:DM()?5:mode==='bandera'?1:25,v=>v);else el('p','','En Zombis solo se decide el tiempo.',c);
 if(mode!=='zombis'&&!DM())choices(c,'Fuego amigo',[[true,'Sí'],[false,'No']],!!S.opt.ff,v=>{S.opt.ff=v;save()});choices(c,'Cámara al empezar',[[false,'Primera persona'],[true,'Tercera persona']],!!S.opt.third,v=>{S.opt.third=v;third=v;save()});
 rng('Cantidad de bots',()=>botCount(),v=>S.mo.bots=v,0,32,1,v=>v);
 if(CQ())rng('Balance de bots',()=>S.mo.bal,v=>S.mo.bal=v,-3,3,1,v=>v===0?'Parejo':v>0?'Más en el equipo azul (+'+v+')':'Más en el equipo rojo ('+(-v)+')');
 if(CQ())choices(c,'Tu equipo',[['','Automático'],['0','Azul'],['1','Rojo']],S.team,v=>{S.team=pref=v;save()})}
function soldierButton(){$('bsoldado').textContent='Soldado: '+classes[next].n+' · nivel '+classLevel(next)}
const SHOP=[['vest',1,'Chaleco nivel 1',0],['vest',2,'Chaleco nivel 2',400],['vest',3,'Chaleco nivel 3',900],['melee',0,'Cuchillo',0],['melee',3,'Llave inglesa',400],['melee',1,'Machete',600],['melee',2,'Hacha',1200],
 ['glove',0,'Guantes negros',0],['glove',1,'Guantes arena',300],['glove',2,'Guantes rojos',500],['glove',3,'Sin guantes',200],
 ['watch',0,'Sin reloj',0],['watch',1,'Reloj táctico',350],['watch',2,'Reloj dorado',900],['band',0,'Sin pulsera',0],['band',1,'Pulsera de cuerda',200],['band',2,'Muñequera roja',250],
 ['sleeve',0,'Manga de uniforme',0],['sleeve',1,'Manga remangada con tatuaje',450],['sleeve',2,'Manga de camuflaje',550],
 ['head',0,'Sin casco',0],['head',1,'Casco táctico',500],['head',2,'Pasamontañas',250],['head',3,'Visor NVG',1200],['face',0,'Sin accesorio',0],['face',1,'Gafas tácticas',200],['face',2,'Auriculares',350],
 ['pants',0,'Pantalón de uniforme',0],['pants',1,'Pantalón tan',300],['pants',2,'Pantalón camuflado',450],['boots',0,'Botas normales',0],['boots',1,'Botas de combate',300],['boots',2,'Botas de asalto',400],
 ['pack',0,'Sin mochila',0],['pack',1,'Mochila táctica',500],['belt',0,'Sin cinturón',0],['belt',1,'Cinturón táctico',250],['knee',0,'Sin rodilleras',0],['knee',1,'Rodilleras',200]];
const EQI={vest1:'chalecotan',vest2:'chalecotan',vest3:'chaleconegro',glove0:'guantes',glove1:'guantes',glove2:'guantes',watch1:'reloj',watch2:'reloj',head1:'casco',head2:'pasamontanas',head3:'nvg',face1:'gafas',face2:'auriculares',pants1:'pantalontan',pants2:'pantalloncamo',boots1:'botascombate',boots2:'botasasalto',pack1:'mochila',belt1:'cinturon',knee1:'rodilleras'};
function eqImg(t,i){return EQI[t+i]?'fotos/eq_'+EQI[t+i]+'.jpg':null}
for(const k of['head','face','pants','boots','pack','belt','knee'])if(S.cos[k]==null)S.cos[k]=0;
function shop(){const c=openPanel('Tienda');el('h3','','Tienes '+S.coins+' Mole',c);
 for(const[type,title]of[['vest','Chalecos de placas'],['melee','Armas cuerpo a cuerpo'],['glove','Guantes'],['watch','Relojes'],['band','Pulseras'],['sleeve','Mangas']]){el('h3','',title,c);const g=el('div','tarjetas',undefined,c);
  for(const[t,i,n,price]of SHOP.filter(s=>s[0]===type)){const key=t+i,own=!price||S.owned[key],using=S.cos[t]===i,k=el('div','tarjeta',undefined,g);el('b','',n,k);el('small','',t==='vest'?`Aguanta ${VESTS[i].hp} de daño${price?' · '+price+' Mole':''}`:t==='melee'?`Daño ${MELEE[i].dmg} · alcance ${MELEE[i].range} m`:price?price+' Mole':'Gratis',k);
   const b=el('button','chip'+(using?' on':own?' verde':S.coins<price?' lock':''),using?'En uso':own?'Usar':'Comprar · '+price,k);b.onclick=()=>{if(!own){if(S.coins<price)return;S.coins-=price;S.owned[key]=1}S.cos[t]=i;save();wallet();const y=$('pcuerpo').scrollTop;shop();$('pcuerpo').scrollTop=y}}}}
function start(wifi){myName=S.name;pref=S.team;const A=window.AudioContext||window.webkitAudioContext;if(A&&!ac){try{ac=new A({latencyHint:'playback'})}catch(e){ac=new A()}ac.resume();audioInit()}document.documentElement.requestFullscreen?.().catch(()=>{});
 if(wifi&&location.protocol!=='file:')connect();else{online=false;isHost=true;id=0;newMatch()}}
$('practica').onclick=()=>start(false);$('jugar').onclick=()=>start(true);$('bmodo').onclick=$('ajustes').onclick=modePanel;$('btienda').onclick=shop;
$('bsoldado').onclick=()=>{pick((next+1)%classes.length);soldierButton()};
$('empezar').onclick=()=>{if(isHost&&!(window.faltaListo&&faltaListo()))newMatch()};$('otra').onclick=()=>{if(isHost)newMatch()};$('asala').onclick=()=>{if(!isHost)return;[...bots].forEach(removeBot);setPhase('sala');send(world())};
$('salirsala').onclick=$('salir').onclick=()=>{save();location.reload()};
$('chat').onsubmit=e=>{e.preventDefault();const x=$('mensaje').value.trim();if(!x)return;$('mensaje').value='';chatLine(myName,x);send({t:'chat',n:myName,x})};$('voz').onclick=toggleVoice;
// ----- bucle principal -----
let last=0,net=0,frames=0,fpsT=0,camY=0,mapT=0,bob=0;
let last0=0,capT=0,dynT=0,dynN=0,dynSum=0;function frame(t){if(S.opt.cap&&t-capT<1000/S.opt.cap-4)return;capT=t;let dt=Math.max(0,Math.min((t-last)/1000,.05));last=t;decorCull(t);
 if(S.opt.dyn&&phase==='juego'&&!window.GOB_ON){dynSum+=Math.min(.1,(t-last0)/1000||0);dynN++;if(dynN>=45){const f=dynN/dynSum;dynSum=dynN=0;if(f<26&&dynScale>.56){dynScale=Math.max(.55,dynScale-.1);applyOpt()}else if(f>(S.opt.cap||60)*.93&&dynScale<1){dynScale=Math.min(1,dynScale+.05);applyOpt()}}}last0=t;
 frames++;if(t-fpsT>1000){$('fps').textContent=Math.round(frames*1000/(t-fpsT))+' FPS';frames=0;fpsT=t}
 net+=dt;if(net>.1){net=0;if(online){if(playing)send({t:'pos',x:pos.x,y:py,z:pos.z,r:yaw,c:prone?2:vault?4:slide>0?3:duck||mine_()?1:0,k:cls,q:cosCode(),d:down>0,h:hp,w:mainW,g:gi,a:myLoad,ln:lean,e:use&&use.type==='kit'?13:reload>0?12:emoteT>0?emoteId:0});send({t:'jugador',n:myName,k:next,w:loadout(next).w});if(isHost)send(world())}}
 if(phase!=='juego'){ambientOff();renderStage(t);return}
 if($('carga').style.display==='flex'){return}
 if(!online&&$('panel').style.display==='block')dt=0;
 showZones(CQ());ctfFrame(dt);apoyoFrame(dt);if(!firing)pressShot=false;preFire(dt);updateSupport(dt);updateGrenades(dt);updateRockets(dt);updateBallistics(dt);updateDrops(dt);updatePre(dt);updateCombat(dt);if(mapDirty){mapDirty=false;shootMap()}
 updateVehicles(dt);const ride=mine_(),gunSeat=ride&&(ride.s===0||(ride.t.gun&&ride.s===1));
 if(!down){if(!ride)stepPlayer(dt);cool-=dt;
  if(reload){reload-=dt;if(reload<=0){reload=0;if(gi===sideW)ammo=guns[gi].mag;else{const n=Math.min(guns[gi].mag-ammo,reserve);ammo+=n;reserve-=n}}}else if(firing&&cool<=0&&!vault&&!gunSeat&&!((semi||forcedSemi(guns[gi]))&&pressShot&&!guns[gi].melee)){pressShot=true;if(guns[gi].melee)swing();else if(ammo>0)shoot();else doReload()}}
 else if(crawl())crawlStep(dt);
 eyeH+=((prone?.42:slide>0?.8:duck?1.1:1.65)-eyeH)*Math.min(1,dt*12);if(down)eyeH=.5;const g=guns[gi],base=S.opt.fov;adsT=Math.max(0,Math.min(1,adsT+(aim&&!reload?dt:-dt)/g.ads));let fov=aim?base+((g.zoom||54)-base)*adsT:slide>0?base+10:sprinting()?base+8:base;if(aim&&g.opt&&window.MIRAS&&MIRAS.zf)fov=MIRAS.zf(fov,adsT,g);if(Math.abs(cam.fov-fov)>.1){cam.fov+=(fov-cam.fov)*Math.min(1,dt*12);cam.updateProjectionMatrix()}
 const scoped=aim&&(g.scope||g.opt)&&adsT>(g.opt?.4:.9)&&!down;/* ENTREGA 140: la mira sale a mitad de la animación (antes se veía primero el punto rojo del arma) */$('lente').style.display='none';gunMesh.visible=!scoped&&(!down||crawl());if(window.MIRAS)MIRAS.show(scoped?(g.opt||null):null);
 for(const b of bots)animate(b.m,dt,b.shot);for(const o of others.values())animate(o.m,dt,o.shot);
 for(let i=fx.length-1;i>=0;i--){const q=fx[i];q.life-=dt;q.v.y-=10*dt;q.m.position.addScaledVector(q.v,dt);if(q.life<=0){scene.remove(q.m);q.m.geometry.dispose();q.m.material.dispose();fx.splice(i,1)}}
 recoverRecoil(dt);placeCamera(dt);audioListen();sunFollow();
 if(isHost&&playing){updateBots(dt);if(playing)updateMatch(dt)}else tleft-=dt;
 if(!vehicleCamera())gunMesh.visible=!scoped&&(!down||crawl());selfModel();thirdCamera(dt);
 updateAmbient(dt);
 if(phase!=='juego')return;hud();vehicleHud();mapT-=dt;if(mapT<=0){mapT=.12;drawMap()}ren.render(scene,cam)}
loading('Cargando Frente de Bloques',[()=>{if(!S.opt.tuned){S.opt.tuned=1;if(lowEnd())applyLow();else save()}applyOpt();applyHud();decorCull(0,1)},()=>{pick(classes[S.cls]?S.cls:1);respawn()},()=>buildFields(),()=>{wallet();modeLabel();soldierButton()},()=>{}],null);
// Si por un error raro un fotograma falla, el juego NO debe quedarse congelado: se captura el error, se sigue dibujando y se muestra un aviso pequeño.
let frErr=0,frMsg=null;
ren.setAnimationLoop(t=>{try{frame(t);frErr=0}catch(e){frErr++;console.error('frame',e);window.__lastErr=e&&e.stack||String(e);
  try{ren.render(scene,cam)}catch(e2){}
  if(frErr===1||frErr%120===0){if(!frMsg){frMsg=document.createElement('div');frMsg.style.cssText='position:fixed;left:6px;bottom:6px;z-index:9999;max-width:70vw;font:11px monospace;color:#fff;background:#a00c;padding:3px 6px;border-radius:5px;pointer-events:none';document.body.appendChild(frMsg)}
   frMsg.textContent='Error: '+String(e&&e.message||e).slice(0,110)+' ('+String((e&&e.stack||'').split('\n')[1]||'').trim().slice(-60)+')';frMsg.style.display='block';setTimeout(()=>{if(frMsg)frMsg.style.display='none'},7000)}
  if(frErr===20){try{if(window.ROYALE&&ROYALE.air){ROYALE.air=null;ROYALE.chute=false}}catch(e3){}}}});

// ----- cuenta previa de 15 s: elegir clase (las tomadas por tu equipo salen bloqueadas) y comprar equipo -----
let preT=0,preBuy=null,preSet=false;
const PRE_BUY=[['kit','🩹','Botiquín',40],['plate','🛡️','Placa repuesto',60],['nade','💣','+2 granadas',30],['ammo','🔫','Cargadores extra',25]];
function prematch(){if(mode==='zombis'||!playing)return;preT=15;preBuy={kit:0,plate:0,nade:0,ammo:0};let o=$('previa');if(!o){o=el('div','',undefined,document.body);o.id='previa';o.style.cssText='position:fixed;inset:0;z-index:8;background:#000b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;color:#fff;overflow:auto'}o.style.display='flex';drawPre()}
function takenClass(c){return[...others.values()].some(p=>p.t===team&&p.cls===c&&!p.down&&p.id!==id)}
function drawPre(){const o=$('previa');o.innerHTML='';el('h2','',`Prepárate · ${Math.ceil(preT)} s`,o).style.margin='0';el('small','',`Moles: ${S.coins}`,o);
 const row=el('div','',undefined,o);row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center';
 classes.forEach((c,i)=>{const lock=takenClass(i)&&i!==next,b=el('button','chip'+(i===next?' verde':''),undefined,row);b.style.cssText='width:30%;min-width:96px;padding:8px'+(lock?';opacity:.4':'');b.innerHTML=`<b>${lock?'🔒 ':''}${c.n}</b><br><small>${lock?'Otro jugador la tiene':c.d}</small>`;b.onclick=()=>{if(lock)return;pick(i);drawPre()}});
 {const ls=classSets(next),rw=el('div','',undefined,o);rw.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px';el('small','','Equipamiento:',rw);
  ls.sets.forEach((st,i)=>{const w=WEAPONS[ALLOWED[next].includes(st.w)?st.w:ALLOWED[next][0]],np=Object.keys(st.a||{}).length,b=el('button','chip'+(i===ls.sel?' verde':''),undefined,rw);b.style.cssText='padding:7px 10px;min-width:110px';b.innerHTML='<b>Equipo '+(i+1)+'</b><br><small>'+w.n+(np?' · '+np+' accesorios':'')+'</small>';b.onclick=()=>{ls.sel=i;save();preSet=true;drawPre()}})}
 const sh=el('div','',undefined,o);sh.style.cssText='display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px';
 for(const[k,ic,n,p]of PRE_BUY){const b=el('button','chip',undefined,sh);b.style.cssText='padding:8px;min-width:96px';b.innerHTML=`${ic} <b>${n}</b><br><small>${p} · llevas +${preBuy[k]}</small>`;b.onclick=()=>{if(S.coins<p){say('No te alcanzan las moles');return}S.coins-=p;preBuy[k]++;save();wallet();drawPre()}}
 const go=el('button','chip verde','¡Listo! Empezar ya',o);go.style.cssText='padding:12px 22px;margin-top:8px;font-weight:bold';go.onclick=endPre}
function endPre(){const o=$('previa');if(!o||o.style.display==='none')return;o.style.display='none';preT=0;if(cls!==next||preSet){preSet=false;respawn(spawn(team))}if(preBuy){kits+=preBuy.kit;spare+=preBuy.plate;nades+=preBuy.nade*2;reserve+=preBuy.ammo*guns[mainW].mag;preBuy=null}}
function updatePre(dt){if(preT>0){preT-=dt;if(preT<=0)endPre();else{const h=$('previa').querySelector('h2');if(h)h.textContent=`Prepárate · ${Math.ceil(preT)} s`}}}
