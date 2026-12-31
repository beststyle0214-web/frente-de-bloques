// ENTREGA 197 — Podio 3D con copas y pantalla de ESTADÍSTICAS (2 pestañas: Equipos / Mi arma).
// 1) Cuenta daño y asistencias (solo lo calcula quien dirige la partida; el daño a jugadores lo avisa la víctima con 'dmgstat').
// 2) Cuenta tiros por arma en TU teléfono para saber tu arma más usada.
// 3) Pantalla final: podio (soldados 3D de lobby.js + copa debajo) → CONTINUAR → estadísticas.
(function(){
 const F='fotos/';
 const AS=new Map();              // víctima → Map(atacante → momento del último golpe) para asistencias
 const now=()=>performance.now();
 function addDmg(by,victim,d){if(!isHost||!playing||by==null||by===victim||!(d>0))return;const e=entry(by);e.dmg=(e.dmg||0)+d;let m=AS.get(victim);if(!m){m=new Map();AS.set(victim,m)}m.set(by,now())}
 // daño a bots (lo aplica siempre el anfitrión)
 try{const dB=damageBot;damageBot=function(b,d,by,i){const h0=b&&b.hp;const r=dB.apply(this,arguments);try{if(b&&by!==undefined&&isHost)addDmg(by,b.id,Math.max(0,Math.min(h0,h0-b.hp)))}catch(e){}return r}}catch(e){}
 // daño que recibo yo: si soy el anfitrión lo cuento, si no se lo aviso al anfitrión
 try{const hu=hurt;hurt=function(d,from,i){const h0=hp;const r=hu.apply(this,arguments);try{const dealt=Math.max(0,h0-hp);if(dealt>0&&from!=null){if(isHost)addDmg(from,id,dealt);else send({t:'dmgstat',by:from,to:id,d:Math.round(dealt)})}}catch(e){}return r}}catch(e){}
 try{NETX.on('dmgstat',m=>{if(isHost&&m&&m.by!=null)addDmg(m.by,m.to,+m.d||0)})}catch(e){}
 // asistencia: quien golpeó en los últimos 8 s a alguien que cayó, y no fue quien lo remató
 try{const rc=record;record=function(by,victim,i){try{if(isHost&&playing){const m=AS.get(victim);if(m){for(const[a,t]of m)if(a!==by&&a!==victim&&now()-t<8000){entry(a).a=(entry(a).a||0)+1}AS.delete(victim)}}}catch(e){}return rc.apply(this,arguments)}}catch(e){}
 // ----- mi arma más usada (en este teléfono) -----
 let WU={},WK={},WX={},WX0={},LV0=1;
 function reinicia(){WU={};WK={};WX={};WX0=Object.assign({},S.wxp||{});LV0=level();AS.clear()}
 reinicia();
 try{const rp=resetPersonal;resetPersonal=function(){reinicia();return rp.apply(this,arguments)}}catch(e){}
 try{const sh=shoot;shoot=function(){try{WU[gi]=(WU[gi]||0)+1}catch(e){}return sh.apply(this,arguments)}}catch(e){}
 try{const gn=gain;gain=function(xp,w){if(w!==undefined)WX[w]=(WX[w]||0)+xp;return gn.apply(this,arguments)}}catch(e){}
 try{const kl=kill;kill=function(i){const r=kl.apply(this,arguments);try{if(i&&i.w!==undefined)WK[i.w]=(WK[i.w]||0)+1}catch(e){}return r}}catch(e){}
 // ----- estilos -----
 const st=document.createElement('style');
 st.textContent=`
 #fondoFin{position:fixed;inset:0;z-index:0;display:none;background:#0a0f14 center/cover no-repeat;pointer-events:none}
 #fondoFin::after{content:'';position:absolute;inset:0;background:radial-gradient(120% 100% at 50% 50%,#0000 40%,#000b 100%)}
 body.enfin #fondoFin{display:block}
 body.enfin #nombres{display:none!important}
 #vic{background:linear-gradient(#0008,#0000 28%,#0000 62%,#000a)!important}
 #vic .pod{display:none!important}
 #vic .pod3{position:absolute;inset:0;pointer-events:none}
 #vic .pod3 .sl{position:absolute;transform:translateX(-50%);text-align:center;width:min(30vw,200px)}
 #vic .pod3 .sl img.cup{height:min(15vh,64px);width:auto;filter:drop-shadow(0 4px 6px #000a)}
 #vic .pod3 .sl .n{font-weight:800;font-size:min(3.8vh,16px);text-shadow:0 2px 4px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #vic .pod3 .sl small{display:block;font-size:min(3vh,13px);color:#e8dcb8;text-shadow:0 1px 3px #000}
 #vic .pod3 .sl.p1 .n{color:#ffd54a}
 #vic .bj{bottom:min(2vh,10px)!important}
 #stats{position:fixed;inset:0;z-index:9;display:none;flex-direction:column;color:#fff;font-family:var(--tit);background:linear-gradient(#000a,#000c),url(${F}ui_fondo.jpg) center/cover,#0a0f14}
 #stats .cab{height:min(15vh,58px);flex:none;display:flex;align-items:center;gap:10px;padding:0 20px;box-sizing:border-box;border:0 solid transparent;border-width:0 calc(min(15vh,58px)*.42);border-image:url(${F}ui_barra.png) 0 50 0 50 fill/0 calc(min(15vh,58px)/2) 0 stretch}
 #stats .cab h2{margin:0;font-size:min(4.4vh,20px);letter-spacing:2px}
 #stats .tabs2{margin-left:auto;display:flex;gap:8px}
 #stats .tabs2 button{height:min(9vh,36px);padding:0 min(4vw,18px);font-weight:800;letter-spacing:1px;font-family:inherit;color:#fff;font-size:min(3.4vh,15px);border:0 solid transparent;border-width:0 calc(min(9vh,36px)*.42);border-image:url(${F}ui_btn_gris.png) 0 50 0 50 fill/0 calc(min(9vh,36px)/2) 0 stretch;background:none}
 #stats .tabs2 button.on{border-image:url(${F}ui_btn_oro.png) 0 50 0 50 fill/0 calc(min(9vh,36px)/2) 0 stretch;color:#2a1a00}
 #stats .cu{flex:1;min-height:0;overflow:auto;padding:8px 12px}
 #stats .eq{margin-bottom:8px;border:0 solid transparent;border-width:8px;border-image:url(${F}ui_tarjeta.png) 30 fill/8px stretch}
 #stats .eq h3{margin:0;padding:3px 8px;font-size:min(3.6vh,16px);letter-spacing:2px;text-transform:uppercase}
 #stats .eq h3.a{color:#6fb2ff}#stats .eq h3.r{color:#ff8a7a}#stats .eq h3.n{color:#f2c230}
 #stats table{width:100%;border-collapse:collapse;font-size:min(3.3vh,14px)}
 #stats th{color:#aab6c3;font-weight:600;text-align:right;padding:2px 6px;font-size:min(2.8vh,12px);letter-spacing:1px}
 #stats th:first-child,#stats td:first-child{text-align:left}
 #stats td{text-align:right;padding:3px 6px;border-top:1px solid #ffffff14}
 #stats td.nm{text-align:left;white-space:nowrap;max-width:34vw;overflow:hidden;text-overflow:ellipsis}
 #stats tr.yo td{background:#f2c23024;color:#ffe08a;font-weight:800}
 #stats tr.mvp td.nm::after{content:' ★';color:#ffd54a}
 #stats .arma{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:6px 0 10px}
 #stats .arma img{width:min(20vh,90px);height:min(20vh,90px);object-fit:contain}
 #stats .arma b{font-size:min(5vh,22px);display:block}
 #stats .arma small{color:#cfd8e1;font-size:min(3.3vh,14px)}
 #stats .barra{height:min(3.4vh,14px);border-radius:8px;background:#ffffff22;overflow:hidden;margin:6px 0 2px}
 #stats .barra i{display:block;height:100%;background:linear-gradient(90deg,#f2c230,#ffdf7a)}
 #stats .nvl{color:#7dff9a;font-weight:800}
 #stats .des{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}
 #stats .des span{padding:4px 10px;border-radius:14px;border:1px solid #f2c230;background:#2a2410;font-size:min(3.2vh,14px)}
 #stats .pie2{flex:none;display:flex;gap:10px;justify-content:center;align-items:center;padding:6px 12px 8px;box-sizing:border-box}
 #stats .pie2 button{white-space:nowrap;height:min(11vh,44px);padding:0 min(4vw,20px);font-weight:800;letter-spacing:1px;font-family:inherit;color:#fff;font-size:min(3.6vh,16px);border:0 solid transparent;border-width:0 calc(min(11vh,44px)*.42);border-image:url(${F}ui_btn_gris.png) 0 50 0 50 fill/0 calc(min(11vh,44px)/2) 0 stretch;background:none}
 #stats .pie2 button.go{border-image:url(${F}ui_btn_oro.png) 0 50 0 50 fill/0 calc(min(11vh,44px)/2) 0 stretch;color:#2a1a00}
 #vic .bj #vGo{display:none!important}#vic .bj #vNext{display:flex;align-items:center;justify-content:center}
 `;
 document.head.appendChild(st);
 const ff=document.createElement('div');ff.id='fondoFin';document.body.prepend(ff);
 const SC=document.createElement('div');SC.id='stats';document.body.appendChild(SC);
 const ICW=['w_asalto','w_carabina','w_subfusil','w_ametra','w_tirador','w_precision','w_pistola','w_escopeta','w_lanza'];
 let tab=0,sk='';
 const esc=s=>String(s==null?'':s).replace(/[<>&"]/g,'');
 const kd=r=>(r.k/Math.max(1,r.d)).toFixed(2);
 function tabla(rows,cls,titulo,tc){
  if(!rows.length)return '';
  const best=rows.slice().sort((a,b)=>b.pts-a.pts)[0];
  return `<div class="eq"><h3 class="${tc}">${titulo}</h3><table><tr><th>JUGADOR</th><th>PTS</th><th>BAJAS</th><th>MUERTES</th><th>K/D</th><th>DAÑO</th><th>CABEZA</th><th>ASIST.</th></tr>${rows.map(r=>`<tr class="${r.id===id?'yo':''} ${r===best?'mvp':''}"><td class="nm">${esc(r.n||'Jugador')}</td><td>${r.pts|0}</td><td>${r.k|0}</td><td>${r.d|0}</td><td>${kd(r)}</td><td>${r.dmg|0}</td><td>${r.hs|0}</td><td>${r.a|0}</td></tr>`).join('')}</table></div>`}
 function equipos(){
  const rows=((result&&result.rows)||[]).map(r=>({...r}));
  if(!rows.length)return '<div class="eq"><h3 class="n">Sin datos</h3><div style="padding:8px">No llegaron los datos de la partida.</div></div>';
  rows.sort((a,b)=>b.pts-a.pts||b.k-a.k);
  if(CQ()){return tabla(rows.filter(r=>r.t===0),0,'Equipo azul'+(score?' · '+Math.round(score[0]):''),'a')+tabla(rows.filter(r=>r.t===1),0,'Equipo rojo'+(score?' · '+Math.round(score[1]):''),'r')}
  if(mode==='zombis')return tabla(rows.filter(r=>r.t===0),0,'Supervivientes','a')+tabla(rows.filter(r=>r.t===1),0,'Zombis','r');
  return tabla(rows,0,'Clasificación','n')}
 function arma(){
  let w=null,best=-1;for(const k in WU)if(WU[k]>best){best=WU[k];w=+k}
  if(w===null){for(const k in WX)if(WX[k]>best){best=WX[k];w=+k}}
  if(w===null||!WEAPONS[w])return '<div class="eq"><h3 class="n">Mi arma</h3><div style="padding:8px">No disparaste ningún arma en esta partida.</div></div>';
  const W=WEAPONS[w],x0=WX0[w]||0,x1=(S.wxp&&S.wxp[w])||0,gan=WX[w]||0,l0=1+Math.floor(Math.sqrt(x0/250)),l1=weaponLevel(w),sig=250*l1*l1,ant=250*(l1-1)*(l1-1),pct=Math.max(0,Math.min(100,(x1-ant)/Math.max(1,sig-ant)*100));
  const L1=level(),des=[];if(L1>LV0)for(const k in PARTS)PARTS[k].o.forEach(o=>{if(o[1]>LV0&&o[1]<=L1&&!o[3])des.push((k==='camo'?'Pintura ':PARTS[k].t+': ')+o[0])});
  return `<div class="eq"><h3 class="n">Tu arma más usada</h3><div style="padding:6px 10px"><div class="arma"><img alt="" src="${F}ic_${ICW[W.cat]||'w_asalto'}.png"><div><b>${esc(W.n)}</b><small>${esc(WCATS[W.cat]||'')} · ${best>0?(WU[w]||0)+' disparos':''} · ${WK[w]||0} bajas</small></div></div>
  <div>Nivel del arma: <b>${l1}</b>${l1>l0?` <span class="nvl">¡SUBIÓ DEL ${l0} AL ${l1}!</span>`:''}</div>
  <div class="barra"><i style="width:${pct}%"></i></div><small>XP del arma: ${x1} / ${sig}${gan?` · <b style="color:#7dff9a">+${gan} XP en esta partida</b>`:''}</small>
  ${des.length?`<div style="margin-top:8px"><small>NUEVOS DESBLOQUEOS (subiste al nivel ${L1})</small><div class="des">${des.map(d=>`<span>${esc(d)}</span>`).join('')}</div></div>`:''}</div></div>`}
 function dibuja(){
  SC.innerHTML=`<div class="cab"><h2>ESTADÍSTICAS DE LA PARTIDA</h2><div class="tabs2"><button data-t="0" class="${tab===0?'on':''}">EQUIPOS</button><button data-t="1" class="${tab===1?'on':''}">MI ARMA</button></div></div><div class="cu">${tab?arma():equipos()}</div>
  <div class="pie2"><button id="sAs">Volver a la sala</button><button id="sLo">Lobby</button><button class="go" id="sGo">${isHost?'CONTINUAR':'ESPERANDO…'}</button></div>`;
  SC.querySelectorAll('.tabs2 button').forEach(b=>b.onclick=()=>{tab=+b.dataset.t;sk='';dibuja()});
  SC.querySelector('#sAs').onclick=()=>$('asala').click();SC.querySelector('#sLo').onclick=()=>$('salir').click();SC.querySelector('#sGo').onclick=()=>{if(isHost)$('otra').click()}}
 // ----- podio: copa y nombre debajo de cada soldado 3D -----
 const CUP=['oro','plata','bronce'];
 function podio(){
  const v=document.getElementById('vic');if(!v||v.style.display==='none')return;let p=v.querySelector('.pod3');
  const top=(result&&result.top)||[];if(!p){p=document.createElement('div');p.className='pod3';v.appendChild(p)}
  if(p.dataset.k!==JSON.stringify(top.map(e=>e.id))){p.dataset.k=JSON.stringify(top.map(e=>e.id));p.innerHTML=top.map((e,i)=>`<div class="sl p${i+1}"><img class="cup" alt="" src="${F}ic_cu_${CUP[i]}.png" onerror="this.onerror=null;this.src='${F}ic_m_trofeo.png';this.style.filter='${['none','grayscale(1) brightness(1.4)','sepia(1) saturate(2.5) hue-rotate(-20deg) brightness(.8)'][i]}'"><div class="n">${['1.º','2.º','3.º'][i]} · ${esc(e.n||'Jugador')}</div><small>${e.k|0} bajas · ${Math.round(e.pts||0)} pts</small></div>`).join('')}
  // posición horizontal = la del soldado 3D; verticalmente debajo de los pies
  Array.from(p.children).forEach((d,i)=>{const m=stage[i];if(!m)return;const q=m.position.clone();q.y=0;q.project(cam);d.style.left=((q.x+1)*50)+'%';d.style.top=((1-q.y)*50+1.5)+'%'})}
 // ----- control de pantallas -----
 window.STATS_ON=false;
 let lastPh='';
 setInterval(()=>{try{
  const fin=phase==='fin'&&result&&lastReward;
  document.body.classList.toggle('enfin',phase==='fin');
  if(phase!==lastPh){lastPh=phase;if(phase!=='fin')window.STATS_ON=false;if(phase==='fin'){tab=0;sk='';const won=lastReward&&lastReward.won;ff.style.backgroundImage=`url(${F}fondo_${won?'victoria':'derrota'}.jpg)`}}
  if(fin&&!window.STATS_ON)podio();
  if(fin&&window.STATS_ON){const k=JSON.stringify([result.rows,isHost,tab,WU,WX,S.stats.xp]);if(k!==sk||SC.style.display!=='flex'){sk=k;dibuja();SC.style.display='flex'}}
  else if(SC.style.display!=='none')SC.style.display='none';
  // el botón único del podio pasa a estadísticas
  const bj=document.querySelector('#vic .bj');if(bj&&!bj.querySelector('#vNext')){const b=document.createElement('button');b.id='vNext';b.className='go';b.textContent='CONTINUAR ›';b.onclick=()=>{window.STATS_ON=true;sk=''};bj.appendChild(b);const as=bj.querySelector('#vAs'),lo=bj.querySelector('#vLo');if(as)as.style.display='none';if(lo)lo.style.display='none'}
 }catch(e){}},120);
})();
