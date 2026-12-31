// ENTREGA 100 · Mansión del modo "Zombis · Oleadas". Se construye con el motor de muros (wall) y deja sus datos en window.MANSION
// Plano (coordenadas locales, la casa mide 44 x 32 m):  Biblioteca | Estudio  al norte (z<-4)
//   Cocina | Biblioteca | Estudio  al norte;  Sala | Recibidor | Comedor  al sur.
window.MANSION=null;
window.MANSION_BUILD=function(ox,oz){
 const H=3.2,T=.4,CW=0xcfbfa6,CD=0x8a4f2c,M={ox,oz,doors:[],wins:[],rooms:[],items:[],spawnH:[],yard:{x0:-64,x1:64,z0:-52,z1:56}};
 const X=x=>x+ox,Z=z=>z+oz;
 // segmento de pared recto con huecos: gaps=[{c,w,k:'v'(ventana)|'p'(puerta con precio)|'a'(arco)}]
 function seg(ax,fixed,a0,a1,gaps,col=CW,yb=0,Hh=H){gaps=[...gaps].sort((p,q)=>p.c-q.c);let cur=a0;
  const piece=(s,e,y0,h)=>{if(e-s<.05)return;const m=(s+e)/2,l=e-s;if(ax==='x')wall(X(m),Z(fixed),l,h+yb,T,col,undefined,undefined,y0+yb);else wall(X(fixed),Z(m),T,h+yb,l,col,undefined,undefined,y0+yb)};
  for(const g of gaps){const s=g.c-g.w/2,e=g.c+g.w/2;piece(cur,s,0,Hh);
   if(g.k==='v'){piece(s,e,0,.9);piece(s,e,2.3,Hh)}else if(g.k==='o'){piece(s,e,0,.9);piece(s,e,2.1,Hh)}else piece(s,e,2.4,Hh);
   const cx=ax==='x'?g.c:fixed,cz=ax==='x'?fixed:g.c;
   if(g.k==='v'){const w={i:M.wins.length,x:X(cx),z:Z(cz),ax,wd:g.w,room:g.room,boards:5,col:null,planks:[],tear:0,
     // lado de fuera (hacia donde está el patio) y de dentro
     nx:ax==='z'?(g.out):0,nz:ax==='x'?(g.out):0};M.wins.push(w);
     w.out={x:w.x+w.nx*2.2,z:w.z+w.nz*2.2};w.in={x:w.x-w.nx*1.6,z:w.z-w.nz*1.6};
     // colisionador (se quita cuando no quedan tablones)
     const c={m:null,x:w.x,z:w.z,w:(ax==='x'?g.w:T)/2,d:(ax==='x'?T:g.w)/2,y0:0,h:3.4,vent:1};w.col=c;   /* ENTREGA 167: vent=1 → bloquea el paso de personas pero NO las balas (wallDist lo salta) */walls.push(c);
     for(let k=0;k<5;k++){const pl=box(ax==='x'?g.w:.1,.16,ax==='x'?.1:g.w,0x9a6a3a,w.x+(ax==='z'?w.nx*.12:0),.95+k*.27,w.z+(ax==='x'?w.nz*.12:0));w.planks.push(pl)}}
   else if(g.k==='p'){const d={i:M.doors.length,x:X(cx),z:Z(cz),y:yb,ax,room:g.room,cost:g.cost,open:false,name:g.name};
     const o=ax==='x'?wall(d.x,d.z,g.w,2.4+yb,T,CD,undefined,undefined,yb):wall(d.x,d.z,T,2.4+yb,g.w,CD,undefined,undefined,yb);d.o=o;M.doors.push(d)}
   cur=e}
  piece(cur,a1,0,Hh)}
 const blk=(x0,x1,z0,z1,y0,top,c)=>{if(x1-x0<.05||z1-z0<.05)return;wall(X((x0+x1)/2),Z((z0+z1)/2),x1-x0,top,z1-z0,c||0x7a6a58,undefined,undefined,y0)};
 // paredes exteriores (g.out = hacia el patio: +1 / -1)
 seg('x',-16,-22,22,[{c:-14,w:1.8,k:'v',room:'cocina',out:-1},{c:0,w:1.8,k:'v',room:'biblioteca',out:-1},{c:14,w:1.8,k:'v',room:'estudio',out:-1}]);
 seg('x',16,-22,22,[{c:-16,w:1.8,k:'v',room:'sala',out:1},{c:0,w:2.2,k:'v',room:'recibidor',out:1},{c:8,w:2.2,k:'p',room:'patio',cost:1000,name:'Patio'},{c:14,w:1.8,k:'v',room:'comedor',out:1}]);
 seg('z',-22,-16,16,[{c:-10,w:1.8,k:'v',room:'cocina',out:-1},{c:6,w:1.8,k:'v',room:'sala',out:-1},{c:11,w:1.8,k:'v',room:'sala',out:-1}]);
 seg('z',22,-16,16,[{c:-10,w:1.8,k:'v',room:'estudio',out:1},{c:2,w:1.8,k:'v',room:'comedor',out:1},{c:10,w:1.8,k:'v',room:'comedor',out:1}]);
 // paredes interiores
 seg('z',-6,-16,16,[{c:6,w:3,k:'a'}]);
 seg('z',6,-16,16,[{c:6,w:2.2,k:'p',room:'comedor',cost:1000,name:'Comedor'}]);
 seg('x',-4,-22,22,[{c:-14,w:2.2,k:'p',room:'cocina',cost:750,name:'Cocina'},{c:0,w:2.2,k:'p',room:'biblioteca',cost:500,name:'Biblioteca'},{c:14,w:2.2,k:'p',room:'estudio',cost:1500,name:'Estudio'}]);
 // suelo y techo (solo visuales)
 const fl=box(44,.1,32,0x6b4a2e,ox,.03,oz);
 // ===== PISOS 2 y 3 (cada piso tiene 3,4 m) y techo =====
 const FL=[3.4,6.8,10.2],SC=0x6e5a44;
 // escaleras: huecos pequeños en los suelos (A sube del piso 1 al 2 en el oeste; B del 2 al 3 en el este)
 const HA={x0:-21.8,x1:-18.9,z0:7.8,z1:12.4},HB={x0:18.9,x1:21.8,z0:-12.4,z1:-7.8};
 const losa=(top,hole)=>{const X0=-22.2,X1=22.2,Z0=-16.2,Z1=16.2,y0=top-.3;
  if(!hole){blk(X0,X1,Z0,Z1,y0,top,SC);return}
  blk(X0,X1,Z0,hole.z0,y0,top,SC);blk(X0,X1,hole.z1,Z1,y0,top,SC);blk(X0,hole.x0,hole.z0,hole.z1,y0,top,SC);blk(hole.x1,X1,hole.z0,hole.z1,y0,top,SC)};
 losa(FL[0],HA);losa(FL[1],HB);losa(FL[2],null);
 // escalones (8 por tramo, 0,425 m cada uno)
 for(let k=1;k<=8;k++){const za=14.8-.85*k;blk(-21.6,-19,za,za+.85,0,.425*k,0x9a7a52);
  const zb=-14.8+.85*(k-1);blk(19,21.6,zb,zb+.85,FL[0],FL[0]+.425*k,0x9a7a52)}
 // cuartos de escalera con puerta de compra
 seg('z',-17.7,7.8,16,[{c:15,w:1.6,k:'p',room:'piso2',cost:1250,name:'Escalera'}]);seg('x',7.8,-22,-17.5,[]);
 seg('z',17.7,-16,-7.8,[{c:-15,w:1.6,k:'p',room:'piso3',cost:2000,name:'Escalera alta'}],CW,FL[0],3);seg('x',-7.8,17.5,22,[],CW,FL[0],3);
 // paredes exteriores de los pisos altos (macizas: sin ventanas que se puedan saltar)
 for(const k of[0,1]){const y0=FL[k],top=FL[k]+3.3;
  blk(-22.2,22.2,-16.2,-15.8,y0,top,CW);blk(-22.2,22.2,15.8,16.2,y0,top,CW);blk(-22.2,-21.8,-16.2,16.2,y0,top,CW);blk(21.8,22.2,-16.2,16.2,y0,top,CW);
  // ventanas pintadas (solo decoración)
  for(const x of[-14,0,14]){box(1.8,1.1,.05,0x1a2a3a,ox+x,y0+1.6,oz-16.25);box(1.8,1.1,.05,0x1a2a3a,ox+x,y0+1.6,oz+16.25)}}
 // tabiques interiores de cada piso, con arcos
 seg('z',0,-16,16,[{c:-9,w:3,k:'a'},{c:9,w:3,k:'a'}],CW,FL[0],3);
 seg('x',0,-22,22,[{c:-10,w:3,k:'a'},{c:10,w:3,k:'a'}],CW,FL[1],3);
 // techo
 blk(-22.8,22.8,-16.8,16.8,FL[2]-.3,FL[2]+.1,0x4a3a30);
 for(const[yy,l]of[[FL[0],[[-12,-8],[12,8],[-12,8]]],[FL[1],[[-12,-8],[12,8],[10,-8]]]])for(const[x,z]of l){const pl=new THREE.PointLight(0xffd9a0,.45,14);pl.position.set(X(x),yy+2.6,Z(z));scene.add(pl)}
 // muebles con colisión (sirven de cobertura)
 const F=(x,z,w,d,h,c)=>wall(X(x),Z(z),w,h,d,c||0x7a5230);
 F(-14,12,3.2,1.2,.8);F(-12,14.5,5,.8,1,0x5a3a20);   // sala
 F(-20,-10,.9,8,.95,0xb0b0b0);F(-10,-14.5,6,.9,.95,0xb0b0b0);                       // cocina
 for(const x of[-4.8,-1.6,1.6,4.8])F(x,-15.4,2.4,.8,2.2,0x5a3a20); // estanterías biblioteca
 F(14,6,5,1.4,.85);F(14,10,5,1.4,.85);                                                  // comedor
 F(16,-8,4,1.4,.9,0x5a3a20);                                                           // estudio
 // mobiliario de los pisos altos (cobertura)
 for(const[x,z,w,d,h,y]of[[-14,-10,4,1.2,.9,FL[0]],[12,8,4,1.2,.9,FL[0]],[-5,6,1.4,4,.9,FL[0]],[14,-6,1.2,5,1,FL[1]],[-12,8,5,1.2,.9,FL[1]],[-4,-10,3,1.2,.9,FL[1]]])wall(X(x),Z(z),w,y+h,d,0x7a5230,undefined,undefined,y);
 // luces tenues para que se vea el interior
 for(const[x,z]of[[-14,4],[0,6],[14,6],[-14,-10],[0,-10],[14,-10]]){const l=new THREE.PointLight(0xffd9a0,.5,16);l.position.set(X(x),2.8,Z(z));scene.add(l)}
 // cerca del patio (con 2 portones cerrados) — solo decoración alta que no se puede cruzar
 const y=M.yard,fc=0x6b5a48;
 wall(X((y.x0+y.x1)/2),Z(y.z0),y.x1-y.x0,3.6,.3,fc);wall(X((y.x0+y.x1)/2),Z(y.z1),y.x1-y.x0,3.6,.3,fc);
 wall(X(y.x0),Z((y.z0+y.z1)/2),.3,3.6,y.z1-y.z0,fc);wall(X(y.x1),Z((y.z0+y.z1)/2),.3,3.6,y.z1-y.z0,fc);
 // puntos de interés (cartel, precio, tipo)
 const PY=2.0;   // altura de las islas del patio
 M.items=[
  {k:'arma',x:X(-20.8),z:Z(14),w:'SF Avispa',cost:600,room:'sala'},
  {k:'arma',x:X(-20.8),z:Z(-14),w:'FA Roble',cost:1200,room:'cocina'},
  {k:'arma',x:X(0),z:Z(-15.5),w:'LP Halcón',cost:1500,room:'biblioteca',ry:0},
  {k:'arma',x:X(21),z:Z(14),w:'AR Cóndor',cost:1200,room:'comedor'},
  {k:'arma',x:X(21),z:Z(-14),w:'MG Toro',cost:2000,room:'estudio'},
  {k:'caja',x:X(-4),z:Z(-12),cost:950,room:'biblioteca'},
  {k:'perk',x:X(-8),z:Z(-12),id:'resist',cost:2500,room:'cocina',n:'Resistencia'},
  {k:'perk',x:X(18),z:Z(8),id:'recarga',cost:1500,room:'comedor',n:'Recarga rápida'},
  {k:'perk',x:X(-8),z:Z(14),id:'dano',cost:3000,room:'sala',n:'Daño extra'},
  {k:'torreta',x:X(-14),z:Z(14.5),cost:1500,room:'sala',n:'Torreta automática'},
  {k:'municion',x:X(-11),z:Z(14.5),cost:400,room:'sala',n:'Caja de munición'},
  {k:'barricada',x:X(-17.5),z:Z(14.5),cost:1000,room:'sala',n:'Barricada reforzada'},
  // piso 2
  {k:'arma',x:X(-14),z:Z(-15.5),y:FL[0],w:'LP Halcón',cost:1500,room:'piso2'},
  {k:'caja',x:X(8),z:Z(-13),y:FL[0],cost:950,room:'piso2'},
  {k:'arma',x:X(14),z:Z(15.5),y:FL[0],w:'AR Cóndor',cost:1200,room:'piso2'},
  // piso 3
  {k:'arma',x:X(-14),z:Z(15.5),y:FL[1],w:'MG Toro',cost:2000,room:'piso3'},
  {k:'pap',x:X(-14),z:Z(-15),y:FL[1],cost:5000,room:'piso3'},
  // refugios del patio (sobre las islas)
  {k:'caja',x:X(-42.5),z:Z(-2),y:PY,cost:950,room:'patio'},{k:'arma',x:X(-42.7),z:Z(2.6),y:PY,w:'FA Roble',cost:1200,room:'patio'},
  {k:'arma',x:X(-2.6),z:Z(-38.7),y:PY,w:'AR Cóndor',cost:1500,room:'patio'},{k:'arma',x:X(2.6),z:Z(-38.7),y:PY,w:'LP Halcón',cost:1500,room:'patio'},
  {k:'pap',x:X(42.7),z:Z(0),y:PY,cost:5000,room:'patio'},
  {k:'caja',x:X(2),z:Z(38.6),y:PY,cost:950,room:'patio'},{k:'arma',x:X(-2.5),z:Z(38.6),y:PY,w:'SF Avispa',cost:600,room:'patio'}];
 // ===== PATIO: refugios sobre islas, unidos por puentes =====
 const hut=(cx,cz,dir)=>{const o=(side,w)=>side===dir?[{c:0,w:2,k:'a'}]:[{c:0,w:1.4,k:'o'}];
  const mk=(ax,fx,a,side)=>seg(ax,fx,a-3,a+3,o(side).map(g=>({...g,c:a+g.c})),0x8a7050,PY,2.8);
  mk('x',cz-3,cx,'n');mk('x',cz+3,cx,'s');mk('z',cx-3,cz,'w');mk('z',cx+3,cz,'e');
  blk(cx-3.4,cx+3.4,cz-3.4,cz+3.4,PY+2.7,PY+3.0,0x4a3a30);
  const l=new THREE.PointLight(0xffc880,.6,12);l.position.set(X(cx),PY+2.2,Z(cz));scene.add(l)};
 hut(-40,0,'e');hut(0,-36,'s');hut(40,0,'w');hut(0,36,'n');
 // puentes en L entre islas (cubierta a 2 m, con barandillas bajas)
 const puente=(ax,f,a0,a1)=>{const w=1.1;if(ax==='z'){blk(f-w,f+w,a0,a1,PY-.1,PY,0x8a6a40);blk(f-w-.1,f-w,a0,a1,PY,PY+.9,0x5a4028);blk(f+w,f+w+.1,a0,a1,PY,PY+.9,0x5a4028)}
  else{blk(a0,a1,f-w,f+w,PY-.1,PY,0x8a6a40);blk(a0,a1,f-w-.1,f-w,PY,PY+.9,0x5a4028);blk(a0,a1,f+w,f+w+.1,PY,PY+.9,0x5a4028)}};
 puente('z',-40,-37.1,-8);puente('x',-36,-41.1,-8);   // oeste → norte
 puente('z',40,-37.1,-8);puente('x',-36,8,41.1);      // este → norte
 puente('z',40,8,37.1);puente('x',36,8,41.1);         // este → sur
 puente('z',-40,8,37.1);puente('x',36,-41.1,-8);      // oeste → sur
 M.spawnH=[[X(0),Z(8)],[X(-2),Z(10)],[X(2),Z(10)],[X(-12),Z(8)]];
 // cartel de texto flotante
 const sign=(txt,x,z,c,sub,yy=0)=>{const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#000a';g.fillRect(0,0,256,96);g.fillStyle=c||'#ffd34a';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText(txt,128,40);g.font='bold 26px sans-serif';g.fillStyle='#fff';g.fillText(sub||'',128,76);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:true}));s.scale.set(2.2,.82,1);s.position.set(x,yy+1.9,z);s.renderOrder=9;scene.add(s);return s};
 for(const it of M.items){const nm=it.k==='arma'?it.w:it.k==='caja'?'Caja misteriosa':it.k==='pap'?'Mejora de armas':it.n;
  it.sign=sign(nm,it.x,it.z,it.k==='pap'?'#c070ff':it.k==='perk'?'#6ae0ff':'#ffd34a',it.cost+' pts',it.y||0);
  const col=it.k==='caja'?0x8a5a22:it.k==='municion'?0x3a5a2a:it.k==='barricada'?0x6a4a22:it.k==='pap'?0x7a2fc0:it.k==='perk'?0x2a9ac0:0x444444;
  const b=box(it.k==='arma'?1.6:1.1,it.k==='arma'?.5:1.1,it.k==='arma'?.2:.8,col,it.x,(it.y||0)+(it.k==='arma'?1.3:.55),it.z);it.mesh=b;
  if(it.k!=='arma')walls.push({m:b,x:it.x,z:it.z,w:.55,d:.4,y0:it.y||0,h:(it.y||0)+1.1})}
 for(const d of M.doors){const cv=document.createElement('canvas');cv.width=256;cv.height=96;const g=cv.getContext('2d');g.fillStyle='#000a';g.fillRect(0,0,256,96);g.fillStyle='#ffd34a';g.font='bold 28px sans-serif';g.textAlign='center';g.fillText('Puerta · '+d.name,128,40);g.fillStyle='#fff';g.fillText(d.cost+' pts',128,76);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:true}));s.scale.set(2.2,.82,1);s.position.set(d.x,(d.y||0)+2.9,d.z);s.renderOrder=9;scene.add(s);d.sign=s}
 window.MANSION=M;return M};
