// HUD de partida: distribución editable, paneles de equipo, vida, armas y brújula
const SW=2408,SH=1080;
// [centro x, centro y, tamaño] sobre una pantalla de 2408 x 1080; los paneles usan [x, y, ancho, alto]
const DEF={joy:[290,708,250],correr:[292,524,100],cancelar:[537,634,116],inclizq:[76,899,92],incder:[204,899,92],chatbtn:[94,1022,80],mochila:[207,1022,80],invitar:[372,1028,80],
 placa:[556,892,74],venda:[556,990,74],botiquin:[1712,352,92],explosivo:[1482,972,70],granada:[1482,892,70],arma:[1776,965,100],tirar:[1690,820,98],agacha:[1992,955,160],deslizar:[2284,876,98],
 fuego:[2115,676,196],fuego2:[2312,570,142],apuntar:[2199,414,120],salto:[1773,612,192],rec:[1930,810,100],golpe:[1915,490,132],inspeccionar:[1878,344,106],modotiro:[1982,212,96],
 camara:[1840,230,76],ojo:[1680,80,90],detonar:[1860,80,90],accion:[2182,271,110],pedirveh:[2322,282,102],apoyo:[2322,400,96],gesto:[642,110,82],pausa:[1530,56,78],microfono:[2062,128,64],altavoz:[2062,52,64],
 mapa:[2266,114,220,220],contador:[310,95,490,66],escuadra:[246,258,440,224],brujula:[1000,34,640,62],ranuras:[1045,938,750,152],barravida:[1145,1044,580,50]};
const PANELS=['mapa','contador','escuadra','brujula','ranuras','barravida'];
const HUD=Object.keys(DEF);
Object.assign(LABEL,{fuego2:'Disparar (segundo botón)',inclizq:'Inclinarse a la izquierda',incder:'Inclinarse a la derecha',gesto:'Gesto o baile',camara:'Cámara en 1.ª o 3.ª persona',ojo:'Mirar alrededor',golpe:'Golpe rápido',inspeccionar:'Mirar el arma',modotiro:'Modo de tiro',pedirveh:'Pedir vehículo',apoyo:'Apoyo: artillería, avión y humo',cancelar:'Cancelar',chatbtn:'Mensajes rápidos',mochila:'Mochila',invitar:'Invitar amigos',microfono:'Micrófono',altavoz:'Sonido de voz',
 joy:'Palanca de movimiento',mapa:'Minimapa',contador:'Vivos y bajas',escuadra:'Lista del equipo',brujula:'Brújula',ranuras:'Armas',barravida:'Vida y chaleco',pausa:'Opciones',accion:'Acción o conducir'});
const man='<circle class="f" cx="24" cy="9" r="5"/>';
Object.assign(ICON,{
 fuego:P('<circle cx="24" cy="24" r="17"/><path d="M24 2v12M24 34v12M2 24h12M34 24h12"/><path class="f" d="M12 9q9 0 15 9l11 13-6 6-13-12q-9-7-7-16z"/>'),
 fuego2:P('<path class="f" d="M9 8q10 0 17 9l15 17-7 7-17-15q-9-8-8-18z"/>'),
 salto:P('<path d="M11 22l13-12 13 12M11 38l13-12 13 12"/>'),paraca:P('<path class="f" d="M5 20Q8 5 24 5t19 15q-9-5-19 0-10-5-19 0z"/><path d="M6 21l15 14M42 21L27 35M24 20v12"/><circle class="f" cx="24" cy="33" r="4"/><path d="M24 36v6l-5 5M24 42l5 5"/>'),
 agacha:P('<circle class="f" cx="27" cy="9" r="6"/><path class="f" d="M17 18q8-4 14 2l5 9-6 3-4-5-2 9 6 11h-9l-8-10-5 10H3l7-18z"/>'),
 deslizar:P('<circle class="f" cx="31" cy="8" r="5"/><path d="M27 16l-9 10 11 4-8 13M18 26l-12 6M26 19l14 3"/>'),
 inclizq:P('<circle class="f" cx="15" cy="11" r="6"/><path class="f" d="M13 19q10-3 14 5l7 18H17L9 27q-1-6 4-8z"/><path d="M34 8l7 24"/>'),
 incder:P('<circle class="f" cx="33" cy="11" r="6"/><path class="f" d="M35 19q-10-3-14 5l-7 18h17l8-15q1-6-4-8z"/><path d="M14 8L7 32"/>'),
 gesto:P(man+'<path d="M24 16v15l-6 14M24 31l6 14M24 20L12 28M24 20l12-3-8-7"/>'),
 camara:P('<path d="M5 15h27v20H5zM32 22l11-7v20l-11-7"/><circle class="f" cx="13" cy="9" r="4"/><circle class="f" cx="25" cy="9" r="4"/>'),
 ojo:P('<path d="M3 24Q13 10 24 10t21 14Q35 38 24 38T3 24z"/><circle class="f" cx="24" cy="24" r="7"/>'),
 golpe:P('<path class="f" d="M13 21q0-5 4-5t4 3v-3q4-4 8 0v3q4-4 8 0v14q-2 11-13 11T11 32l-5-9q3-4 7 1z"/><path d="M8 10l5 5M24 3v7M41 9l-5 6"/>'),
 inspeccionar:P('<circle cx="20" cy="20" r="15"/><path d="M31 31l13 13"/><path class="f" d="M10 16h20v6h-9l-2 8h-5l2-8h-6z"/>'),
 modotiro:P('<path class="f" d="M9 22q4-10 8 0v18H9zM20 16q4-10 8 0v24h-8zM31 22q4-10 8 0v18h-8z"/>'),
 apoyo:P('<path class="f" d="M24 4l6 14h-4v10h-4V18h-4z"/><path d="M10 36l28 0M14 42h20"/><circle cx="24" cy="31" r="0"/>'),
 pedirveh:P('<path class="f" d="M7 31V21l6-2 5-9h16l5 10 4 3v8z"/><circle class="f" cx="15" cy="35" r="5"/><circle class="f" cx="34" cy="35" r="5"/><path d="M26 10V3"/>'),
 cancelar:P('<path style="stroke:#ff3028;stroke-width:8" d="M13 13l22 22M35 13L13 35"/>'),
 chatbtn:P('<path d="M6 10h36v24H22l-10 9v-9H6z"/><path d="M15 22h1M24 22h1M33 22h1"/>'),
 mochila:P('<path d="M13 18q0-9 11-9t11 9v24H13zM19 9V5h10v4M17 28h14v9H17zM13 22l-6 4v12h6M35 22l6 4v12h-6"/>'),
 invitar:P('<circle class="f" cx="19" cy="13" r="8"/><path class="f" d="M5 42q0-18 14-18t14 18z"/><path d="M38 17v14M31 24h14"/>'),
 microfono:P('<path class="f" d="M18 9q0-6 6-6t6 6v15q0 6-6 6t-6-6z"/><path d="M11 22q0 15 13 15t13-15M24 37v8"/>'),
 altavoz:P('<path class="f" d="M6 18h9l12-10v32L15 30H6z"/><path d="M33 17q7 7 0 14M39 11q13 13 0 26"/>')});
for(const k in LABEL){const b=$(k);if(!b||!b.classList.contains('btn'))continue;b.innerHTML=(ICON[k]||ICON.accion)+'<i></i>';b.setAttribute('aria-label',LABEL[k])}
// ----- colocación -----
const layout=()=>S.huds[S.preset]||(S.huds[S.preset]={});
const unit=()=>Math.min(innerHeight,innerWidth/1.95)/SH;
function applyHud(){const L=layout(),u=unit();document.documentElement.style.setProperty('--u',u+'px');
 for(const k of HUD){const e=$(k),d=DEF[k],h=L[k],s=h?h.s:1,x=h?h.x:d[0]/SW,y=h?h.y:d[1]/SH,st=e.style;st.left=x*100+'%';st.top=y*100+'%';st.right=st.bottom='auto';
  e.classList.toggle('ocultado',!!(h&&h.hide));
  if(PANELS.includes(k)){st.width=d[2]+'px';st.height=d[3]+'px';st.transform=`translate(-50%,-50%) scale(${u*s})`;st.margin='0';st.transformOrigin='center';st.left=`calc(${x*100}% )`}
  else{const size=d[2]*u*s*(k==='joy'?1.12:1.08);st.width=st.height=size+'px';st.margin=`${-size/2}px 0 0 ${-size/2}px`}}
 // los paneles se centran sobre su punto sin salirse de la pantalla
 for(const k of PANELS){const e=$(k),d=DEF[k],h=L[k],s=u*(h?h.s:1),cx=(h?h.x:d[0]/SW)*innerWidth,cy=(h?h.y:d[1]/SH)*innerHeight,hw=d[2]*s/2,hh=d[3]*s/2;e.style.left=Math.max(hw,Math.min(innerWidth-hw,cx))+'px';e.style.top=Math.max(hh,Math.min(innerHeight-hh,cy))+'px'}}
addEventListener('resize',()=>applyHud());
// ----- editor -----
let editing=false,sel=null,drag=null,backup='';
function editHud(){closePanel();editing=true;sel=null;backup=JSON.stringify([S.huds,S.preset]);document.body.classList.add('editando');$('editor').style.display='flex';presetLabel();$('elegido').textContent='Arrastra un botón o un panel';firing=false;applyHud()}
function presetLabel(){$('npreset').textContent='Preestablecido '+S.preset}
function toggleHide(){if(!sel){$('elegido').textContent='Primero toca lo que quieres ocultar';return}if(!layout()[sel])place(sel,...current(sel));const h=layout()[sel];h.hide=!h.hide;$('elegido').textContent=LABEL[sel]+(h.hide?' · OCULTO (no se verá al jugar)':' · visible');applyHud()}
function unselect(){document.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));sel=null}
function endEdit(){editing=false;document.body.classList.remove('editando');unselect();$('editor').style.display='none';save();applyHud()}
function current(k){const r=$(k).getBoundingClientRect();return[(r.x+r.width/2)/innerWidth,(r.y+r.height/2)/innerHeight]}
function place(k,x,y){const h=layout()[k]||{s:1};layout()[k]={s:h.s,hide:h.hide,x:Math.max(.02,Math.min(.98,x)),y:Math.max(.02,Math.min(.98,y))};applyHud()}
function size(d){if(!sel){$('elegido').textContent='Primero toca lo que quieres cambiar';return}if(!layout()[sel])place(sel,...current(sel));layout()[sel].s=Math.max(.5,Math.min(1.8,layout()[sel].s+d));applyHud()}
addEventListener('pointerdown',e=>{if(!editing||e.target.closest('#editor'))return;e.preventDefault();e.stopPropagation();const t=HUD.find(k=>$(k).contains(e.target));if(!t)return;unselect();sel=t;$(t).classList.add('sel');$('elegido').textContent=LABEL[t];const[x,y]=current(t);drag={dx:x-e.clientX/innerWidth,dy:y-e.clientY/innerHeight,x:e.clientX,y:e.clientY}},true);
addEventListener('pointermove',e=>{if(!editing||!drag)return;e.stopPropagation();if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>3)place(sel,e.clientX/innerWidth+drag.dx,e.clientY/innerHeight+drag.dy)},true);
addEventListener('pointerup',()=>drag=null,true);addEventListener('pointercancel',()=>drag=null,true);
$('menos').onclick=()=>size(-.1);$('mas').onclick=()=>size(.1);$('reset').onclick=()=>{S.huds[S.preset]={};unselect();applyHud()};$('listo').onclick=endEdit;
$('cancelaredit').onclick=()=>{[S.huds,S.preset]=JSON.parse(backup);endEdit()};
for(const[i,d]of[['pant',2],['psig',1]])$(i).onclick=()=>{S.preset=(S.preset+d)%3;unselect();presetLabel();applyHud()};
// ----- imágenes de las armas -----
let thumbR=null;const thumbs=new Map();
const thumbStatic=i=>(i<54||(i>=100&&i<104))?'/fotos/arma_'+i+'.png':'';
function thumb(i,a={}){if(!Object.keys(a).length&&thumbStatic(i))return thumbStatic(i);const key=i+JSON.stringify(a)+(i>=100?JSON.stringify(S.cos):'');if(thumbs.has(key))return thumbs.get(key);
 try{return thumbDraw(i,a,key)}catch(e){thumbR=null;return thumbStatic(i)}}
function thumbDraw(i,a,key){if(thumbR&&thumbR.getContext().isContextLost())thumbR=null;
 if(!thumbR){thumbR=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});thumbR.setSize(300,130,false)}
 const sc=new T.Scene();sc.add(new T.HemisphereLight(0xffffff,0x556677,1.35));const l=new T.DirectionalLight(0xffffff,.7);l.position.set(2,2,1);sc.add(l);const m=gunModel(i,a);sc.add(m);const bb=new T.Box3().setFromObject(m),c=bb.getCenter(new T.Vector3()),s=bb.getSize(new T.Vector3()),w=Math.max(s.z*1.08,s.y*2.4,.2),ca=new T.OrthographicCamera(-w/2,w/2,w*130/600,-w*130/600,.1,10);ca.position.set(c.x+3,c.y,c.z);ca.lookAt(c);
 thumbR.render(sc,ca);const url=thumbR.domElement.toDataURL();try{m.geometry.dispose()}catch(e){}if(url.length<1800){thumbR=null;return thumbStatic(i)}thumbs.set(key,url);return url}
// ----- paneles -----
const cache={};function put(i,html){if(cache[i]!==html){cache[i]=html;$(i).innerHTML=html}}
const attr=(i,k,v)=>{if($(i).dataset[k]!==v)$(i).dataset[k]=v};
// pistolas: salen a tiro a tiro, pero se puede activar el modo automático (mismo botón)
function togModo(){const g=guns[gi];if(g&&g.cat===6&&g.rate>=.15){window.pistolAuto=!window.pistolAuto;say(window.pistolAuto?'Pistola automática':'Pistola tiro a tiro')}else{semi=!semi;say(semi?'Tiro a tiro':'Automático')}}
let semi=false,pressShot=false,target_=null,targetT=0,muted=false;
const slotList=()=>isZ(team)?[meleeW]:[sideW,mainW,meleeW];
function useSlot(w){if(down||w===gi||mine_()||!slotList().includes(w))return;clip[gi]=ammo;gi=w;ammo=clip[gi];adsT=0;reload=0;cool=.28;setAim(false);setViewGun();gunMesh.position.y=-.5}
$('ranuras').addEventListener('pointerdown',e=>{if(editing)return;const s=e.target.closest('[data-w]');if(!s)return;const w=+s.dataset.w;if(w===gi&&e.target.closest('.modo'))togModo();else useSlot(w)});
const ZNAMES=['N','NE','E','SE','S','SO','O','NO'];
function compass(){const head=((-yaw*180/Math.PI)%360+360)%360;let h='';for(let a=Math.ceil((head-62)/15)*15;a<=head+62;a+=15){const n=(a%360+360)%360;h+=`<span style="left:${320+(a-head)*5}px"${n%45?'':' class="g"'}>${n%45?n:ZNAMES[n/45]}</span>`}$('brujula').innerHTML=h+'<b></b>'}
const COL=['#a83a1c','#4d7a24','#5a1f78','#8a6a14'];
function squad(){const mates=DM()?[]:[...bots,...others.values()].filter(o=>o.t===team).sort((a,b)=>a.m.position.distanceToSquared(pos)-b.m.position.distanceToSquared(pos)).slice(0,3);
 const rows=[{n:S.name,hp:down?0:hp/(isZ(team)?150:100),v:isZ(team)?0:S.cos.vest},...mates.map(o=>({n:o.name||people.get(o.id)?.name||'Jugador',hp:o.down?0:Math.max(0,Math.min(1,(o.hp??100)/(isZ(o.t)?150:100))),v:o.o??1}))];
 put('escuadra',rows.map((r,i)=>`<div class="fil" style="background:${COL[i]}aa"><em>${i+1}</em><span class="cara"></span><span class="nom">${r.n.replace(/[<&]/g,'')}</span><span class="esc">${'◆'.repeat(Math.min(3,r.v||0))}</span><u><i style="width:${Math.round(r.hp*100)}%"></i></u><span class="cr${r.hp<.5?' mal':''}">+</span></div>`).join(''))}
function slots(){put('ranuras',slotList().map((w,k)=>{const g=guns[w],now=w===gi,n=now?ammo:clip[w],big=!isZ(team)&&k===1;
 return`<div class="ran${now?' act':''}${big?' ancha':''}" data-w="${w}"><span class="modo">${g.melee?'Cuerpo':(semi||forcedSemi(g))?'Tiro a tiro':'Auto'}</span><span class="mun">${g.melee?'':now&&reload?'···':n+' / '+(w===sideW?'∞':now?reserve:reserve)}</span><img src="${thumb(w,w===mainW?myLoad:{})}" alt=""><small>${g.n}</small></div>`}).join(''))}
function lifeBar(){const z=isZ(team),max=z?150:100,v=z?{hp:0}:vest(),armor_=v.hp?Math.max(0,plate/v.hp):0;
 put('barravida',`<div class="seg">${[0,1,2,3].map(i=>`<u><i style="width:${Math.round(Math.max(0,Math.min(1,armor_*4-i))*100)}%"></i></u>`).join('')}</div>${crawl()?`<div class="sal blanca"><i style="width:${Math.max(0,Math.min(100,down/downMax*100))}%"></i><b>${Math.max(0,Math.ceil(down))}</b></div>`:`<div class="sal${hp<40?' mal':''}"><i style="width:${Math.max(0,Math.min(100,hp/max*100))}%"></i><b>${Math.max(0,Math.round(hp))}</b></div>`}<div class="rec"><i style="width:${reload?Math.round((1-reload/guns[gi].rl)*100):0}%"></i></div>`)}
function hitTarget(o){target_=o;targetT=2.5}
function icon_(i,k){const b=$(i);if(b.dataset.ic2!==k){b.dataset.ic2=k;b.innerHTML=ICON[k]+'<i></i>'}}
function hud(){const g=guns[gi],all=S.opt.all||editing,t=target(),d=door(),z=isZ(team),ability=!z&&(cls===3||cls===4),riding=mine_();{const bc=document.body.classList;if(!riding&&!wasIn&&bc.contains('envehiculo'))bc.remove('envehiculo','enaire','enjet');if(!editing)for(const i of['fuego','fuego2']){const e=$(i);if(e.classList.contains('oculto')&&!(i==='fuego2'&&!S.opt.f2))e.classList.remove('oculto')}}
 flag('rec','oculto',!editing&&(z||g.melee));flag('rec','gira',reload);for(const i of['fuego','fuego2'])flag(i,'dispara',firing&&!reload&&!g.melee);flag('fuego2','oculto',false);
 for(const i of['arma','apuntar','modotiro','granada','explosivo','botiquin','placa','venda','pedirveh','apoyo','inspeccionar','golpe'])flag(i,'oculto',z&&!editing);
 flag('accion','oculto',!all&&!t&&!d&&!ability&&!nearDrop());flag('detonar','oculto',!all&&!myC4().length);flag('venda','urge',hp<50&&!z);flag('modotiro','on',semi);flag('camara','on',third);flag('microfono','on',!!mic?.getAudioTracks()[0].enabled);flag('altavoz','on',muted);
 $('botiquin').lastChild.textContent=kits;$('placa').lastChild.textContent=spare;$('explosivo').lastChild.textContent=booms;$('granada').lastChild.textContent=nades;$('venda').lastChild.textContent=bands;$('pedirveh').lastChild.textContent=CALL;$('camara').lastChild.textContent=third?'TPP':'FPP';
 const kind=t?'revivir':d?'puerta':cls===3?'caja':cls===4?'muro':'accion';if($('accion').dataset.k!==kind){$('accion').dataset.k=kind;$('accion').innerHTML=ICON[kind]+'<i></i>'}
 $('accion').lastChild.textContent=!t&&!d&&ability&&cd>0?Math.ceil(cd):'';icon_('salto',!riding&&(chute||py-floor(pos.x,pos.z,py)>2.5)?'paraca':'salto');
 if(!riding)put('info','');else cache.info=null;
 put('contador',`<span class="per"></span>Vivos: ${everyone().filter(a=>!a.down).length}<span class="cal">☠</span>: ${match.k}`);squad();slots();lifeBar();compass();
 targetT-=1/60;const o=targetT>0&&target_;$('objetivo').style.display=o?'block':'none';if(o)put('objetivo',`<span>${o.name||people.get(o.id)?.name||'Enemigo'}</span><u><i style="width:${o.down?0:Math.max(4,Math.min(100,(o.hp??100)/(isZ(o.t)?150:100)*100))}%"></i></u>`);
 $('aviso').textContent=msgT>0?msg:'';
 const s=Math.max(0,Math.ceil(tleft)),clock=`<span class="marca" style="background:#000a">${s/60|0}:${String(s%60).padStart(2,'0')}</span>`;
 if(CQ()){const zs=mode==='bandera'?FL.map(f=>`<span class="zona" style="background:${f.t?'#c9462f':'#2f62c9'};${f.c!=null?'box-shadow:0 0 10px #fff':''}">${f.c!=null?'!':f.pos.distanceTo(f.home)<.6?'B':'↺'}</span>`).join(''):zones.filter(q=>mode!=='equipos'&&(mode!=='colina'||q===zones[1])).map(q=>`<span class="zona" style="background:conic-gradient(${q.p>0?'#2f62c9':'#c9462f'} ${Math.abs(q.p)*100}%,#0008 0);${q.o>=0?'box-shadow:0 0 10px '+(q.o?'#ff6a50':'#5a90ff'):''}">${q.n}</span>`).join('');put('zonas',`<span class="marca" style="background:#2f62c9">${score[0]}</span>${zs}<span class="marca" style="background:#c9462f">${score[1]}</span>${clock}`)}
 else if(mode==='zombis'){const l=everyone(),h=l.filter(a=>a.t===0).length;put('zonas',`<span class="marca" style="background:#2f62c9">Humanos ${h}</span>${clock}<span class="marca" style="background:#4f7d2a">Zombis ${l.length-h}</span>`)}
 else put('zonas',`<span class="marca" style="background:#c9462f">Bajas ${match.k} / ${ptsLim()}</span>${clock}`)}
// ----- botones nuevos -----
const tap=(i,f)=>$(i).onpointerdown=e=>{if(editing||!playing)return;f(e)};
const fire2=$('fuego2');fire2.onpointerdown=e=>{firing=true;fire2.setPointerCapture?.(e.pointerId)};fire2.onpointerup=fire2.onpointercancel=()=>firing=false;dragLook('fuego2');
tap('inclizq',()=>setLean(-1));tap('incder',()=>setLean(1));
const eye=$('ojo');tap('ojo',e=>{freeLook=true;eye.classList.add('on')});for(const n of['pointerup','pointercancel','lostpointercapture'])eye.addEventListener(n,()=>{freeLook=false;eye.classList.remove('on')});dragLook('ojo');dragLook('inclizq');dragLook('incder');
tap('camara',()=>{third=!third;say(third?'Cámara en tercera persona':'Cámara en primera persona')});
tap('gesto',()=>{if(down||mine_())return;emoteWheel()});
tap('inspeccionar',()=>{if(!down&&!reload){setAim(false);inspectT=2.4}});
tap('modotiro',()=>togModo());
tap('golpe',()=>{if(down||isZ(team)||mine_()||punchT>0)return;const m=guns[meleeW];punchT=.4;sfx('swipe');const f=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)),eyeP=new T.Vector3(pos.x,py+eyeH,pos.z);let best=null,bd=m.range;
 for(const o of foesOfMine()){const v=o.m.position.clone().setY(o.m.position.y+1.2).sub(eyeP),dist=v.length();if(dist<bd&&v.normalize().dot(f)>.5&&sees(eyeP,o.m.position.clone().setY(o.m.position.y+1.2))){best=o;bd=dist}}
 if(best){hitMark();hitTarget(best);sfx('hit',best.m.position,.9);spark(best.m.position.clone().setY(best.m.position.y+1.3),0xb02020,8);strike(best,m.dmg,{w:meleeW,hs:0,st:0,far:0,mel:1})}});
tap('cancelar',()=>{reload=0;firing=holding=false;setAim(false);if(lean)setLean(lean);if(slide>0)cancelSlide(false);setRunOff();emoteT=inspectT=0});
const CALL=150;
function callVehicle(x,z,r,tm){const v=vehs.find(v=>v.type==='jeep'&&v.seats.every(s=>s===null));if(!v)return false;for(let d=3.5;d<10;d+=1)for(const a of[0,.6,-.6,1.3,-1.3,2.2,-2.2,3.14]){const px=x-Math.sin(r+a)*d,pz=z-Math.cos(r+a)*d;if(Math.abs(px)<67&&Math.abs(pz)<67&&canPlace(v.type,px,pz,0,r,v)&&floor(px,pz,0,.1,1)===0){Object.assign(v,{x:px,z:pz,y:0,r,tr:r,s:0,vy:0,tm,hp:VTYPES[v.type].hp});return true}}return false}
tap('pedirveh',()=>{if(down||isZ(team)||mine_())return;if(S.coins<CALL){say('Necesitas '+CALL+' Mole');return}if(py>.3||py<-.3){say('Pídelo desde el suelo de la calle');return}
 if(isHost){if(!callVehicle(pos.x,pos.z,yaw,team)){say('No hay sitio o no queda ningún todoterreno libre');return}}else send({t:'pedir',x:pos.x,z:pos.z,r:yaw});S.coins-=CALL;save();say('Todoterreno en camino')});
function quick(title){const c=openPanel(title);return c}
tap('chatbtn',()=>{const c=quick('Mensajes rápidos'),g=el('div','grupo',undefined,c);for(const x of['¡Necesito ayuda!','Enemigo a la vista','Sígueme','Cúbreme','Defiende la zona','¡Gracias!','Buena jugada'])el('button','chip',x,g).onclick=()=>{send({t:'chat',n:S.name,x});if(typeof chatLine==='function')chatLine(S.name,x);say(S.name+': '+x);closePanel()}});
tap('mochila',()=>{const c=quick('Mochila'),lo=loadout(next),g=el('div','tarjetas',undefined,c);for(const[a,b]of[['Granadas',nades],['Minas o C4',booms],['Botiquines',kits],['Placas de repuesto',spare],['Vendas',bands],['Munición',reserve]]){const k=el('div','tarjeta',undefined,g);el('b','',b,k);el('small','',a,k)}
 el('h3','','Tu equipo al reaparecer',c);el('p','',`${classes[next].n}: ${WEAPONS[lo.w].n} + ${WEAPONS[lo.p].n} + ${MELEE[S.cos.melee].n}`,c);el('button','chip verde','Cambiar equipamiento',c).onclick=()=>armory();if(typeof apoyoPanel==='function')apoyoPanel(c)});
tap('invitar',()=>{const c=quick('Invitar amigos');el('p','',online?'Tus amigos deben estar en el mismo wifi y abrir la dirección «CON VOZ» (https) que muestra Termux.':'Estás jugando sin sala. Para jugar con amigos, vuelve al lobby y toca SALA WIFI.',c);el('p','','Jugadores conectados: '+(online?people.size+1:1),c)});
tap('microfono',()=>{if(!online){say('El micrófono funciona dentro de una sala wifi');return}toggleVoice()});
tap('altavoz',()=>{muted=!muted;for(const p of peers.values())p.audio.muted=muted;say(muted?'Voz de los demás apagada':'Voz de los demás encendida')});

// ----- rueda de emotes: paginas de 8; se pueden agregar mas emotes a la lista -----
const EMOTES=[['Baile','💃'],['Saludo','🫡'],['Reverencia','🙇'],['Salto','🦘'],['Mirar','👀'],['Victoria','🏆'],['Sentadillas','🏋️'],['Pelea','🥊'],['Cansado','😮‍💨'],['Twist','🕺'],['Patada','🦵'],['Sentarse','🧎']];
let ePage=0;
function emoteWheel(){let w=$('ruedaE');if(!w){w=el('div','',undefined,document.body);w.id='ruedaE';w.style.cssText='position:fixed;inset:0;z-index:9;background:#000a;display:none;align-items:center;justify-content:center;touch-action:none';const c=el('div','',undefined,w);c.id='ruedaC';c.style.cssText='position:relative;width:min(78vh,86vw);height:min(78vh,86vw)';w.onclick=e=>{if(e.target===w)w.style.display='none'}}
 const c=$('ruedaC');c.innerHTML='';const N=8,pages=Math.ceil(EMOTES.length/N),list=EMOTES.slice(ePage*N,ePage*N+N);
 list.forEach(([n,ic],k)=>{const idx=ePage*N+k,a=k/N*Math.PI*2-Math.PI/2,b=el('button','',undefined,c);b.style.cssText=`position:absolute;left:${50+Math.cos(a)*36}%;top:${50+Math.sin(a)*36}%;transform:translate(-50%,-50%);width:23%;aspect-ratio:1;border-radius:50%;background:${idx+1===emoteId?'#2f7d52':'#222c'};border:2px solid #fff6;color:#fff;font-size:min(7vh,9vw);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1`;b.innerHTML=ic+`<small style="font-size:min(2.6vh,3.4vw);margin-top:2px">${n}</small>`;b.onclick=ev=>{ev.stopPropagation();emoteId=idx+1;emoteT=3;setRunOff();w.style.display='none'}});
 const m=el('div','',undefined,c);m.style.cssText='position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;gap:8px;align-items:center;color:#fff;font-weight:bold;font-size:min(3vh,4vw)';
 const pv=el('button','',pages>1?'‹':'',m),tx=el('span','',pages>1?`${ePage+1}/${pages}`:'Gestos',m),nx=el('button','',pages>1?'›':'',m);for(const x of[pv,nx]){x.style.cssText='width:44px;height:44px;border-radius:50%;background:#222c;color:#fff;font-size:26px;'+(pages>1?'':'display:none')}
 pv.onclick=ev=>{ev.stopPropagation();ePage=(ePage+pages-1)%pages;emoteWheel()};nx.onclick=ev=>{ev.stopPropagation();ePage=(ePage+1)%pages;emoteWheel()};w.style.display='flex'}
