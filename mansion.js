// ENTREGA 100 · Mansión del modo "Zombis · Oleadas". Se construye con el motor de muros (wall) y deja sus datos en window.MANSION
// Plano (coordenadas locales, la casa mide 44 x 32 m):  Biblioteca | Estudio  al norte (z<-4)
//   Cocina | Biblioteca | Estudio  al norte;  Sala | Recibidor | Comedor  al sur.
window.MANSION=null;
window.MANSION_BUILD=function(ox,oz){
 const H=3.2,T=.4,CW=0xcfbfa6,CD=0x8a4f2c,M={ox,oz,doors:[],wins:[],rooms:[],items:[],spawnH:[],yard:{x0:-36,x1:36,z0:-30,z1:32}};
 const X=x=>x+ox,Z=z=>z+oz;
 // segmento de pared recto con huecos: gaps=[{c,w,k:'v'(ventana)|'p'(puerta con precio)|'a'(arco)}]
 function seg(ax,fixed,a0,a1,gaps,col=CW){gaps=[...gaps].sort((p,q)=>p.c-q.c);let cur=a0;
  const piece=(s,e,y0,h)=>{if(e-s<.05)return;const m=(s+e)/2,l=e-s;if(ax==='x')wall(X(m),Z(fixed),l,h,T,col,undefined,undefined,y0);else wall(X(fixed),Z(m),T,h,l,col,undefined,undefined,y0)};
  for(const g of gaps){const s=g.c-g.w/2,e=g.c+g.w/2;piece(cur,s,0,H);
   if(g.k==='v'){piece(s,e,0,.9);piece(s,e,2.3,H)}else piece(s,e,2.4,H);
   const cx=ax==='x'?g.c:fixed,cz=ax==='x'?fixed:g.c;
   if(g.k==='v'){const w={i:M.wins.length,x:X(cx),z:Z(cz),ax,wd:g.w,room:g.room,boards:5,col:null,planks:[],tear:0,
     // lado de fuera (hacia donde está el patio) y de dentro
     nx:ax==='z'?(g.out):0,nz:ax==='x'?(g.out):0};M.wins.push(w);
     w.out={x:w.x+w.nx*2.2,z:w.z+w.nz*2.2};w.in={x:w.x-w.nx*1.6,z:w.z-w.nz*1.6};
     // colisionador (se quita cuando no quedan tablones)
     const c={m:null,x:w.x,z:w.z,w:(ax==='x'?g.w:T)/2,d:(ax==='x'?T:g.w)/2,y0:0,h:2.3};w.col=c;walls.push(c);
     for(let k=0;k<5;k++){const pl=box(ax==='x'?g.w:.1,.16,ax==='x'?.1:g.w,0x9a6a3a,w.x+(ax==='z'?w.nx*.12:0),.95+k*.27,w.z+(ax==='x'?w.nz*.12:0));w.planks.push(pl)}}
   else if(g.k==='p'){const d={i:M.doors.length,x:X(cx),z:Z(cz),ax,room:g.room,cost:g.cost,open:false,name:g.name};
     const o=ax==='x'?wall(d.x,d.z,g.w,2.4,T,CD):wall(d.x,d.z,T,2.4,g.w,CD);d.o=o;M.doors.push(d)}
   cur=e}
  piece(cur,a1,0,H)}
 // paredes exteriores (g.out = hacia el patio: +1 / -1)
 seg('x',-16,-22,22,[{c:-14,w:1.8,k:'v',room:'cocina',out:-1},{c:0,w:1.8,k:'v',room:'biblioteca',out:-1},{c:14,w:1.8,k:'v',room:'estudio',out:-1}]);
 seg('x',16,-22,22,[{c:-16,w:1.8,k:'v',room:'sala',out:1},{c:0,w:2.2,k:'v',room:'recibidor',out:1},{c:14,w:1.8,k:'v',room:'comedor',out:1}]);
 seg('z',-22,-16,16,[{c:-10,w:1.8,k:'v',room:'cocina',out:-1},{c:6,w:1.8,k:'v',room:'sala',out:-1},{c:11,w:1.8,k:'v',room:'sala',out:-1}]);
 seg('z',22,-16,16,[{c:-10,w:1.8,k:'v',room:'estudio',out:1},{c:2,w:1.8,k:'v',room:'comedor',out:1},{c:10,w:1.8,k:'v',room:'comedor',out:1}]);
 // paredes interiores
 seg('z',-6,-16,16,[{c:6,w:3,k:'a'}]);
 seg('z',6,-16,16,[{c:6,w:2.2,k:'p',room:'comedor',cost:1000,name:'Comedor'}]);
 seg('x',-4,-22,22,[{c:-14,w:2.2,k:'p',room:'cocina',cost:750,name:'Cocina'},{c:0,w:2.2,k:'p',room:'biblioteca',cost:500,name:'Biblioteca'},{c:14,w:2.2,k:'p',room:'estudio',cost:1500,name:'Estudio'}]);
 // suelo y techo (solo visuales)
 const fl=box(44,.1,32,0x6b4a2e,ox,.03,oz);const roof=box(45,.3,33,0x4a3a30,ox,H+.15,oz);
 // muebles con colisión (sirven de cobertura)
 const F=(x,z,w,d,h,c)=>wall(X(x),Z(z),w,h,d,c||0x7a5230);
 F(-14,12,3.2,1.2,.8);F(-18,6,1.2,3,.9,0x4a6a8a);F(-12,14.5,5,.8,1,0x5a3a20);   // sala
 F(-20,-10,.9,8,.95,0xb0b0b0);F(-10,-14.5,6,.9,.95,0xb0b0b0);                       // cocina
 for(const x of[-4.8,-1.6,1.6,4.8])F(x,-15.4,2.4,.8,2.2,0x5a3a20); // estanterías biblioteca
 F(14,6,5,1.4,.85);F(14,10,5,1.4,.85);                                                  // comedor
 F(16,-8,4,1.4,.9,0x5a3a20);                                                           // estudio
 // luces tenues para que se vea el interior
 for(const[x,z]of[[-14,4],[0,6],[14,6],[-14,-10],[0,-10],[14,-10]]){const l=new THREE.PointLight(0xffd9a0,.5,16);l.position.set(X(x),2.8,Z(z));scene.add(l)}
 // cerca del patio (con 2 portones cerrados) — solo decoración alta que no se puede cruzar
 const y=M.yard,fc=0x6b5a48;
 wall(X((y.x0+y.x1)/2),Z(y.z0),y.x1-y.x0,2.6,.3,fc);wall(X((y.x0+y.x1)/2),Z(y.z1),y.x1-y.x0,2.6,.3,fc);
 wall(X(y.x0),Z((y.z0+y.z1)/2),.3,2.6,y.z1-y.z0,fc);wall(X(y.x1),Z((y.z0+y.z1)/2),.3,2.6,y.z1-y.z0,fc);
 // puntos de interés (cartel, precio, tipo)
 M.items=[
  {k:'arma',x:X(-20.8),z:Z(14),w:'SF Avispa',cost:600,room:'sala'},
  {k:'arma',x:X(-20.8),z:Z(-14),w:'FA Roble',cost:1200,room:'cocina'},
  {k:'arma',x:X(0),z:Z(-15.5),w:'LP Halcón',cost:1500,room:'biblioteca',ry:0},
  {k:'arma',x:X(21),z:Z(14),w:'AR Cóndor',cost:1200,room:'comedor'},
  {k:'arma',x:X(21),z:Z(-14),w:'MG Toro',cost:2000,room:'estudio'},
  {k:'caja',x:X(-4),z:Z(-12),cost:950,room:'biblioteca'},
  {k:'pap',x:X(18),z:Z(-14),cost:5000,room:'estudio'},
  {k:'perk',x:X(-8),z:Z(-12),id:'resist',cost:2500,room:'cocina',n:'Resistencia'},
  {k:'perk',x:X(18),z:Z(8),id:'recarga',cost:1500,room:'comedor',n:'Recarga rápida'},
  {k:'perk',x:X(-8),z:Z(14),id:'dano',cost:3000,room:'sala',n:'Daño extra'}];
 M.spawnH=[[X(0),Z(8)],[X(-2),Z(10)],[X(2),Z(10)],[X(-12),Z(8)]];
 // cartel de texto flotante
 const sign=(txt,x,z,c,sub)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#000a';g.fillRect(0,0,256,96);g.fillStyle=c||'#ffd34a';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText(txt,128,40);g.font='bold 26px sans-serif';g.fillStyle='#fff';g.fillText(sub||'',128,76);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:true}));s.scale.set(2.2,.82,1);s.position.set(x,1.9,z);s.renderOrder=9;scene.add(s);return s};
 for(const it of M.items){const nm=it.k==='arma'?it.w:it.k==='caja'?'Caja misteriosa':it.k==='pap'?'Mejora de armas':it.n;
  it.sign=sign(nm,it.x,it.z,it.k==='pap'?'#c070ff':it.k==='perk'?'#6ae0ff':'#ffd34a',it.cost+' pts');
  const col=it.k==='caja'?0x8a5a22:it.k==='pap'?0x7a2fc0:it.k==='perk'?0x2a9ac0:0x444444;
  const b=box(it.k==='arma'?1.6:1.1,it.k==='arma'?.5:1.1,it.k==='arma'?.2:.8,col,it.x,it.k==='arma'?1.3:.55,it.z);it.mesh=b;
  if(it.k!=='arma')walls.push({m:b,x:it.x,z:it.z,w:.55,d:.4,y0:0,h:1.1})}
 for(const d of M.doors){const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#000a';g.fillRect(0,0,256,96);g.fillStyle='#ffd34a';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText('Puerta · '+d.name,128,40);g.fillStyle='#fff';g.fillText(d.cost+' pts',128,76);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:true}));s.scale.set(2.2,.82,1);s.position.set(d.x,2.9,d.z);s.renderOrder=9;scene.add(s);d.sign=s}
 window.MANSION=M;return M};
