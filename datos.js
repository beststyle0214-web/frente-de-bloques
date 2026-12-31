const CM=(()=>{let id=null;try{id=new URLSearchParams(location.search).get('mapa')}catch(e){}if(!id)return null;let t=null;try{const x=new XMLHttpRequest();x.open('GET','mapas/'+encodeURIComponent(id)+'.json',false);x.send();if(x.status===200)t=x.responseText}catch(e){}if(!t)try{t=localStorage.getItem('fb_mapa_'+id)}catch(e){}if(!t)return null;try{const m=JSON.parse(t);m.id=id;return m}catch(e){return null}})();
const EDIT3D=!!(CM&&(()=>{try{return new URLSearchParams(location.search).get('edit3d')}catch(e){return null}})());
if(EDIT3D){const o=document.createElement('div');o.id='e3load';o.style.cssText='position:fixed;inset:0;background:#0b1620;color:#fff;font:16px sans-serif;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;z-index:9999';o.innerHTML='<div><b style="font-size:20px">Cargando el editor 3D…</b><br><br>Puede tardar hasta un minuto en el teléfono. No cierres la página.<div id="e3err" style="margin-top:14px;color:#ff9a8a;font-size:13px"></div></div>';document.documentElement.appendChild(o);
 addEventListener('error',e=>{const x=document.getElementById('e3err');if(x)x.textContent='Error: '+(e.message||'')+' ('+String(e.filename||'').split('/').pop()+':'+e.lineno+')'})}
// Datos guardados, armas, modelos 3D e iconos (diseños propios)
const MAPS=[{id:'isla',n:'Isla Dorada',tag:'Desierto',d:'Isla desértica con ciudad en ruinas, bases militares, trincheras, túneles, oasis y mezquita.'}];
const BASE={map:'isla',huds:[{},{},{}],preset:0,times:{},weather:true,coins:200,mode:'conquista',fill:true,wxp:{},cxp:{},owned:{},cos:{vest:1,nade:0,boom:1,melee:0,glove:0,watch:0,band:0,sleeve:0},history:[],name:'Recluta',avatar:'#e0a030',team:'',cls:1,mo:{time:{},pts:{},bots:12,bal:0},opt:{sens:1,sensAim:1,invert:false,holdAim:false,fov:75,vol:.8,quality:'media',scale:1,shad:false,dist:'media',part:1,cap:0,dyn:true,blood:true,vibrate:true,autoRun:true,fps:false,cross:'cruz',crossColor:'#ffffff',opacity:.85,all:false},hud:{},loadout:{},stats:{kills:0,deaths:0,revives:0,matches:0,wins:0,xp:0}};
const S=JSON.parse(JSON.stringify(BASE));
try{const d=JSON.parse(localStorage.getItem('frente')||'{}');for(const k in S){if(d[k]===undefined)continue;if(Array.isArray(S[k]))S[k]=Array.isArray(d[k])?d[k]:[];else if(typeof S[k]==='object')Object.assign(S[k],d[k]);else S[k]=d[k]}for(const k in d)if(!(k in S))S[k]=d[k]}catch(e){}
function save(){try{localStorage.setItem('frente',JSON.stringify(S))}catch(e){}}
const level=()=>1+Math.floor(Math.sqrt(S.stats.xp/300));
// nombre, categoría, daño, disparos/min, cargador, dispersión, retroceso, recarga s, alcance m, movilidad, apuntado s, guardamano, cañón, cargador, bullpup, color de madera
const forcedSemi=g=>g.cat===5||g.cat===4||g.cat===8||(g.cat===7&&g.rate>.6)||(g.cat===6&&g.rate>=.15&&!window.pistolAuto);
const CATS=['Fusil de asalto','Carabina','Subfusil','Ametralladora','Tirador designado','Precisión','Pistola','Escopeta','Lanzacohetes'];
window.WCATS=CATS;   /* ENTREGA 159: nombres de categorías de armas accesibles desde ui2.js (allí CATS es otra cosa) */
const W=(n,cat,dmg,rpm,mag,spread,kick,rl,range,mob,ads,hg,bar,clip,bull,wood)=>({n,cat,dmg,rate:60/rpm,mag,spread,kick,rl,range,mob,ads,hg,bar,clip,bull,wood,hip:[.035,.028,.018,.07,.055,.09,.02,.05,.03][cat],launcher:cat===8,snipe:cat===5,pistol:cat===6});
const WEAPONS=[
W('AR Cóndor',0,25,700,30,.014,.014,2.1,45,1,.26,.24,.18,'curvo'),
W('AK Jabalí',0,32,600,30,.018,.02,2.4,48,.97,.3,.2,.2,'curvo',0,0x8a5a2e),
W('SR Escorpión',0,36,540,20,.014,.022,2.5,55,.95,.31,.24,.18,'corto'),
W('FA Roble',0,40,480,20,.016,.027,2.7,60,.92,.34,.26,.26,'corto',0,0x6e4a28),
W('FL Rinoceronte',0,38,520,25,.017,.024,2.6,58,.93,.33,.25,.24,'curvo'),
W('BP Murciélago',0,26,780,30,.016,.016,2.7,46,1.02,.23,.2,.12,'curvo',1),
W('BP Gaviota',0,28,680,30,.012,.015,2.8,52,1,.25,.22,.2,'curvo',1,0x55663f),
W('AR Pantera',0,23,900,30,.02,.015,2,40,1.01,.25,.22,.15,'curvo'),
W('CB Lince',1,22,750,30,.019,.013,1.9,34,1.05,.21,.17,.1,'curvo'),
W('CB Zorro',1,25,680,30,.017,.015,2,36,1.04,.22,.16,.12,'curvo',0,0xa8905c),
W('CB Mangosta',1,21,880,30,.022,.015,1.8,30,1.07,.19,.14,.08,'curvo'),
W('CB Coyote',1,30,580,20,.016,.019,2.1,40,1.02,.24,.18,.12,'corto'),
W('SF Avispa',2,19,850,32,.03,.01,1.6,20,1.12,.15,.12,.07,'largo'),
W('SF Tábano',2,24,600,25,.026,.012,1.9,24,1.08,.18,.14,.1,'largo',0,0x6e4a28),
W('SF Hormiga',2,16,1100,25,.045,.012,1.5,14,1.16,.12,.07,.04,'largo'),
W('SF Grillo',2,18,900,50,.034,.01,2.4,22,1.08,.19,.16,.08,'corto',1),
W('SF Abeja',2,17,950,30,.032,.009,1.7,19,1.13,.14,.1,.06,'curvo'),
W('SF Libélula',2,26,520,30,.022,.012,2,28,1.06,.2,.16,.1,'curvo'),
W('DP Cangrejo',2,20,780,40,.024,.008,2.2,26,1.1,.16,.12,.06,'corto',1),
W('MG Toro',3,24,650,75,.026,.013,4.2,48,.86,.42,.26,.24,'caja'),
W('MG Bisonte',3,33,520,100,.028,.019,5,55,.8,.5,.28,.28,'caja',0,0x6e4a28),
W('MG Búfalo',3,21,850,100,.032,.012,4.6,42,.84,.45,.24,.2,'caja'),
W('MG Mamut',3,40,450,60,.024,.025,4.8,65,.78,.52,.3,.32,'caja'),
W('DT Puma',4,48,260,15,.006,.03,2.4,75,.95,.34,.28,.26,'corto'),
W('DT Jaguar',4,58,210,10,.005,.038,2.6,85,.93,.37,.3,.3,'corto',0,0x8a5a2e),
W('DT Ocelote',4,40,340,20,.008,.024,2.3,65,.98,.3,.24,.2,'curvo'),
W('LP Halcón',5,90,48,5,.001,.07,3,120,.92,.45,.3,.34,'corto'),
W('LP Águila',5,105,36,5,.001,.09,3.6,160,.86,.55,.32,.4,'corto'),
W('LP Búho',5,80,60,10,.002,.055,2.8,100,.95,.4,.28,.28,'corto',0,0x6e4a28),
W('LP Cuervo',5,70,75,8,.003,.05,2.5,90,.98,.36,.24,.24,'corto',1),
W('LP Albatros',5,125,28,3,.001,.11,4,200,.8,.65,.34,.46,'corto'),
W('P9 Colibrí',6,22,380,15,.018,.014,1.3,18,1.15,.12,0,0,''),
W('P45 Gorrión',6,36,260,8,.017,.026,1.5,20,1.14,.13,0,0,''),
W('Revólver Tejón',6,55,130,6,.012,.045,2.4,28,1.12,.17,0,0,'tambor'),
W('PA Mosquito',6,15,900,22,.045,.012,1.6,12,1.14,.13,0,0,'largo'),
W('SF Gato',2,22,800,30,.026,.011,1.9,26,1.1,.18,.14,.08,'curvo'),
W('SF Hurón',2,24,1150,25,.034,.009,1.7,22,1.12,.15,.1,.06,'largo',1),
W('SF Ratón',2,17,950,40,.028,.008,1.8,20,1.14,.14,.08,.05,'largo'),
W('FN Cobra',0,36,600,20,.014,.02,2.3,52,.96,.3,.24,.2,'corto',0,0xb09a6c),
W('AK Corto',0,29,720,30,.022,.021,2.2,36,1.03,.24,.14,.1,'curvo',0,0x8a5a2e),
W('DT Lobo',4,62,200,10,.005,.04,2.8,95,.92,.38,.32,.32,'corto',0,0x8a5a2e),
W('DT Ciervo',4,52,300,20,.008,.032,2.5,80,.94,.33,.26,.24,'corto'),
W('LP Gigante',5,160,25,5,.001,.14,4.5,260,.74,.7,.36,.5,'corto'),
W('LP Trampero',5,95,40,5,.002,.07,3.4,140,.9,.5,.3,.34,'corto',0,0x8a5a2e),
W('CB Vaquero',1,45,120,8,.009,.03,2.6,60,1,.3,.2,.22,'corto',0,0x8a5a2e),
W('MG Titán',3,27,800,120,.03,.012,5,50,.82,.46,.26,.22,'caja'),
W('P50 Águila',6,62,200,8,.014,.06,2.2,32,1.08,.2,0,0,''),
W('P92 Cuervo',6,28,330,15,.016,.016,1.4,22,1.14,.13,0,0,''),
W('G17 Tordo',6,26,520,17,.02,.014,1.4,20,1.15,.13,0,0,''),
W('P11 Mirlo',6,40,260,7,.014,.03,1.5,24,1.13,.13,0,0,'',0,0x7a4a26),
{...W('ES Jabalina',7,14,70,6,.05,.05,3.2,30,.95,.36,.26,.26,'tubo',0,0x7a4a26),pellets:9},
{...W('ES Tormenta',7,12,200,8,.055,.04,3,28,.97,.34,.24,.22,'tubo'),pellets:8},
{...W('LC Cohete',8,150,20,1,.004,.12,3.6,200,.82,.55,.3,.4,'cohete'),speed:58},
{...W('LC Lanza AT',8,170,18,1,.003,.14,4.2,230,.78,.6,.32,.44,'cohete'),speed:75}];
const PRIMARY=cats=>WEAPONS.map((w,i)=>i).filter(i=>cats.includes(WEAPONS[i].cat)),PISTOLS=PRIMARY([6]);
const ALLOWED=[[0,1,4,7],[0,1,2,7],[1,2,7],[3,0,8],[1,2,7,8],[4,5]].map(PRIMARY);
// Aditamentos: [nombre, nivel, cambios]. En los cambios: valores que multiplican cada estadística
const PARTS={
mira:{t:'Mira',o:[['De hierro',1,{}],['Punto rojo',1,{spread:.9,ads:1.04}],['Holográfica',1,{spread:.84,ads:1.08,mob:.99}],['Aumento 4x',2,{spread:.7,ads:1.22,hip:1.1}],['Aumento 6x',3,{spread:.55,ads:1.4,mob:.96,hip:1.15}],['Aumento 2x',1,{spread:.8,ads:1.12,hip:1.05}]]},
boca:{t:'Boca del cañón',o:[['Sin pieza',1,{}],['Silenciador',2,{kick:.92,range:.88,ads:1.05,quiet:1}],['Compensador',1,{kick:.78,hip:1.14}],['Apagallamas',1,{kick:.9,spread:.93,ads:1.04}],['Freno de boca',3,{kick:.72,spread:1.12}]]},
canon:{t:'Cañón',o:[['Estándar',1,{}],['Largo',1,{range:1.3,spread:.86,ads:1.14,mob:.95}],['Corto',1,{ads:.86,mob:1.06,range:.74,spread:1.14}],['Pesado',2,{dmg:1.08,kick:.92,rate:1.1,mob:.95}]]},
bajo:{t:'Bajo el cañón',o:[['Nada',1,{}],['Empuñadura vertical',1,{kick:.82,ads:1.07}],['Empuñadura angular',1,{ads:.88,kick:1.09}],['Bípode',2,{prone:.5,mob:.95,ads:1.04}]]},
carg:{t:'Cargador',o:[['Normal',1,{}],['Ampliado',1,{mag:1.5,rl:1.2,ads:1.06,mob:.97}],['Tambor',3,{mag:2.2,rl:1.5,ads:1.15,mob:.92}],['Rápido',1,{rl:.65,mag:.85}]]},
culata:{t:'Culata',o:[['Estándar',1,{}],['Ligera',1,{mob:1.07,ads:.9,kick:1.16}],['Pesada',1,{kick:.82,mob:.94,ads:1.1}],['Sin culata',2,{mob:1.12,ads:.82,kick:1.35,spread:1.22}]]},
agarre:{t:'Empuñadura trasera',o:[['Estándar',1,{}],['Rugosa',1,{ads:.9,hip:1.12}],['Estable',1,{kick:.9,spread:.94,ads:1.08}]]},
laser:{t:'Láser',o:[['Nada',1,{}],['Verde',1,{hip:.62,ads:.96,spread:1.06}],['Táctico',2,{hip:.8,mob:1.03,spread:1.1}]]},
municion:{t:'Munición',o:[['Normal',1,{}],['Perforante',2,{dmg:1.1,mag:.85,kick:1.1}],['Alta velocidad',1,{range:1.35,dmg:.93}],['Subsónica',2,{quiet:1,kick:.85,range:.78}]]},
camo:{t:'Pintura',o:[['Negro',1],['Arena',1],['Verde',1],['Gris',2],['Rojo',3],['Dorado',5],['Hielo · logro 100 bajas',1,{},1],['Púrpura · logro 50 tiros a la cabeza',1,{},1],['Diamante · logro 300 bajas y 20 victorias',1,{},1]]}};
const MAXPARTS=5;
const CAMO=[0x2b2e33,0xa8905c,0x55663f,0x838b94,0x8c2f28,0xd0a62e,0x4aa3c8,0x7a3fb0,0xe6f4ff];
function cleanParts(a={}){const o={};let n=0;for(const k in PARTS){let v=a[k]|0;const p=PARTS[k].o[v];if(!p||p[1]>level()||(k==='camo'&&p[3]&&!S.owned['camo'+v]))v=0;if(k!=='camo'&&v){if(n>=MAXPARTS)v=0;else n++}o[k]=v}return o}
function classSets(c){let l=S.loadout[c];if(!l||!Array.isArray(l.sets))l=S.loadout[c]={sel:0,sets:[0,1,2].map(i=>({w:ALLOWED[c][i%ALLOWED[c].length],a:{},p:PISTOLS[0]}))};l.sel=Math.max(0,Math.min(2,l.sel|0));return l}
function loadout(c){const l=classSets(c),x=l.sets[l.sel];return{w:mode==='franco'?([4,5].includes(x.w)?x.w:4):ALLOWED[c].includes(x.w)?x.w:ALLOWED[c][0],p:PISTOLS.includes(x.p)?x.p:PISTOLS[0],a:cleanParts(x.a)}}
function gunStats(i,a={}){const g={...WEAPONS[i],prone:1};if(!g.pistol)for(const k in PARTS){const m=k!=='camo'&&PARTS[k].o[a[k]|0]?.[2];if(!m)continue;for(const s in m){if(s==='quiet')g.quiet=true;else g[s]*=m[s]}}
 g.mag=Math.max(1,Math.round(g.mag));g.dmg=Math.round(g.dmg);const m=g.pistol?0:a.mira|0;g.scope=m===4?20:m===3?32:g.snipe?24:0;g.zoom=g.scope||(m===5?40:m===2?44:m===1?49:54);
 g.opt=m===1?'punto':m===2?'holo':m===3?'x4':m===4?'x6':m===5?'x2':g.snipe?'sniper':null;return g}   // g.opt = imagen de la mira nueva (fotos/mira_*.png, ver miras.js)
// Barras de la armería: nombre, valor de 0 a 1, texto
function statRows(g){const c=v=>Math.max(.03,Math.min(1,v));return[['Daño',c(g.dmg/130),g.dmg],['Alcance',c(g.range/200),Math.round(g.range)+' m'],['Cadencia',c(60/g.rate/1100),Math.round(60/g.rate)],['Precisión',c(1-g.spread/.06),''],['Control',c(1-g.kick/.12),''],['Desde la cadera',c(1-g.hip/.11),''],['Apuntado',c(1-(g.ads-.08)/.75),g.ads.toFixed(2)+' s'],['Movilidad',c((g.mob-.65)/.65),Math.round(g.mob*100)],['Recarga',c(1-(g.rl-.7)/6),g.rl.toFixed(1)+' s'],['Cargador',c(g.mag/150),g.mag]]}
// Une muchas piezas pequeñas en un solo objeto (rinde mejor en el teléfono)
const MAT=new THREE.MeshLambertMaterial({vertexColors:true});
function merged(list){const P=[],N=[],C=[],m=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),col=new THREE.Color();
 for(const p of list){let g,pos,rot=[0,0,0],sc=[1,1,1],c;
  if(p[0]==='b'){g=new THREE.BoxGeometry(p[1],p[2],p[3]);pos=[p[4],p[5],p[6]];c=p[7];rot=[p[8]||0,p[9]||0,p[10]||0]}
  else if(p[0]==='c'){g=new THREE.CylinderGeometry(p[1],p[1],p[2],8);pos=[p[3],p[4],p[5]];c=p[6];rot=[p[7]===undefined?Math.PI/2:p[7],0,p[8]||0]}
  else if(p[0]==='s'){const A=new THREE.Vector3(...p[3]),V=new THREE.Vector3(...p[4]).sub(A);g=new THREE.CylinderGeometry(p[2],p[1],V.length(),p[6]||7);pos=A.addScaledVector(V,.5).toArray();c=p[5];const r=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),V.normalize()));rot=[r.x,r.y,r.z]}
  else if(p[0]==='e'){g=new THREE.SphereGeometry(.5,12,9);pos=[p[4],p[5],p[6]];c=p[7];rot=[p[8]||0,p[9]||0,p[10]||0];sc=[p[1],p[2],p[3]]}   /* ENTREGA 149: elipsoide redondeado (manos) */
  else if(p[0]==='q'){g=new THREE.SphereGeometry(p[1],12,9);pos=[p[2],p[3],p[4]];c=p[5];sc=[p[6]||1,p[7]||1,p[8]||1]}
  else{g=new THREE.DodecahedronGeometry(p[1]);pos=[p[2],p[3],p[4]];c=p[5];sc=[p[6]||1,p[7]||1,p[8]||1];rot=[0,p[9]||0,0]}
  const n=g.index?g.toNonIndexed():g;q.setFromEuler(e.set(...rot));m.compose(new THREE.Vector3(...pos),q,new THREE.Vector3(...sc));n.applyMatrix4(m);col.set(c);
  const a=n.attributes.position.array,b=n.attributes.normal.array;for(let i=0;i<a.length;i+=3){P.push(a[i],a[i+1],a[i+2]);N.push(b[i],b[i+1],b[i+2]);C.push(col.r,col.g,col.b)}
  g.dispose();if(n!==g)n.dispose()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return new THREE.Mesh(g,MAT)}
const MELEE=[{n:'Cuchillo',dmg:55,rate:.48,range:2.3},{n:'Machete',dmg:70,rate:.62,range:2.7},{n:'Hacha',dmg:105,rate:.95,range:2.5},{n:'Llave inglesa',dmg:62,rate:.55,range:2.3}];
// brazo en primera persona: antebrazo que se estrecha, muñeca, mano con dedos y accesorios
var ARMADJ=null;function arm(L,hand,elbow,left){const AJ=ARMADJ&&ARMADJ[left?'l':'r'];if(AJ){hand=hand.map((v,i)=>v+(AJ.d?AJ.d[i]:0));elbow=elbow.map((v,i)=>v+(AJ.e?AJ.e[i]:0));if(AJ.sw||AJ.el){const v=new THREE.Vector3(elbow[0]-hand[0],elbow[1]-hand[1],elbow[2]-hand[2]).applyEuler(new THREE.Euler(AJ.el||0,AJ.sw||0,0));elbow=[hand[0]+v.x,hand[1]+v.y,hand[2]+v.z]}}const c=S.cos,skin=0xd5a27e,glove=[0x23271f,0xa08a5e,0x8c2a24,skin][c.glove]||0x23271f,sleeve=c.sleeve===2?0x5c6b3c:0x8a7650,H=new THREE.Vector3(...hand),E=new THREE.Vector3(...elbow),at=k=>H.clone().lerp(E,k).toArray(),side=left?-1:1;
 const wrist=at(.17),mid=at(c.sleeve===1?.78:.45);L.push(['s',.027,.043,wrist,mid,skin,12],['s',.05,.062,mid,at(1.05),sleeve,12],['s',.056,.056,mid,at(c.sleeve===1?.84:.51),0x6e5c3e,12],['s',.03,.027,at(.07),wrist,glove,12],['q',.04,...at(.045),glove,1.05,.85,1.2]);
 {const A=AJ||{},rl=A.roll||0,fx=A.flex||0,Q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(...elbow).sub(new THREE.Vector3(...hand)).normalize(),rl).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),fx)),P0=new THREE.Vector3(...hand),fc=k=>(A.c||0)+((A.f&&A.f[k])||0),tilt=(rx,ry,rz)=>{const e=new THREE.Euler(rx,ry,rz),q=Q.clone().multiply(new THREE.Quaternion().setFromEuler(e)),r=new THREE.Euler().setFromQuaternion(q);return[r.x,r.y,r.z]},tp=(x,y,z)=>new THREE.Vector3(x,y,z).sub(P0).applyQuaternion(Q).add(P0).toArray();
 {const p=tp(hand[0],hand[1],hand[2]),r=tilt(.3,0,0);L.push(['e',.07,.058,.08,p[0],p[1],p[2],glove,r[0],r[1],r[2]])}
 for(let k=0;k<4;k++){const cf=fc(k),a=tp(hand[0]-side*.036,hand[1]+.026-k*.021-cf*.004,hand[2]-.012+cf*.03),b=tp(hand[0]-side*.022,hand[1]+.026-k*.021-cf*.016,hand[2]-.04+cf*.048),r1=tilt(cf*.5,0,side*.5),r2=tilt(cf*1.1,0,0);L.push(['e',.026,.023,.058,a[0],a[1],a[2],glove,r1[0],r1[1],r1[2]],['e',.036,.021,.026,b[0],b[1],b[2],c.glove===3?skin:glove,r2[0],r2[1],r2[2]])}
 {const cf=fc(4),p1=tp(hand[0]+side*.025,hand[1]+.01,hand[2]+.03),p2=tp(hand[0]-side*.005+side*cf*.02,hand[1]+.05-cf*.02,hand[2]-.025+cf*.02);L.push(['s',.016,.013,p1,p2,glove,10],['q',.016,...p2,glove,1,.9,1.1])}}
 if(c.sleeve===1)L.push(['s',.036,.041,at(.38),at(.44),0x2e4a5a],['s',.043,.045,at(.52),at(.55),0x2e4a5a]);if(c.sleeve===2)for(let k=0;k<6;k++){const p=at(.55+k*.08);L.push(['d',.03,p[0]+(k%2?.03:-.03),p[1]+.035,p[2],k%2?0x3a4426:0x8a7a4a,1,.5,1.4])}
 if(c.watch&&left){const p=at(.22),metal=c.watch===2?0xe0b83a:0x17181a;L.push(['s',.036,.037,at(.19),at(.255),metal],['b',.05,.02,.045,p[0],p[1]+.038,p[2],metal],['b',.036,.008,.032,p[0],p[1]+.05,p[2],c.watch===2?0xf6f0d8:0x54e0a0])}
 if(c.band&&!left)L.push(['s',.036,.038,at(.2),at(.28),c.band===1?0x4a5a34:0xb0322a],['s',.039,.04,at(.235),at(.25),c.band===1?0xd9a23a:0xf0e8dc])}
function meleeModel(i,hands){const L=[],steel=0xc3c8cd,dark=0x24262a,wood=0x7a4a26,red=0x9a1410;
 if(i===1)L.push(['b',.036,.05,.15,0,-.06,.1,dark],['b',.016,.085,.44,0,-.04,-.2,steel,.06],['b',.017,.02,.4,0,-.078,-.2,0x8f959b,.06],['b',.016,.065,.08,0,-.02,-.45,steel,.5],['b',.019,.03,.12,0,-.04,-.34,red]);
 else if(i===2)L.push(['b',.034,.046,.5,0,-.07,-.04,wood],['b',.04,.14,.1,0,-.035,-.29,dark],['b',.018,.17,.08,0,.07,-.29,steel],['b',.019,.04,.075,0,.145,-.29,red],['b',.036,.055,.05,0,-.07,.2,0x4a2e18]);
 else if(i===3)L.push(['b',.025,.042,.38,0,-.07,-.02,0xb0322a],['b',.026,.044,.1,0,-.07,.14,dark],['b',.03,.1,.05,0,-.05,-.23,steel],['b',.03,.035,.09,0,.01,-.27,steel],['b',.03,.03,.07,0,-.09,-.28,steel],['c',.018,.034,0,-.045,-.215,0x8f959b,0,Math.PI/2]);
 else L.push(['b',.03,.045,.12,0,-.065,.1,dark],['b',.05,.07,.016,0,-.055,.03,0x777b80],['b',.012,.045,.21,0,-.05,-.08,steel],['b',.013,.015,.19,0,-.072,-.07,0x8f959b],['b',.012,.032,.07,0,-.043,-.2,steel,.55]);
 if(hands)arm(L,[.002,-.07,.11],[.2,-.3,.42],false);const mesh=merged(L);mesh.userData={muzzle:-.3,sight:.1};return mesh}
var SKIN_G=null;function gunModel(i,a={},hands=false){if(i>=100)return meleeModel(i-100,hands);const w=WEAPONS[i]||WEAPONS[0],body=CAMO[a.camo|0]||CAMO[0],metal=0x16171a,dark=0x222428,LL=[],fur=w.wood||body,grip=(a.agarre|0)===1?0x4a3a2a:(a.agarre|0)===2?0x3a4250:dark,L=[],MG=[];let muzzle,sight=.1,dot=false,laser=null;
 const mira=a.mira|0;
 if(w.pistol){const big=w.clip==='tambor'||w.dmg>30?1.18:1;L.push(['b',.055*big,.055*big,.24,0,.03,-.04,body],['b',.05,.03,.22,0,-.01,-.04,metal],['b',.05,.14,.07,0,-.09,.06,w.wood||0x2a2522,.25],['b',.012,.012,.07,0,-.055,-.01,metal],['b',.012,.04,.012,0,-.04,-.045,metal],['b',.012,.02,.012,0,.068,-.15,metal],['b',.04,.018,.015,0,.066,.065,metal],['c',.012*big,.03,0,.03,-.17,metal]);for(let k=0;k<4;k++)L.push(['b',.058*big,.04,.006,0,.03,.03+k*.013,metal]);
  if(w.clip==='tambor')L.push(['c',.045,.08,0,.012,-.02,0x8a8d92],['c',.016,.16,0,.045,-.2,metal],['b',.02,.03,.03,0,.06,.1,metal,.5]);if(w.clip==='largo')L.push(['b',.035,.12,.045,0,-.19,.085,metal,.25],['b',.05,.045,.06,0,0,-.19,metal]);muzzle=w.clip==='tambor'?-.29:-.2;sight=.078}
 else if(w.launcher){const tube=0x6a7a44;L.push(['c',.052,1,0,.03,-.32,tube],['c',.066,.12,0,.03,-.84,dark],['c',.062,.12,0,.03,.2,dark],['c',.05,.04,0,.03,.27,0x2a2c30],['b',.04,.13,.07,0,-.08,.02,dark,.2],['b',.036,.12,.05,0,-.07,-.28,dark,-.1],['b',.03,.06,.04,0,.09,-.3,dark],['b',.02,.05,.02,0,.1,-.12,0xd9b13a],['b',.012,.07,.03,.03,.08,-.5,dark]);muzzle=-.9;sight=.11}
 else{const hg=w.hg,end=-.17-hg,canon=a.canon|0,bar=w.bar*(canon===1?1.6:canon===2?.45:1),thick=canon===3?.025:.017;
  L.push(['b',.075,.07,.34,0,.015,0,body],['b',.065,.04,.26,0,-.035,.02,dark],['b',.04,.018,.34,0,.058,0,metal],['b',.078,.025,.07,0,.015,-.03,metal],['b',.085,.012,.05,0,.03,.12,metal],['b',.004,.02,.09,.04,.02,.01,0x8a8d92],
   ['b',.068,.08,hg,0,.01,-.17-hg/2,fur],['b',.036,.014,hg,0,.057,-.17-hg/2,metal],['c',thick,bar,0,.018,end-bar/2,metal],['c',.025,.025,0,.018,end-.015,dark],
   ['b',.048,.13,.062,0,-.11,.11,grip,.35],['b',.012,.012,.09,0,-.095,.035,metal],['b',.012,.035,.014,0,-.07,.045,metal,.2]);
  const culata=a.culata|0;
  if(w.bull){L.push(['b',.08,.11,.22,0,-.005,.26,body],['b',.085,.13,.03,0,-.01,.38,dark])}
  else if(culata===3)L.push(['b',.05,.07,.04,0,.01,.19,dark]);
  else if(culata===1)L.push(['b',.016,.016,.19,0,.035,.27,metal],['b',.016,.016,.2,0,-.045,.27,metal,-.28],['b',.05,.14,.025,0,-.02,.375,metal]);
  else{const t=culata===2?1.3:1;L.push(['b',.03,.035,.1,0,.02,.22,metal],['b',.055*t,.075*t,.13,0,0,.31,fur],['b',.06*t,.14*t,.045,0,-.025,.39,dark],['b',.05,.025,.12,0,-.06,.31,fur,-.35])}
  for(let z=-.2;z>end+.03;z-=.045)L.push(['b',.072,.018,.018,0,.012,z,metal]);
  for(let z=-.15;z<.16;z+=.035)L.push(['b',.044,.008,.014,0,.07,z,dark]);
  const cg=a.carg|0,ext=cg===1?.07:0,mz=w.bull?.22:-.07,mm=cg===3?0x6a5a30:metal;
  if(cg===2)L.push(['c',.085,.07,0,-.15,mz,mm,0,Math.PI/2],['b',.045,.07,.07,0,-.075,mz,mm],['c',.05,.08,0,-.15,mz,dark,0,Math.PI/2]);
  else if(w.clip==='curvo')(hands?MG:L).push(['b',.045,.09,.07,0,-.095,mz,mm,-.1],['b',.045,.08+ext,.068,0,-.165-ext/2,mz-.018,mm,-.35],['b',.05,.015,.075,0,-.208-ext,mz-.034-ext*.35,dark,-.35]);
  else if(w.clip==='largo')(hands?MG:L).push(['b',.038,.2+ext,.05,0,-.15-ext/2,mz,mm],['b',.044,.015,.058,0,-.255-ext,mz,dark]);
  else if(w.clip==='tubo')L.push(['c',.014,bar*.8,0,-.028,end-bar*.4,metal],['b',.05,.025,.09,0,-.04,.02,dark]);
  else if(w.clip==='corto')(hands?MG:L).push(['b',.045,.08+ext,.075,0,-.09-ext/2,mz,mm,-.08]);
  else{L.push(['b',.11,.13+ext,.12,.02,-.12-ext/2,mz,0x3d4a30],['b',.115,.02,.125,.02,-.085,mz,metal]);for(let k=0;k<5;k++)L.push(['c',.008,.035,-.045,-.04+k*.012,mz,0xc9a23c,Math.PI/2])}
  muzzle=end-bar;const boca=a.boca|0;
  if(boca===1){L.push(['c',.032,.17,0,.018,muzzle-.085,metal],['c',.034,.012,0,.018,muzzle-.02,dark],['c',.034,.012,0,.018,muzzle-.15,dark]);muzzle-=.17}
  else if(boca===2){L.push(['b',.045,.045,.06,0,.018,muzzle-.03,metal],['b',.048,.012,.012,0,.03,muzzle-.02,0x555555],['b',.048,.012,.012,0,.03,muzzle-.045,0x555555]);muzzle-=.06}
  else if(boca===3){L.push(['c',.016,.07,0,.018,muzzle-.035,dark]);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])L.push(['b',.006,.006,.07,x*.02,.018+y*.02,muzzle-.04,metal]);muzzle-=.075}
  else if(boca===4){L.push(['b',.07,.036,.07,0,.018,muzzle-.035,metal],['b',.075,.01,.015,0,.018,muzzle-.025,0x555555],['b',.075,.01,.015,0,.018,muzzle-.052,0x555555]);muzzle-=.07}
  else L.push(['c',.022,.04,0,.018,muzzle-.01,dark]);
  const bajo=a.bajo|0;
  if(bajo===1)L.push(['c',.022,.11,0,-.085,end+.08,metal,0]);if(bajo===2)L.push(['b',.045,.04,.12,0,-.045,end+.09,metal],['b',.04,.07,.03,0,-.06,end+.14,metal,-.6]);
  if(bajo===3||(w.snipe&&!bajo)||w.cat===3)L.push(['b',.05,.025,.04,0,-.04,end+.05,metal],['b',.012,.15,.012,-.045,-.095,end+.04,metal,0,0,-.4],['b',.012,.15,.012,.045,-.095,end+.04,metal,0,0,.4]);
  if(a.laser|0){L.push(['b',.03,.032,.07,.052,.015,end+.07,(a.laser|0)===1?0x2d3a2d:0x3a3026]);laser=[.052,.015,end+.032,(a.laser|0)===1?0x3dff5a:0xff3a2a]}
  if(w.snipe||mira>=3){sight=.125;const r=w.snipe||mira===4?1:.82,len=mira===4||w.snipe?.24:.14;L.push(['c',.028*r,len,0,.125,0,metal],['c',.04*r,.06,0,.125,-len/2-.02,metal],['c',.036*r,.05,0,.125,len/2+.01,metal],['c',.014,.03,0,.165,0,dark,0],['b',.02,.04,.03,0,.085,-.05,dark],['b',.02,.04,.03,0,.085,.06,dark]);if(w.snipe)L.push(['c',.009,.09,.075,.02,.1,0x9a9a9a,0,Math.PI/2],['d',.018,.12,.02,.1,metal])}
  else if(mira===1||mira===2){const r=mira===2?.034:.026;sight=.115;dot=true;L.push(['b',.05,.022,.08,0,.078,.02,metal],['b',.008,r*2,.018,-r,.115,.02,metal],['b',.008,r*2,.018,r,.115,.02,metal],['b',r*2+.008,.008,.018,0,.115+r,.02,metal])}
  else{sight=.114;L.push(['b',.008,.05,.012,0,.092,end+.02,metal],['b',.04,.012,.03,0,.07,end+.02,metal],['b',.012,.04,.015,-.018,.088,.13,metal],['b',.012,.04,.015,.018,.088,.13,metal])}}
 if(typeof SKIN_ON!=='undefined'&&SKIN_ON===i){L.length=0;dot=false;laser=null}
 if(hands&&typeof SKIN_G!=='undefined'&&SKIN_G){const G=SKIN_G;arm(L,G.r,[.2,-.3,G.r[2]+.34],false);arm(LL,[G.l[0]-.03,G.l[1],G.l[2]],[-.3,-.33,.12],true)}
 else if(hands){arm(L,[.012,-.11,.125],[.2,-.3,.46],false);if(!w.pistol)arm(LL,[-.012,-.052,-.17-w.hg*.55],[-.3,-.33,.12],true);else arm(LL,[-.035,-.125,.1],[-.27,-.33,.38],true)}
 const mesh=merged(L);mesh.userData={muzzle,sight};if(MG.length){const mm_=merged(MG);mm_.name='cargador';mesh.add(mm_);mesh.userData.mag=mm_}if(LL.length){const aL=merged(LL);aL.name='armL';mesh.add(aL)}
 const lamp=(r,x,y,z,c)=>{const d=new THREE.Mesh(new THREE.SphereGeometry(r,6,6),new THREE.MeshBasicMaterial({color:c}));d.position.set(x,y,z);mesh.add(d)};
 if(dot)lamp(.0035,0,sight,.02,0xff2a1a);if(laser)lamp(.007,...laser);
 return mesh}
// Iconos
const P=d=>`<svg viewBox="0 0 48 48">${d}</svg>`;
const ICON={
 bajar:P('<path d="M12 12l12 12 12-12M12 24l12 12 12-12"/><path d="M12 43h24"/>'),
 bomba:P('<path class="f" d="M18 16h12v14q0 9-6 13-6-4-6-13z"/><path d="M18 16 11 6h8l5 8 5-8h8l-7 10"/>'),
 volante:P('<circle cx="24" cy="24" r="18"/><circle class="f" cx="24" cy="24" r="5"/><path d="M24 29v13M19 22 7 19M29 22l12-3"/>'),
 botiquin:P('<path d="M9 15h30v24H9zM18 15V9h12v6"/><path class="f" d="M21 20h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>'),
 placa:P('<path d="M16 7h16l7 9v22l-5 4H14l-5-4V16z"/><path d="M16 21l8 5 8-5M16 30l8 5 8-5"/>'),
 explosivo:P('<path d="M7 20h34v19H7zM15 20v19M33 20v19"/><path d="M24 20v-7q0-6 8-5"/><path class="f" d="M20 26h8v7h-8z"/>'),
 detonar:P('<path class="f" d="M27 3 11 27h11l-3 18 18-27H26z"/>'),
 fuego:P('<path class="f" d="M13 40V20q0-8 4-12 4 4 4 12v20zM27 40V20q0-8 4-12 4 4 4 12v20z"/><path d="M13 33h8M27 33h8"/>'),
 rec:P('<path d="M38 24a14 14 0 1 1-5-11"/><path d="M34 4v10H24"/><path class="f" d="M21 18h6v13h-6z"/>'),
 salto:P('<path d="M12 22 24 10l12 12M12 34l12-12 12 12"/><path d="M12 42h24"/>'),
 arma:P('<path d="M8 15h26l-6-7M40 33H14l6 7"/><path class="f" d="M13 20h22v6H25l-2 6h-6l2-6h-6z"/>'),
 apuntar:P('<circle cx="24" cy="24" r="14"/><path d="M24 3v13M24 32v13M3 24h13M32 24h13"/><circle class="f" cx="24" cy="24" r="2.5"/>'),
 agacha:P('<circle class="f" cx="28" cy="12" r="5"/><path d="M27 18l-9 9 11 4-4 10M18 27l-6 14M25 21l12 6M6 43h36"/>'),
 correr:P('<circle class="f" cx="31" cy="9" r="5"/><path d="M28 16l-7 11 10 6-3 11M21 27l-6 10H7M27 18l-12 1-4 7M28 17l6 8h8"/>'),
 granada:P('<ellipse class="f" cx="23" cy="30" rx="12" ry="13"/><path d="M18 17v-6h11v6M29 12l9 4v10"/><circle cx="13" cy="10" r="5"/>'),
 venda:P('<rect x="6" y="12" width="36" height="28" rx="6"/><path d="M18 12V7h12v5"/><path class="f" d="M20 17h8v6h6v8h-6v6h-8v-6h-6v-8h6z"/>'),
 accion:P('<path d="M16 25V11a3 3 0 0 1 6 0v11V8a3 3 0 0 1 6 0v14V11a3 3 0 0 1 6 0v13-7a3 3 0 0 1 6 0v13q0 14-14 14-9 0-13-8l-6-10q2-5 9 3"/>'),
 revivir:P('<path class="f" d="M24 42C-4 24 10 2 24 15 38 2 52 24 24 42z"/><path style="stroke:#c22" d="M10 25h8l4-7 5 13 3-6h8"/>'),
 puerta:P('<path d="M12 43V6h24v37M6 43h36"/><path class="f" d="M16 10l15 4v29H16z"/><circle style="fill:#333" cx="27" cy="27" r="2"/>'),
 caja:P('<path d="M7 17h34v24H7zM7 17l6-9h22l6 9"/><path class="f" d="M14 36V26q2-6 4 0v10zM22 36V26q2-6 4 0v10zM30 36V26q2-6 4 0v10z"/>'),
 muro:P('<path d="M5 12h38v28H5zM5 21h38M5 31h38M18 12v9M32 12v9M12 21v10M26 21v10M38 21v10M18 31v9M32 31v9"/>'),
 pausa:P('<circle cx="24" cy="24" r="7"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6"/>'),
 jugar:P('<path d="M6 20q18-17 36 0M13 28q11-10 22 0"/><circle class="f" cx="24" cy="37" r="4"/>'),
 bots:P('<rect x="9" y="15" width="30" height="24" rx="6"/><path d="M24 15V7M17 32h14"/><circle class="f" cx="18" cy="25" r="3"/><circle class="f" cx="30" cy="25" r="3"/>'),
 armeria:P('<path class="f" d="M4 17h32l8 2v5H28l-3 11h-8l3-11h-6l-7 7H3z"/>'),
 inventario:P('<path d="M11 16h26v27H11zM18 16v-5q6-8 12 0v5M11 28h26"/><path class="f" d="M20 25h8v8h-8z"/>'),
 perfil:P('<circle class="f" cx="24" cy="16" r="9"/><path d="M7 43q2-16 17-16t17 16z"/>'),
 slide:P('<circle class="f" cx="14" cy="13" r="5"/><path d="M16 20l8 10 18 4M22 28l-10 8M4 43h28M36 42h8"/>'),
 cuerpo:P('<circle class="f" cx="38" cy="25" r="5"/><path d="M31 29l-14 4-11 6M25 31l6 8h10M4 43h40"/>'),
 hud:P('<rect x="4" y="9" width="40" height="30" rx="5"/><circle cx="14" cy="29" r="5"/><circle class="f" cx="35" cy="30" r="4"/><circle class="f" cx="34" cy="18" r="3"/>')};
const botW=b=>mode==='franco'?4:b.lw!==undefined?b.lw:ALLOWED[b.cls]?.[0];
