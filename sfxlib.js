// Biblioteca de efectos por rol (carpeta sonidos/lib + lib.json). Se agregan en lotes.
const LB={};let libLoaded=false;
function libLoad(){if(libLoaded||!ac)return;libLoaded=true;fetch('sonidos/lib.json').then(r=>r.json()).then(m=>{for(const role in m){LB[role]=[];for(const f of m[role])fetch('sonidos/lib/'+f).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).then(b=>LB[role].push(b)).catch(()=>{})}}).catch(()=>{})}
function lib(role,p,vol=1,wet=.2,prio=1,rate){const l=LB[role];if(!l||!l.length)return false;return smpPlay(l[(Math.random()*l.length)|0],p||null,vol,rate||(.97+Math.random()*.06),wet,prio)}
{const ai=audioInit;audioInit=function(){ai.apply(this,arguments);libLoad()}}
// secuencia de recarga: sacar cargador, meter cargador, montar el arma
function libReloadFx(p,dur,own){const sn=own&&guns[gi]&&(guns[gi].cat===5);const w=[[.1,'cargador_sacar',.8],[.5,'cargador_meter',.9],[.82,sn?'palanca_franco':'palanca',.8]];for(const[t,r,v]of w)setTimeout(()=>{if(aReady)lib(r,p,own?v:v*.9,.2,own?1:0)},dur*1000*t)}
{const dr=doReload;doReload=function(){const was=reload;dr.apply(this,arguments);if(!was&&reload&&!window.__btn){libReloadFx(null,reload,true)}}}
// clic sin balas, seguro/modo de tiro, revisar recámara y cerrojo de francotirador
let dryT=0;
{const dr=doReload;doReload=function(){const was=reload;dr.apply(this,arguments);if(!was&&!reload&&ammo<=0&&!guns[gi].melee){const n=performance.now();if(n-dryT>380){dryT=n;if(aReady)lib('sin_balas',null,.9,.05,1)}}}}
{const sh=shoot;shoot=function(){sh.apply(this,arguments);const g=guns[gi];if(g&&g.cat===5&&ammo>0)setTimeout(()=>{if(aReady&&!reload)lib(Math.random()<.6?'palanca_franco':'cerrojo',null,.85,.1,1)},380)}}
{const wrap=(id,role,vol,cond)=>{const b=$(id);if(!b)return;const o=b.onpointerdown;b.onpointerdown=function(e){if(o)o.call(this,e);if(playing&&aReady&&(!cond||cond()))lib(typeof role==='function'?role():role,null,vol,.05,1)}};
 wrap('modotiro','seguro',.8);wrap('arma','correa',.7,()=>!down);
 {const r=$('rec'),o=r.onpointerdown;r.onpointerdown=function(e){const was=reload;if(o)o.call(this,e);if(!was&&reload)libReloadFx(null,reload,true);else if(!was&&!reload&&ammo<=0&&!guns[gi].melee){const n=performance.now();if(n-dryT>380){dryT=n;if(aReady)lib('sin_balas',null,.9,.05,1)}}}}
wrap('inspeccionar',()=>Math.random()<.5?'manipular':'revisar_recamara',.8,()=>!down&&!reload)}
// sonido de "atrás": al cerrar un panel o menú que estaba abierto
{const cp=closePanel;closePanel=function(){const was=$('panel')&&$('panel').style.display!=='none'&&$('panel').style.display!=='';cp.apply(this,arguments);if(was&&aReady)lib('ui_atras',null,.7,.02,1,1)}}
