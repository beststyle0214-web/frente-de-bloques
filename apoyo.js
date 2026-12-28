// Apoyo: artillería, ataque aéreo y cortina de humo. Se pide desde Mochila > Apoyo apuntando al objetivo.
const AP={cost:{hum:3,art:5,air:7},cd:{hum:3,art:5,air:7},pts:0,ls:0,q:[],jets:[],sm:[]};
const AP_N={art:'Artillería',air:'Ataque aéreo',hum:'Cortina de humo'},AP_D={art:'7 obuses sobre la zona marcada',air:'Un caza suelta 5 bombas en línea',hum:'Humo espeso durante 25 s'};
function apoyoReset(){AP.pts=0;AP.ls=0;AP.cd={hum:3,art:5,air:7};AP.q.length=0;for(const j of AP.jets)scene.remove(j.m);AP.jets.length=0;AP.sm.length=0}
(()=>{const r=resetPersonal;resetPersonal=function(){r();apoyoReset()}})();
function apTarget(){const d=new T.Vector3();cam.getWorldDirection(d);const o=cam.position.clone(),w=wallDist(o,d,220);if(w<Infinity)return o.addScaledVector(d,w);if(d.y<-.02){const t=-(o.y-floor(o.x,o.z,o.y))/d.y;if(t>0&&t<220)return o.addScaledVector(d,t)}return null}
function apGround(x,z){return floor(x,z,90,.1,.3)}
function apShell(c){const g=apGround(c.x,c.z),p=new T.Vector3(c.x,g,c.z);tracerFx(new T.Vector3(c.x,g+45,c.z),new T.Vector3(0,-1,0),45);
 explosion(p,'obus',{id,t:team},true,true);send({t:'boom',k:'obus',x:p.x,y:p.y,z:p.z})}
function apBomb(c){const g=apGround(c.x,c.z),p=new T.Vector3(c.x,g,c.z);tracerFx(new T.Vector3(c.x,g+55,c.z),new T.Vector3(0,-1,0),55);
 explosion(p,'bomba',{id,t:team},true,false);send({t:'boom',k:'bomba',x:p.x,y:p.y,z:p.z})}
function apJet(){const g=new T.Group(),M=new T.MeshLambertMaterial({color:0x6b7078}),D=new T.MeshLambertMaterial({color:0x3a3d42}),b=(w,h,d,x,y,z,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);g.add(q)};
 b(1.8,1.6,14,0,0,0,M);b(1,.8,4,0,0,8.5,M);b(16,.25,3.2,0,-.2,-.5,D);b(6,.2,2,0,.1,6.5,D);b(.2,2.6,2.4,0,1.5,6.3,D);b(1.2,.7,3,0,.95,-2.5,D);g.scale.setScalar(1.5);scene.add(g);return g}
function apCall(k){if(down||!playing||phase!=='juego'||isZ(team))return say('No puedes pedir apoyo ahora');if(AP.cd[k]>0)return say(AP_N[k]+' pide '+AP.cost[k]+' bajas seguidas (faltan '+AP.cd[k]+')');
 const p=apTarget();if(!p)return say('Apunta a un punto del suelo o una pared');if(Math.hypot(p.x-pos.x,p.z-pos.z)<22)return say('Objetivo demasiado cerca: apunta más lejos');
 AP.pts=0;AP.cd[k]=AP.cost[k];   // ENTREGA 140: al usar una racha se gasta TODO el avance: hay que volver a ganar bajas seguidas para otra (antes quedaban acumuladas y siempre disponibles)
 closePanel&&closePanel();say(AP_N[k]+' en camino');send({t:'aviso',x:myName+' pide '+AP_N[k].toLowerCase()});
 for(let i=0;i<5;i++)AP.q.push({t:i*.7,mk:p.clone()});
 if(k==='art'){for(let i=0;i<7;i++){const a=Math.random()*6.28,r=Math.sqrt(Math.random())*14;AP.q.push({t:4.5+i*.85+Math.random()*.4,sh:new T.Vector3(p.x+Math.cos(a)*r,0,p.z+Math.sin(a)*r)})}}
 else if(k==='air'){let dx=p.x-pos.x,dz=p.z-pos.z;const L=Math.hypot(dx,dz)||1;dx/=L;dz/=L;const sp=120,t0=4;
  AP.q.push({t:t0,jet:{from:new T.Vector3(p.x-dx*260,62,p.z-dz*260),d:new T.Vector3(dx,0,dz),sp}});
  for(let i=0;i<5;i++){const s=-24+i*12;AP.q.push({t:t0+(260+s)/sp+.7,bomb:new T.Vector3(p.x+dx*s,0,p.z+dz*s)})}}
 else{for(let i=0;i<3;i++){const a=i*2.09,c=new T.Vector3(p.x+Math.cos(a)*5,p.y,p.z+Math.sin(a)*5);AP.sm.push({c,left:25,next:1.5+i*.2})}}}
function apoyoFrame(dt){if(!playing||phase!=='juego'){return}{const s=streak;if(s>AP.ls)AP.pts+=s-AP.ls;else if(s<AP.ls)AP.pts=0;AP.ls=s;for(const k in AP.cost){const was=AP.cd[k]<=0;AP.cd[k]=Math.max(0,AP.cost[k]-AP.pts);if(!was&&AP.cd[k]<=0&&(!window.RACHAS||RACHAS.eq().includes(k)))say('¡'+AP_N[k]+' disponible!')}}
 for(let i=AP.q.length-1;i>=0;i--){const e=AP.q[i];e.t-=dt;if(e.t>0)continue;AP.q.splice(i,1);
  if(e.mk){smoke.burst(e.mk,14,1.2,5,3.2)}else if(e.sh)apShell(e.sh);else if(e.bomb)apBomb(e.bomb);else if(e.jet){const m=apJet();m.position.copy(e.jet.from);m.rotation.y=Math.atan2(e.jet.d.x,e.jet.d.z);AP.jets.push({m,d:e.jet.d,sp:e.jet.sp,life:6});sound(1.4,90,.5)}}
 for(let i=AP.jets.length-1;i>=0;i--){const j=AP.jets[i];j.m.position.addScaledVector(j.d,j.sp*dt);j.life-=dt;if(j.life<=0){scene.remove(j.m);AP.jets.splice(i,1)}}
 for(let i=AP.sm.length-1;i>=0;i--){const s=AP.sm[i];s.left-=dt;s.next-=dt;if(s.next<=0){s.next=.45;smoke.burst(s.c,22,3.2,2.4,6)}if(s.left<=0)AP.sm.splice(i,1)}}
function apoyoPanel(c){el('h3','','Apoyo (apunta antes de pedirlo)',c);
 for(const k of['art','air','hum']){const b=el('button','chip'+(AP.cd[k]<=0?' verde':''),undefined,c);b.style.cssText='display:block;width:100%;text-align:left;margin:4px 0';b.innerHTML='<img class="apic" src="fotos/racha_'+({art:'artilleria',air:'ataque_aereo',hum:'humo'})[k]+'.png" alt="">'+'<b>'+AP_N[k]+'</b> · '+(AP.cd[k]<=0?'LISTA':'faltan '+AP.cd[k]+' bajas')+'<br><small>'+AP_D[k]+'</small>';b.onclick=()=>apCall(k)}}

// botón directo de Apoyo: abre un mini menú con las 3 opciones
function apoyoMenu(){let m=$('apmenu');if(m){m.remove();return}m=document.createElement('div');m.id='apmenu';m.style.cssText='position:fixed;right:14%;top:30%;z-index:60;background:#000c;border:1px solid #fff4;border-radius:10px;padding:6px;width:220px';document.body.appendChild(m);
 for(const k of['art','air','hum']){const b=document.createElement('button');b.className='chip'+(AP.cd[k]<=0?' verde':'');b.style.cssText='display:block;width:100%;text-align:left;margin:3px 0';b.innerHTML='<img class="apic" src="fotos/racha_'+({art:'artilleria',air:'ataque_aereo',hum:'humo'})[k]+'.png" alt="">'+'<b>'+AP_N[k]+'</b> · '+(AP.cd[k]<=0?'LISTA':'faltan '+AP.cd[k]+' bajas');b.onclick=()=>{m.remove();apCall(k)};m.appendChild(b)}
 setTimeout(()=>{if(m.parentNode)m.remove()},6000)}
{const b=$('apoyo');if(b)b.onpointerdown=e=>{if(typeof editing!=='undefined'&&editing||!playing)return;if(down||isZ(team))return say('No puedes pedir apoyo ahora');apoyoMenu()}}

{const st=document.createElement('style');st.textContent='.apic{width:36px;height:36px;vertical-align:middle;margin-right:8px;image-rendering:pixelated}';document.head.appendChild(st)}
