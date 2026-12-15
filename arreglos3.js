// ============================================================================
// IA de bots, partes 2 y 3 (arreglos3.js). Todo offline. Módulos separados:
//   PERCEPCIÓN/MEMORIA: pizarra compartida, moral, miedo, lealtad (se guarda por nombre de bot)
//   DECISIÓN: personalidad por clase, supresión, granada "limpia-cuarto", minas, recarga con cobertura,
//             esquivar, golpe, rechazo de órdenes suicidas, director de IA y adaptación al jugador
//   COMUNICACIÓN: frases (botSay/tell), radio de supervivientes, bromas al terminar
//   HERRAMIENTAS: modo depuración, AITEST() y contadores AIC
// ============================================================================
(function(){
window.AIC={sup:0,melee:0,dodge:0,smoke:0,breach:0,mine:0,loot:0,reload:0,refuse:0,keep:0,share:0,miss:0,surprise:0,grenadeCamp:0,repl:0,ordMs:0,err:0};
const now=()=>performance.now(),R=Math.random;
const BB={0:{},1:{}};                    // pizarra compartida por equipo: último enemigo visto
S.bloy=S.bloy||{};
const nz=()=>typeof NZ!=='undefined'?NZ:[];
function ens(b){if(b.mor===undefined){b.mor=60+R()*25;b.fear=0;b.loy=S.bloy[b.name]!==undefined?S.bloy[b.name]:55;b.mag=b.cls===5?10:30;b.mines=b.cls===4?2:0;b.rlT=0;b.nades=b.nades===undefined?(b.cls===4?4:2):b.nades}}
const ok=b=>!b.down&&!b.veh&&!isZ(b.t);

// ---------- 1. Fuego de supresión (decisión) ----------
const bi=botInvestigate;
botInvestigate=function(b,dt){const r=bi(b,dt);
 try{if(r&&b.memory>0&&b.last&&b.cool<=0&&b.cls!==5&&!isZ(b.t)&&!(b.rlT>0)){const p=b.m.position,d=Math.hypot(b.last.x-p.x,b.last.z-p.z);
  if(d>6&&d<45&&R()<dt*(b.cls===3?2.4:1)){b.cool=.35+R()*.5;b.shot=now();const face=Math.atan2(p.x-b.last.x,p.z-b.last.z);b.m.rotation.y=face;remoteTracer(p,face);window.NT=b.t;sfxGun(guns[botW(b)]||guns[0],p);window.NT=undefined;send({t:'tirobot',i:b.id,w:botW(b)});AIC.sup++;
   if(b.t!==team&&Math.hypot(b.last.x-pos.x,b.last.z-pos.z)<4)window.__flinch=.18}}}catch(e){AIC.err++}
 return r};

// ---------- 2. Personalidad, moral y miedo al elegir plan ----------
window.botPlan=function(b,d,f){ens(b);const r=R(),pl=b.plan,t=now();
 if(d<2.4&&(b.mCd||0)<t){b.mCd=t+900;try{attack(b,f,45,{});AIC.melee++}catch(e){}return 'lado'}
 if(b.mor<30&&r<.55&&b.hp<80)return 'cubrir';           // desmoralizado: se esconde
 if(b.fear>.6&&r<.4)return 'cubrir';
 if(window.__camp&&r<.3&&d>10)return 'flanco';           // el jugador acampa: lo rodean
 switch(b.cls){
  case 1:if(d>8&&r<.35&&pl!=='cubrir'&&b.hp>40&&b.mor>45)return 'avanzar';break;
  case 5:if(d>14&&r<.5&&b.hp>45)return 'asomar';break;
  case 3:if(d>8&&r<.3&&b.hp>45)return 'asomar';break;
  case 2:if(b.hp<70&&r<.6)return 'cubrir';break;
  case 4:if(d>9&&d<24&&b.nades>0&&r<.4)try{botThrow(b,f)}catch(e){}break}
 return pl};

// ---------- 3. Errores humanos: mala puntería ocasional, peor con moral baja y según el director ----------
const oatk=attack;
attack=function(b,f,d,info){try{if(b&&b.m&&!isZ(b.t)&&b.cls!==undefined&&f&&(f.me||f.o||f.b)){ens(b);const m=.07+(b.mor<30?.22:0)+(b.fear>.6?.14:0)+DIR.miss;if(R()<Math.max(0,m)&&d<40){AIC.miss++;return}}}catch(e){}return oatk.apply(this,arguments)};

// ---------- 4. Daño: moral/lealtad por muertes, fuego amigo y favores ----------
const odb=damageBot;
damageBot=function(b,d,by,i){const was=!b.down;let r;try{ens(b)}catch(e){}r=odb.apply(this,arguments);
 try{if(by===id&&b.t===team&&!isZ(b.t)){b.loy-=12;b.mor-=8;tell(meCtx(),b,['¡Cuidado, soy de los tuyos!','¡Oye, fuego amigo!'][R()*2|0])}
  if(b.hp<(b._hp||100)-10)b.fear=Math.min(1,b.fear+.2);
  if(was&&b.down){if(typeof by==='string'&&by[0]==='b'){const k=bots.find(o=>o.id===by);if(k){ens(k);k.mor=Math.min(100,k.mor+12)}}
   if(by===id){DIR.kills++;for(const o of bots)if(o.t===team&&ok(o)){ens(o);o.mor=Math.min(100,o.mor+4)}}}}catch(e){}
 return r};
const oup=upBot;
upBot=function(b){oup.apply(this,arguments);try{ens(b);if(Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z)<3.5&&b.t===team){b.loy=Math.min(100,b.loy+12);b.mor=Math.min(100,b.mor+10);b.owes=1;botSay(b,'raw','¡Gracias, jefe! Te debo una.')}}catch(e){}};

// ---------- 5. Órdenes: rechazo de órdenes suicidas, interrupciones y malentendidos ----------
const og=window.ordGive;
window.ordGive=function(role,k,arg,ctx){const t0=now(),prev=new Map(bots.map(b=>[b,b.ord]));const r=og.apply(this,arguments);
 try{const c=ctx||meCtx();for(const b of bots){if(b.ord===prev.get(b)||b.down||isZ(b.t))continue;ens(b);const po=prev.get(b);
   if(po&&po.k==='bomba'&&po.ph===1&&k!=='libre'){b.ord=po;tell(c,b,'Espera, estoy plantando la bomba.');AIC.keep++;continue}
   const risky=k==='ir'||k==='atacar'||k==='bomba';
   if(risky&&(b.hp<35||b.mor<25||b.loy<25)&&R()<.85){b.ord=po||null;tell(c,b,b.hp<35?'Estoy muy herido, ahí no voy.':b.loy<25?'Ya no confío en ti, jefe. Eso es suicida.':'No pienso ir ahí, es una locura.');b.loy=Math.max(0,b.loy-1);AIC.refuse++;continue}
   if(b.loy<12&&k!=='libre'&&R()<.5){b.ord=po||null;tell(c,b,'No me da la gana.');AIC.refuse++;continue}
   if(R()<.03&&k!=='libre'){b.ord=po||null;tell(c,b,'¿Cómo? No te oí bien, repite.');AIC.refuse++}}}catch(e){AIC.err++}
 AIC.ordMs=Math.round(now()-t0);return r};

// ---------- 6. Bucle principal: moral, recarga, pizarra, minas, granada, botín, esquivar, humo ----------
const ub=updateBots;let svT=0;
updateBots=function(dt){const r=ub.apply(this,arguments);
 if(window.AILITE&&((window.__lf=(window.__lf||0)+1)&1))return r;
 try{const t=now();const allies={};for(const b of bots){if(!isZ(b.t))(allies[b.t]=allies[b.t]||[]).push(b)}
  svT+=dt;const save_=svT>10;if(save_)svT=0;
  for(const b of bots){if(isZ(b.t))continue;ens(b);
   if(b.down){if(!b._wd){b._wd=1;for(const o of allies[b.t]||[]){if(o===b||o.down)continue;const d=Math.hypot(o.m.position.x-b.m.position.x,o.m.position.z-b.m.position.z);if(d<40){o.mor-=o.cls===0?4:10;o.fear=Math.min(1,o.fear+.3);o.lost=(o.lost||0)+1}}}continue}
   b._wd=0;if(b.veh)continue;
   b.mor=Math.min(b.mor<85?85:b.mor,b.mor+dt*.6);b.mor=Math.max(0,b.mor);b.fear=Math.max(0,b.fear-dt*.08);b._hp=b.hp;
   if(save_)S.bloy[b.name]=Math.round(b.loy);
   if(b.loy<100&&Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z)<30&&b.t===team)b.loy=Math.min(100,b.loy+dt*.02);
   const p=b.m.position,sees=b.seen!=null;
   // pizarra compartida
   if(sees&&b.last)BB[b.t].enemy={x:b.last.x,y:b.last.y,z:b.last.z,t:t};
   else if(!sees&&b.memory<=0&&!b.ord&&BB[b.t].enemy&&t-BB[b.t].enemy.t<8000&&Math.hypot(BB[b.t].enemy.x-p.x,BB[b.t].enemy.z-p.z)<45&&R()<dt*.4){b.last={...BB[b.t].enemy};b.memory=6}
   // recarga real: se acaba el cargador, se agacha y busca cobertura
   if(b.shot!==b._sh){b._sh=b.shot;b.mag--}
   if(b.mag<=0&&!(b.rlT>0)){b.rlT=b.cls===5?3.4:2.4;AIC.reload++;botSay(b,1);if(b.last&&!b.cover){b.cover=findCover(b,new T.Vector3(b.last.x,b.last.y+1.5,b.last.z))}}
   if(b.rlT>0){b.rlT-=dt;b.cool=Math.max(b.cool,.25);if(b.cover){const dx=b.cover.x-p.x,dz=b.cover.z-p.z,l=Math.hypot(dx,dz);if(l>.4)sidestep(b,dx/l*5.6,dz/l*5.6,dt)}try{pose(b.m,false,1)}catch(e){}if(b.rlT<=0){b.mag=b.cls===5?10:30;b.cover=null}}
   else if(b.mag<=5&&!b._lw&&(b._lwT||0)<t){b._lw=1;b._lwT=t+20000;botSay(b,'raw','Me quedo sin balas.')}else if(b.mag>5)b._lw=0;
   // Apoyo comparte munición
   if(b.cls===3&&(b.shT||0)<t){for(const o of allies[b.t]||[])if(o!==b&&!o.down&&o.mag<=5&&Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z)<6){o.mag=o.cls===5?10:30;o.rlT=0;b.shT=t+15000;AIC.share++;botSay(b,'raw','Toma munición, '+o.name.replace('Bot ','')+'.');break}}
   // minas del Ingeniero
   if(b.cls===4&&b.mines>0&&!sees&&(b.mnT||0)<t&&R()<dt*.12&&b.t!==undefined){b.mnT=t+20000;b.mines--;const x=p.x-Math.sin(b.m.rotation.y)*1.6,z=p.z-Math.cos(b.m.rotation.y)*1.6;if(!blocked(x,z,p.y,1,.3,.2)){const d=[x,floor(x,z,p.y+.2,.3,.2),z,'mina',newUid(),b.t,b.id];try{plant(d,true);send({t:'mina',d});AIC.mine++;botSay(b,'raw','Mina colocada, ojo por dónde pisan.')}catch(e){}}}
   // granada "limpia-cuarto": hay enemigo oculto cerca y un compañero acompaña
   if(b.nades>0&&b.memory>0&&b.last&&!sees&&(b.brT||0)<t){const d=Math.hypot(b.last.x-p.x,b.last.z-p.z);
    if(d>8&&d<22&&(allies[b.t]||[]).some(o=>o!==b&&!o.down&&Math.hypot(o.m.position.x-p.x,o.m.position.z-p.z)<10)){b.brT=t+14000;try{botThrow(b,{p:new T.Vector3(b.last.x,b.last.y,b.last.z)});botSay(b,4);AIC.breach++}catch(e){}}}
   // recoger armas tiradas: sacan munición y una granada (no cambian de arma)
   if((b.dpT=(b.dpT||0)-dt)<=0){b.dpT=.6;for(let i=drops.length-1;i>=0;i--){const dd=drops[i];if(Math.hypot(dd.m.position.x-p.x,dd.m.position.z-p.z)<2.2&&Math.abs(dd.m.position.y-p.y)<2){scene.remove(dd.m);drops.splice(i,1);b.nades=Math.min(3,b.nades+1);b.mag=b.cls===5?10:30;AIC.loot++;botSay(b,'raw','Recojo lo que dejaron.');break}}}
   // esquivar al ser herido
   if(b._h2!==undefined&&b.hp<b._h2-3&&(b.dc||0)<=0&&R()<.45&&sees){b.dg=.5;b.dgs=R()<.5?-1:1;b.dc=2.5;AIC.dodge++}b._h2=b.hp;b.dc=(b.dc||0)-dt;
   if(b.dg>0){b.dg-=dt;const a=b.m.rotation.y;sidestep(b,Math.cos(a)*8*b.dgs,-Math.sin(a)*8*b.dgs,dt);try{pose(b.m,false,1)}catch(e){}}
   // Médico: humo antes de reanimar
   if(b.cls===2&&(b.smk||0)<t&&(sees||b.memory>0)){const dn=(allies[b.t]||[]).find(o=>o.down&&o.m.position.distanceTo(p)<10);if(dn){b.smk=t+25000;try{smoke.burst(new T.Vector3(dn.m.position.x,dn.m.position.y+.5,dn.m.position.z),14,1.2,5,3.2);AIC.smoke++}catch(e){}}}
   // enemigos lanzan granada a un jugador que acampa
   if(window.__camp&&b.t!==team&&b.nades>0&&b.memory>0&&(b.gcT||0)<t){const d=Math.hypot(pos.x-p.x,pos.z-p.z);if(d>10&&d<28&&R()<dt*.25){b.gcT=t+15000;try{botThrow(b,{p:new T.Vector3(pos.x,py,pos.z)});AIC.grenadeCamp++}catch(e){}}}
  }}catch(e){AIC.err++;if(!window.__a3){window.__a3=1;console.error(e)}}
 return r};

// ---------- 7. Director de IA: ritmo (calma, tensión, oleada, sorpresa) y dificultad por grupo ----------
const DIR=window.DIR={miss:0,stress:0,phase:'calma',kills:0,deaths:0,t:0,calm:0,hi:0,sur:60+R()*40,lastHp:100,still:0};
let dd=0,lastDown=0;
setInterval(()=>{try{if(!playing||phase!=='juego'||down&&0)return;const d=1;DIR.t+=d;
 const dmg=Math.max(0,DIR.lastHp-hp);DIR.lastHp=hp;if(down&&!lastDown)DIR.deaths++;lastDown=down?1:0;
 const s=.5*(1-Math.max(0,hp)/100)+.3*Math.min(1,dmg/40)+.2*((typeof ammo==='number'&&ammo<=5)?1:0);DIR.stress+=(s-DIR.stress)*.15;
 DIR.calm=DIR.stress<.22?DIR.calm+d:0;DIR.hi=DIR.stress>.65?DIR.hi+d:0;
 const kd=(DIR.kills+1)/(DIR.deaths+1);let adj=0;if(DIR.t>60){adj+=kd>2.5?-.06:kd<.6?.08:0}
 if(DIR.calm>25){adj-=.03;DIR.phase='tensión'}else if(DIR.hi>8){adj+=.08;DIR.phase='alivio'}else DIR.phase=DIR.stress<.22?'calma':'combate';
 DIR.miss+=((adj)-DIR.miss)*.3;DIR.miss=Math.max(-.08,Math.min(.2,DIR.miss));
 // sorpresa: unos enemigos van a buscarte aunque no te hayan visto
 if(isHost&&(DIR.sur-=d)<=0&&!isZ(team)&&mode!=='dm'||isHost&&DIR.sur<=0){DIR.sur=90+R()*60;if(DIR.stress<.5){let n=0;for(const b of bots){if(n>=2)break;if(b.t!==team&&ok(b)&&b.seen==null&&!b.ord&&Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z)<90){b.inv={x:pos.x,y:py,z:pos.z,t:14};n++}}if(n){AIC.surprise++}else if(isZ(team)||mode==='zombis'){try{noise(pos.x+(R()-.5)*30,py,pos.z+(R()-.5)*30,50,team)}catch(e){}}}}
 // adaptación: ¿acampas?
 const mv=Math.hypot(pos.x-(DIR.px||pos.x),pos.z-(DIR.pz||pos.z));DIR.px=pos.x;DIR.pz=pos.z;DIR.still=mv<.4?DIR.still+d:0;window.__camp=DIR.still>7
}catch(e){AIC.err++}},1000);

// ---------- 8. Bot de reemplazo: si un amigo sale de la partida, un bot ocupa su lugar ----------
try{const od=others.delete.bind(others);others.delete=function(key){const o=others.get(key),nm=(typeof people!=='undefined'&&people.get(key)&&people.get(key).name)||'Amigo';const r=od(key);
 if(o&&isHost&&playing&&phase==='juego')setTimeout(()=>{try{if(typeof people!=='undefined'&&people.has(key))return;const b=addBot(o.t,o.cls===undefined?1:o.cls);b.name=nm+' (bot)';AIC.repl++;botSay(b,'raw','Cubro el puesto de '+nm+'.')}catch(e){AIC.err++}},80);return r}}catch(e){}

// ---------- 9. Herido de verdad: cojera, temblor y vista nublada ----------
const omv=move;move=function(p,dx,dz,y,H,step){if(p===pos&&typeof hp==='number'&&hp<35&&hp>0){dx*=.8;dz*=.8}return omv.call(this,p,dx,dz,y,H,step)};
const cs=document.createElement('style');cs.textContent='canvas.herido{filter:blur(1.4px) saturate(.7)}#aiDbg{position:fixed;left:6px;top:62px;z-index:60;background:#000b;color:#9f9;font:10px monospace;padding:4px 6px;border-radius:3px;white-space:pre;pointer-events:none;display:none;max-width:60vw}'+
 '#alerta{position:fixed;left:8px;top:96px;z-index:55;width:120px;font:11px sans-serif;color:#fff;display:none;pointer-events:none}#alerta i{display:block;height:7px;background:#ffffff33;border-radius:3px;overflow:hidden;margin-top:2px}#alerta u{display:block;height:100%;width:0;background:#6fdc6f}';document.head.appendChild(cs);
// ---------- 10. Armas que se atascan de vez en cuando ----------
let jamT=0;const osg=sfxGun;sfxGun=function(g,p){try{if(window.NT===undefined&&p&&playing&&!down&&Math.hypot(p.x-pos.x,p.z-pos.z)<1.2&&!(guns[gi]&&guns[gi].melee)&&now()>jamT&&R()<.004){jamT=now()+30000;reload=Math.max(reload,1.6);say('¡Arma atascada! Despejando...')}}catch(e){}return osg.apply(this,arguments)};

// ---------- render: temblor al estar herido y sacudida por balas cercanas ----------
const rr=ren.render.bind(ren);ren.render=function(s,c){if(s===scene&&c===cam){if(window.__flinch>0){window.__flinch-=.016;cam.rotation.x+=(R()-.5)*.02;cam.rotation.y+=(R()-.5)*.02}
  if(playing&&hp<30&&hp>0){cam.rotation.x+=(R()-.5)*.006;cam.rotation.y+=(R()-.5)*.006}ren.domElement.classList.toggle('herido',playing&&hp<20&&hp>0)}return rr(s,c)};

// ---------- 11. Señales sin voz: toca un bot de tu equipo para ordenarle en silencio ----------
const sil=document.createElement('div');sil.id='sil';sil.style.cssText='position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:58;background:#0b1118ee;border:1px solid #f2c230;border-radius:4px;padding:8px;display:none;color:#fff;font:14px sans-serif;text-align:center';document.body.appendChild(sil);
let silT=0;const hideSil=()=>{sil.style.display='none'};
function ordOne(b,k){const c=meCtx();if(!isHost){const role=ORD.roleOf(b);ordGive(role,k,0);return}
 const prevO=b.ord;b.mem=null;
 if(k==='libre')b.ord=null;else if(k==='seguir')b.ord={k,r:5,own:id};else if(k==='cubrir')b.ord={k:'seguir',r:3,own:id};else if(k==='quieto')b.ord={k};
 else if(k==='ir'){const a=aimPoint().p;if(!nav)buildFields();b.ord={k:'ir',f:field([{x:a.x,y:a.y,z:a.z}]),x:a.x,z:a.z,hold:1,own:id}}
 tell(c,b,{libre:'Vuelvo a lo mío',seguir:'¡Te sigo!',cubrir:'Te cubro',quieto:'Aquí me quedo',ir:'En camino'}[k]);ens(b);
 if((k==='ir')&&(b.hp<35||b.mor<25||b.loy<25)&&R()<.85){b.ord=prevO||null;tell(c,b,'No pienso ir ahí, es una locura.');AIC.refuse++}}
let dn=null;addEventListener('pointerdown',e=>{dn={x:e.clientX,y:e.clientY,t:now(),c:e.target===ren.domElement||e.target.tagName==='CANVAS'}},true);
addEventListener('pointerup',e=>{try{if(!dn||!dn.c||!playing||down||phase!=='juego')return;const m=Math.hypot(e.clientX-dn.x,e.clientY-dn.y),t=now()-dn.t;if(m>9||t>300)return;
 const rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1),cam);const mine_=bots.filter(b=>b.t===team&&ok(b)&&!DM());
 const hit=rc.intersectObjects(mine_.map(b=>b.m),true)[0];if(!hit||hit.distance>40)return;let o=hit.object;while(o&&!mine_.some(b=>b.m===o))o=o.parent;const b=o&&mine_.find(b=>b.m===o);if(!b)return;
 sil.innerHTML='<b>'+b.name+'</b> <small>('+ORD.roleOf(b)+')</small><br>'+[['Sígueme','seguir'],['Cúbreme','cubrir'],['Quieto','quieto'],['Ve allí','ir'],['Libre','libre']].map(([l,k])=>'<button data-k="'+k+'" style="margin:3px;padding:7px 10px;font-size:14px;background:#f2c230;color:#1b1500;border:0;border-radius:3px;font-weight:700">'+l+'</button>').join('');
 sil.style.display='block';clearTimeout(silT);silT=setTimeout(hideSil,4500);sil.onclick=ev=>{const k=ev.target.dataset&&ev.target.dataset.k;if(k){ordOne(b,k);hideSil()}}}catch(err){AIC.err++}},true);

// ---------- 12. Modo depuración (qué ve, oye y decide cada bot) ----------
const dbg=document.createElement('div');dbg.id='aiDbg';document.body.appendChild(dbg);
setInterval(()=>{try{if(!S.opt.aidbg||!playing){dbg.style.display='none';return}const l=bots.filter(b=>!isZ(b.t)||1).sort((a,c)=>a.m.position.distanceTo(cam.position)-c.m.position.distanceTo(cam.position)).slice(0,6);
 dbg.style.display='block';dbg.textContent='DIRECTOR '+DIR.phase+' estrés '+DIR.stress.toFixed(2)+' ajuste '+DIR.miss.toFixed(2)+(window.__camp?' ACAMPAS':'')+'\n'+l.map(b=>{ens(b);return (b.name||b.id).slice(0,10).padEnd(10)+' c'+b.cls+' '+(b.down?'CAIDO':(b.plan||'-').padEnd(8))+' ve:'+(b.seen!=null?'sí':'no')+' mem:'+Math.max(0,(b.memory||0)).toFixed(0)+' hp:'+(b.hp|0)+' mor:'+(b.mor|0)+' mie:'+b.fear.toFixed(1)+' lea:'+(b.loy|0)+' bal:'+b.mag+(b.ord?' ord:'+b.ord.k:'')}).join('\n')}catch(e){}},250);
{const op=options;options=function(){op.apply(this,arguments);try{if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b){el('h3','','Herramientas de la IA',b);onoff(b,'Modo depuración (muestra lo que ve, oye y decide cada bot)','aidbg')}}}catch(e){}}}

// ---------- 13. Indicador de ruido/alerta y del micrófono ----------
const al=document.createElement('div');al.id='alerta';al.innerHTML='<span id="alM">🎤</span> Ruido<i><u></u></i>';document.body.appendChild(al);
setInterval(()=>{try{const on=playing&&phase==='juego'&&(mode==='zombis'||S.opt.micsense);al.style.display=on?'block':'none';if(!on)return;let lv=0;for(const n of nz()){if(n.t>0){const d=Math.hypot(n.x-pos.x,n.z-pos.z);if(d<n.r*1.2)lv+=n.r*Math.max(0,n.t/1.6)/110}}lv=Math.min(1,lv);const u=al.querySelector('u');u.style.width=(lv*100)+'%';u.style.background=lv>.66?'#e8453c':lv>.33?'#f2c230':'#6fdc6f';
 al.querySelector('#alM').style.opacity=(S.opt.micsense!==false&&typeof mic!=='undefined'&&mic)?1:.35}catch(e){}},200);

// ---------- 14. Radio de supervivientes (historia y rumores) y bromas al terminar ----------
const STORY=['📻 «…si alguien me oye, estamos en el refugio del norte. Somos cinco…»','📻 «…la señal se corta. Vimos luces hacia el este. No se acerquen de noche…»','📻 «…encontré una nota: "no confíen en quien silba". No sé qué significa…»','📻 «…el último convoy salió a las seis. Nadie volvió a saber de él…»','📻 «…si escuchan esto, gracias por resistir. No están solos…»'];
let stI=0,radT=70+R()*50,rum=null;
setInterval(()=>{try{if(!playing||phase!=='juego'||down)return;radT-=1;
 if(rum&&now()>rum.exp)rum=null;
 if(rum&&Math.hypot(zones[rum.z].x-pos.x,zones[rum.z].z-pos.z)<14){const real=rum.real;rum=null;if(real){kits=Math.min(5,(kits||0)+1);say('📻 Era cierto: hallas un botiquín.')}else{say('📻 ¡Era una trampa! Se oye ruido cerca...');try{noise(pos.x,py,pos.z,55,team)}catch(e){}}}
 if(radT<=0){radT=110+R()*90;if(mode==='zombis'&&R()<.55||R()<.3){say(STORY[stI%STORY.length]);stI++}else if(zones&&zones.length){const z=R()*3|0;rum={z,real:R()<.55,exp:now()+90000};say('📻 «Rumor: hay suministros en la zona '+'ABC'[z]+'. No sé si fiarme…»')}}}catch(e){}},1000);
const osp=setPhase;setPhase=function(p){const was=phase;const r=osp.apply(this,arguments);
 try{if(p==='fin'&&was==='juego'){const win=typeof lastReward!=='undefined'&&lastReward&&lastReward.won,A=win?['¡Eso fue épico!','Buen trabajo, jefe.','Yo me llevo la mejor baja, no discutan.','¿Alguien tiene agua? Me muero de sed.']:['Qué paliza... ya nos desquitaremos.','Perdimos, pero estoy vivo.','La próxima la ganamos, jefe.'];const l=bots.filter(b=>b.t===team).slice(0,2);l.forEach((b,i)=>setTimeout(()=>{try{botSay(b,'raw',A[(R()*A.length)|0])}catch(e){}},400+i*900))}}catch(e){}
 if(p==='juego'){DIR.kills=0;DIR.deaths=0;DIR.t=0;DIR.miss=0;DIR.stress=0;DIR.sur=60+R()*40;DIR.lastHp=100}return r};

// ---------- 15. Pruebas automáticas y límite de rendimiento ----------
window.AITEST=function(){return{contadores:{...AIC},director:{fase:DIR.phase,estres:+DIR.stress.toFixed(2),ajuste:+DIR.miss.toFixed(2)},bots:bots.map(b=>({n:b.name,cls:b.cls,mor:b.mor|0,loy:b.loy|0,mag:b.mag,hp:b.hp|0}))}};
})();
