// Menú nuevo: selector de mapas con fotos, inventario con soldado en 3D y opciones ampliadas
(function(){
const css=document.createElement('style');css.textContent=`
#selmapa,#inv{position:fixed;inset:0;z-index:7;display:none;color:#fff;font-family:inherit}
#selmapa{background:linear-gradient(135deg,#0b1a30,#13294a 60%,#0b1a30)}
#inv{background:linear-gradient(90deg,#08111fee 0,#08111f55 22%,#0000 36% 58%,#08111fcc 72%,#08111ff2)}
.mtop{display:flex;align-items:center;gap:10px;padding:8px 12px}.mtop h2{margin:0;font-size:20px;letter-spacing:1px;flex:1}
.mtop .vol{height:38px;padding:0 14px;border-radius:10px;background:#1f5fb4;box-shadow:0 3px 0 #123b73;font-weight:bold}
#selmapa .cuerpo{position:absolute;inset:54px 0 0 0;display:grid;grid-template-columns:1fr 300px;gap:12px;padding:0 12px 12px}
.gran{position:relative;border-radius:14px;overflow:hidden;background:#000;min-height:0}.gran img{width:100%;height:100%;object-fit:cover;display:block}
.gran .txt{position:absolute;left:0;right:0;bottom:0;padding:12px;background:linear-gradient(#0000,#000d);text-align:left}
.gran .txt b{font-size:24px}.gran .txt small{display:block;opacity:.85;margin:3px 0 8px;font-size:12px}
.gran .bts{display:flex;gap:8px;flex-wrap:wrap}.gran .bts button{height:42px;padding:0 16px;border-radius:10px;font-weight:bold;background:#ffffff26;color:#fff}.gran .bts .elegir{background:#ffc928;color:#2a2000;box-shadow:0 3px 0 #a67f00}
.lmap{overflow:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}
.tmap{position:relative;display:flex;gap:8px;align-items:center;border-radius:12px;background:#ffffff14;padding:5px;text-align:left;color:#fff;border:2px solid transparent;flex:none}
.tmap img{width:112px;height:63px;object-fit:cover;border-radius:8px;flex:none;background:#223}.tmap b{display:block;font-size:14px}.tmap small{opacity:.75;font-size:11px}
.tmap.on{border-color:#ffc928;background:#ffc92822}.tmap em{position:absolute;right:8px;top:6px;font-style:normal;font-size:10px;background:#3fbf5f;border-radius:6px;padding:1px 6px;color:#032}
.tmap.crea{background:#1f5fb455;border:2px dashed #7fb0ff}.tmap.crea .ic{width:112px;height:63px;display:flex;align-items:center;justify-content:center;font-size:30px;flex:none}
#inv .izq{position:absolute;left:0;top:0;bottom:0;width:132px;padding:54px 6px 8px 8px;display:flex;flex-direction:column;gap:5px;overflow:auto}
#inv .izq button{height:38px;border-radius:9px;background:#1f5fb4cc;color:#fff;font-weight:bold;font-size:12px;text-align:left;padding:0 10px;flex:none}
#inv .izq button.on{background:#ffc928;color:#2a2000}
#inv .der{position:absolute;right:0;top:0;bottom:0;width:min(46vw,380px);padding:54px 10px 8px 6px;overflow:auto}
#inv .mtop{position:absolute;left:0;right:0;top:0;z-index:2}
#inv .sub{display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px}#inv .sub button{height:28px;padding:0 9px;border-radius:14px;background:#ffffff1f;color:#fff;font-size:11px}#inv .sub button.on{background:#fff;color:#123}
#inv .rej{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
.it{position:relative;border-radius:11px;background:#ffffff17;border:2px solid transparent;padding:6px 4px;text-align:center;color:#fff;min-height:104px}
.it.on{border-color:#ffc928;background:#ffc92822}.it.lock{opacity:.5}.it img{width:100%;height:56px;object-fit:contain}.it .sw{height:56px;display:flex;align-items:center;justify-content:center;font-size:34px}
.it .sw svg{width:44px;height:44px}.it b{display:block;font-size:12px;line-height:1.1}.it small{display:block;font-size:10px;opacity:.8}
.it .bt{display:inline-block;margin-top:3px;font-size:10px;padding:2px 8px;border-radius:8px;background:#3fbf5f;color:#032;font-weight:bold}.it .bt.c{background:#ffc928;color:#2a2000}.it .bt.x{background:#ffffff33;color:#fff}
#inv .abajo2{margin-top:8px}#inv .abajo2 button{width:100%;height:36px;border-radius:9px;background:#ffffff22;color:#fff;font-weight:bold}
#menu nav #bperfil,#menu nav #bsoldado,#menu nav #bsonidos{display:none}
#bmodo.mapa{position:relative;height:74px;padding:0;overflow:hidden;border-radius:12px;background:#0b1f3d;text-align:left;border:2px solid #ffffff55}
#bmodo.mapa img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.75}
#bmodo.mapa span{position:absolute;left:0;right:0;bottom:0;padding:14px 8px 4px;background:linear-gradient(#0000,#000c);font-size:11px;line-height:1.15}#bmodo.mapa span b{display:block;font-size:14px}
@media(max-width:700px){#selmapa .cuerpo{grid-template-columns:1fr 230px}.tmap img,.tmap.crea .ic{width:84px;height:48px}}
`;document.head.append(css);

const INFO={'':{t:'Desierto',d:MAPS[0].d},sector7b:{t:'Apocalipsis',d:'Ciudad en ruinas con edificios altos, calles y vehículos abandonados.'},nieve:{t:'Nieve',d:'Valle helado con lago, cabañas, pinos y nevada.'},bosque:{t:'Bosque',d:'Bosque espeso con lago, troncos caídos y niebla.'},ciudad:{t:'Ciudad',d:'Centro urbano con rascacielos, avenidas y semáforos.'}};
const PAL=['#c9b27a','#d9c58f','#5d9a47','#7a8a52','#e9f0f5','#8a8f96','#6b5a45','#3a7bc8','#9aa07a','#b08a58','#4a7a3a','#f2f6fa','#7c8a94','#a89268','#556b3a','#888'];
function paint(id){try{const m=JSON.parse(localStorage.getItem('fb_mapa_'+id));if(!m||!m.half)return null;const N=m.half*2,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),d=x.createImageData(N,N);for(let i=0;i<N*N;i++){const col=PAL[(m.g&&m.g[i]||0)%PAL.length],r=parseInt(col.slice(1,3),16),g=parseInt(col.slice(3,5),16),b=parseInt(col.slice(5,7),16),h=m.h&&m.h[i]||0,k=Math.max(.6,Math.min(1.3,1+h*.05));d.data.set([r*k,g*k,b*k,255],i*4)}x.putImageData(d,0,0);return c.toDataURL()}catch(e){return null}}
const blank='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="90"><rect width="160" height="90" fill="#1a2c48"/><text x="80" y="55" font-size="34" text-anchor="middle">🗺️</text></svg>');
function photo(id,img){img.src='fotos/'+(id||'isla')+'.jpg';img.onerror=()=>{img.onerror=null;img.src=paint(id)||blank}}
const curId=()=>CM?CM.id:'';
const curName=()=>{const i=curId();if(!i)return MAPS[0].n;const m=emIndexSafe().find(x=>x.id===i);return m?m.n:(CM&&CM.name)||(CM&&CM.n)||i};
const go=id=>{location.href=location.pathname+(id?'?mapa='+id:'')};window.goMap=go;

// ---------- selector de mapas ----------
let sm=null,selId=null,list=[];
function openMapSel(){if(!sm){sm=document.createElement('div');sm.id='selmapa';document.body.append(sm)}selId=curId();list=[{id:'',n:MAPS[0].n,t:INFO[''].t,d:INFO[''].d}];
 for(const m of emIndexSafe())list.push({id:m.id,n:m.n,t:'Mío',d:'Mapa creado por ti',mine:true});
 sm.style.display='block';drawSel();
 fetch('mapas').then(r=>r.json()).then(l=>{if(sm.style.display!=='block')return;for(const m of l)if(!list.some(x=>x.id===m.id))list.push({id:m.id,n:m.n,t:(INFO[m.id]||{}).t||'Servidor',d:(INFO[m.id]||{}).d||'Mapa guardado en el servidor'});drawSel()}).catch(()=>{})}
const OFI=['','isla','sector7b','nieve','bosque','ciudad','prueba'];
function delMap(id){try{localStorage.removeItem('fb_mapa_'+id);localStorage.setItem('fb_maps',JSON.stringify(emIndexSafe().filter(x=>x.id!==id)))}catch(e){}return fetch('mapa/borrar?id='+id,{method:'POST'}).catch(()=>{})}
function closeMapSel(){if(sm)sm.style.display='none'}
function drawSel(){sm.textContent='';const top=el('div','mtop',undefined,sm);el('button','vol','‹ Volver',top).onclick=closeMapSel;el('h2','','Mapas',top);el('button','vol','Modo y ajustes ›',top).onclick=()=>{closeMapSel();modePanel()};
 const cu=el('div','cuerpo',undefined,sm),sel=list.find(m=>m.id===selId)||list[0],g=el('div','gran',undefined,cu);photo(sel.id,el('img','',undefined,g));
 const tx=el('div','txt',undefined,g);el('b','',sel.n,tx);el('small','',sel.t+' · '+sel.d,tx);const bt=el('div','bts',undefined,tx);
 el('button','elegir',sel.id===curId()?'JUGAR AQUÍ (ya elegido)':'ELEGIR ESTE MAPA',bt).onclick=()=>{if(sel.id===curId())closeMapSel();else go(sel.id)};
 if(sel.mine)el('button','','Editar',bt).onclick=()=>{closeMapSel();emOpenMap(sel.id)};
 if(!OFI.includes(sel.id))el('button','borrar','🗑 Borrar mapa',bt).onclick=()=>{if(!confirm('¿Borrar el mapa "'+sel.n+'" para siempre?'))return;const was=sel.id===curId();delMap(sel.id).then(()=>{list=list.filter(x=>x.id!==sel.id);selId=was?'':curId();if(was)go('');drawSel()})};
 const l=el('div','lmap',undefined,cu);
 for(const m of list){const k=el('button','tmap'+(m.id===selId?' on':''),undefined,l);photo(m.id,el('img','',undefined,k));const d=el('div','',undefined,k);el('b','',m.n,d);el('small','',m.t,d);if(m.id===curId())el('em','','EN USO',k);k.onclick=()=>{selId=m.id;drawSel()}}
 const nx=el('button','tmap crea',undefined,l);el('div','ic','🛠️',nx);const d=el('div','',undefined,nx);el('b','','Crea tu mapa',d);el('small','','Colinas, ríos, casas, zonas y vehículos',d);nx.onclick=()=>{closeMapSel();emOpen()}}
window.openMapSel=openMapSel;

// tarjeta de mapa en el menú principal
const ml=modeLabel;modeLabel=function(){ml.apply(this,arguments);const b=$('bmodo'),tt=b.textContent;b.className='mapa';b.textContent='';photo(curId(),el('img','',undefined,b));const s=el('span','',undefined,b);el('b','',curName(),s);el('small','',tt,s)};
$('bmodo').onclick=openMapSel;modeLabel();

// ---------- opciones ampliadas ----------
OPT_TABS.push(['Cuenta'],['Sonidos y más']);
const op=options;options=function(){if(optTab<6)return op.apply(this,arguments);const c=openPanel('Opciones'),b=split(c,OPT_TABS.map((t,i)=>[i,t[0]]),optTab,v=>{optTab=v;options()});
 if(optTab===6){el('button','chip verde','Historial y perfil',b).onclick=profile;choices(b,'Soldado',classes.map((k,i)=>[i,k.n+' · nivel '+classLevel(i)]),next,v=>{pick(v);save()});el('p','',MODES[mode].d,b)}
 else{el('button','chip',$('bsonidos')?$('bsonidos').textContent||'Sonidos':'Sonidos',b).onclick=()=>$('bsonidos').onclick&&$('bsonidos').onclick();el('button','chip',$('bmisiones')?'Misiones':'Misiones',b).onclick=()=>$('bmisiones').onclick&&$('bmisiones').onclick()}};
$('bopciones').onclick=options;$('pausa').onclick=options;

// ---------- vestir al soldado del lobby (chaleco, guantes, reloj, pulsera, mangas) ----------
function seg(par,a,b,r,col){const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length(),m=new T.Mesh(new T.CylinderGeometry(r,r,L,8),new T.MeshLambertMaterial({color:col}));m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());par.add(m);return m}
function box(par,w,h,d,p,col){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col}));m.position.set(p[0],p[1],p[2]);par.add(m);return m}
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const CK=['head','face','pants','boots','pack','belt','knee','vest','glove','sleeve','watch','band'];
window.cosCode=()=>CK.map(k=>(S.cos[k]|0)%10).join('');
window.cosDecode=q=>{const o={};if(typeof q==='string'&&q.length===CK.length)CK.forEach((k,i)=>o[k]=+q[i]||0);return o};
function dress(m,cs){const body=m.getObjectByName('cuerpo');if(!body||m.userData.dressed)return;m.userData.dressed=1;const c=cs||S.cos||{};
 const pl=[0,0x6b7160,0x50606f,0x1d1e21][c.vest|0];if(pl){box(body,.36,.36,.035,[0,1.29,-.258],pl);box(body,.34,.34,.035,[0,1.29,.262],pl)}
 const arms=[[[.27,1.45,0],[.38,1.17,.02],[.14,1.1,-.22]],[[-.27,1.45,0],[-.27,1.18,-.27],[.06,1.16,-.58]]];
 const gl=[0x141517,0xc9ad7a,0xb02a24,null][c.glove|0],skin=0xd0a080;
 arms.forEach(([s,e,h],i)=>{
  if(c.sleeve===1){seg(body,lerp(e,h,.05),lerp(e,h,.9),.062,skin);seg(body,lerp(e,h,.2),lerp(e,h,.5),.066,0x2a3b5a)}
  if(c.sleeve===2){seg(body,s,e,.098,0x5b6b3a);seg(body,e,lerp(e,h,.85),.08,0x4a5530);seg(body,lerp(s,e,.3),lerp(s,e,.5),.1,0x2f3a20)}
  const hand=new T.Mesh(new T.SphereGeometry(.07,8,6),new T.MeshLambertMaterial({color:gl===null?skin:gl}));hand.position.set(...h);body.add(hand);
  const w=lerp(e,h,.8);
  if(i===1){if(c.watch===1){seg(body,lerp(e,h,.72),lerp(e,h,.82),.068,0x16181a);box(body,.06,.012,.05,[w[0],w[1]+.06,w[2]],0x6fe08a)}if(c.watch===2)seg(body,lerp(e,h,.72),lerp(e,h,.84),.07,0xd4a73a)}
  if(i===0){if(c.band===1)seg(body,lerp(e,h,.7),lerp(e,h,.78),.068,0xc9b48a);if(c.band===2)seg(body,lerp(e,h,.66),lerp(e,h,.8),.068,0xc22b22)}})
 // equipo nuevo
 const head=m.getObjectByName('cabeza'),ud=m.userData,blk=0x1d1f22;
 if(head){const h=c.head|0,f=c.face|0;
  if(h===1){const s=new T.Mesh(new T.SphereGeometry(.2,12,8),new T.MeshLambertMaterial({color:0x9a8458}));s.scale.set(1,.78,1.1);s.position.set(0,1.84,.02);head.add(s);box(head,.4,.04,.4,[0,1.78,.02],0x7d6a45);box(head,.08,.07,.03,[0,1.9,-.2],blk)}
  if(h===2){const s=new T.Mesh(new T.SphereGeometry(.175,12,10),new T.MeshLambertMaterial({color:0x17181a}));s.scale.set(1,1.12,1.05);s.position.set(0,1.75,0);head.add(s);box(head,.16,.045,.03,[0,1.77,-.165],0xd0a080)}
  if(h===3){box(head,.3,.04,.34,[0,1.9,0],blk);box(head,.08,.07,.06,[0,1.95,-.18],blk);for(const x of[-.045,.045]){seg(head,[x,1.95,-.2],[x,1.95,-.27],.03,0x23262a);box(head,.03,.03,.01,[x,1.95,-.275],0x58e07a)}}
  if(f===1){box(head,.2,.05,.02,[0,1.767,-.17],0x101418);box(head,.01,.014,.17,[-.16,1.775,-.08],blk);box(head,.01,.014,.17,[.16,1.775,-.08],blk)}
  if(f===2){for(const s of[-1,1])box(head,.06,.13,.11,[s*.19,1.75,.01],0x3b4130);box(head,.4,.03,.03,[0,1.9,0],blk);seg(head,[-.19,1.7,-.02],[-.1,1.66,-.15],.008,blk)}}
 if(c.pack===1){box(body,.32,.4,.16,[0,1.3,.37],0x9a8458);box(body,.26,.14,.05,[0,1.27,.46],0x7d6a45);box(body,.06,.3,.03,[.1,1.45,.26],0x7d6a45);box(body,.06,.3,.03,[-.1,1.45,.26],0x7d6a45)}
 if(c.belt===1){box(body,.38,.07,.27,[0,1.0,0],0x2a2d25);for(const x of[-.12,.12])box(body,.07,.11,.05,[x,.98,-.15],0x3b4130);box(body,.06,.1,.05,[.2,.95,-.05],0x15171a)}
 const pc=[null,0xb59b6a,0x4f6b3a][c.pants|0];
 if(pc&&ud.legs){const camo=(c.pants|0)===2,pal=[0x4f6b3a,0x2f4423,0x7a6a3a,0x5d7a45];ud.legs.forEach(hip=>hip.traverse(o=>{const g=o.geometry,col=g&&g.attributes&&g.attributes.color;if(!col)return;const cnt={};for(let i=0;i<col.count;i++){const k=col.getX(i).toFixed(2)+col.getY(i).toFixed(2)+col.getZ(i).toFixed(2);cnt[k]=(cnt[k]||0)+1}const top=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0],cc=new T.Color();for(let i=0;i<col.count;i++){const k=col.getX(i).toFixed(2)+col.getY(i).toFixed(2)+col.getZ(i).toFixed(2);if(k===top){cc.set(camo?pal[(Math.floor(col.getY(i)*9)+Math.floor(col.getX(i)*13+col.getZ(i)*7))&3]:pc);col.setXYZ(i,cc.r,cc.g,cc.b)}}col.needsUpdate=true}))}
 const bc=[null,0x8a7448,0x15171a][c.boots|0];
 if(bc&&ud.joints)ud.joints.forEach((j,i)=>{const s=i?1:-1;box(j.k,.17,.2,.3,[0,-.38,-.045],bc);box(j.k,.15,.14,.1,[0,-.28,.02],bc)});
 if(c.knee===1&&ud.joints)ud.joints.forEach(j=>box(j.k,.15,.15,.05,[0,0,-.1],0x3b4130));}
const ss=setStage;setStage=function(key,l){if(/^menu/.test(key))key+=JSON.stringify(S.cos);ss.call(this,key,l);if(phase==='menu'&&stage[0])dress(stage[0])};

// ---------- inventario ----------
let inv=null,iCat='sold',iSub=0;
const CATI=[['sold','Soldado'],['arma','Armas'],['vest','Chalecos'],['melee','Cuerpo a cuerpo'],['lanz','Lanzables'],['veh','Vehículos'],['edit','Editor'],['glove','Guantes'],['watch','Relojes'],['band','Pulseras'],['sleeve','Mangas'],['head','Cabeza'],['face','Rostro'],['pants','Pantalones'],['boots','Botas'],['pack','Mochila'],['belt','Cinturón'],['knee','Rodilleras'],['skin','Uniformes'],['acc','Accesorios']];
const price=(t,i)=>{const s=SHOP.find(x=>x[0]===t&&x[1]===i);return s?s[3]:0};
const own=(t,i)=>!price(t,i)||S.owned[t+i];
function openInv(){if(!inv){inv=document.createElement('div');inv.id='inv';document.body.append(inv)}$('menu').style.visibility='hidden';inv.style.display='block';iSub=WEAPONS[loadout(next).w].cat;drawInv()}
function closeInv(){$('menu').style.visibility='';if(inv)inv.style.display='none'}
const SY={izq:0,der:{}};
function drawInv(){inv.textContent='';const top=el('div','mtop',undefined,inv);el('button','vol','‹ Volver',top).onclick=closeInv;el('h2','','Inventario',top);el('span','','M '+S.coins+' Mole',top);
 const iz=el('div','izq',undefined,inv);for(const[k,n]of CATI){const b=el('button',k===iCat?'on':'',n,iz);b.onclick=()=>{iCat=k;drawInv()}}
 iz.scrollTop=SY.izq;iz.onscroll=()=>{SY.izq=iz.scrollTop};
 const dr=el('div','der',undefined,inv),ci=next,data=classSets(ci),set=data.sets[data.sel],lo=loadout(ci);
 const item=(g,img,svg,name,sub,state,fn)=>{const k=el('div','it'+(state==='lock'?' lock':'')+(state==='on'?' on':''),undefined,g);if(img)el('img','',undefined,k).src=img;else{const s=el('div','sw',undefined,k);s.innerHTML=svg||''}el('b','',name,k);if(sub)el('small','',sub,k);if(state==='on')el('span','bt','Equipado',k);else if(state&&state.startsWith('buy'))el('span','bt c','Comprar '+state.slice(3),k);else if(state==='lock')el('span','bt x','Bloqueado',k);else el('span','bt x','Equipar',k);k.onclick=()=>{if(state==='lock')return;fn()}};
 const save2=()=>{save();drawInv()};
 const std=(g,t,i,name,sub,img,svg)=>{const p=price(t,i),has=own(t,i),on=S.cos[t]===i;item(g,img||eqImg(t,i),svg,name,sub,on?'on':has?'':(S.coins>=p?'buy'+p:'lock'),()=>{if(!has){S.coins-=p;S.owned[t+i]=1}S.cos[t]=i;save2()})};
 if(iCat==='sold'){const g=el('div','rej',undefined,dr);classes.forEach((k,i)=>item(g,(typeof PI==='function'&&window.portrait)?portrait(i,S.team==='1'?1:0,1+i):null,ICON.perfil,k.n,'Nivel '+classLevel(i),i===ci?'on':'',()=>{pick(i);save2()}))}
 else if(iCat==='edit'){const g=el('div','rej',undefined,dr);item(g,null,null,'Editor de equipo','Mueve, escala y gira casco, gafas, chaleco, mochila y cintura','',()=>openEditor('gear'));item(g,null,null,'Editor de agarre','Ajusta brazos, manos y dedos en cada arma','',()=>openEditor('arma'));g.querySelectorAll('.bt').forEach(b=>{b.textContent='Abrir';b.className='bt'})}
 else if(iCat==='veh'){const g=el('div','rej',undefined,dr);for(const[k,t]of Object.entries(VTYPES)){item(g,window.vehThumb?vehThumb(k):null,null,t.n,(t.fly?'Aire':t.cannon?'Blindado':'Tierra')+' · '+t.seats.length+' plazas · '+t.hp+' HP','',()=>{});const b=g.lastChild&&g.lastChild.querySelector('.bt');if(b){b.textContent='Disponible en partida';b.className='bt'}}}
 else if(iCat==='arma'){const sub=el('div','sub',undefined,dr);if((S.cards||0)>0){const cb=el('button','chip verde','Usar tarjeta de XP (+400) en '+WEAPONS[lo.w].n+' · tienes '+S.cards,sub);cb.onclick=()=>{S.cards--;S.wxp[lo.w]=(S.wxp[lo.w]||0)+400;save();drawInv()}}else el('small','','Gana tarjetas de XP al terminar partidas y misiones',sub);CATS.forEach((n,i)=>{if(!WEAPONS.some(w=>w.cat===i))return;const b=el('button',i===iSub?'on':'',n,sub);b.onclick=()=>{iSub=i;drawInv()}});const g=el('div','rej',undefined,dr);
  for(const i of WEAPONS.map((w,i)=>i).filter(i=>WEAPONS[i].cat===iSub)){const w=WEAPONS[i],ok=(iSub===6||ALLOWED[ci].includes(i))&&armaOk(i),on=iSub===6?lo.p===i:lo.w===i;item(g,thumb(i,on?lo.a:{}),null,w.n,ok?'Nivel '+weaponLevel(i)+' · Daño '+w.dmg:armaTxt(i,ci),on?'on':ok?'':'lock',()=>{if(iSub===6)set.p=i;else set.w=i;save2()})}
  const a=el('div','abajo2',undefined,dr);el('button','','Aditamentos y mejoras del arma ›',a).onclick=()=>armory()}
 else if(iCat==='vest'){const g=el('div','rej',undefined,dr);VESTS.forEach((v,i)=>std(g,'vest',i,v.n,i?'Aguanta '+v.hp:'Corres más',null,ICON.placa))}
 else if(iCat==='melee'){const g=el('div','rej',undefined,dr);MELEE.forEach((x,i)=>std(g,'melee',i,x.n,'Daño '+x.dmg,thumb(100+i)))}
 else if(iCat==='lanz'){el('h3','','Granadas',dr);let g=el('div','rej',undefined,dr);NADES.forEach((n,i)=>item(g,nadeIcon(n.k),ICON.granada,n.n,'',eqNades().includes(i)?'on':'',()=>{equipNade(i);save2()}));el('h3','','Explosivos',dr);g=el('div','rej',undefined,dr);BOOMS.forEach((n,i)=>item(g,nadeIcon(n.k),ICON.explosivo,n.n,'',S.cos.boom===i?'on':'',()=>{S.cos.boom=i;save2()}))}
 else{const g=el('div','rej',undefined,dr),col={glove:['⬛','🟫','🟥','🖐️'],watch:['—','⌚','🟡'],band:['—','🧵','🔴'],sleeve:['👕','💪','🌿']};for(const[t,i,n]of SHOP.filter(s=>s[0]===iCat))std(g,t,i,n,'',null,'<span>'+((col[iCat]||[])[i]||'•')+'</span>')}
 dr.scrollTop=SY.der[iCat]||0;dr.onscroll=()=>{SY.der[iCat]=dr.scrollTop}}
$('binventario').onclick=openInv;window.openInv=openInv;window.dress=dress;
})();
