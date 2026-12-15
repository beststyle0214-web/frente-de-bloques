// Los bots hablan: avisan de enemigos, bajas, zonas, charlan entre ellos y contestan tus preguntas. Sin internet y con muy poco tráfico de red.
// Cada jugador (anfitrión o invitado) habla con los bots de SU equipo desde su propio teléfono: el anfitrión calcula, los demás reciben mensajes pequeños.
(()=>{
if(S.opt.charla===undefined)S.opt.charla=1;   // 0 apagada, 1 solo importante, 2 todo (incluye charla suelta)
const DIR=['al frente','a tu derecha','a tu espalda','a tu izquierda'];
const BANK={
 0:[d=>`¡Contacto ${DIR[d&3]}${d&4?', arriba':''}!`,d=>`Enemigo ${DIR[d&3]}${d&4?' en lo alto':''}`,d=>`¡Los veo ${DIR[d&3]}!`],
 1:[()=>'¡Recargando, cúbranme!',()=>'Cambio de cargador'],
 2:[()=>'¡Hombre caído!',()=>'¡Necesitamos un médico!',()=>'¡Han herido a uno de los nuestros!'],
 3:[()=>'Uno menos',()=>'Enemigo abatido',()=>'¡Lo tengo!'],
 4:[()=>'¡Granada!',()=>'¡Granada, al suelo!'],
 5:[d=>`¡La zona ${'ABC'[d]} es nuestra!`,d=>`Zona ${'ABC'[d]} asegurada`],
 6:[d=>`¡Perdimos la zona ${'ABC'[d]}!`,d=>`Nos quitaron la zona ${'ABC'[d]}`],
 7:[()=>'Estoy herido, necesito cobertura',()=>'¡Me han dado!'],
 11:[d=>`¡Zombis ${DIR[d&3]}!`,d=>`Algo se mueve ${DIR[d&3]}...`,d=>`¡Vienen ${DIR[d&3]}!`]};
const CHAT=[['¿Todo tranquilo por ahí?','Todo despejado.'],['Casi no me queda munición.','Ahorra balas, soldado.'],['Este mapa es enorme.','Mantén los ojos abiertos.'],['¿Alguien tiene agua?','Después del combate.'],['Me duelen los pies.','Deja de quejarte.'],['Qué silencio...','No me gusta nada.'],['Buen trabajo, equipo.','Todavía no termina.']];
const PRI={0:1,1:2,2:1,3:2,4:1,5:1,6:1,7:2,11:1};
const SAL=['¡Aquí estamos, jefe!','Te escuchamos, jefe.','Listos para lo que mandes.','¡Gracias, jefe!'];
const pad=document.createElement('div');pad.style.cssText='position:fixed;left:8px;bottom:44px;z-index:54;pointer-events:none;font:13px sans-serif;max-width:min(360px,60vw)';document.body.appendChild(pad);
const lines=[];
function show(b,txt,pri,dist){const d=document.createElement('div');d.style.cssText='background:#000a;color:#fff;padding:3px 8px;border-radius:8px;margin-top:3px;transition:opacity .6s';
 const n=document.createElement('b');n.style.color='#7fd0ff';n.textContent=b.name?b.name+': ':'';d.append(n,txt);pad.appendChild(d);lines.push(d);while(lines.length>4)lines.shift().remove();
 setTimeout(()=>{d.style.opacity=0;setTimeout(()=>d.remove(),700)},4200);
 if(S.opt.vozresp&&window.speechSynthesis&&(pri===1||!speechSynthesis.speaking)){try{if(speechSynthesis.pending)speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.lang='es-ES';const n_=+(String(b.id||'1')).slice(1)||1;u.pitch=.55+(n_%5)*.15;u.rate=1.05+(n_%3)*.08;u.volume=Math.max(.25,Math.min(1,1-(dist||0)/55));speechSynthesis.speak(u)}catch(e){}}}
const allowed=c=>((S.opt.charla|0)>0)&&((PRI[c]||1)<=(S.opt.charla|0));
const dirOf=(x,z,y,c)=>{const q=c.pos,dx=x-q.x,dz=z-q.z,f=dx*-Math.sin(c.yaw)+dz*-Math.cos(c.yaw),r=dx*Math.cos(c.yaw)+dz*-Math.sin(c.yaw),a=Math.atan2(r,f)*57.3;return(Math.abs(a)<45?0:a>=45&&a<135?1:a<=-45&&a>-135?3:2)|((y-q.y)>2.5?4:0)};
const gT={},minute={},cool=new Map();
// ---------- HABLAR ----------
window.botSay=function(b,c,d,v,remote,ex){
 if(c==='raw'){show(b,d,1,0);return}
 const now=performance.now(),tk=b.t,geo=(c===0||c===11);
 if(!remote){if(now-(gT[tk]||0)<1500)return;if((cool.get(b.id+c)||0)>now)return;minute[tk]=(minute[tk]||[]).filter(t=>now-t<60000);if(minute[tk].length>=18)return;minute[tk].push(now);gT[tk]=now;cool.set(b.id+c,now+(c===0?9000:6000))}
 const arr=BANK[c];if(!arr)return;v=v===undefined?Math.random()*arr.length|0:v;
 if(!remote&&isHost&&online)send({t:'habla',i:b.id,c,v,d:d|0,x:ex?+ex.x.toFixed(1):0,y:ex?+ex.y.toFixed(1):0,z:ex?+ex.z.toFixed(1):0});
 if(b.t!==team||!allowed(c))return;
 if(geo&&ex)d=dirOf(ex.x,ex.z,ex.y,meCtx());
 const dist=Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z);if(dist>50&&c!==5&&c!==6)return;
 show(b,arr[v%arr.length](d|0),PRI[c]||1,dist)};
// ---------- MENSAJES DE RED ----------
NETX.on('habla',m=>{
 if(m.c==='raw'){if(m.to!==id)return;const b=bots.find(o=>o.id===m.i)||{name:'',t:team,id:'x',m:{position:pos}};show(b,m.txt,1,0);return}
 if(isHost)return;const b=bots.find(o=>o.id===m.i);if(!b||b.t!==team)return;
 if(m.c===98){const p=CHAT[m.v];if(p&&(S.opt.charla|0)>=2)show(b,p[m.d?1:0],2,Math.hypot(b.m.position.x-pos.x,b.m.position.z-pos.z));return}
 botSay(b,m.c,m.d,m.v,true,(m.c===0||m.c===11)?{x:m.x,y:m.y,z:m.z}:null)});
NETX.on('curar',m=>{if(m.to===id)hp=Math.min(100,hp+(m.v|0))});
NETX.on('pregunta',m=>{if(!isHost)return;BOTS.reply(m.k,m.r,{id:m.id,team:m.team,local:false,hp:m.hp,yaw:m.yaw,pos:{x:m.px,y:m.py,z:m.pz}})});
// ---------- DETECTORES (solo el anfitrión, 2 veces por segundo; sirven a todos los equipos que tengan jugadores) ----------
const humansOf=t=>{const l=[];if(team===t)l.push(humanPos(id));for(const o of others.values())if(o.t===t)l.push({x:o.m.position.x,y:o.m.position.y,z:o.m.position.z});return l.filter(Boolean)};
const nearH=(b,hs)=>hs.reduce((m,h)=>Math.min(m,Math.hypot(b.m.position.x-h.x,b.m.position.z-h.z)),1e9);
const st=new Map(),zoByTeam={};let chatT=20+Math.random()*20;const medics=new Map();
setInterval(()=>{if(!isHost||typeof playing==='undefined'||!playing||phase!=='juego')return;if(!(S.opt.charla|0)&&!online)return;
 const teams=new Set([team]);for(const o of others.values())teams.add(o.t);
 for(const t of teams){if(isZ(t))continue;const hs=humansOf(t),ms=mineT(t);if(!hs.length)continue;
  for(const b of ms){const s=st.get(b.id)||{};
   if(b.seen!=null&&s.seen==null&&b.last&&nearH(b,hs)<45){const foe=bots.find(o=>o.id===b.seen);botSay(b,mode==='zombis'&&foe&&isZ(foe.t)?11:0,0,undefined,false,{x:b.last.x,y:b.last.y,z:b.last.z})}
   const k=(typeof board!=='undefined'&&board.get(b.id)||{}).k|0;if(s.k!==undefined&&k>s.k&&nearH(b,hs)<45)botSay(b,3);
   if(s.hp>=40&&b.hp<40&&nearH(b,hs)<45)botSay(b,7);
   st.set(b.id,{seen:b.seen,k,hp:b.hp,down:b.down})}
  for(const b of bots)if(b.t===t&&!isZ(b.t)){const s=st.get(b.id)||{};if(b.down&&!s.down){const hh=ms.filter(o=>nearH(o,hs)<40).sort((a,c)=>a.m.position.distanceTo(b.m.position)-c.m.position.distanceTo(b.m.position))[0];if(hh)botSay(hh,2)}st.set(b.id,{...s,seen:b.seen,down:b.down})}
  if(typeof zones!=='undefined'&&typeof CQ==='function'&&CQ()){const o=zones.map(z=>z.o),pz=zoByTeam[t];if(pz)o.forEach((v,i)=>{if(v!==pz[i]){const h=ms.slice().sort((a,c)=>nearH(a,hs)-nearH(c,hs))[0];if(h&&v===t)botSay(h,5,i);else if(h&&pz[i]===t)botSay(h,6,i)}});zoByTeam[t]=o}}
 // charla suelta (solo del equipo del anfitrión y quienes lo escuchen)
 if((chatT-=.5)<=0){chatT=25+Math.random()*30;for(const t of teams){const ms=mineT(t),hs=humansOf(t);if(!hs.length||ms.some(b=>b.seen!=null)||ms.length<2)continue;const c=ms.sort((a,b)=>nearH(a,hs)-nearH(b,hs)).slice(0,2);if(nearH(c[0],hs)>=25)continue;const pi=Math.random()*CHAT.length|0,p=CHAT[pi];
   if(online){send({t:'habla',i:c[0].id,c:98,v:pi,d:0});setTimeout(()=>send({t:'habla',i:c[1].id,c:98,v:pi,d:1}),1700)}
   if(t===team&&(S.opt.charla|0)>=2){show(c[0],p[0],2,nearH(c[0],hs));setTimeout(()=>show(c[1],p[1],2,nearH(c[1],hs)),1700)}}}
 // médicos que van a curar a quien los llamó
 for(const[pid,m]of[...medics]){const q=humanPos(pid);if(!m.b||m.b.down||!q||performance.now()>m.until){medics.delete(pid);continue}
  if(Math.hypot(m.b.m.position.x-q.x,m.b.m.position.z-q.z)<2.8){if(pid===id)hp=Math.min(100,hp+45);else send({t:'curar',to:pid,v:45});tell({id:pid,local:pid===id},m.b,'Listo, ya estás curado.');m.b.ord=null;medics.delete(pid)}}
},500);
if(typeof botThrow==='function'){const bt=botThrow;botThrow=function(b,f){try{botSay(b,4)}catch(e){}return bt.apply(this,arguments)}}
// ---------- RESPUESTAS A TUS PREGUNTAS ----------
window.BOTS={reply(k,role,ctx){
  if(!ctx){ctx=meCtx();if(!isHost){if(!mineT(team).length){say('No hay bots en tu equipo');return 0}send({t:'pregunta',k,r:role,px:+pos.x.toFixed(1),py:+py.toFixed(1),pz:+pos.z.toFixed(1),yaw:+yaw.toFixed(2),hp:Math.round(hp)});say('🎤 Pregunta enviada');return 1}}
  let ms=mineT(ctx.team);if(!ms.length){tell(ctx,null,'No hay bots en tu equipo');return 0}
  const dq=b=>Math.hypot(b.m.position.x-ctx.pos.x,b.m.position.z-ctx.pos.z);
  if(role&&role!=='todos'){const f=ms.filter(b=>ORD.roleOf(b)===role);if(f.length)ms=f}
  const b=ms.sort((a,c)=>dq(a)-dq(c))[0],T=t=>tell(ctx,b,t);
  if(k==='saludo'){T(SAL[Math.random()*SAL.length|0]);return 1}
  if(k==='estado'){const z=typeof zones!=='undefined'&&CQ()?zones.map((z,i)=>z.o===ctx.team?'ABC'[i]:'').filter(Boolean):null;T(`Somos ${mineT(ctx.team).length} en pie`+(z!==null?`; zonas nuestras: ${z.length?z.join(', '):'ninguna'}`:'')+`. Tu vida: ${Math.round(ctx.hp)}.`);return 1}
  if(k==='enemigos'){const c=mineT(ctx.team).filter(o=>o.last&&o.memory>0).sort((a,c)=>dq(a)-dq(c))[0];if(c){const d=dirOf(c.last.x,c.last.z,c.last.y,ctx),m=Math.round(Math.hypot(c.last.x-ctx.pos.x,c.last.z-ctx.pos.z));tell(ctx,c,`Enemigo ${DIR[d&3]}${d&4?', arriba':''}, a ${m} metros.`)}else T('Sin contacto por ahora, jefe.');return 1}
  if(k==='curar'){const m=bots.filter(o=>o.t===ctx.team&&!o.down&&o.cls===2).sort((a,c)=>dq(a)-dq(c))[0];if(!m){T('No tenemos médico, jefe.');return 1}
   if(ctx.hp>=95){tell(ctx,m,'Estás bien de salud, jefe.');return 1}ordGive('medico','seguir',0,ctx);medics.set(ctx.id,{b:m,until:performance.now()+25000});tell(ctx,m,'¡Voy a curarte, aguanta!');return 1}
  if(k==='ayuda'){T('Puedes decirme: sígueme, cúbreme, quédate aquí, ve allí, ataca la zona B, defiende A, pon una bomba, reporte, ¿ves enemigos?');return 1}
  return 0}};
// ---------- OPCIÓN ----------
{const op=options;options=function(){op.apply(this,arguments);if(optTab===7){const b=document.querySelector('#pcuerpo .cont')||document.getElementById('pcuerpo');if(b){el('h3','','Charla de los bots',b);slider(b,'Charla de bots','charla',0,2,1,v=>['Apagada','Solo lo importante','Todo (con charla suelta)'][v|0])}}}}
})();
