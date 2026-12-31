// ===== APK: multijugador sin Termux y todo sin internet =====
// Solo se activa dentro de la app (Android). En el navegador / Termux no hace nada.
// - En la app no hay servidor: un teléfono CREA LA SALA (la sala vive dentro de la app, Java)
//   y los demás se UNEN escribiendo la dirección (IP) que se muestra.
// - Las llamadas que antes iban al servidor (mapas, ranking) se resuelven en el propio teléfono.
(function(){
const forzado=window.APK_FORZAR; // solo para pruebas en computadora
const nativo=!!(forzado||(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()));
window.APK=nativo;window.NETBASE='';
if(!nativo)return;
const Relay=forzado?forzado.Relay:(Capacitor.Plugins&&Capacitor.Plugins.Relay);
const PUERTO=forzado?forzado.puerto:8080;
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}};

// ---- 1) la red del juego apunta a la sala (propia o del anfitrión) ----
const OE=window.EventSource,OF=window.fetch.bind(window);
window.EventSource=function(u,o){return new OE(/^\/eventos/.test(u)?NETBASE+u:u,o)};window.EventSource.prototype=OE.prototype;
const js=(o,s)=>new Response(typeof o==='string'?o:JSON.stringify(o),{status:s||200,headers:{'Content-Type':'application/json'}});
window.fetch=function(u,o){
  let s=typeof u==='string'?u:(u&&u.url)||'';
  let p;try{p=new URL(s,location.href).pathname}catch(e){return OF(u,o)}
  if(p==='/enviar')return OF(NETBASE+'/enviar',o);
  // mapas: los de fábrica vienen en la app; los que crea el jugador están en su teléfono
  if(p==='/mapas'){return OF('mapas/index.json').then(r=>r.json()).catch(()=>[]).then(l=>js(l))}
  if(p==='/mapa'||p==='/mapa/borrar')return Promise.resolve(js('ok'));
  if(p==='/ranking'){
    let L=[];try{L=JSON.parse(LS('fb_apk_rank')||'[]')}catch(e){}
    if(o&&o.method==='POST'){try{const e=JSON.parse(o.body);if(e.pid){const i=L.findIndex(x=>x.pid===e.pid);e.t=Date.now();if(i>=0)L[i]=e;else L.push(e);L.sort((a,b)=>b.xp-a.xp);LS('fb_apk_rank',JSON.stringify(L.slice(0,200)))}}catch(e){}return Promise.resolve(js('ok'))}
    return Promise.resolve(js(L));
  }
  return OF(u,o);
};

// ---- 2) pantalla "Crear sala / Unirse" ----
const css=document.createElement('style');css.textContent='#apkSala{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.86);display:flex;align-items:center;justify-content:center;font-family:inherit;color:#fff}#apkSala .c{background:#1b2230;border:2px solid #4a6a9a;border-radius:14px;padding:16px 20px;max-width:560px;width:92%;max-height:94vh;overflow:auto}#apkSala h2{margin:0 0 8px;font-size:20px}#apkSala p{margin:6px 0;font-size:14px;line-height:1.35;color:#cfd8e8}#apkSala button{display:block;width:100%;padding:13px;margin:8px 0;font-size:16px;font-weight:bold;border:0;border-radius:10px;background:#2f7fe0;color:#fff}#apkSala button.v{background:#2e9b4e}#apkSala button.g{background:#444}#apkSala input{width:100%;box-sizing:border-box;padding:12px;font-size:18px;border-radius:8px;border:2px solid #4a6a9a;background:#0d121b;color:#fff;margin:6px 0}#apkSala .ip{font-size:26px;font-weight:bold;color:#7dff9a;text-align:center;margin:8px 0;letter-spacing:1px}';document.head.appendChild(css);
function ventana(html){let d=document.getElementById('apkSala');if(!d){d=document.createElement('div');d.id='apkSala';document.body.appendChild(d)}d.innerHTML='<div class="c">'+html+'</div>';return d}
function cerrar(){const d=document.getElementById('apkSala');if(d)d.remove()}
function limpiaIP(t){t=String(t||'').trim().replace(/^https?:\/\//,'').replace(/\/.*$/,'');if(!/^[0-9a-zA-Z.\-]+(:\d+)?$/.test(t))return null;return t.includes(':')?t:t+':'+PUERTO}
function menuSala(){
  const d=ventana('<h2>Unirme a una sala</h2><p>Todos deben estar en el mismo wifi, o conectados al «punto de acceso» (hotspot) del teléfono de uno de ustedes.</p><h3 style="margin:10px 0 4px;font-size:16px">Salas cercanas</h3><div id="aLista"><p>Buscando salas en tu wifi…</p></div><p>Si no aparece, escribe la dirección que le sale al anfitrión:</p><input id="aIp" inputmode="decimal" placeholder="Ej: 192.168.1.20" value="'+(LS('fb_apk_ip')||'')+'"><button id="aUnir">UNIRME A LA SALA</button><button class="g" id="aNo">Cancelar</button>');
  // búsqueda automática: se actualiza cada 2 s mientras esta ventana esté abierta
  const lista=d.querySelector('#aLista');let vivo=true;
  const pinta=salas=>{if(!document.body.contains(lista))return;lista.innerHTML=salas.length?'':'<p>No hay salas todavía. Pídele a tu amigo que toque CREAR SALA.</p>';
    salas.forEach(x=>{const bt=document.createElement('button');bt.className='v';bt.textContent=(x.nombre||'Sala')+' · '+x.jug+' jugando';bt.onclick=()=>{vivo=false;try{Relay.dejarDeBuscar&&Relay.dejarDeBuscar()}catch(e){}NETBASE='http://'+x.ip+':'+(x.puerto||PUERTO);cerrar();entrar()};lista.appendChild(bt)})};
  const busca=()=>{if(!vivo||!document.body.contains(lista)){try{Relay.dejarDeBuscar&&Relay.dejarDeBuscar()}catch(e){}return}
    if(!Relay||!Relay.buscar){lista.innerHTML='<p>Búsqueda automática no disponible en esta versión.</p>';return}
    Relay.buscar().then(r=>{pinta((r&&r.salas)||[])}).catch(()=>{lista.innerHTML='<p>No se pudo buscar salas. Usa la dirección.</p>'}).then(()=>setTimeout(busca,2000))};
  busca();
  d.querySelector('#aNo').onclick=()=>{vivo=false;try{Relay.dejarDeBuscar&&Relay.dejarDeBuscar()}catch(e){}cerrar()};
  d.querySelector('#aUnir').onclick=()=>{const a=limpiaIP(d.querySelector('#aIp').value);if(!a){d.querySelector('#aIp').style.borderColor='#f55';return}LS('fb_apk_ip',d.querySelector('#aIp').value.trim());NETBASE='http://'+a;cerrar();entrar()};
  
}
function crear(){
  if(!Relay){ventana('<h2>No se pudo crear la sala</h2><p>Esta versión de la app no trae el módulo de sala.</p><button class="g" id="aNo">Cerrar</button>').querySelector('#aNo').onclick=cerrar;return}
  Relay.iniciar({nombre:(window.S&&S.name)||'Sala'}).then(r=>{
    NETBASE='http://127.0.0.1:'+PUERTO;const ips=((r&&r.ips)||[]).map(x=>String(x).replace(/^https?:\/\//,''));
    // ENTREGA 173: ya no hay ventana intermedia; la sala se crea y entras directo al lobby. La dirección se ve en la tarjeta ESCUADRA WIFI.
    window.WIFI_IPS=ips.join('  ·  ');
    if(!ips.length&&typeof alertBox==='function')alertBox('No encuentro tu wifi. Conéctate a un wifi o activa el punto de acceso (hotspot) y vuelve a intentarlo.');
    entrar();
  }).catch(e=>{const d=ventana('<h2>No se pudo crear la sala</h2><p>'+(e&&e.message||e)+'</p><p>Puede que el puerto esté ocupado: cierra la app por completo y ábrela otra vez.</p><button class="g" id="aNo">Cerrar</button>');d.querySelector('#aNo').onclick=cerrar});
}
let conectarOrig=null;
function entrar(){conectarOrig()}
// el lobby llama a connect() al tocar JUGAR: ahora primero pregunta por la sala
const hook=()=>{if(typeof connect!=='function'||conectarOrig)return;conectarOrig=connect;connect=function(){menuSala()}};
hook();
// mensajes que hablaban de Termux
const msg=t=>String(t).replace('Abre el juego desde la dirección que muestra Termux.','No se pudo conectar. Revisa que estén en el mismo wifi y que la dirección esté bien escrita.');
if(typeof alertBox==='function'){const oa=alertBox;alertBox=function(t){return oa.apply(this,[msg(t)].concat([].slice.call(arguments,1)))}}
if(typeof tap==='function'&&typeof quick==='function'){tap('invitar',()=>{const c=quick('Invitar amigos');el('p','',online?'Tus amigos tocan JUGAR → «Unirme a la sala» y escriben la dirección de la sala (la ves al crearla).':'Estás jugando sin sala. Vuelve al menú, toca JUGAR y elige CREAR SALA.',c);el('p','','Jugadores conectados: '+(online?people.size+1:1),c)})}
// ENTREGA 175: salas cercanas directo en la tarjeta del lobby (se buscan solas cada 2 s mientras estás en el menú y no en una sala)
window.SALAS_CERCANAS=[];
(function(){let vivo=false;
 const ciclo=()=>{const ph=typeof phase!=='undefined'?phase:'menu';
  if(ph==='sala'){vivo=false;try{Relay&&Relay.dejarDeBuscar&&Relay.dejarDeBuscar()}catch(e){}return}
  if(ph!=='menu'||document.getElementById('apkSala')||!Relay||!Relay.buscar){setTimeout(ciclo,2000);return}
  Relay.buscar().then(r=>{const l=(r&&r.salas)||[];if(JSON.stringify(l)!==JSON.stringify(window.SALAS_CERCANAS))window.SALAS_CERCANAS=l}).catch(()=>{}).then(()=>setTimeout(ciclo,2000))};
 window.apkBuscar=()=>{if(vivo)return;vivo=true;ciclo()};
 window.apkUnirA=(ip,puerto)=>{try{Relay.dejarDeBuscar&&Relay.dejarDeBuscar()}catch(e){}NETBASE='http://'+ip+':'+(puerto||PUERTO);entrar()};
 setTimeout(window.apkBuscar,1500);
})();
window.apkCrear=crear;window.apkUnir=menuSala;window.APKTEST={menuSala,crear};
})();
