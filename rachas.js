// ENTREGA 142 — MÁS RACHAS (apoyos). Ahora hay 8 y llevas 3 a la vez, las que tú elijas.
//  · Se desbloquean por NIVEL (el nivel más alto de tus soldados) o se compran antes con Mole en Inventario > Rachas.
//  · Nuevas: Dron de reconocimiento, Paquete de suministros, Escudo extra, Dron kamikaze (lo pilotas) y Misil grande.
//  · Usar una racha gasta todo el avance de bajas seguidas (igual que antes).
(function(){
 // ---- tabla de rachas: coste en bajas seguidas, nivel para desbloquear y precio en la tienda ----
 const RT={
  art:{n:'Artillería',c:5,lv:1,pr:0,e:null,d:'7 obuses sobre la zona marcada'},
  air:{n:'Ataque aéreo',c:7,lv:1,pr:0,e:null,d:'Un caza suelta 5 bombas en línea'},
  hum:{n:'Cortina de humo',c:3,lv:1,pr:0,e:null,d:'Humo espeso durante 25 s'},
  dron:{n:'Dron de reconocimiento',c:4,lv:3,pr:300,e:'🛰️',d:'Marca a todos los enemigos a través de paredes durante 22 s'},
  sum:{n:'Paquete de suministros',c:4,lv:4,pr:400,e:'📦',d:'Cae una caja delante de ti: munición, botiquín, placa y vida'},
  esc:{n:'Escudo extra',c:3,lv:5,pr:500,e:'🛡️',d:'Chaleco nuevo y completo al instante (150) y vida al máximo'},
  kam:{n:'Dron kamikaze',c:6,lv:7,pr:900,e:'💥',d:'Tú lo pilotas: apunta con la vista y pulsa DISPARAR para detonar'},
  mis:{n:'Misil grande',c:8,lv:9,pr:1500,e:'🚀',d:'Bombardeo devastador (4 bombas) sobre la zona marcada'}};
 const NUEVAS=['dron','sum','esc','kam','mis'];
 for(const k in RT){AP_N[k]=RT[k].n;AP_D[k]=RT[k].d;AP.cost[k]=RT[k].c;if(AP.cd[k]===undefined)AP.cd[k]=RT[k].c}
 const nivel=()=>{let m=1;try{for(let i=0;i<classes.length;i++)m=Math.max(m,classLevel(i))}catch(e){}return m};
 const abierta=k=>nivel()>=RT[k].lv||!!S.owned['racha'+k];
 const eq=()=>{let a=S.rachas;if(!Array.isArray(a))a=S.rachas=['art','air','hum'];a=a.filter(k=>RT[k]&&abierta(k));if(a.length!==S.rachas.length)S.rachas=a;while(S.rachas.length<3){const f=Object.keys(RT).find(k=>abierta(k)&&!S.rachas.includes(k));if(!f)break;S.rachas.push(f)}return S.rachas};
 window.RACHAS={eq,RT,nivel};
 // ---- pantalla para elegir rachas (se usa en Inventario > Rachas y en Mochila > Apoyo) ----
 function ui(c,redibuja){
  el('p','','Llevas 3 a la vez. Toca una para llevarla o quitarla. Tu nivel: '+nivel(),c);
  const lleva=eq();
  for(const k of Object.keys(RT)){const r=RT[k],on=lleva.includes(k),ab=abierta(k);
   const b=el('button','chip'+(on?' verde':''),undefined,c);b.style.cssText='display:block;width:100%;text-align:left;margin:4px 0';
   const ic='<img class="apic" src="fotos/btn_racha_'+k+'.png" alt="" style="image-rendering:auto">';
   b.innerHTML=ic+'<b>'+r.n+'</b> · '+r.c+' bajas seguidas · '+(on?'LLEVAS':ab?'desbloqueada':'bloqueada')+'<br><small>'+r.d+(ab?'':' — Nivel '+r.lv+' o comprar por '+r.pr+' Mole')+'</small>';
   b.onclick=()=>{
    if(!ab){if(S.coins<r.pr)return say('Te faltan '+(r.pr-S.coins)+' Mole (o llega al nivel '+r.lv+')');S.coins-=r.pr;S.owned['racha'+k]=1;save();say(r.n+' comprada');return redibuja()}
    const a=eq();if(on){if(a.length<=1)return say('Lleva al menos 1 racha');S.rachas=a.filter(x=>x!==k)}else{if(a.length>=3)return say('Ya llevas 3: quita una primero');S.rachas=[...a,k]}
    save();redibuja()}}}
 // ---- Mochila > Apoyo y mini menú del botón Apoyo: solo las 3 elegidas ----
 apoyoPanel=function(c){el('h3','','Apoyo (apunta antes de pedirlo)',c);
  for(const k of eq()){const r=RT[k],b=el('button','chip'+(AP.cd[k]<=0?' verde':''),undefined,c);b.style.cssText='display:block;width:100%;text-align:left;margin:4px 0';
   b.innerHTML='<img class="apic" src="fotos/btn_racha_'+k+'.png" alt="" style="image-rendering:auto">'+'<b>'+r.n+'</b> · '+(AP.cd[k]<=0?'LISTA':'faltan '+AP.cd[k]+' bajas')+'<br><small>'+r.d+'</small>';b.onclick=()=>apCall(k)}
  const o=el('button','chip','Elegir qué rachas llevo ›',c);o.style.cssText='display:block;width:100%;margin:8px 0';
  o.onclick=()=>{const p=openPanel('Rachas');const d=()=>{p.textContent='';ui(p,d)};d()}};
 apoyoMenu=function(){let m=$('apmenu');if(m){m.remove();return}m=document.createElement('div');m.id='apmenu';m.style.cssText='position:fixed;right:14%;top:30%;z-index:60;background:#000c;border:1px solid #fff4;border-radius:10px;padding:6px;width:240px';document.body.appendChild(m);
  for(const k of eq()){const r=RT[k],b=document.createElement('button');b.className='chip'+(AP.cd[k]<=0?' verde':'');b.style.cssText='display:block;width:100%;text-align:left;margin:3px 0';b.innerHTML='<img class="apic" src="fotos/btn_racha_'+k+'.png" alt="" style="width:28px;height:28px;image-rendering:auto"> <b>'+r.n+'</b> · '+(AP.cd[k]<=0?'LISTA':'faltan '+AP.cd[k]);b.onclick=()=>{m.remove();apCall(k)};m.appendChild(b)}
  setTimeout(()=>{if(m.parentNode)m.remove()},6000)};
 // ---- Inventario: categoría nueva "Rachas" ----
 try{if(typeof CATI!=='undefined'&&!CATI.some(x=>x[0]==='rach'))CATI.push(['rach','Rachas']);
  const di=drawInv;drawInv=function(){di.apply(this,arguments);try{if(iCat==='rach'){const dr=inv.querySelector('.der');if(dr){dr.textContent='';const y=dr.scrollTop;ui(dr,()=>{const s=dr.scrollTop;drawInv();const d2=inv.querySelector('.der');if(d2)d2.scrollTop=s});dr.scrollTop=y}}}catch(e){}}}catch(e){}
 // ---- botones del HUD: cada uno muestra la racha elegida en su casilla ----
 function hud(){const hd=$('hd');if(!hd)return;const l=eq();hd.querySelectorAll('.sk').forEach((b,i)=>{const k=l[i];if(!k){b.style.display='none';return}b.style.display='';if(b.dataset.k!==k||!b.dataset.ok){b.dataset.k=k;b.dataset.ok=1;b.style.backgroundImage='url(fotos/btn_racha_'+k+'.png)';b.innerHTML='<em></em>'}})}
 // ---- efectos de las rachas nuevas ----
 const E={dron:0,kam:null,cajas:[],mk:[],dr:null};let tx=null;
 function marca(){if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#ff2a2a';g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.moveTo(8,10);g.lineTo(56,10);g.lineTo(32,56);g.closePath();g.fill();g.stroke();return tx=new T.CanvasTexture(c)}
 function dronMesh(){const g=new T.Group(),m=new T.MeshLambertMaterial({color:0x2a2d30}),a=new T.MeshLambertMaterial({color:0x8a8f96});const b=(w,h,d,x,y,z,mm)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),mm);q.position.set(x,y,z);g.add(q)};b(1,.3,1,0,0,0,m);for(const x of[-.8,.8])for(const z of[-.8,.8])b(.7,.05,.7,x,.2,z,a);g.scale.setScalar(1.4);g.userData.veh=1;scene.add(g);return g}
 function fin(){E.dron=0;for(const s of E.mk)s.visible=false;if(E.dr){scene.remove(E.dr);E.dr=null}
  if(E.kam){E.kam=null;const h=$('kamhud');if(h)h.style.display='none'}
  for(const c of E.cajas)scene.remove(c.m);E.cajas.length=0}
 function kamExplota(){const k=E.kam;if(!k)return;const p=k.p.clone();E.kam=null;const h=$('kamhud');if(h)h.style.display='none';firing=false;
  explosion(p,'cohete',{id,t:team},true,true);send({t:'boom',k:'cohete',x:p.x,y:p.y,z:p.z})}
 const ac=apCall;apCall=function(k){if(!NUEVAS.includes(k))return ac.apply(this,arguments);
  if(down||!playing||phase!=='juego'||isZ(team))return say('No puedes pedir apoyo ahora');if(E.kam)return;
  if(AP.cd[k]>0)return say(RT[k].n+' pide '+RT[k].c+' bajas seguidas (faltan '+AP.cd[k]+')');
  if(k==='mis'){const p=apTarget();if(!p)return say('Apunta a un punto del suelo o una pared');if(Math.hypot(p.x-pos.x,p.z-pos.z)<30)return say('Objetivo demasiado cerca: apunta más lejos (30 m)');
   AP.pts=0;AP.cd[k]=AP.cost[k];say('Misil grande en camino');send({t:'aviso',x:myName+' lanza un misil grande'});
   for(let i=0;i<4;i++)AP.q.push({t:i*.6,mk:p.clone()});
   for(let i=0;i<4;i++){const a=i*1.57+.4,r=i?5:0;AP.q.push({t:5+i*.35,bomb:new T.Vector3(p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r)})}return}
  AP.pts=0;AP.cd[k]=AP.cost[k];
  if(k==='dron'){E.dron=22;if(!E.dr)E.dr=dronMesh();say('Dron de reconocimiento: enemigos marcados 22 s')}
  else if(k==='esc'){plate=Math.max(plate,150);hp=Math.max(hp,100);say('¡Escudo extra! Chaleco y vida al máximo')}
  else if(k==='sum'){const d=new T.Vector3();cam.getWorldDirection(d);d.y=0;d.normalize();const x=pos.x+d.x*3,z=pos.z+d.z*3,gy=floor(x,z,py+2,.1,.3),m=new T.Group();
   const b=new T.Mesh(new T.BoxGeometry(.9,.6,.9),new T.MeshLambertMaterial({color:0x4a6a3a}));m.add(b);const c2=new T.Mesh(new T.BoxGeometry(.95,.12,.3),new T.MeshLambertMaterial({color:0xeeeeee}));c2.position.y=.1;m.add(c2);m.userData.veh=1;m.position.set(x,gy+40,z);scene.add(m);E.cajas.push({m,x,z,gy,t:60});say('Suministros en camino: acércate a la caja')}
  else if(k==='kam'){const d=new T.Vector3();cam.getWorldDirection(d);E.kam={p:cam.position.clone().addScaledVector(d,1.5),bx:pos.x,bz:pos.z,by:py,t:25,a:0};firing=false;let h=$('kamhud');if(!h){h=el('div','',undefined,document.body);h.id='kamhud';h.style.cssText='position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:25;box-shadow:inset 0 0 120px #000;color:#ff6a5a;font:700 16px sans-serif;text-align:center;padding-top:10px;text-shadow:0 0 4px #000'}h.style.display='block';say('Dron kamikaze: pulsa DISPARAR para detonar')}};
 // ---- cada fotograma ----
 const uv=updateVehicles;updateVehicles=function(dt){uv.apply(this,arguments);try{hud();
  if(!playing||phase!=='juego'){if(E.dron||E.kam||E.cajas.length)fin();return}
  if(E.dron>0){E.dron-=dt;const f=foesOfMine();for(let i=0;i<f.length;i++){let s=E.mk[i];if(!s){s=E.mk[i]=new T.Sprite(new T.SpriteMaterial({map:marca(),depthTest:false,transparent:true}));s.renderOrder=1000;s.scale.set(1,1,1);scene.add(s)}s.visible=true;s.position.copy(f[i].m.position);s.position.y+=2.3}
   for(let i=f.length;i<E.mk.length;i++)E.mk[i].visible=false;
   if(E.dr){const t=performance.now()/900;E.dr.position.set(pos.x+Math.cos(t)*4,py+14,pos.z+Math.sin(t)*4);E.dr.rotation.y=t}
   if(E.dron<=0)fin()}
  for(let i=E.cajas.length-1;i>=0;i--){const c=E.cajas[i];c.t-=dt;if(c.m.position.y>c.gy+.3)c.m.position.y=Math.max(c.gy+.3,c.m.position.y-22*dt);
   else if(!down&&Math.hypot(pos.x-c.x,pos.z-c.z)<2){c.t=0;try{ammo=guns[gi].mag;reserve=Math.max(reserve,guns[gi].mag*5)}catch(e){}kits=Math.min(9,kits+2);spare=Math.min(5,spare+2);plate=Math.max(plate,vest().hp);hp=100;say('Suministros recogidos')}
   if(c.t<=0){scene.remove(c.m);E.cajas.splice(i,1)}}
  const k=E.kam;if(k){if(down||hp<=0){E.kam=null;fin();return}
   pos.x=k.bx;pos.z=k.bz;py=k.by;vy=0;k.t-=dt;k.a+=dt;const d=new T.Vector3(),r=new T.Vector3();cam.getWorldDirection(d);r.set(-d.z,0,d.x).normalize();
   const sp=16-jy*8,st=sp*dt,w=wallDist(k.p,d,st+.6);let boom=k.t<=0||(k.a>.6&&firing);
   if(w<st+.6&&k.a>.35){boom=true;window.__why='wall'+w}else{if(w>=st+.6||k.a<=.35)k.p.addScaledVector(d,st).addScaledVector(r,jx*7*dt);if(k.p.y<floor(k.p.x,k.p.z,k.p.y+.6,.1,.2)+.5){boom=true;window.__why='floor'}}
   if(!boom)for(const o of foesOfMine()){const q=o.m.position;if(Math.abs(q.y+1-k.p.y)<2.4&&Math.hypot(q.x-k.p.x,q.z-k.p.z)<2.2){boom=true;break}}
   const h=$('kamhud');if(h)h.innerHTML='DRON KAMIKAZE · '+Math.max(0,k.t).toFixed(0)+' s · DISPARAR para detonar';
   if(boom)kamExplota()}
 }catch(e){}};
 // la cámara va en el dron mientras lo pilotas
 {const r=ren.render;ren.render=function(s,c){const k=E.kam;if(k&&s===scene&&c===cam){const o=cam.position.clone(),gv=gunMesh.visible;cam.position.copy(k.p);gunMesh.visible=false;try{return r.apply(this,arguments)}finally{cam.position.copy(o);gunMesh.visible=gv}}return r.apply(this,arguments)}}
 const rp=resetPersonal;resetPersonal=function(){fin();return rp.apply(this,arguments)};
})();
