// Ranking: rangos por nivel + tabla de la sala (se guarda en el servidor del anfitrión, compartida con los amigos)
const RANKS=[[1,'Recluta'],[5,'Soldado'],[10,'Cabo'],[15,'Sargento'],[20,'Teniente'],[30,'Capitán'],[40,'Mayor'],[50,'Coronel'],[70,'General']];
const rankName=l=>{let n=RANKS[0][1];for(const[m,t]of RANKS)if(l>=m)n=t;return n};
const rankNext=l=>RANKS.find(([m])=>m>l);
function rankPid(){if(!S.pid){S.pid=Math.random().toString(36).slice(2,12)+Date.now().toString(36);save()}return S.pid}
function rankSend(){const s=S.stats;return fetch('ranking',{method:'POST',body:JSON.stringify({pid:rankPid(),n:S.name,lv:level(),xp:s.xp|0,k:s.kills|0,d:s.deaths|0,w:s.wins|0,m:s.matches|0,hs:s.headshots|0,rv:s.revives|0})}).catch(()=>{})}
(()=>{const r=reward;reward=function(){r();rankSend()}})();
(()=>{const r=refreshProfile;refreshProfile=function(){r();if($('pnivel'))$('pnivel').textContent=rankName(level())+' · Nivel '+level()}})();
{const p=$('pnombre')&&$('pnombre').parentElement;if(p){p.style.cursor='pointer';p.onclick=()=>rankPanel('lv')}if(typeof refreshProfile==='function')refreshProfile()}
const RTABS=[['lv','Nivel','lv'],['k','Bajas','k'],['w','Victorias','w'],['hs','Cabezazos','hs']];
function rankPanel(tab='lv'){const c=openPanel('Ranking'),s=S.stats,l=level(),a=300*(l-1)**2,b=300*l*l,nx=rankNext(l);
 const me=el('div','tarjeta',undefined,c);me.style.cssText='text-align:left;padding:10px;margin-bottom:8px';me.classList.add('rkme');const st=document.createElement('style');st.textContent='.rkme small{display:block;margin-top:3px}';me.append(st);
 el('b','',S.name+' · '+rankName(l)+' · Nivel '+l,me);el('small','',`${s.xp|0} XP · faltan ${Math.max(0,b-s.xp)|0} XP para el nivel ${l+1}${nx?' · próximo rango: '+nx[1]+' (nivel '+nx[0]+')':''}`,me);
 const kd=s.deaths?(s.kills/s.deaths).toFixed(2):s.kills,wr=s.matches?Math.round(s.wins/s.matches*100):0;
 el('small','',`Bajas ${s.kills|0} · Muertes ${s.deaths|0} · K/D ${kd} · Partidas ${s.matches|0} · Victorias ${s.wins|0} (${wr}%) · Cabezazos ${s.headshots|0}`,me);
 const bar=el('div','',undefined,c);bar.style.cssText='display:flex;gap:4px;margin:6px 0';for(const[k,t]of RTABS){const x=el('button','chip'+(k===tab?' verde':''),t,bar);x.onclick=()=>rankPanel(k)}
 const box=el('div','',undefined,c);el('small','','Cargando tabla…',box);
 rankSend().then(()=>fetch('ranking')).then(r=>r.json()).then(list=>{if(!$('pcuerpo')||!$('pcuerpo').contains(box))return;box.textContent='';const key=tab;list.sort((x,y)=>(y[key]||0)-(x[key]||0)||(y.xp||0)-(x.xp||0));
  if(!list.length)return el('small','','Aún no hay jugadores en la tabla.',box);
  list.slice(0,30).forEach((p,i)=>{const row=el('div','',undefined,box),mine=p.pid===S.pid;row.style.cssText='display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:8px;margin:3px 0;background:'+(mine?'#2f7d52':i<3?'#3a3320':'#16273a');
   const pos=el('b','',(i+1)+'.',row);pos.style.width='28px';const nm=el('div','',undefined,row);nm.style.flex='1';el('b','',p.n,nm);el('small','',' '+rankName(p.lv)+' · nivel '+p.lv,nm);
   const v=el('b','',String(key==='lv'?p.lv:p[key]||0),row);v.style.color='#ffd23c'});
  const myi=list.findIndex(p=>p.pid===S.pid);if(myi>=0)el('small','','Tu puesto: '+(myi+1)+' de '+list.length,box)}).catch(()=>{if($('pcuerpo')&&$('pcuerpo').contains(box)){box.textContent='';el('small','','No hay conexión con el servidor: solo se ve tu ranking personal.',box)}})}
