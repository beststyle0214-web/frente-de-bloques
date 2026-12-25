// ENTREGA 108 — DESTRUCCIÓN CON BALAS
//  · Las paredes de edificios (adobe/madera) tienen vida: cada bala las daña (ya existía para explosivos con wallDamage).
//  · Al llegar a 0 se abre una BRECHA de ~2 m en el punto del impacto (el resto de la pared queda en pie); las paredes de 2 m se derriban enteras.
//  · Explosiones (granada, cohete, artillería, C4) también abren brechas en vez de borrar paredes largas completas.
//  · Todos los jugadores ven la misma brecha (mensaje 'brecha'); al empezar otra partida el mapa se reconstruye.
(function(){
 const DST={u:null,c:null,g:null},NUEVAS=[],PARENTS=new Set();let lastN=-1,k=0;
 const elig=w=>w.style==='adobe'||w.style==='madera';
 function inicia(){if(lastN===walls.length)return;lastN=walls.length;
  // paredes de edificios de los mapas sin identificador: se les da uno (mismo orden en todos los teléfonos)
  for(const w of walls){if(w.bid!==undefined||w.dstChk)continue;w.dstChk=1;
   if(!elig(w)||Math.min(w.w,w.d)*2>.9||w.h-w.y0<1.2||Math.max(w.w,w.d)*2>60||w.y0>12)continue;
   w.bid=1e6+(k++);solid.set(w.bid,w)}}
 const ex=(w,ax)=>ax==='x'?[w.x,w.w]:[w.z,w.d];
 function brecha(o){const ax=o.w>=o.d?'x':'z',[c,half]=ex(o,ax),len=half*2;if(len<=2.6||o.carved)return;o.carved=true;
  let u=DST.u;if(u===null||u===undefined){u=DST.c?(ax==='x'?DST.c.x:DST.c.z):c}
  const lo=Math.max(c-half,Math.min(u-1.1,c+half-2.2)),hi=Math.min(c+half,lo+2.2),thick=(ax==='x'?o.d:o.w)*2,alto=o.h-o.y0;
  const pieza=(a,b,y0,top,n)=>{if(b-a<.25)return;const m=(a+b)/2,l=b-a,bid=3e6+o.bid*4+n;
   const p=ax==='x'?wall(m,o.z,l,top,thick,o.c,bid,o.style,y0):wall(o.x,m,thick,top,l,o.c,bid,o.style,y0);p.dst=1;NUEVAS.push(p)};
  pieza(c-half,lo,o.y0,o.h,1);pieza(hi,c+half,o.y0,o.h,2);
  if(alto>3.3)pieza(lo,hi,o.y0+2.7,o.h,3)}   // dintel sobre el hueco en edificios altos
 const bw=breakWall;
 breakWall=function(bid){try{const o=solid.get(bid);if(o&&o.glass&&walls.includes(o)){cristalRoto(o);removeWall(o);broken.add(bid);DST.u=null;return}if(o&&!o.hard&&elig(o)&&walls.includes(o))brecha(o)}catch(e){}DST.u=null;return bw.apply(this,arguments)};
 // impacto de bala
 const hl=hole,fr=fireRay;
 fireRay=function(g){DST.g=g;try{return fr.apply(this,arguments)}finally{DST.g=null}};
 hole=function(p,d){try{if(DST.g&&impacto(p,d,DST.g)===true)return}catch(e){}return hl.apply(this,arguments)};
 function impacto(p,d,g){inicia();const x=p.x+d.x*.08,y=p.y+d.y*.08,z=p.z+d.z*.08,i0=Math.floor(x/GC),j0=Math.floor(z/GC);let best=null,bd=1e9;
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const w of cellAt(i,j)){
   if(w.bid===undefined||w.hard||!(elig(w)||w.glass)||y<w.y0-.15||y>w.h+.15)continue;
   const dx=Math.max(0,Math.abs(x-w.x)-w.w),dz=Math.max(0,Math.abs(z-w.z)-w.d),dd=dx+dz;if(dd<.25&&dd<bd){bd=dd;best=w}}
  if(!best)return false;
  if(best.glass){send({t:'brecha',b:best.bid,u:0});breakWall(best.bid);return true}
  const dmg=g.dmg*(g.cat===5?1.6:g.cat===3?1.1:1);
  best.used=(best.used||0)+dmg;
  // el agujero tiene el tamaño de la bala y crece un poco cuanto más castigada está la pared
  const frac=Math.min(1,best.used/wallBase(best)),size=Math.min(.5,.16+g.dmg*.005)*(1+1.6*frac);
  send({t:'hoyo',x:+x.toFixed(2),y:+y.toFixed(2),z:+z.toFixed(2),s:+size.toFixed(2)});
  hoyo(best,x,y,z,size,dmg);return true}
 // abre un hueco rectangular de lado 2*hs en la pared o, centrado en (x,y,z); deja hasta 4 trozos alrededor
 let cuenta=0;
 function hoyo(o,x,y,z,hs,dmg){if(!walls.includes(o)||NUEVAS.length>320)return;
  const ax=o.w>=o.d?'x':'z',c=ax==='x'?o.x:o.z,half=ax==='x'?o.w:o.d,thick=(ax==='x'?o.d:o.w)*2,u=ax==='x'?x:z;
  const h=hs/2,u0=Math.max(c-half,u-h),u1=Math.min(c+half,u+h),y0=Math.max(o.y0,y-h),y1=Math.min(o.h,y+h);
  if(u1-u0<.05||y1-y0<.05)return;
  const pieza=(a,b,ya,yb)=>{if(b-a<.06||yb-ya<.06)return;const m=(a+b)/2,l=b-a,id=3e6+(cuenta++)+((o.bid|0)%1000)*1e5;
   const p=ax==='x'?wall(m,o.z,l,yb,thick,o.c,id,o.style,ya):wall(o.x,m,thick,yb,l,o.c,id,o.style,ya);p.used=o.used||0;p.house=o.house;NUEVAS.push(p)};
  pieza(c-half,u0,o.y0,o.h);pieza(u1,c+half,o.y0,o.h);pieza(u0,u1,o.y0,y0);pieza(u0,u1,y1,o.h);
  removeWall(o);PARENTS.add(o);
  try{const p=new T.Vector3(x,y,z);dust.burst(p,4,1.2,.8,.5);spark(p,0xb59a7c,5);if(broken.size<140)debris(p,0xb59a7c,1)}catch(e){}}
 NETX.on('hoyo',m=>{inicia();const x=m.x,y=m.y,z=m.z,i0=Math.floor(x/GC),j0=Math.floor(z/GC);let best=null,bd=1e9;
  for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++)for(const w of cellAt(i,j)){if(w.bid===undefined||w.hard||!elig(w)||y<w.y0-.15||y>w.h+.15)continue;
   const dd=Math.max(0,Math.abs(x-w.x)-w.w)+Math.max(0,Math.abs(z-w.z)-w.d);if(dd<.25&&dd<bd){bd=dd;best=w}}
  if(best){best.used=(best.used||0)+20;hoyo(best,x,y,z,m.s)}});
 NETX.on('brecha',m=>{DST.u=m.u;breakWall(m.b)});
 // explosiones: el centro marca dónde se abre la brecha
 const xp=explosion;explosion=function(c){inicia();DST.c=c;try{return xp.apply(this,arguments)}finally{DST.c=null}};
 // al reconstruir el mapa se quitan las piezas nuevas y se restaura la vida
 const rm=restoreMap;restoreMap=function(){try{const nv=new Set(NUEVAS);for(const n of NUEVAS){broken.delete(n.bid);const i=walls.indexOf(n);if(i>=0)removeWall(n);scene.remove(n.m);solid.delete(n.bid)}NUEVAS.length=0;for(const p of PARENTS){if(nv.has(p))continue;if(!walls.includes(p))walls.push(p);show(p,true);p.used=0}PARENTS.clear();
   for(const w of solid.values()){w.hp=w.glass?6:undefined;w.carved=false}for(const o of PANES){broken.delete(o.bid);if(!walls.includes(o))walls.push(o);paneShow(o,true)}}catch(e){}return rm.apply(this,arguments)};

 // ===== CRISTALES en las ventanas de los edificios =====
 // Una sola malla translúcida para todas las ventanas (un solo "dibujo"); al romperse se vacían sus triángulos.
 const PANES=[];let paneMesh=null,paneG=null,hechas=null;
 function ventanas(){if(hechas)return;hechas=1;
  const lint=new Map(),key=(w,y)=>w.x.toFixed(2)+','+w.z.toFixed(2)+','+y.toFixed(2);
  for(const w of walls)if(w.style==='adobe'&&w.bid!==undefined)lint.set(key(w,w.y0),w);
  const boxes=[];
  for(const s of walls){if(s.style!=='adobe'||s.bid===undefined||Math.abs((s.h-s.y0)-1.05)>.02)continue;
   const l=lint.get(key(s,s.y0+2.35));if(!l)continue;
   const lx=s.w>=s.d,W=lx?s.w*2:.08,D=lx?.08:s.d*2,top=l.y0,bid=2e6+PANES.length,m=new T.Object3D();m.position.set(s.x,(s.h+top)/2,s.z);
   const o={m,x:s.x,z:s.z,w:W/2,d:D/2,h:top,y0:s.h,bid,style:'nada',c:0,glass:1,hp:6};walls.push(o);solid.set(bid,o);PANES.push(o);boxes.push({o,W,D,H:top-s.h})}
  if(!boxes.length)return;
  const P=[];for(const b of boxes){const g=new T.BoxGeometry(b.W,b.H,b.D).toNonIndexed(),a=g.attributes.position.array;b.o.pi=P.length;b.o.pl=a.length;
   for(let i=0;i<a.length;i+=3)P.push(a[i]+b.o.m.position.x,a[i+1]+b.o.m.position.y,a[i+2]+b.o.m.position.z);g.dispose()}
  paneG=new T.BufferGeometry();paneG.setAttribute('position',new T.BufferAttribute(Float32Array.from(P),3));
  paneMesh=new T.Mesh(paneG,new T.MeshBasicMaterial({color:0x9fd3e6,transparent:true,opacity:.3,depthWrite:false}));paneMesh.frustumCulled=false;paneMesh.renderOrder=3;scene.add(paneMesh);
  window.PANE_COUNT=boxes.length}
 function paneShow(o,on){if(!paneG)return;const a=paneG.attributes.position;if(!o.pbk)o.pbk=a.array.slice(o.pi,o.pi+o.pl);if(on)a.array.set(o.pbk,o.pi);else a.array.fill(0,o.pi,o.pi+o.pl);a.needsUpdate=true}
 function cristalRoto(o){paneShow(o,false);try{spark(o.m.position,0xbfe6ff,10);sound(.1,3600,.25)}catch(e){}}
 const uv=updateVehicles;updateVehicles=function(){try{if(typeof CM!=='undefined'&&phase==='juego'&&playing)ventanas()}catch(e){}return uv.apply(this,arguments)};
 window.DESTR={impacto,inicia,DST,NUEVAS,PANES,ventanas};
})();
