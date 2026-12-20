// Arreglos varios: audio que se corta, límite del mapa, miras que tapan la pantalla, voces según la situación
(()=>{
// ---------- AUDIO: que nunca se quede mudo ----------
const wake=()=>{try{if(ac&&ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{});if(ac&&ac.musicDst&&ac.musicDst.gain&&ac.musicDst.gain.value===0&&S.opt.music>0)ac.musicDst.gain.value=1}catch(e){}};
['pointerdown','touchstart','keydown','visibilitychange','focus'].forEach(e=>addEventListener(e,wake,{passive:true}));
document.addEventListener('visibilitychange',wake);
let lastT=-1,stuck=0;
setInterval(()=>{try{if(!ac||!aReady)return;if(ac.state!=='running'){wake();return}
 if(ac.currentTime===lastT){if(++stuck>=3){stuck=0;ac.suspend().then(()=>ac.resume()).catch(()=>{})}}else stuck=0;lastT=ac.currentTime;
 // el volumen general nunca debe quedar en 0 por error
 if(aMaster&&aMaster.gain.value<.3&&!(window.SORDO>performance.now()))aMaster.gain.value=.6}catch(e){}},1500);
// ---------- MIRAS: el cuerpo de la mira se oculta al apuntar para no tapar la pantalla ----------
let cv=null,opt=[];
(function loop(){try{if(typeof view!=='undefined'&&view){if(view!==cv){cv=view;opt=[];view.traverse(o=>{if(o.name==='optic')opt.push(o)})}const hide=typeof aim!=='undefined'&&aim&&adsT>.25;for(const o of opt)o.visible=!hide}}catch(e){}requestAnimationFrame(loop)})();
// ---------- LÍMITE DEL MAPA ----------
let eT=0;setInterval(()=>{try{if(typeof playing==='undefined'||!playing)return;const m=Math.max(Math.abs(pos.x),Math.abs(pos.z));if(m>WH-4&&performance.now()>eT){eT=performance.now()+3500;say('Límite del mapa: vuelve al combate')}}catch(e){}},500);
// ---------- VOCES SEGÚN LO QUE PASA (no al azar) ----------
const V={0:'voz_aqui',2:'voz_medico',5:'voz_mantener',6:'voz_resistir',7:'voz_medico'};
{const bs=window.botSay;if(bs)window.botSay=function(b,c,d,v,remote,ex){const r=bs.apply(this,arguments);try{if(V[c]&&b.t===team&&S.opt.voces!==false&&(S.opt.charla|0)>0&&typeof lib==='function'&&aReady&&b.m&&b.m.position.distanceTo(pos)<45)lib(V[c],b.m.position,.8,.15,1)}catch(e){}return r}}
})();
