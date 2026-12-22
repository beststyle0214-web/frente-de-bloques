// ENTREGA 97 — Sonido que no se quita: (1) un "latido" casi silencioso mantiene viva la salida de audio de Android,
// (2) si el audio se suspende o se interrumpe (llamada, otra app, bloqueo de pantalla) se reanuda solo,
// (3) si el reloj de audio se reinicia, se limpia la lista de voces ocupadas para que no se bloqueen los sonidos nuevos,
// (4) el micrófono de zombis/órdenes no usa cancelación de eco (en Android eso baja o corta el volumen del juego).
(function(){
 let lat=null,ligado=null;
 function engancha(){try{if(!ac||ac===ligado)return;ligado=ac;
  ac.addEventListener('statechange',()=>{if(ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{})});
  // latido: ruido de amplitud 0,0003 en bucle (inaudible) para que Android no apague la salida por silencio
  const n=ac.sampleRate,b=ac.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*.0003;
  lat=ac.createBufferSource();lat.buffer=b;lat.loop=true;const g=ac.createGain();g.gain.value=1;lat.connect(g).connect(ac.destination);lat.start()}catch(e){}}
 setInterval(()=>{try{engancha();if(!ac)return;
  if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().catch(()=>{});
  if(typeof aBusy!=='undefined'&&aBusy.length&&Math.max(...aBusy)>ac.currentTime+30)aBusy=[];
  if(aMaster&&aMaster.gain.value<.3&&!(window.SORDO>performance.now()))aMaster.gain.value=.6;
  if(window.SORDO===0&&aMaster&&aMaster.gain.value<.5)aMaster.gain.setTargetAtTime(.6,ac.currentTime,.2)}catch(e){}},1000);
 ['pageshow','resume','online','orientationchange'].forEach(e=>addEventListener(e,()=>{try{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})}catch(x){}},{passive:true}));
 try{const g0=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  if(g0)navigator.mediaDevices.getUserMedia=function(c){try{if(c&&c.audio&&typeof c.audio==='object'&&c.audio.noiseSuppression===false&&c.audio.autoGainControl===false)c.audio.echoCancellation=false}catch(e){}return g0(c)}}catch(e){}
})();
