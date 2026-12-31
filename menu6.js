// ENTREGA 172 — Fondos de hangar para el lobby (uno al azar cada vez que entras al menú), personaje de la cintura para arriba
// (la cámara está en lobby.js) e iconos de Gemini (flecha atrás, categorías de la Tienda, categorías de armas, aditamentos).
(function(){
 const F='fotos/';
 // ---------- fondos del lobby ----------
 const FON=['fondo_lobby_a.jpg','fondo_lobby_b.jpg','fondo_lobby_c.jpg'];
 let ult=-1;
 function poner(){
  const f=document.getElementById('fondoMenu');if(!f)return;
  let i;do{i=Math.floor(Math.random()*FON.length)}while(i===ult&&FON.length>1);ult=i;
  const u='url('+F+FON[i]+') center/cover no-repeat';
  f.style.background='#0a0f14 '+u;
  const z=f.querySelector('.fz');if(z)z.style.background=u;
 }
 const st=document.createElement('style');
 st.textContent=`#fondoMenu .hum,#fondoMenu .fue,#fondoMenu .chi{display:none!important}
#fondoMenu::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(120% 100% at 50% 55%,#0000 45%,#000a 100%)}
.ic2{width:24px;height:24px;object-fit:contain;flex:none;display:block}
#arm .cats button .ic2{width:44px;height:30px}
#arm .ab .pt button .ic2{width:30px;height:22px}
#arm .sl .ic .ic2,#arm .fl .v .ic2{width:min(8vh,34px);height:min(8vh,34px)}
.cab .atr .ic2{width:24px;height:24px}
#tnd .lat button .ic2{width:28px;height:28px}`;
 document.head.appendChild(st);
 const f=document.getElementById('fondoMenu');
 if(f){poner();let vis=f.style.display!=='none';new MutationObserver(()=>{const v=f.style.display!=='none';if(v&&!vis)poner();vis=v}).observe(f,{attributes:true,attributeFilter:['style']})}
 // ---------- iconos de Gemini: se cambian los dibujos de la función ico() ----------
 const MAP={izq:'atras',fusil:'w_asalto',carabina:'w_carabina',smg:'w_subfusil',lmg:'w_ametra',dmr:'w_tirador',franco:'w_precision',pistola:'w_pistola',escopeta:'w_escopeta',cohete:'w_lanza',visor:'a_mira',silen:'a_boca',mano:'a_bajo',carg:'a_cargador',culata:'a_culata',candado:'candado',trofeo:'m_trofeo',chaleco:'a_chaleco',pintura:'m_camo',regla:'m_canon',agarre:'m_agarre',balaicon:'m_municion',laserx:'a_laser'};
 if(typeof ico==='function'){const o=ico;ico=function(n,x){return MAP[n]?'<img class="ic2" src="'+F+'ic_'+MAP[n]+'.png" alt="">':o(n,x)}}
 // categorías laterales de la Tienda (van por orden)
 const T=['parati','armas','operadores','equipo','lotes','premium'];
 const tnd=document.getElementById('tnd');
 if(tnd){let busy=0;const fix=()=>{if(busy)return;busy=1;tnd.querySelectorAll('.lat button').forEach((b,i)=>{const g=b.querySelector('svg,.ic2');if(g&&T[i]&&!(g.tagName==='IMG'&&g.src.endsWith('ic_'+T[i]+'.png'))){const im=document.createElement('img');im.className='ic2';im.src=F+'ic_'+T[i]+'.png';im.alt='';g.replaceWith(im)}});busy=0};
  new MutationObserver(fix).observe(tnd,{childList:true,subtree:true});fix()}

 // ---------- ENTREGA 173: sala wifi dentro del lobby ----------
 // sin APK (Termux/navegador) la página ya viene del anfitrión: entrar a la sala = connect(). En la APK: CREAR (este teléfono es el anfitrión) o UNIRSE (lista/IP).
 window.wifiCrear=function(){if(window.APK&&window.apkCrear)return window.apkCrear();if(location.protocol==='file:'){if(window.alertBox)alertBox('Para jugar en wifi abre el juego desde la dirección del anfitrión.');return}connect()};
 window.wifiUnir=function(){if(window.apkUnir)window.apkUnir();else connect()};
 const st2=document.createElement('style');
 st2.textContent=`#mp .esc h4{display:flex;align-items:center;justify-content:space-between;gap:6px}#mp .esc h4 span{display:flex;gap:4px}
#mp .v2{font:inherit;font-size:9px;letter-spacing:.5px;padding:2px 8px;border-radius:9px;border:1px solid #ffffff44;background:#0008;color:#e8eef5}#mp .v2:active{transform:scale(.94)}
#mp .esc .fila small{max-width:56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mp .esc .yo.am{border-color:#f2c230}
#mp .ipw{margin-top:4px;font-size:10px;text-align:center;color:#f2c230;letter-spacing:.5px;word-break:break-all}
#mp .start.espera{filter:grayscale(.7) brightness(.8)}
#mp.cli .modo .v,#mp.cli .mapac .v{display:none}
#sl2 .cu{grid-template-columns:min(70vw,520px)!important;justify-content:center}`;
 document.head.appendChild(st2);
 // los invitados no cambian el modo ni el mapa (los elige el anfitrión)
 setInterval(()=>{const m=document.getElementById('mp');if(m)m.classList.toggle('cli',typeof phase!=='undefined'&&phase==='sala'&&!isHost)},400);
 document.addEventListener('click',e=>{if(typeof phase!=='undefined'&&phase==='sala'&&!isHost&&e.target.closest&&e.target.closest('#mpModo,#mpMapa')){e.stopPropagation();e.preventDefault();if(window.say)say('Solo el anfitrión cambia el modo y el mapa')}},true);

 // ---------- ENTREGA 174: chat y voz en el lobby, y "estoy listo" del invitado ----------
 window.MYLISTO=false;
 window.faltaListo=()=>[...people.values()].filter(p=>!p.listo).length;
 window.toggleListo=()=>{window.MYLISTO=!window.MYLISTO;send({t:'listo',v:window.MYLISTO?1:0})};
 {const cb=document.querySelector('#sala .chatbox');if(cb)document.body.appendChild(cb)}
 const st3=document.createElement('style');
 st3.textContent=`.chatbox{position:fixed!important;left:12px!important;bottom:52px!important;width:min(30vw,235px)!important;z-index:7;display:none}.chatbox form{display:flex;gap:4px;margin-top:3px}.chatbox input{height:28px!important;font-size:12px!important;min-width:0;flex:1;padding:0 8px!important}.chatbox button{height:28px!important;min-height:0!important;padding:0 8px!important;font-size:11px!important;margin:3px 0 0 0!important}.chatbox form button{margin:0!important}
.chatbox #chatlog{height:min(14vh,52px)!important;font-size:11px;background:#0009;border:1px solid #ffffff22;border-radius:8px}
#mp .esc .yo.ok{border-color:#58d65b!important;box-shadow:0 0 8px #58d65b99}
#mp .start.lst{filter:hue-rotate(0deg) saturate(1.2) drop-shadow(0 0 8px #58d65b)}`;
 document.head.appendChild(st3);
 // si el invitado cambia su equipo estando listo, deja de estar listo (para que el anfitrión no empiece sin tu equipo nuevo)
 let kEq='',fase='';
 setInterval(()=>{if(typeof phase==='undefined')return;
  if(phase!==fase){if(phase==='sala'){window.MYLISTO=false;people.forEach(p=>p.listo=0)}fase=phase}
  if(phase!=='sala'||!online)return;
  let k='';try{k=next+'|'+JSON.stringify(loadout(next))}catch(e){}
  if(kEq&&k!==kEq&&window.MYLISTO&&!isHost){window.MYLISTO=false;send({t:'listo',v:0});if(window.say)say('Cambiaste tu equipo: vuelve a marcar LISTO')}
  kEq=k;
  if(!isHost)send({t:'listo',v:window.MYLISTO?1:0}); // se repite para que el anfitrión siempre sepa
 },1500);
})();
