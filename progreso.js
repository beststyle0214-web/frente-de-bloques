// ENTREGA 110 — PROGRESIÓN
//  1) ARMAS POR NIVEL: dentro de cada categoría, la 1.ª arma es libre y las demás se desbloquean al subir de nivel de soldado.
//     Las armas que ya tenías equipadas siempre quedan libres (no pierdes nada).
//  2) CAMUFLAJES POR LOGROS: Hielo (100 bajas), Púrpura (50 tiros a la cabeza), Diamante (300 bajas y 20 victorias).
//  3) MISIONES DIARIAS nuevas: larga distancia, sigilo, rachas, bajas con arma de la clase...
(function(){
 const REQ=[1,2,3,5,7,9,12,15,18,22];
 const pos=i=>{const c=WEAPONS[i].cat;let n=0;for(let k=0;k<i;k++)if(WEAPONS[k].cat===c)n++;return n};
 window.armaMin=i=>REQ[Math.min(pos(i),REQ.length-1)];
 function libres(){if(S.libres)return S.libres;const s=new Set([PISTOLS[0]]);
  try{for(let c=0;c<ALLOWED.length;c++){s.add(ALLOWED[c][0]);const l=classSets(c);for(const x of l.sets){if(x&&x.w!==undefined)s.add(x.w);if(x&&x.p!==undefined)s.add(x.p)}}}catch(e){}
  S.libres=[...s].filter(i=>WEAPONS[i]);save();return S.libres}
 window.armaOk=i=>{if(i>=100||!WEAPONS[i])return true;return level()>=armaMin(i)||libres().includes(i)};
 window.armaTxt=(i,ci)=>{if(i<100&&WEAPONS[i]&&ALLOWED[ci]&&(ALLOWED[ci].includes(i)||WEAPONS[i].cat===6)&&!armaOk(i))return 'Se desbloquea en nivel '+armaMin(i);return 'Otra clase'};
 // seguridad: si la arma elegida está bloqueada se usa otra libre
 const lo0=loadout;loadout=function(c){const r=lo0.apply(this,arguments);try{if(!armaOk(r.w))r.w=ALLOWED[c].find(armaOk)??ALLOWED[c][0];if(!armaOk(r.p))r.p=PISTOLS.find(armaOk)??PISTOLS[0]}catch(e){}return r};
 // ---- camuflajes por logros ----
 const LOGROS=[[6,'Hielo',()=>S.stats.kills>=100],[7,'Púrpura',()=>(S.stats.headshots||0)>=50],[8,'Diamante',()=>S.stats.kills>=300&&S.stats.wins>=20]];
 function logros(){try{for(const[i,n,f]of LOGROS)if(!S.owned['camo'+i]&&f()){S.owned['camo'+i]=1;save();say('¡Logro! Camuflaje '+n+' desbloqueado (Armería > Pintura)')}}catch(e){}}
 setInterval(()=>{if(typeof playing!=='undefined'&&playing)logros()},4000);
 const rw=reward;reward=function(){const o=rw.apply(this,arguments);logros();return o};
 // ---- misiones diarias extra ----
 MPOOL.push({id:'far',t:'Bajas a larga distancia',need:3,ev:'far',rew:160},{id:'sig',t:'Bajas por sigilo (por la espalda)',need:3,ev:'sig',rew:170},{id:'k25',t:'Abate enemigos',need:25,ev:'kill',rew:200},{id:'hs10',t:'Tiros a la cabeza',need:10,ev:'hs',rew:260});
 const k1=kill;kill=function(i={}){try{if(i.far)missionEv('far');if(i.st)missionEv('sig')}catch(e){}return k1.apply(this,arguments)};
})();
