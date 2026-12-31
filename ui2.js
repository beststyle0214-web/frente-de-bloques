// Diseño nuevo (estilo militar): fuentes propias sin Internet, menú principal nuevo.
(function(){
const F=(n,f,w)=>`@font-face{font-family:'${n}';font-weight:${w};font-display:swap;src:url(/fuentes/${f}-latin-${w}-normal.woff2) format('woff2')}`;
const css=document.createElement('style');css.textContent=[500,600,700].map(w=>F('Rajdhani','rajdhani',w)+F('BarlowC','barlow-condensed',w)).join('')+`
:root{--am:#f2c230;--az:#2b8fb8;--fond:#0b1218ee;--lin:#ffffff2e;--tit:'Rajdhani','BarlowC',sans-serif;--cuerpo:'BarlowC','Rajdhani',sans-serif}
body,button,input,select,textarea{font-family:var(--cuerpo);letter-spacing:.2px}
h1,h2,h3,.tit,#ptitulo,#menu .caja button{font-family:var(--tit)}
#menu .caja>header,#menu .caja>nav,#menu .caja>.abajo,#menu .caja>.batalla{display:none!important}
#mp{position:absolute;inset:0;font-family:var(--tit);color:#fff;text-align:left;pointer-events:none}
#mp *{box-sizing:border-box}#mp button,#mp .clk{pointer-events:auto;cursor:pointer}
#mp .caja2{background:var(--fond);border:1px solid var(--lin);border-radius:3px}
#mp .top{position:absolute;left:0;right:0;top:0;height:min(15vh,58px);background:linear-gradient(#000c,#0000);display:flex;align-items:center;gap:8px;padding:0 10px}
#mp .perfil{display:flex;align-items:center;gap:8px;height:100%;padding:4px 10px 4px 4px;background:linear-gradient(90deg,#0a0f14f0,#0a0f1499);border:1px solid var(--lin);border-radius:3px;pointer-events:auto}
#mp .perfil .av{width:44px;height:44px;border:2px solid var(--am);border-radius:3px;background:#1b2630;display:flex;align-items:center;justify-content:center;color:var(--am)}
#mp .perfil .av svg{width:28px;height:28px}
#mp .lv{background:linear-gradient(#f2c230,#b88a10);color:#1b1500;font-weight:700;font-size:12px;padding:1px 6px;clip-path:polygon(0 0,100% 0,100% 70%,50% 100%,0 70%);text-align:center;line-height:1.1;margin-right:2px}
#mp .nom b{display:block;font-size:17px;font-weight:700;letter-spacing:.5px;line-height:1}#mp .nom small{font-size:11px;color:#aab6c3;display:flex;gap:6px;white-space:nowrap}
#mp .xpb{height:4px;background:#ffffff26;margin-top:3px;width:130px}#mp .xpb u{display:block;height:100%;background:var(--am);text-decoration:none}
#mp .eng{width:36px;height:36px;display:flex;align-items:center;justify-content:center;background:#0a0f14d0;border:1px solid var(--lin);border-radius:3px;color:#fff}
#mp .eng svg{width:22px;height:22px}
#mp .tabs{position:absolute;left:50%;top:6px;transform:translateX(-50%);display:flex;gap:2px;background:#0a0f14cc;border:1px solid var(--lin);border-top:0;padding:0 6px;transform-origin:top}
#mp .tabs button{background:none;color:#cfd8e1;font-size:clamp(10px,1.9vh,14px);font-weight:600;letter-spacing:1px;padding:8px 9px;border-bottom:3px solid transparent;text-transform:uppercase}
#mp .tabs button.on{color:#fff;border-bottom-color:var(--am);background:linear-gradient(#fff0,#ffffff14)}
#mp .der{margin-left:auto;display:flex;gap:8px;align-items:center}
#mp .mon{display:flex;align-items:center;gap:6px;font-weight:700;font-size:17px}
#mp .mon i{width:24px;height:24px;border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:13px;border:1px solid #fff6}
#mp .izq{position:absolute;left:10px;top:min(16vh,62px);width:min(34vw,300px);display:flex;flex-direction:column;gap:6px}
#mp .modo{position:relative;height:min(22vh,104px);border:2px solid var(--am);border-radius:3px;overflow:hidden;background:#101820;box-shadow:0 0 14px #f2c23055}
#mp .modo img,#mp .mapac img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.8}
#mp .modo .tx,#mp .mapac .tx{position:absolute;inset:0;padding:7px 9px;background:linear-gradient(#000a,#0000 40%,#000d)}
#mp .modo small,#mp .mapac small{display:block;font-size:11px;color:#dfe6ee;letter-spacing:1px;text-transform:uppercase}
#mp .modo b{display:block;font-size:clamp(17px,3.6vh,26px);font-weight:700;letter-spacing:.5px;line-height:1.05}
#mp .chips{position:absolute;left:8px;bottom:6px;display:flex;gap:4px}#mp .chips span{background:#000a;border:1px solid var(--lin);font-size:10.5px;padding:1px 6px;border-radius:2px;font-weight:600;display:flex;gap:3px;align-items:center}#mp .chips .am{color:var(--am);border-color:#f2c23088}
#mp .modo{height:min(32vh,148px)}#mp .modo .chips{bottom:calc(min(12vh,50px) + 6px)}#mp .modo>.v{top:6px!important;bottom:auto!important}#mp .modo .mapac{position:absolute;left:0;right:0;bottom:0;height:min(12vh,50px);border:0;border-top:1px solid var(--lin);border-radius:0;background:#000b}#mp .modo .mapac .tx{background:none;padding:5px 9px}#mp .modo .mapac .v{top:auto;bottom:6px}#mp .mapac{position:relative;height:min(12vh,56px);border:1px solid var(--lin);border-radius:3px;overflow:hidden;background:#101820}
#mp .modo .v{position:absolute;right:6px;bottom:5px;background:#000b;border:1px solid var(--lin);font-size:10px;padding:1px 7px}
#mp .mapac b{display:block;font-size:clamp(15px,3vh,21px);font-weight:700;line-height:1}#mp .mapac .v{position:absolute;right:6px;bottom:5px;background:#000b;border:1px solid var(--lin);font-size:10px;padding:1px 7px}
#mp .modos{display:grid;grid-template-columns:repeat(5,1fr);gap:4px}
#mp .modos button{height:min(11vh,46px);background:#0b1218ee;border:1px solid var(--lin);color:#dfe6ee;font-size:8.5px;font-weight:600;line-height:1;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0 1px;border-radius:2px}
#mp .modos button svg{width:20px;height:20px}#mp .modos button.on{border-color:var(--am);color:var(--am);box-shadow:inset 0 0 8px #f2c23044}
#mp .esc{padding:3px 8px;min-height:min(13vh,56px)}#mp .esc h4{margin:0 0 2px;font-size:9px;font-size:10px;letter-spacing:1px;color:#cfd8e1;font-weight:600}#mp .esc .fila{display:flex;gap:10px;align-items:center}
#mp .esc .yo,#mp .esc .mas{width:26px;height:26px;margin:0 auto;border-radius:50%;border:2px solid #ffffff55;display:flex;align-items:center;justify-content:center;background:#1b2630;color:#cfd8e1;font-size:10px;flex:none}#mp .esc .yo{border-color:var(--am);color:var(--am)}#mp .esc .mas svg,#mp .esc .yo svg{width:18px;height:18px}
#mp .esc small{display:block;font-size:9px;color:#aab6c3;text-align:center;margin-top:1px}
#mp .evento{position:relative;padding:5px 9px;border:1px solid var(--lin)}#mp .evento small{font-size:9.5px;color:#aab6c3;letter-spacing:1px}#mp .evento b{display:block;font-size:15px;font-weight:700}#mp .evento .pb{height:4px;background:#ffffff26;margin-top:3px}#mp .evento .pb u{display:block;height:100%;background:var(--am)}
#mp .tabs button{position:relative}#mp .tabs .dot{right:2px;top:6px}#mp .reto small.rt{display:flex;justify-content:space-between;gap:8px}#mp .reto small.rt em{font-style:normal;color:var(--am);font-weight:700}#mp .reto.listo{border-color:var(--am);box-shadow:0 0 12px #f2c23066}
#mp .armac{position:absolute;left:58%;top:46%;width:min(24vw,200px);padding:6px 9px;background:#0b1218dd;border:1px solid var(--lin);border-radius:3px;pointer-events:auto}#mp .armac small{display:block;font-size:9.5px;letter-spacing:1px;color:#aab6c3}#mp .armac img{display:block;width:100%;height:min(11vh,44px);object-fit:contain;margin:2px 0}#mp .armac b{display:block;font-size:clamp(13px,3vh,17px);font-weight:700;line-height:1.1}#mp .armac span{display:block;font-size:11px;color:#cfd8e1}#mp .armac span i{font-style:normal;color:var(--am);font-weight:700}#mp .armac em{display:block;font-style:normal;font-size:10px;color:#9aa7b4;margin-top:2px}@media(orientation:portrait){#mp .armac{display:none}}
#mp .abj{position:absolute;left:10px;right:10px;bottom:8px;display:flex;align-items:flex-end;gap:8px}
#mp .start{order:2;margin-left:auto;width:min(38vw,330px);height:min(21vh,84px);background:linear-gradient(#c9f23a,#8fc01c);border:2px solid #e9ff90;color:#0d1a00;font-size:clamp(26px,7vh,46px);font-weight:700;letter-spacing:2px;line-height:1;border-radius:4px;box-shadow:0 0 22px #b6e83c99;text-transform:uppercase}
#mp .start small{display:block;margin-top:4px;font-size:clamp(10px,2.2vh,13px);font-weight:600;letter-spacing:1px}
#mp .cam{width:min(16vw,120px);height:min(15vh,64px);background:#0b1218ee;border:1px solid var(--lin);color:#fff;font-size:12px;font-weight:700;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:3px}
#mp .cam svg{width:22px;height:22px}
#mp .reto{flex:1;max-width:380px;height:min(15vh,64px);padding:5px 9px;border:1px solid var(--lin);background:#0b1218ee;border-radius:3px;pointer-events:auto}#mp .reto small{font-size:9.5px;letter-spacing:1px;color:#aab6c3}#mp .reto b{display:flex;justify-content:space-between;font-size:14px;font-weight:600}#mp .reto .pb{height:5px;background:#ffffff26;margin-top:4px}#mp .reto .pb u{display:block;height:100%;background:var(--am)}
#mp .rb{margin-left:auto;display:flex;gap:6px}#mp .rb button{width:min(11.5vw,68px);height:min(15vh,64px);background:#0b1218ee;border:1px solid var(--lin);color:#fff;font-size:9.5px;font-weight:600;text-transform:uppercase;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border-radius:3px;line-height:1}
#mp .rb button svg{width:26px;height:26px}#mp .rb button:active,#mp .cam:active,#mp .start:active{filter:brightness(1.25)}#mp .dot{position:absolute;right:4px;top:3px;width:8px;height:8px;border-radius:50%;background:#ff3b30}
@media(orientation:portrait){#mp .tabs{display:none}}
`;document.head.appendChild(css);
const $$=id=>document.getElementById(id);
const I=(n,x='')=>(typeof ico==='function'?ico(n,x):'');
const menu=$$('menu');if(!menu)return;
const root=document.createElement('div');root.id='mp';menu.querySelector('.caja').appendChild(root);
const click=id=>()=>{const b=$$(id);if(b)b.click()};
const TAB=[['MULTIJUGADOR',()=>{if(mode==='zombis'){mode=S.mode=(S.lastMp&&S.lastMp!=='zombis'&&MODES[S.lastMp]?S.lastMp:'conquista');save();modeLabel();draw()}}],['ZOMBIS',()=>{if(mode!=='zombis')S.lastMp=mode;mode=S.mode='zombis';save();modeLabel();draw()}],['ARMAMENTO',()=>{seeArm();click('barmeria')()}],['SOLDADO',click('bsoldado')],['TIENDA',()=>{seeShop();shop()}],['MÁS ▾',()=>masMenu()]];
/* ENTREGA 158: Inventario y Eventos pasan a un menú "MÁS" para tener menos pestañas arriba */
const MAS=[['INVENTARIO',click('binventario')],['EVENTOS',()=>window.openEventos&&openEventos()]];
function masMenu(){const r0=document.getElementById('mp');if(!r0)return;const old=r0.querySelector('.mas2');if(old){old.remove();return}const bt=r0.querySelector('.tabs button:last-child');if(!bt)return;const q=bt.getBoundingClientRect(),o=r0.getBoundingClientRect(),d=document.createElement('div');d.className='mas2';d.style.cssText='position:absolute;left:'+(q.right-o.left-130)+'px;top:'+(q.bottom-o.top+2)+'px;width:130px;background:#0a0f14f5;border:1px solid var(--lin);display:flex;flex-direction:column;z-index:5;pointer-events:auto';MAS.forEach(([n,f])=>{const b=document.createElement('button');b.textContent=n;b.style.cssText='background:none;color:#dfe6ee;text-align:left;padding:11px 12px;font-size:13px;font-weight:600;letter-spacing:1px;border-bottom:1px solid #ffffff14';b.onclick=e=>{e.stopPropagation();d.remove();f()};d.appendChild(b)});r0.appendChild(d);setTimeout(()=>{const h=e=>{if(!d.contains(e.target)&&e.target!==bt){d.remove();document.removeEventListener('click',h,true)}};document.addEventListener('click',h,true)},0)}
const MI=[['conquista','bandera','CONQUISTA'],['dm','mira','TODOS VS TODOS'],['colina','monte','REY COLINA'],['domina','monte','DOMINACIÓN'],['franco','visor','FRANCOTIRADOR'],['bandera','pin','BANDERA'],['equipos','bandera','POR EQUIPOS']];
/* ENTREGA 159: tarjeta con el arma equipada y su nivel junto al soldado (toca para abrir Armamento) */
/* ENTREGA 160: puntitos rojos de aviso en pestañas. ARMAMENTO: subió el nivel del arma o del soldado (hay aditamentos nuevos). TIENDA: ganaste 300+ monedas desde la última visita. */
function armKey2(){try{const lo=loadout(next);return lo.w+':'+weaponLevel(lo.w)+':'+level()}catch(e){return ''}}
function dotFor(n){try{if(n==='ARMAMENTO'){const k=armKey2();if(S.seenArm===undefined){S.seenArm=k;save();return ''}return S.seenArm!==k?'<i class="dot"></i>':''}
 if(n==='TIENDA'){if(S.seenShop===undefined){S.seenShop=S.coins;save();return ''}return S.coins>=S.seenShop+300?'<i class="dot"></i>':''}}catch(e){}return ''}
function seeArm(){try{S.seenArm=armKey2();save()}catch(e){}}
function seeShop(){try{S.seenShop=S.coins;save()}catch(e){}}
function armaKey(){try{const lo=loadout(next);return lo.w+'.'+weaponLevel(lo.w)+'.'+lo.p}catch(e){return ''}}
function armaCard(){try{const lo=loadout(next),w=WEAPONS[lo.w],p=WEAPONS[lo.p],lv=weaponLevel(lo.w);return `<div class="armac clk" id="mpArma"><small>ARMA EQUIPADA</small><img src="${thumb(lo.w,lo.a)}" alt=""><b>${w.n}</b><span>${WCATS[w.cat]} · <i>Nv ${lv}</i></span><em>Secundaria: ${p.n}</em></div>`}catch(e){return ''}}
const enSala=()=>typeof phase!=='undefined'&&phase==='sala';
const faltaListo=()=>window.faltaListo?window.faltaListo():0;
// tarjeta de escuadra wifi: sin sala = CREAR / UNIRSE; con sala = tu escuadra (máx. 5) y la dirección para que se unan
const escuadra=()=>{const yo=`<div><div class="yo${enSala()&&(isHost||window.MYLISTO)?' ok':''}">${typeof PI==='function'?PI(next,0,1+next,I('persona')):I('persona')}</div><small>TÚ</small></div>`;
 if(!enSala()){const apk=!!window.APK;return `<div class="esc caja2"><h4>ESCUADRA WIFI<button class="v2" id="mpAjP">AJUSTES</button></h4><div class="fila">${yo}${apk?`<div class="clk" id="mpCrear"><div class="mas">${I('antena')}</div><small>CREAR SALA</small></div><div class="clk" id="mpUnir"><div class="mas">${I('mas')}</div><small>POR IP</small></div>`:`<div class="clk" id="mpCrear"><div class="mas">${I('antena')}</div><small>SALA WIFI</small></div>`}</div>${apk?`<div class="cerca"><small>SALAS CERCANAS</small>${(window.SALAS_CERCANAS||[]).slice(0,3).map((x,i)=>`<button class="sc" data-i="${i}"><b>${String(x.nombre||'Sala').replace(/[<>&]/g,'').slice(0,16)}</b><i>${x.jug|0} jug.</i></button>`).join('')||'<em>Buscando... pídele a tu amigo que cree la sala</em>'}</div>`:''}</div>`}
 const fr=[...people.values()].slice(0,3);
 return `<div class="esc caja2 viva"><h4>ESCUADRA ${people.size+1}/5<span>${isHost?'<button class="v2" id="mpAjP">AJUSTES</button>':''}<button class="v2" id="mpSalir">SALIR</button></span></h4><div class="fila">${yo}${fr.map(p=>`<div><div class="yo am${p.listo?' ok':''}">${I('persona')}</div><small>${String(p.name).toUpperCase().slice(0,9)}</small></div>`).join('')}</div>${isHost&&window.WIFI_IPS?`<div class="ipw">Amigos: UNIRSE · ${window.WIFI_IPS}</div>`:`<div class="ipw">${isHost?'Eres el anfitrión':'Esperando al anfitrión'}</div>`}</div>`};
const mapName0=null;function draw(){
 const q=(()=>{try{return dailyInit().q[0]}catch(e){return null}})(),m=q&&MPOOL.find(x=>x.id===q.id);
 const lv=($$('pnivel')||{}).textContent||'';const xpw=($$('xp')||{style:{}}).style.width||'0%';
 root.innerHTML=`<div class="top"><div class="izqb"><button class="eng" id="mpOpc">${I('engrane')}</button><button class="eng" id="mpReg" style="position:relative;color:var(--am)">${window.GIFT_ICON||''}${window.rewReady&&rewReady()?'<i class="dot"></i>':''}</button></div>
 <div class="tabs">${TAB.map((t,i)=>`<button data-i="${i}" class="${i==0&&mode!=='zombis'||i==1&&mode==='zombis'?'on':''}">${t[0]}${dotFor(t[0])}</button>`).join('')}</div>
 <div class="der"><div class="perfil clk" id="mpPerfil"><div class="av">${typeof PI==='function'?PI(next,0,1+next,I('persona')):I('persona')}</div><div class="nom"><b>${($$('pnombre')||{}).textContent||'Recluta'}</b><small><span class="lv">${(lv.match(/\d+/)||['1'])[0]}</span>${lv}</small><div class="xpb"><u style="width:${xpw}"></u></div></div></div>
 <div class="mon"><i>M</i>${S.coins}<i class="gm">F</i>${S.fichas||0}<button class="gmas" title="Recargar diamantes y monedas">${I('mas')}</button></div></div></div></div>
 <div class="zsold clk" id="mpSold"></div><div class="hint clk" id="mpHint">${q&&q.done===1?'<i class="dot"></i>':''}Toca al soldado: arma y reto</div>
 <div class="cL">${armaCard()}
 <div class="reto clk${q&&q.done===1?' listo':''}" id="mpReto"><small class="rt">RETO ACTUAL<em>${m?(q&&q.done===1?'¡LISTO! TOCA PARA RECLAMAR':q&&q.done===2?'RECLAMADO':'RECOMPENSA +'+m.rew+' M + CAJA'):''}</em></small><b><span>${m?m.t:'—'}</span><span>${q?q.got+'/'+m.need:''}</span></b><div class="pb"><u style="width:${q?Math.round(100*q.got/m.need):0}%"></u></div></div></div>
 <div class="cR"><div class="modo clk" id="mpModo"><img alt=""><div class="tx"><small>${mode==='zombis'?'SUPERVIVENCIA':'MULTIJUGADOR'}</small><b>${MODES[mode].n}</b></div><div class="chips"><span>${I('persona')} ${fillOn?'con bots':'sin bots'}</span><span class="am">${(MODES[mode].time/60)|0} min</span><span>${timeChoice()==='noche'?'NOCHE':'DÍA'}</span></div><span class="v">CAMBIAR</span>
 <div class="mapac clk" id="mpMapa"><div class="tx"><small>MAPA</small><b>${mapName()}</b></div><span class="v">CAMBIAR</span></div></div>
 ${escuadra()}
 <button class="start${enSala()&&(isHost?faltaListo()>0:false)?' espera':''}${enSala()&&!isHost&&window.MYLISTO?' lst':''}" id="mpStart">${enSala()?(isHost?'INICIAR':(window.MYLISTO?'LISTO':'ESTOY LISTO')):'BATALLA'}<small>${enSala()?(isHost?(faltaListo()>0?'FALTAN '+faltaListo()+' POR ESTAR LISTOS':'TODOS LISTOS'):(window.MYLISTO?'TOCA SI QUIERES CAMBIAR EL EQUIPO':'AVISA AL ANFITRIÓN')):MODES[mode].n+' · '+mapName()}</small></button></div>`;   /* ENTREGA 164: columnas L/R; ENTREGA 156: BATALLA grande a la derecha (donde cae el pulgar) con el modo y el mapa dentro */
 const src=(document.querySelector('#bmodo img')||{}).src;if(src)root.querySelectorAll('.modo img,.mapac img').forEach(x=>x.src=src);
 const on=(id,f)=>{const e=$$(id);if(e)e.onclick=f};
 root.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>TAB[+b.dataset.i][1]());
 {const fixT=()=>{try{const t=root.querySelector('.tabs'),p=root.querySelector('.der'),e=root.querySelectorAll('.izqb .eng');if(!t||!p||!e.length)return;t.style.transform='translateX(-50%)';t.style.left='50%';t.style.fontSize='';const lo=e[e.length-1].getBoundingClientRect().right+10,hi=p.getBoundingClientRect().left-10;let q=t.getBoundingClientRect();if(q.left<lo||q.right>hi){const disp=hi-lo;if(disp>100&&q.width>disp){t.style.left=lo+'px';t.style.transform='scale('+(disp/q.width)+')';t.style.transformOrigin='top left'}else if(disp>100){const c=(lo+hi)/2;t.style.left=c+'px'}}}catch(e){}};setTimeout(fixT,50);setTimeout(fixT,600);}   /* ENTREGA 164: pestañas entre los botones de la izquierda y el perfil */
 {const tg=()=>{root.classList.toggle('info')};on('mpSold',tg);on('mpHint',tg)}   /* ENTREGA 165: tocar al soldado muestra/oculta arma equipada y reto */
 on('mpPerfil',click('bperfil'));on('mpReg',()=>openRew());on('mpOpc',click('bopciones'));on('mpModo',modePanel);on('mpArma',()=>{seeArm();click('barmeria')()});on('mpMapa',e=>{e&&e.stopPropagation&&e.stopPropagation();openMapSel()});
 on('mpStart',()=>{if(enSala()){if(isHost){if(faltaListo()>0){if(window.say)say('Faltan jugadores por estar listos')}else $('empezar').click()}else window.toggleListo&&toggleListo()}else click('practica')()});on('mpCrear',()=>window.wifiCrear&&wifiCrear());on('mpUnir',()=>window.wifiUnir&&wifiUnir());root.querySelectorAll('.cerca .sc').forEach(b=>b.onclick=()=>{const x=(window.SALAS_CERCANAS||[])[+b.dataset.i];if(x&&window.apkUnirA)apkUnirA(x.ip,x.puerto)});on('mpSalir',()=>$('salirsala').click());on('mpAjP',()=>openSala());on('mpCam',modePanel);on('mpReto',click('bmisiones'));on('mpMis',click('bmisiones'));
 on('mpCarga',click('barmeria'));on('mpInvt',click('binventario'));on('mpTienda',()=>shop());
}
const mapName=()=>{const b=document.querySelector('#bmodo span b');return b?b.textContent:'Isla Dorada'};

// ---------- TIENDA / COMERCIO ----------
const css2=document.createElement('style');css2.textContent=`
#tnd{position:fixed;inset:0;z-index:8;display:none;color:#fff;font-family:var(--tit);background:radial-gradient(120% 90% at 50% 0,#1d2a36,#0a0f14 70%);text-align:left}
#tnd *{box-sizing:border-box}
#tnd .cab{height:min(15vh,58px);display:flex;align-items:center;gap:10px;padding:0 10px;border-bottom:1px solid var(--lin);background:#0008}
#tnd .atr{width:38px;height:38px;border:2px solid var(--am);border-radius:3px;background:none;color:var(--am);display:flex;align-items:center;justify-content:center}#tnd .atr svg{width:22px;height:22px}
#tnd .cab h2{margin:0;font-size:clamp(17px,3.8vh,24px);letter-spacing:1px;line-height:1;font-weight:700}#tnd .cab h2 small{display:block;font-size:10px;color:#aab6c3;font-weight:600;letter-spacing:1px;margin-top:2px}
#tnd .mon{margin-left:auto;display:flex;align-items:center;gap:6px;font-weight:700;font-size:20px}
#tnd .mon i{width:26px;height:26px;border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:14px;border:1px solid #fff6}
#tnd .cu{position:absolute;left:0;right:0;top:min(15vh,58px);bottom:0;display:flex;gap:8px;padding:8px 10px}
#tnd .lat{width:min(24vw,170px);display:flex;flex-direction:column;gap:5px;flex:none;overflow:auto}
#tnd .lat button{height:min(11vh,46px);flex:none;display:flex;align-items:center;gap:8px;padding:0 8px;background:#0b1218ee;border:1px solid var(--lin);color:#e8eef4;font-size:clamp(12px,2.6vh,16px);font-weight:700;letter-spacing:.5px;text-align:left;text-transform:uppercase;border-radius:2px}
#tnd .lat button svg{width:24px;height:24px;flex:none}#tnd .lat button.on{border-color:var(--am);background:linear-gradient(90deg,#f2c23030,#0b1218ee);color:var(--am)}
#tnd .pan{flex:1;min-width:0;display:flex;flex-direction:column;background:#0b1218cc;border:1px solid var(--lin);border-radius:3px}
#tnd .pan>h3{margin:0;text-align:center;padding:5px;font-size:clamp(13px,2.8vh,17px);letter-spacing:1px;border-bottom:1px solid var(--lin);font-weight:700;background:#ffffff10}
#tnd .rej{flex:1;overflow:auto;padding:8px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(30vw,172px),1fr));gap:8px;align-content:start}
#tnd .tk{position:relative;min-height:min(34vh,150px);flex:none;border:1px solid #ffffff33;border-radius:2px;overflow:hidden;background:#141c24;display:flex;flex-direction:column}
#tnd .tk .im{height:min(19vh,92px);display:flex;align-items:center;justify-content:center;padding:6px;background:radial-gradient(70% 90% at 50% 45%,color-mix(in srgb,var(--rc,#fff) 30%,transparent),#0000)}
#tnd .tk .im img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 4px 6px #000a)}#tnd .tk .im svg{width:56px;height:56px;color:var(--rc,#fff)}#tnd .tk .nm{margin-top:auto}
#tnd .tk .tg{position:absolute;right:4px;top:4px;font-size:9.5px;font-weight:700;letter-spacing:.5px;padding:1px 6px;background:#000b;color:var(--rc,#fff);border:1px solid var(--rc,#fff6);text-transform:uppercase}
#tnd .tk .nm{padding:0 7px;font-size:clamp(12px,2.6vh,15px);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#tnd .tk .pr{display:flex;align-items:center;gap:5px;padding:4px 6px;background:#0008;border-top:1px solid #ffffff1c;min-height:34px}
#tnd .tk .pr i{width:17px;height:17px;border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;flex:none}
#tnd .tk .pr b{font-size:14px;font-weight:700}
#tnd .tk .pr button{margin-left:auto;height:24px;padding:0 10px;background:#a22a24;border:1px solid #e57a72;color:#fff;font-weight:700;font-size:12px;letter-spacing:.5px;border-radius:2px;text-transform:uppercase}
#tnd .tk .pr button.on{background:#2e7d46;border-color:#7fd69a}#tnd .tk .pr button.us{background:#1a4f8f;border-color:#6aa8ee}#tnd .tk .pr button.no{background:#3a4048;border-color:#666;color:#aaa}
#tnd .tk.r1{background:linear-gradient(#173a22,#101a14)}#tnd .tk.r2{background:linear-gradient(#14304f,#0f1822)}#tnd .tk.r3{background:linear-gradient(#3b1e5e,#17101f)}#tnd .tk.r4{background:linear-gradient(#5a3f0c,#1f1608);box-shadow:0 0 12px #ff9a2a55}
#tnd .tk.r0{--rc:#c3ccd6}#tnd .tk.r1{--rc:#4cc35b;border-color:#4cc35b}#tnd .tk.r2{--rc:#3f8cff;border-color:#3f8cff}#tnd .tk.r3{--rc:#b061ff;border-color:#b061ff}#tnd .tk.r4{--rc:#ffb02a;border-color:#ffb02a}
#tnd .caja3{grid-column:1/-1;text-align:center;padding:14px}#tnd .caja3 button{height:44px;padding:0 24px;font-family:var(--tit);font-size:18px;font-weight:700;background:linear-gradient(#f2c230,#b88a10);border:0;color:#1b1500;border-radius:3px;margin:6px}#tnd .caja3 button:disabled{opacity:.4}
`;document.head.appendChild(css2);
const tnd=document.createElement('div');tnd.id='tnd';document.body.appendChild(tnd);
const CATS=[['ti','PARA TI','mas'],['arm','ARMAS Y SKINS','pistola'],['ope','OPERADORES','persona'],['equ','EQUIPO TÁCTICO','chaleco'],['caj','LOTES / CAJAS','carg'],['pre','PREMIUM · DIAMANTES','mas']];
const CT=window.CT={arm:['melee'],ope:['head','face','pants','boots','sleeve'],equ:['vest','glove','watch','band','pack','belt','knee']};
let tcat='ti';
function seedPick(){const d=new Date(),k=d.getFullYear()*400+d.getMonth()*31+d.getDate();const l=[...SHOP,...SKINS].filter(s=>s[3]>0&&!S.owned[s[0]+s[1]]);let h=k,out=[];const pool=l.slice();while(out.length<8&&pool.length){h=(h*1103515245+12345)>>>0;out.push(pool.splice(h%pool.length,1)[0])}return out}
function tcard(it,g){const[t,i,n,price]=it,key=t+i,own=!price||S.owned[key],using=t!=='camo'&&S.cos[t]===i,r=rareza(price),k=document.createElement('div');k.className='tk r'+r[0];g.appendChild(k);
 const im=document.createElement('div');im.className='im';k.appendChild(im);
 if(t==='melee'){const a=document.createElement('img');a.src=thumb(100+i);im.appendChild(a)}else if(t==='camo'){const a=document.createElement('img');a.src=thumb(0,{camo:i});im.appendChild(a)}else if(eqImg(t,i)){const a=document.createElement('img');a.src=eqImg(t,i);im.appendChild(a)}else im.innerHTML=ICON[t==='vest'?'placa':t==='sleeve'?'perfil':'hud']||'';
 k.insertAdjacentHTML('beforeend',`<span class="tg">${r[1]}</span><div class="nm">${n}</div><div class="pr">${price&&!own?`<i>M</i><b>${price}</b>`:'<b style="font-size:11px;color:#aab6c3">'+(own&&!using?'TUYO':price?'':'GRATIS')+'</b>'}<button></button></div>`);
 const b=k.querySelector('button');b.textContent=using?'EN USO':own?(t==='camo'?'TUYO':'USAR'):'COMPRAR';b.className=using?'us':own?'on':S.coins<price?'no':'';
 b.onclick=()=>{if(!own){if(S.coins<price){say('No te alcanzan las moles');return}S.coins-=price;S.owned[key]=1}if(t==='camo')say('Skin comprada: equípala en Carga, pestaña Pintura');else S.cos[t]=i;save();wallet();const y=tnd.querySelector('.rej').scrollTop;drawT();tnd.querySelector('.rej').scrollTop=y}}
function drawT(){
 tnd.innerHTML=`<div class="cab"><button class="atr" id="tAt">${I('izq')}</button><h2>TIENDA / COMERCIO<small>OFERTAS Y MERCADO TÁCTICO</small></h2><div class="mon"><i class="gm">F</i>${S.fichas||0}<button class="gmas" title="Recargar diamantes y monedas">${I('mas')}</button> &nbsp;<i>M</i>${S.coins}</div></div>
 <div class="cu"><div class="lat">${CATS.map(c=>`<button data-c="${c[0]}" class="${tcat===c[0]?'on':''}">${I(c[2])}${c[1]}</button>`).join('')}</div><div class="pan"><h3>${CATS.find(c=>c[0]===tcat)[1]}</h3><div class="rej" id="tRej"></div></div></div>`;
 tnd.querySelector('#tAt').onclick=()=>{tnd.style.display='none'};
 tnd.querySelectorAll('.lat button').forEach(b=>b.onclick=()=>{tcat=b.dataset.c;drawT()});
 const g=tnd.querySelector('#tRej');
 if(tcat==='pre'){window.drawPremium&&drawPremium(g,drawT)}
 else if(tcat==='caj'){const c=document.createElement('div');c.className='caja3';g.appendChild(c);const bx=S.boxes||0;c.innerHTML=`<h3 style="margin:0 0 6px;font-size:20px">Cajas de botín: ${bx}</h3><small>Gana una caja al ganar partidas o completar misiones. Dentro hay moles, XP u objetos raros.</small><br><button id="tBuy">COMPRAR CAJA · 150 M</button><button id="tOpen" ${bx<1?'disabled':''}>ABRIR CAJA</button><div id="tRes"></div>`;
  c.querySelector('#tBuy').onclick=()=>{if(S.coins<150){say('No te alcanzan las moles');return}S.coins-=150;S.boxes=(S.boxes||0)+1;save();wallet();drawT()};
  c.querySelector('#tOpen').onclick=()=>{const l=openBox();if(!l)return;drawT();const r=tnd.querySelector('#tRes');r.innerHTML=`<div style="border:3px solid ${l.col};padding:14px;margin:8px auto;max-width:300px;border-radius:4px"><b style="color:${l.col};font-size:22px">${l.rar.toUpperCase()}</b><div style="font-size:18px">${l.txt}</div></div>`}}
 else{const list=tcat==='ti'?seedPick():tcat==='arm'?[...SKINS,...SHOP.filter(s=>s[0]==='melee')]:SHOP.filter(s=>CT[tcat].includes(s[0])&&!/^Sin /.test(s[2]));list.forEach(it=>tcard(it,g))}
}
shop=function(){tnd.style.display='block';drawT()};
// ENTREGA 170: el botón + junto a los diamantes abre la Tienda directo en PREMIUM (recarga de diamantes y lotes de monedas M)
window.abrirRecarga=function(){tcat='pre';shop()};document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('.gmas');if(g){e.stopPropagation();window.abrirRecarga()}},true);
{const b=$$('btienda');if(b)b.onclick=()=>shop()}

let last='';
setInterval(()=>{if(menu.style.display==='none'||!menu.getClientRects().length)return;const k=[S.coins,mode,fillOn,($$('pnombre')||{}).textContent,($$('pnivel')||{}).textContent,($$('xp')||{style:{}}).style.width,mapName(),JSON.stringify(S.daily&&S.daily.q),window.rewReady&&rewReady(),next,!!window.PIOK,armaKey(),armKey2(),S.seenArm,S.seenShop,S.coins>=(S.seenShop||0)+300,phase,isHost,online,people.size,[...people.values()].map(p=>p.name+p.k).join(),window.WIFI_IPS,window.MYLISTO,JSON.stringify(window.SALAS_CERCANAS||[]),[...people.values()].map(p=>p.listo|0).join('')].join('|');if(k!==last){last=k;try{draw()}catch(e){}}},500);
try{draw()}catch(e){console.log('mp',e)}
})();
