// Sala personalizada, pantalla de victoria/derrota y opciones de partida nuevas
(function(){
const $$=id=>document.getElementById(id);
const I=(n,x='')=>(typeof ico==='function'?ico(n,x):'');
S.opt=S.opt||{};
const css=document.createElement('style');css.textContent=`
#sl2,#vic{position:fixed;inset:0;z-index:8;display:none;color:#fff;font-family:var(--tit);text-align:left}
#sl2 *,#vic *{box-sizing:border-box}
#sl2{background:radial-gradient(120% 100% at 50% 0,#1c2733,#080c10 75%)}
#sl2 .cab{height:min(14vh,54px);display:flex;align-items:center;gap:8px;padding:0 10px;background:#0009;border-bottom:1px solid var(--lin)}
#sl2 .atr{width:36px;height:36px;border:2px solid var(--am);background:none;color:var(--am);display:flex;align-items:center;justify-content:center;border-radius:3px}#sl2 .atr svg{width:20px;height:20px}
#sl2 .cab h2{margin:0;font-size:clamp(15px,3.4vh,22px);letter-spacing:1px;font-weight:700;flex:1}
#sl2 .perf{padding:3px 12px;background:#0b1218ee;border:1px solid var(--lin);font-size:13px;font-weight:700;line-height:1.1}#sl2 .perf small{display:block;color:#aab6c3;font-weight:600;font-size:10px}
#sl2 .cu{position:absolute;left:0;right:0;top:min(14vh,54px);bottom:0;display:grid;grid-template-columns:min(30vw,232px) 1fr min(28vw,220px);gap:8px;padding:8px}
#sl2 .bx{background:#0b1218ee;border:1px solid var(--lin);border-radius:2px;display:flex;flex-direction:column;min-height:0}
#sl2 .bx>h3{margin:0;padding:5px 8px;font-size:clamp(12px,2.8vh,16px);letter-spacing:.5px;font-weight:700;border-bottom:1px solid var(--lin);background:#ffffff0e}
#sl2 .cf{overflow:auto;padding:6px 8px;display:flex;flex-direction:column;gap:5px;flex:1}
#sl2 .cf label{font-size:clamp(11px,2.5vh,14px);display:flex;align-items:center;justify-content:space-between;gap:6px;color:#dfe6ee;min-height:24px}
#sl2 .cf .ck{width:22px;height:22px;border:2px solid #fff9;background:none;color:var(--am);display:flex;align-items:center;justify-content:center;flex:none;border-radius:2px}#sl2 .cf .ck svg{width:16px;height:16px}
#sl2 .cf input[type=text],#sl2 .cf select{width:100%;height:30px;background:#0006;border:1px solid var(--lin);color:#fff;font-family:var(--cuerpo);font-size:14px;padding:0 8px}
#sl2 .cf input[type=range]{width:100%;accent-color:#f2c230}#sl2 .rg{display:flex;justify-content:space-between;font-size:10px;color:#aab6c3;margin-top:-3px}
#sl2 .lc{overflow:auto;flex:1;padding:4px 8px}#sl2 .hd,#sl2 .fi{display:grid;grid-template-columns:2fr .8fr 1.4fr 1fr 1fr;gap:6px;align-items:center;padding:6px 4px;font-size:clamp(10px,2.4vh,14px)}
#sl2 .hd{color:#9aa7b4;font-size:10px;letter-spacing:1px;border-bottom:1px solid var(--lin)}#sl2 .fi{border:1px solid var(--lin);margin-top:5px;background:#ffffff0a}#sl2 .fi.s{border-color:#8fd8ff}
#sl2 .fi button{height:28px;background:#2e7d46;border:1px solid #7fd69a;color:#fff;font-family:var(--tit);font-weight:700;letter-spacing:1px}#sl2 .ok{color:#7fe08f}#sl2 .am{color:var(--am)}
#sl2 .ip{display:none;gap:5px;padding:6px 8px;border-top:1px solid var(--lin)}#sl2 .ip input{flex:1;height:34px;background:#0006;border:1px solid var(--lin);color:#fff;font-size:16px;padding:0 8px;font-family:var(--cuerpo)}#sl2 .ip button{height:34px;padding:0 14px;background:#2e7d46;border:1px solid #7fd69a;color:#fff;font-family:var(--tit);font-weight:700}
#sl2 .pie2{display:flex;gap:6px;padding:6px 8px;border-top:1px solid var(--lin)}#sl2 .pie2 button,#sl2 .acc2 button{height:min(10vh,40px);flex:1;background:#0b1218;border:1px solid var(--lin);color:#fff;font-family:var(--tit);font-weight:700;letter-spacing:.5px;font-size:clamp(11px,2.5vh,15px);text-transform:uppercase;border-radius:2px}
#sl2 .rt{display:flex;flex-direction:column;gap:6px;min-height:0}#sl2 .mp2{position:relative;flex:1;min-height:0;border:1px solid var(--lin);overflow:hidden;background:#101820}#sl2 .mp2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.85}#sl2 .mp2 .t{position:absolute;inset:0;padding:5px 8px;background:linear-gradient(#000a,#0000 45%,#000d)}#sl2 .mp2 small{font-size:10px;letter-spacing:1px;color:#dfe6ee}#sl2 .mp2 b{display:block;font-size:clamp(14px,3.2vh,20px);line-height:1}
#sl2 .acc2{display:flex;flex-direction:column;gap:5px;flex:none}#sl2 .acc2 .go{background:linear-gradient(#ffd54a,#d8a410);border:1px solid #fff3b0;color:#1b1500;height:min(14vh,56px);font-size:clamp(15px,3.6vh,22px);box-shadow:0 0 14px #f2c23077}
/* victoria */
#vic{background:radial-gradient(120% 90% at 50% 20%,#4b5a66aa,#0b1015ee 70%)}
#vic .ban{position:absolute;left:12px;top:8px;padding:4px 40px;text-align:center}#vic .ban h1{margin:0;font-size:clamp(34px,10vh,64px);letter-spacing:3px;font-weight:700;line-height:1;background:linear-gradient(#fff3b0,#e0a818 60%,#9a6a08);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 #000a)}
#vic .ban.d h1{background:linear-gradient(#ffd0cc,#d84a40 60%,#7a1a14);-webkit-background-clip:text}
#vic .ban small{display:block;font-size:clamp(10px,2.4vh,14px);letter-spacing:1px;color:#e8eef4;font-weight:600}
#vic .pun{position:absolute;left:50%;top:10px;transform:translateX(-50%);text-align:center;background:#0b1218cc;border:1px solid var(--lin);padding:4px 24px}#vic .pun small{font-size:11px;letter-spacing:1px;display:block}#vic .pun b{font-size:clamp(22px,6vh,34px);font-weight:700}#vic .pun .a{color:#59a8ff}#vic .pun .r{color:#ff5a50}
#vic .inf{position:absolute;right:10px;top:10px;background:#0b1218cc;border:1px solid var(--lin);padding:4px 12px;font-size:12px;letter-spacing:.5px;font-weight:600}
#vic .pod{position:absolute;left:0;right:0;bottom:min(18vh,74px);display:flex;justify-content:center;gap:14px;align-items:flex-end}
#vic .pl{width:min(27vw,230px);border:1px solid var(--lin);background:#0b1218dd;display:flex;align-items:center;gap:8px;padding:6px 8px}#vic .pl.p1{border-color:var(--am);background:linear-gradient(90deg,#4a3808dd,#1d1608dd);transform:translateY(-14px)}
#vic .pl .n{font-size:clamp(11px,2.6vh,16px);font-weight:700;letter-spacing:.5px;line-height:1.05}#vic .pl small{font-size:clamp(9px,2.2vh,12px);color:#cfd8e1;display:flex;justify-content:space-between;gap:10px}#vic .pl .r{font-size:clamp(14px,3.4vh,22px);font-weight:700;color:var(--am)}
#vic .pl .av{width:36px;height:36px;border:1px solid var(--lin);background:#1b2630;display:flex;align-items:center;justify-content:center;flex:none}#vic .pl .av svg{width:24px;height:24px}
#vic .bj{position:absolute;left:10px;right:10px;bottom:8px;display:flex;align-items:flex-end;gap:8px}#vic .xp{white-space:nowrap;display:flex;align-items:center;gap:6px;background:#0b1218cc;border:1px solid var(--lin);padding:4px 10px;font-weight:700;font-size:14px}#vic .xp b{color:var(--am)}
#vic .bj button{height:min(12vh,48px);background:#0b1218dd;border:1px solid var(--lin);color:#fff;font-family:var(--tit);font-weight:700;padding:0 12px;letter-spacing:.5px;font-size:clamp(11px,2.5vh,14px);text-transform:uppercase}
#vic .bj .go{margin-left:auto;min-width:min(30vw,210px);height:min(14vh,56px);background:linear-gradient(#ffd54a,#d8a410);border:2px solid #fff3b0;color:#1b1500;font-size:clamp(16px,4vh,24px);box-shadow:0 0 14px #f2c23077}
#fin{visibility:hidden}
`;document.head.appendChild(css);
// ---------- opciones de partida nuevas ----------
S.opt.dmgmul=S.opt.dmgmul||1;
const dmg0=damageBot;damageBot=function(b,d,by,i){if(typeof by==='number'&&(S.opt.dmgmul||1)!==1)d=Math.round(d*S.opt.dmgmul);return dmg0.call(this,b,d,by,i)};
setInterval(()=>{if(S.opt.infammo&&playing&&typeof ammo==='number'){try{if(guns[gi]&&!guns[gi].melee){ammo=Math.max(ammo,guns[gi].mag);reserve=Math.max(reserve,guns[gi].mag*2)}}catch(e){}}},120);
// ---------- sala personalizada ----------
const sl=document.createElement('div');sl.id='sl2';document.body.appendChild(sl);
const CK=on=>`<span class="ck">${on?I('ok'):''}</span>`;
let ipOpen=false;
function opt(k,d){return S.opt[k]===undefined?d:S.opt[k]}
function drawS(){
 const mimg=(document.querySelector('#bmodo img')||{}).src||'',mn=(document.querySelector('#bmodo span b')||{}).textContent||'Mapa';
 const dif=opt('botdif',1);
 sl.innerHTML=`<div class="cab"><button class="atr" id="sAt">${I('izq')}</button><h2>SALA PERSONALIZADA / LISTA DE PARTIDAS</h2><div class="perf">${S.name||'Recluta'}<small>Nivel ${level()}</small></div></div>
 <div class="cu"><div class="bx"><h3>Configuración de partida</h3><div class="cf">
  <div><small style="color:#aab6c3">Nombre de sala</small><input type="text" id="sNom" maxlength="20" value="${(S.room||'Sala de '+(S.name||'Recluta')).replace(/"/g,'')}"></div>
  <label>Rellenar con robots / bots <span data-t="fill">${CK(fillOn)}</span></label>
  <div><small style="color:#aab6c3">Dificultad de los bots</small><input type="range" id="sDif" min="0" max="2" step="1" value="${dif}"><div class="rg"><span>Fácil</span><span>Normal</span><span>Difícil</span></div></div>
  <div><small style="color:#aab6c3">Momento del día</small><select id="sDia"><option value="dia">Día</option><option value="noche">Noche</option><option value="azar">Al azar</option></select></div>
  <label>Munición infinita <span data-t="infammo">${CK(opt('infammo',false))}</span></label>
  <label>Charla de bots <span data-t="charla">${CK(opt('charla',1)>0)}</span></label>
  <div><small style="color:#aab6c3">Multiplicador de daño: <b id="sMv">${S.opt.dmgmul}</b></small><input type="range" id="sMul" min="0.5" max="3" step="0.5" value="${S.opt.dmgmul}"></div>
 </div></div>
 <div class="bx"><h3>Lista de coincidencias</h3><div class="lc"><div class="hd"><span>NOMBRE DE SALA</span><span>MODO</span><span>MAPA</span><span>ESTADO</span><span></span></div>
  <div class="fi s"><span>${(S.room||'Sala de '+(S.name||'Recluta'))}<br><small class="ok">Sala WiFi (esta red)</small></span><span>${MODES[mode].n}</span><span>${mn}</span><span class="ok">Lobby</span><button id="sWifi">UNIRSE</button></div>
  <div class="fi"><span>Práctica local<br><small class="am">Sin red, solo tú y bots</small></span><span>${MODES[mode].n}</span><span>${mn}</span><span class="ok">Listo</span><button id="sPra">JUGAR</button></div></div>
  <div class="ip" id="sIp" style="${ipOpen?'display:flex':''}"><input id="sIpv" inputmode="decimal" placeholder="IP del anfitrión, ej. 192.168.1.20" value="${S.lastIp||''}"><button id="sIpb">CONECTAR</button></div>
  <div class="pie2"><button id="sIpt">IP MANUAL / CONECTAR</button><button id="sAct">ACTUALIZAR LISTA</button></div></div>
 <div class="rt"><div class="bx" style="flex:1"><h3>Mapas y acción</h3><div class="mp2 clk" id="sMapa"><img src="${mimg}" alt=""><div class="t"><small>MAPA</small><b>${mn}</b></div></div></div>
  <div class="bx" style="padding:6px 8px;cursor:pointer" id="sModo"><small style="color:#aab6c3;font-size:10px;letter-spacing:1px">MODO DE JUEGO</small><b style="font-size:clamp(13px,3vh,18px)">${MODES[mode].n.toUpperCase()}</b></div>
  <div class="acc2"><button class="go" id="sCrear">CREAR JUEGO</button><button id="sEq">EQUIPAMIENTO / ARMERÍA</button></div></div></div>`;
 $$('sDia').value=timeChoice();
 $$('sAt').onclick=()=>{sl.style.display='none'};
 $$('sNom').onchange=e=>{S.room=e.target.value.slice(0,20);save()};
 sl.querySelectorAll('[data-t]').forEach(b=>b.parentNode.onclick=()=>{const k=b.dataset.t;if(k==='fill'){fillOn=S.fill=!fillOn;modeLabel()}else if(k==='charla')S.opt.charla=opt('charla',1)>0?0:1;else S.opt[k]=!opt(k,false);save();drawS()});
 $$('sDif').oninput=e=>{S.opt.botdif=+e.target.value;save()};
 $$('sMul').oninput=e=>{S.opt.dmgmul=+e.target.value;$$('sMv').textContent=e.target.value;save()};
 $$('sDia').onchange=e=>{S.times[mode]=e.target.value;save()};
 $$('sWifi').onclick=()=>{sl.style.display='none';$$('jugar').click()};$$('sPra').onclick=()=>{sl.style.display='none';$$('practica').click()};$$('sCrear').onclick=$$('sWifi').onclick;
 $$('sIpt').onclick=()=>{ipOpen=!ipOpen;$$('sIp').style.display=ipOpen?'flex':'none'};
 $$('sIpb').onclick=()=>{const v=$$('sIpv').value.trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');if(!v)return;S.lastIp=v;save();const host=/:\d+$/.test(v)?v:v+':8080';location.href='http://'+host};
 $$('sAct').onclick=drawS;$$('sMapa').onclick=()=>$$('bmodo').click();$$('sModo').onclick=()=>modePanel();$$('sEq').onclick=()=>{sl.style.display='none';$$('barmeria').click()};
}
window.openSala=()=>{sl.style.display='block';drawS()};
{const b=$$('jugar');if(b){b.onclick=null}}
// el menú principal llama a la sala: guardamos el inicio real de wifi
const realWifi=()=>{start(true)};
$$('jugar').onclick=realWifi;
// ---------- pantalla de victoria / derrota ----------
const vic=document.createElement('div');vic.id='vic';document.body.appendChild(vic);
let vk='';
function drawV(){
 const won=lastReward?lastReward.won:false,top=result.top||[],t=CQ()?'TEAM'+(result.w?' ROJO':' AZUL'):mode==='zombis'?(result.w?'ZOMBIS':'SUPERVIVIENTES'):result.name;
 const sc=CQ()||mode==='zombis'?`<div class="pun"><small>${CQ()?'EQUIPO GANADOR: '+(result.w?'ROJO':'AZUL'):'GANA: '+t}</small>${CQ()?`<b><span class="a">${Math.round(score[0])}</span> - <span class="r">${Math.round(score[1])}</span></b>`:''}</div>`:`<div class="pun"><small>GANADOR</small><b style="font-size:20px">${result.name||'—'}</b></div>`;
 const ord=[1,0,2].filter(i=>top[i]);
 vic.innerHTML=`<div class="ban ${won?'':'d'}"><h1>${won?'VICTORIA':'DERROTA'}</h1><small>${won?'PARTIDA GANADA':'PARTIDA PERDIDA'} · ${MODES[mode].n.toUpperCase()}</small></div>${sc}<div class="inf">${MODES[mode].n.toUpperCase()} · ${(document.querySelector('#bmodo span b')||{}).textContent||''}</div>
 <div class="pod">${ord.map(i=>{const e=top[i];return `<div class="pl p${i+1}"><div class="av">${typeof PI==='function'?PI(e.cls??1,e.t||0,(e.v|0)||1,I('persona')):I('persona')}</div><div style="flex:1;min-width:0"><div class="n">${['1.º','2.º','3.º'][i]} · ${e.n||'Jugador'}</div><small><span>BAJAS: ${e.k||0}</span><span class="r">${Math.round(e.pts||0)} PTS</span></small></div></div>`}).join('')}</div>
 <div class="bj"><div class="xp">XP <b>+${lastReward?lastReward.xp:0}</b> · <i style="font-style:normal">M +${lastReward?lastReward.mole:0}</i></div><button id="vAs">Volver a la sala</button><button id="vLo">Lobby</button><button class="go" id="vGo">${isHost?'CONTINUAR':'ESPERANDO…'}</button></div>`;
 $$('vAs').onclick=()=>$$('asala').click();$$('vLo').onclick=()=>$$('salir').click();$$('vGo').onclick=()=>{if(isHost)$$('otra').click()};
}
setInterval(()=>{const fin=phase==='fin'&&result&&lastReward;if(fin){const k=JSON.stringify(result.top.map(e=>e.id))+result.w+isHost;if(k!==vk||vic.style.display!=='block'){vk=k;try{drawV()}catch(e){console.log('vic',e)}vic.style.display='block'}}else if(vic.style.display!=='none'){vic.style.display='none';vk=''}},300);
})();
