// Misiones diarias y cajas de botín
const MPOOL=[
 {id:'kills',t:'Abate enemigos',need:15,ev:'kill',rew:120},
 {id:'hs',t:'Tiros a la cabeza',need:5,ev:'hs',rew:150},
 {id:'play',t:'Juega partidas completas',need:2,ev:'play',rew:100},
 {id:'win',t:'Gana una partida',need:1,ev:'win',rew:180},
 {id:'mel',t:'Bajas cuerpo a cuerpo',need:3,ev:'mel',rew:140},
 {id:'rev',t:'Revive compañeros',need:2,ev:'rev',rew:130}];
function dayKey(){const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function dailyInit(){const k=dayKey();if(!S.daily||S.daily.d!==k){let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))>>>0;const pool=MPOOL.slice(),pick=[];while(pick.length<3){h=(h*1103515245+12345)>>>0;pick.push(pool.splice(h%pool.length,1)[0])}
  S.daily={d:k,q:pick.map(m=>({id:m.id,got:0,done:0}))};S.boxes=S.boxes||0;save()}if(S.boxes===undefined)S.boxes=0;return S.daily}
function missionEv(ev,n=1){const d=dailyInit();let ch=false;for(const q of d.q){const m=MPOOL.find(x=>x.id===q.id);if(m&&m.ev===ev&&!q.done){q.got=Math.min(m.need,q.got+n);if(q.got>=m.need)q.done=1;ch=true}}if(ch){save();const b=document.getElementById('bmisiones');if(b)b.classList.toggle('on',d.q.some(q=>q.done===1))}}
{const k0=kill;kill=function(i={}){missionEv('kill');if(i.hs)missionEv('hs');if(i.mel)missionEv('mel');return k0.apply(this,arguments)};
 const r0=reward;reward=function(){const had=lastReward;const o=r0.apply(this,arguments);if(!had&&lastReward){missionEv('play');if(lastReward.won){missionEv('win');S.boxes=(S.boxes||0)+1;save()}}return o}}
function claimQ(q){const m=MPOOL.find(x=>x.id===q.id);if(q.done!==1)return;q.done=2;S.coins+=m.rew;S.boxes=(S.boxes||0)+1;save();wallet()}
function boxLoot(){const r=Math.random(),own=(t,i)=>S.owned[t+i],cand=lim=>SHOP.filter(s=>s[3]>0&&!own(s[0],s[1])&&lim(s[3]));
 const pickOf=l=>l[(Math.random()*l.length)|0];
 if(r<.02){const c=cand(p=>p>=800);if(c.length){const s=pickOf(c);S.owned[s[0]+s[1]]=1;return{rar:'Legendaria',col:'#ffb02a',txt:'Desbloqueaste: '+s[2]}}return{rar:'Legendaria',col:'#ffb02a',txt:'+800 Mole',mole:800}}
 if(r<.12){const c=cand(p=>p>=250&&p<800);if(c.length){const s=pickOf(c);S.owned[s[0]+s[1]]=1;return{rar:'Épica',col:'#b45cff',txt:'Desbloqueaste: '+s[2]}}return{rar:'Épica',col:'#b45cff',txt:'+400 Mole',mole:400}}
 if(r<.4){if(Math.random()<.5){const x=150+((Math.random()*150)|0);return{rar:'Rara',col:'#4aa8ff',txt:'+'+x+' Mole',mole:x}}return{rar:'Rara',col:'#4aa8ff',txt:'+200 XP',xp:200}}
 const x=40+((Math.random()*80)|0);return{rar:'Común',col:'#9aa4b0',txt:'+'+x+' Mole',mole:x}}
function openBox(){if((S.boxes||0)<1)return;S.boxes--;const l=boxLoot();if(l.mole)S.coins+=l.mole;if(l.xp)S.stats.xp+=l.xp;save();wallet();return l}
function missionsPanel(){const d=dailyInit(),c=openPanel('Misiones diarias');el('small','','Se renuevan cada día. Completa misiones para ganar Moles y cajas de botín.',c);
 for(const q of d.q){const m=MPOOL.find(x=>x.id===q.id),k=el('div','tarjeta',undefined,c);k.style.cssText='margin:8px 0;padding:10px';el('b','',m.t+' ('+q.got+'/'+m.need+')',k);const bar=el('div','',undefined,k);bar.style.cssText='height:8px;background:#0008;border-radius:4px;margin:6px 0;overflow:hidden';const f=el('div','',undefined,bar);f.style.cssText='height:100%;background:#4ac26a;width:'+Math.round(q.got/m.need*100)+'%';
  const b=el('button','chip'+(q.done===1?' verde':''),q.done===2?'Cobrada':q.done===1?'Cobrar +'+m.rew+' Mole y 1 caja':'Premio: '+m.rew+' Mole + 1 caja',k);b.disabled=q.done!==1;b.onclick=()=>{claimQ(q);missionsPanel()}}
 el('h3','','Cajas de botín: '+(S.boxes||0),c);const bx=el('div','',undefined,c);bx.id='cajabot';bx.style.cssText='text-align:center;padding:10px';
 const ob=el('button','grande amarillo','Abrir caja',bx);ob.disabled=(S.boxes||0)<1;ob.onclick=()=>{const l=openBox();if(!l)return;bx.innerHTML='';const r=el('div','',undefined,bx);r.style.cssText='border:3px solid '+l.col+';border-radius:12px;padding:18px;margin:8px auto;max-width:260px;background:#0b1118;box-shadow:0 0 22px '+l.col+'88';el('b','',l.rar,r).style.cssText='color:'+l.col+';font-size:22px;display:block';el('div','',l.txt,r).style.cssText='font-size:18px;margin-top:8px';const more=el('button','chip',(S.boxes||0)>0?'Abrir otra ('+S.boxes+')':'Listo',bx);more.onclick=missionsPanel}
 el('small','','Ganar una partida también da una caja. La probabilidad de objetos raros es baja.',c)}
{const nav=document.querySelector('#menu nav');if(nav){const b=document.createElement('button');b.id='bmisiones';b.textContent='Misiones';b.onclick=missionsPanel;nav.appendChild(b)}}
dailyInit();missionEv('none',0);
