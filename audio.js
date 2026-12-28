// ---------- Sonido 3D: armas y explosiones sintetizadas en capas, con eco, retraso por distancia y posición en el espacio ----------
let aMaster=null,aRev=null,aNoise=null,aReady=false,aBusy=[];
function audioInit(){if(!ac||aReady)return;
 // mezcla suave + limitador final: antes todo se sumaba y se saturaba (sonido comprimido y con ruido)
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-20;comp.knee.value=24;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.3;
 const lim=ac.createDynamicsCompressor();lim.threshold.value=-4;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.001;lim.release.value=.1;
 aMaster=ac.createGain();aMaster.gain.value=.6;aMaster.connect(comp).connect(lim).connect(ac.destination);
 const sr=ac.sampleRate;aNoise=ac.createBuffer(1,sr*3,sr);const d=aNoise.getChannelData(0);let b=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b=b*.35+w*.65;d[i]=b*1.4}
 const L=Math.floor(sr*1.3),ir=ac.createBuffer(2,L,sr);for(let c=0;c<2;c++){const x=ir.getChannelData(c);let lp=0;for(let i=0;i<L;i++){const k=i/L;lp+=((Math.random()*2-1)-lp)*(.5-.42*k);x[i]=lp*(1-k)**2.6*(i<sr*.02?i/(sr*.02):1)}}
 aRev=ac.createConvolver();aRev.buffer=ir;const rg=ac.createGain();rg.gain.value=.4;aRev.connect(rg).connect(aMaster);aReady=true}
function audioListen(){if(!aReady||!ac)return;const l=ac.listener,t=ac.currentTime;scene.updateMatrixWorld();const p=cam.getWorldPosition(new T.Vector3()),f=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),u=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);
 if(l.positionX){l.positionX.setValueAtTime(p.x,t);l.positionY.setValueAtTime(p.y,t);l.positionZ.setValueAtTime(p.z,t);l.forwardX.setValueAtTime(f.x,t);l.forwardY.setValueAtTime(f.y,t);l.forwardZ.setValueAtTime(f.z,t);l.upX.setValueAtTime(u.x,t);l.upY.setValueAtTime(u.y,t);l.upZ.setValueAtTime(u.z,t)}
 else{l.setPosition(p.x,p.y,p.z);l.setOrientation(f.x,f.y,f.z,u.x,u.y,u.z)}}
// salida de un sonido: volumen -> (aire: filtro por distancia) -> panner 3D -> mezcla + eco
function aOut(p,vol,wet,prio=1){if(!aReady||!ac)return null;const now=ac.currentTime;let live=0;for(let i=0;i<aBusy.length;i++)if(aBusy[i]>now)aBusy[live++]=aBusy[i];aBusy.length=live;
 let dist=0,delay=0;if(p){dist=p.distanceTo(cam.position);if(dist>230)return null;delay=Math.min(1.2,dist/343)}
 if(aBusy.length>14&&dist>20&&prio<2)return null;if(aBusy.length>30)return null;
 const g=ac.createGain();g.gain.value=vol*S.opt.vol;let tail=g;
 if(p){const air=ac.createBiquadFilter();air.type='lowpass';air.frequency.value=Math.max(700,17000/(1+dist/45));g.connect(air);tail=air;
  const pn=ac.createPanner();pn.panningModel='equalpower';pn.distanceModel='inverse';pn.refDistance=7;pn.rolloffFactor=1.15;pn.maxDistance=400;
  if(pn.positionX){pn.positionX.value=p.x;pn.positionY.value=p.y;pn.positionZ.value=p.z}else pn.setPosition(p.x,p.y,p.z);air.connect(pn);tail=pn}
 tail.connect(aMaster);const w=ac.createGain();w.gain.value=Math.min(.9,wet+dist/260);tail.connect(w);w.connect(aRev);
 return{dst:g,t:now+delay+.005,end(d){aBusy.push(now+delay+d)}}}
function nHit(o,t,{d=.1,f=2000,f2,type='lowpass',q=.8,v=1,a=.002}){const s=ac.createBufferSource();s.buffer=aNoise;s.playbackRate.value=.8+Math.random()*.5;const fl=ac.createBiquadFilter(),g=ac.createGain();fl.type=type;fl.Q.value=q;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(fl).connect(g).connect(o.dst);s.start(t,Math.random()*1.5);s.stop(t+d+.05)}
function tHit(o,t,{f=100,f2=40,d=.2,v=1,type='sine'}){const s=ac.createOscillator(),g=ac.createGain();s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(Math.max(10,f2),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(g).connect(o.dst);s.start(t);s.stop(t+d+.02)}
const GP=[ // 0 fusil, 1 subfusil, 2 tirador, 3 escopeta, 4 ametralladora, 5 francotirador, 6 pistola
 {cr:[1800,.55,.05],bd:[750,.5,.13],th:[130,45,.14,.8],tl:[.55,.5]},
 {cr:[2600,.5,.04],bd:[1000,.4,.09],th:[150,60,.09,.55],tl:[.35,.35]},
 {cr:[1400,.65,.06],bd:[520,.6,.16],th:[100,38,.2,.95],tl:[.8,.6]},
 {cr:[1100,.7,.08],bd:[380,.9,.24],th:[85,30,.32,1.2],tl:[.7,.55]},
 {cr:[1600,.6,.055],bd:[620,.6,.15],th:[95,40,.16,1],tl:[.6,.5]},
 {cr:[1000,.8,.09],bd:[320,1,.32],th:[70,26,.5,1.3],tl:[1.5,.8]},
 {cr:[2800,.45,.045],bd:[900,.5,.1],th:[170,70,.1,.6],tl:[.3,.35]},
 {cr:[1100,.7,.08],bd:[380,.9,.24],th:[85,30,.32,1.2],tl:[.7,.55]},{cr:[900,.7,.1],bd:[300,.9,.3],th:[70,25,.4,1.2],tl:[.9,.6]}];
const GPM=[0,0,1,4,2,5,6,3,8];
function sfxGun(g,p){if(!aReady)return;const prof=GP[GPM[g.cat]]||GP[0],o=aOut(p,g.quiet?.45:.95,prof.tl[1]*(g.quiet?.3:1),g.cat===5?2:1);if(!o)return;const t=o.t,r=(.94+Math.random()*.12)*(window.GPT||1);
 if(g.quiet){nHit(o,t,{d:.05,f:3500*r,type:'highpass',v:.5});nHit(o,t,{d:.09,f:800*r,f2:300,v:.5});tHit(o,t,{f:900,f2:300,d:.025,v:.12,type:'square'});o.end(.4);return}
 nHit(o,t,{d:prof.cr[2],f:prof.cr[0]*r,type:'highpass',v:prof.cr[1],a:.0008});
 nHit(o,t,{d:prof.bd[2],f:prof.bd[0]*r,f2:prof.bd[0]*.35,type:'bandpass',q:.9,v:prof.bd[1]});
 tHit(o,t,{f:prof.th[0]*r,f2:prof.th[1],d:prof.th[2],v:prof.th[3]});
 nHit(o,t+.01,{d:prof.tl[0],f:1400*r,f2:200,type:'lowpass',v:.35*(g.cat===5?1.4:1),a:.01});
 if(g.cat===5||g.cat===7)setTimeout(()=>sfx(g.cat===7?'pump':'bolt',p),g.cat===7?380:520);
 o.end(prof.tl[0]+.3)}
// explosiones: golpe seco, retumbar grave, restos que caen
function sfxBoom(type,p){if(!aReady)return;const big=type==='c4'||type==='bomba'||type==='obus'||type==='cohete';
 if(type==='flash'){const o=aOut(p,.9,.5,2);if(!o)return;nHit(o,o.t,{d:.14,f:2500,type:'highpass',v:1,a:.0008});tHit(o,o.t,{f:3800,f2:3600,d:1.3,v:.07});o.end(1.4);return}
 const o=aOut(p,big?1.45:1.05,big?.8:.6,2);if(!o)return;const t=o.t,k=big?1.6:1;
 nHit(o,t,{d:.09,f:1500,type:'highpass',v:1,a:.0008});nHit(o,t,{d:.5*k,f:2500,f2:300,type:'lowpass',v:.9,a:.004});
 tHit(o,t,{f:big?75:105,f2:big?18:26,d:1.1*k,v:1.5});tHit(o,t+.03,{f:55,f2:20,d:1.3*k,v:.9});
 nHit(o,t+.05,{d:1.5*k,f:900,f2:90,type:'lowpass',v:.95,a:.02});
 for(let i=0;i<(big?14:8);i++)nHit(o,t+.15+Math.random()*1.3*k,{d:.05+Math.random()*.06,f:2200+Math.random()*3000,type:'bandpass',q:2,v:.18+Math.random()*.2});
 o.end(2.6*k)}
const SF={
 magout:o=>{nHit(o,o.t,{d:.04,f:2200,type:'bandpass',q:3,v:.5});tHit(o,o.t,{f:420,f2:300,d:.05,v:.3,type:'square'})},
 magin:o=>{nHit(o,o.t,{d:.06,f:1500,type:'bandpass',q:2,v:.6});tHit(o,o.t,{f:300,f2:160,d:.07,v:.45,type:'triangle'});nHit(o,o.t+.07,{d:.03,f:3000,type:'highpass',v:.3})},
 rack:o=>{nHit(o,o.t,{d:.05,f:2600,type:'bandpass',q:4,v:.55});nHit(o,o.t+.09,{d:.06,f:1800,type:'bandpass',q:3,v:.7});tHit(o,o.t+.09,{f:260,f2:120,d:.06,v:.35,type:'square'})},
 pump:o=>{nHit(o,o.t,{d:.07,f:900,type:'bandpass',q:2,v:.6});tHit(o,o.t,{f:180,f2:90,d:.08,v:.5});nHit(o,o.t+.16,{d:.07,f:1300,type:'bandpass',q:2,v:.7});tHit(o,o.t+.16,{f:220,f2:100,d:.08,v:.5})},
 bolt:o=>{nHit(o,o.t,{d:.06,f:3000,type:'bandpass',q:5,v:.5});nHit(o,o.t+.18,{d:.07,f:2200,type:'bandpass',q:4,v:.65});tHit(o,o.t+.18,{f:240,f2:110,d:.07,v:.4,type:'square'})},
 hit:o=>{nHit(o,o.t,{d:.07,f:700,f2:250,v:.9});tHit(o,o.t,{f:130,f2:60,d:.08,v:.5})},
 impact:o=>{nHit(o,o.t,{d:.09,f:1600,f2:500,v:.5});nHit(o,o.t,{d:.03,f:4000,type:'highpass',v:.3})},
 whiz:o=>{nHit(o,o.t,{d:.22,f:1500,f2:4500,type:'bandpass',q:6,v:.5,a:.08})},
 swipe:o=>{nHit(o,o.t,{d:.22,f:500,f2:2200,type:'bandpass',q:1.5,v:.55,a:.09})},
 whoosh:o=>{nHit(o,o.t,{d:.7,f:500,f2:2800,type:'bandpass',q:1,v:.8,a:.05});tHit(o,o.t,{f:90,f2:50,d:.4,v:.7})},
 launch:o=>{nHit(o,o.t,{d:.12,f:1200,type:'highpass',v:.8,a:.001});tHit(o,o.t,{f:110,f2:35,d:.5,v:1.2});nHit(o,o.t,{d:.9,f:1800,f2:300,v:.7,a:.02})}};
function sfx(name,p,vol=1,wet=.25){if(!aReady||!SF[name])return;const o=aOut(p||null,vol*.9,wet,name==='launch'?2:1);if(!o)return;SF[name](o);o.end(1)}

// Inicialización WebAudio: crear el contexto solo tras un gesto real del usuario
// (requisito de autoplay de Android/WebView) y construir la mezcla una sola vez.
function audioWake(){
 try{
  if(!ac){
   const C=window.AudioContext||window.webkitAudioContext;
   if(!C)return;
   ac=new C();
  }
  if(ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{});
  if(!aReady)audioInit();
 }catch(e){console.warn('No se pudo iniciar el audio',e)}
}
['pointerdown','touchstart','keydown'].forEach(type=>document.addEventListener(type,audioWake,{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)audioWake()});
