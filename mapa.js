// ===== Isla: mar, bases militares, barrios, ruinas, vegetación y objetos (catálogo ASSETS reutilizable por el editor de mapas) =====
const CONC=0xa6a39a,OLIVE=0x5d6a3c,TAN=0xc2a878,RUST=0x8a4a2c,STEEL=0x55595e,CANVAS=0x8a8a5c;
const hit=(x,z,w,h,d,y0=0)=>wall(x,z,w,h,d,0,undefined,'nada',y0);
// gira 90° una lista de piezas (para colocar objetos a lo largo de x o de z)
const rot90=L=>L.map(p=>{const q=[...p];if(p[0]==='b'){q[1]=p[3];q[3]=p[1];q[4]=p[6];q[6]=-p[4]}else if(p[0]==='c'){q[3]=p[5];q[5]=-p[3];if(p[7]===undefined){q[7]=0;q[8]=Math.PI/2}else if(p[7]===0&&p[8]){q[7]=undefined;q[8]=0;q.length=9}}else if(p[0]==='d'){q[2]=p[4];q[4]=-p[2];q[6]=p[8]||1;q[8]=p[6]||1}return q});
const part=(L,r)=>r?rot90(L):L;
const ASSETS={};const defAsset=(k,label,fn)=>ASSETS[k]={label,make:fn};
if(typeof DECOR_INIT==='function')DECOR_INIT(defAsset,hit);
// ---- objetos ----
defAsset('contenedor','Contenedor',(x,z,r=0,c=[OLIVE,TAN,RUST,0x3f5a78][(x*7+z*3|0)&3&3])=>{const L=[['b',6,2.6,2.4,0,1.3,0,c]];for(let u=-2.8;u<3;u+=.55)L.push(['b',.12,2.5,2.5,u,1.3,0,shade(c,.86)]);L.push(['b',6.05,.1,2.45,0,2.62,0,shade(c,.7)],['b',.08,2.1,1.05,3.02,1.2,.6,shade(c,.7)],['b',.08,2.1,1.05,3.02,1.2,-.6,shade(c,.7)]);deco(part(L,r),x,0,z);r?hit(x,z,2.4,2.6,6):hit(x,z,6,2.6,2.4)});
defAsset('caja','Caja de madera',(x,z,r=0,k=1.4)=>{crate(x,z,k)});
defAsset('caja_municion','Caja de munición',(x,z)=>{hit(x,z,.9,.5,.5);deco([['b',.9,.5,.5,0,.25,0,0x4d5a34],['b',.92,.06,.52,0,.5,0,0x3a4426],['b',.12,.1,.1,.2,.55,0,0xc9b27a]],x,0,z)});
const EXTRA=[];
defAsset('barril','Barril',(x,z)=>{EXTRA.push({k:'barril',x,z})});
defAsset('barriles','Grupo de barriles',(x,z)=>{for(const[u,v]of[[0,0],[.85,.1],[.4,.8],[-.5,.7]])ASSETS.barril.make(x+u,z+v)});
defAsset('tanque_combustible','Tanque de combustible',(x,z,r=0)=>{const w=r?hit(x,z,3.6,3.6,7.4):hit(x,z,7.4,3.6,3.6);EXTRA.push({k:'tanque',x,z,r,wall:w})});
defAsset('tienda_militar','Tienda militar',(x,z,r=0)=>{const L=[];for(let i=0;i<6;i++){const t=(i+.5)/6;L.push(['b',.9,.07,5.2,-2.6+t*5.2/1,0,0,CANVAS,0,0,0])}
 // tejado a dos aguas
 L.length=0;L.push(['b',3.5,.1,6,-1.2,1.75,0,CANVAS,0,0,.75],['b',3.5,.1,6,1.2,1.75,0,shade(CANVAS,.9),0,0,-.75],['b',.1,.1,6.1,0,2.3,0,0x3a3a30],['b',.1,1.5,.1,0,.75,3,0x3a2a1a],['b',.1,1.5,.1,0,.75,-3,0x3a2a1a],['b',.05,1.6,5.8,-2.55,.8,0,shade(CANVAS,.8)],['b',.05,1.6,5.8,2.55,.8,0,shade(CANVAS,.8)]);
 deco(part(L,r),x,0,z);r?hit(x,z,5.2,2.3,6):hit(x,z,6,2.3,5.2)});
defAsset('toldo','Toldo de mercado',(x,z,r=0,col=[0xb83a2e,0x3f6fae,0xd9a23a,0x6a4a8a][(x+z)&3])=>{const L=[];for(const sx of[-1.3,1.3])for(const sz of[-1,1])L.push(['c',.06,2.4,sx,1.2,sz,DARKW,0]);for(let i=0;i<6;i++)L.push(['b',.45,.06,2.4,-1.15+i*.46,2.4,0,i%2?0xeee4d0:col,.2]);deco(part(L,r),x,0,z);hit(x,z,.4,2.4,.4)});
defAsset('radar','Radar',(x,z)=>{const L=[['b',.5,6,.5,-.9,3,-.9,STEEL],['b',.5,6,.5,.9,3,-.9,STEEL],['b',.5,6,.5,-.9,3,.9,STEEL],['b',.5,6,.5,.9,3,.9,STEEL],['b',2.4,.2,2.4,0,3,0,STEEL],['b',2.4,.2,2.4,0,5.9,0,STEEL],['b',.3,1.2,.3,0,6.6,0,STEEL],['b',5,3,.3,0,8,.4,0xdedcd4,-.25],['b',.4,.4,1,0,7.8,-.2,STEEL]];deco(L,x,0,z);hit(x,z,2.8,6,2.8)});
defAsset('antena','Antena',(x,z)=>{const L=[['b',.25,14,.25,0,7,0,STEEL],['b',2,.12,.12,0,12,0,STEEL],['b',1.4,.12,.12,0,10.5,0,STEEL],['b',.9,.12,.12,0,9,0,STEEL],['b',1.2,1,.8,.8,.6,0,0x4a4e52]];deco(L,x,0,z);hit(x,z,.5,14,.5)});
defAsset('alambre','Alambre de púas',(x,z,r=0,len=6)=>{const L=[];for(let u=-len/2;u<len/2;u+=1.5){L.push(['b',.06,1.2,.06,u,.6,0,STEEL]);L.push(['c',.45,.3,u+.7,.55,0,0x8a8d90,0,1.4]);L.push(['c',.45,.3,u+.7,1,0,0x8a8d90,0,1.4])}L.push(['b',len,.04,.04,0,1.15,0,0x8a8d90],['b',len,.04,.04,0,.3,0,0x8a8d90]);deco(part(L,r),x,0,z);r?hit(x,z,.5,1.2,len):hit(x,z,len,1.2,.5)});
defAsset('barrera','Barrera rojiblanca',(x,z,r=0)=>{const L=[['b',.5,1.1,.5,-2.2,.55,0,STEEL],['b',.35,.35,.35,2.4,.3,0,STEEL]];for(let i=0;i<8;i++)L.push(['b',.5,.14,.14,-1.9+i*.55,1.1,0,i%2?0xf0f0f0:0xc9322a]);deco(part(L,r),x,0,z);hit(x,z,.5,1.1,.5)});
defAsset('muro_concreto','Muro de concreto',(x,z,r=0,len=3)=>{r?wall(x,z,.9,2.6,len,CONC,undefined,'adobe'):wall(x,z,len,2.6,.9,CONC,undefined,'adobe')});
defAsset('red_camuflaje','Red de camuflaje',(x,z,r=0)=>{const L=[['c',.07,2.6,-2.6,1.3,-2,DARKW,0],['c',.07,2.6,2.6,1.3,-2,DARKW,0],['c',.07,2.6,-2.6,1.3,2,DARKW,0],['c',.07,2.6,2.6,1.3,2,DARKW,0]];for(let i=0;i<8;i++)for(let j=0;j<6;j++)L.push(['b',.7,.05,.7,-2.45+i*.7,2.55-(i%2)*.05,-1.75+j*.7,shade(i+j&1?0x6a7a44:0x8a8a58,.9+rnd()*.2)]);deco(L,x,0,z);hit(x,z,.3,2.6,.3);hit(x+2.6,z,.3,2.6,.3)});
defAsset('catre','Catre',(x,z,r=0)=>{const L=[['b',.9,.06,2,0,.45,0,0x5a6a3a],['c',.04,.45,-.4,.22,.9,STEEL,0],['c',.04,.45,.4,.22,.9,STEEL,0],['c',.04,.45,-.4,.22,-.9,STEEL,0],['c',.04,.45,.4,.22,-.9,STEEL,0]];deco(part(L,r),x,0,z);hit(x,z,.9,.45,2)});
defAsset('pozo','Pozo',(x,z)=>{const L=[['c',1,.9,0,.45,0,STONE,0],['c',.75,.05,0,.9,0,0x3a8ab0,0],['c',.07,2,-.9,1.4,0,WOOD,0],['c',.07,2,.9,1.4,0,WOOD,0],['b',2.1,.12,.5,0,2.4,0,WOOD,0,0,0],['b',.5,.3,.5,0,2.1,0,0x8a5a2e],['b',2.4,.1,1.3,0,2.55,0,0x7a4a24,0,0,.25]];deco(L,x,0,z);hit(x,z,2,1,2)});
defAsset('escalera','Escalera de madera',(x,z,r=0)=>{const L=[['b',.08,3.4,.06,-.3,1.7,0,0xa8713c],['b',.08,3.4,.06,.3,1.7,0,0xa8713c]];for(let i=0;i<9;i++)L.push(['b',.6,.05,.05,0,.3+i*.36,0,0xb8813c]);deco(part(L,r),x,0,z)});
defAsset('farola','Farola',(x,z)=>{deco([['c',.07,6,0,3,0,0x5a5e62,0],['b',1.2,.1,.2,.5,6,0,0x5a5e62],['b',.3,.12,.3,1.05,5.95,0,0xf4e8b8]],x,0,z);hit(x,z,.3,6,.3)});
defAsset('poste','Poste eléctrico',(x,z,r=0)=>{deco(part([['c',.1,8,0,4,0,0x6a4a2a,0],['b',2.6,.1,.1,0,7.6,0,0x6a4a2a],['b',1.8,.1,.1,0,6.8,0,0x6a4a2a]],r),x,0,z);hit(x,z,.3,8,.3)});
defAsset('tuberia','Tubería',(x,z,r=0,len=10)=>{const L=[['c',.55,len,0,.55,0,0x7a7d80]];for(let u=-len/2+1;u<len/2;u+=3)L.push(['c',.6,.16,0,.55,u,STEEL]);for(let u=-len/2+1;u<len/2;u+=5)L.push(['b',.3,.5,.8,0,.25,u,0x5a5e62]);deco(part(L,r),x,0,z);r?hit(x,z,1.2,1.1,len):hit(x,z,len,1.1,1.2)});
defAsset('carreta','Carreta de madera',(x,z,r=0)=>{const L=[['b',1.6,.12,2.6,0,.85,0,0x8a5a2e],['b',1.6,.5,.1,0,1.1,1.25,0x7a4a24],['b',1.6,.5,.1,0,1.1,-1.25,0x7a4a24],['b',.1,.5,2.5,.8,1.1,0,0x7a4a24],['b',.1,.5,2.5,-.8,1.1,0,0x7a4a24],['c',.5,.1,-.95,.5,0,0x6a4020,.0,1.57],['c',.5,.1,.95,.5,0,0x6a4020,0,1.57],['b',.08,.08,1.8,0,.6,2.1,0x6a4020]];deco(part(L,r),x,0,z);hit(x,z,2,1.3,2.8)});
defAsset('neumaticos','Neumáticos',(x,z)=>{hit(x,z,1.1,.9,1.1);deco([['c',.5,.28,0,.14,0,0x1c1c1e,0],['c',.5,.28,0,.42,0,0x1c1c1e,0],['c',.5,.28,.4,.14,.6,0x1c1c1e,0]],x,0,z)});
defAsset('palets','Palés',(x,z)=>{hit(x,z,1.4,.5,1.2);deco([['b',1.4,.14,1.2,0,.07,0,0xa8813c],['b',1.4,.14,1.2,0,.28,0,0xb8913c],['b',1.2,.14,1,0,.42,0,0x4d5a34]],x,0,z)});
defAsset('poste_cartel','Cartel',(x,z,r=0)=>{deco(part([['b',.1,2.6,.1,0,1.3,0,DARKW],['b',1.3,.18,.05,.3,2.3,0,0x3f6fae],['b',1.3,.18,.05,-.3,2.0,0,0xb83a2e,0,.2]],r),x,0,z)});
defAsset('cuerda_ropa','Ropa tendida',(x,z,r=0)=>{const L=[['c',.05,3,-2.6,1.5,0,DARKW,0],['c',.05,3,2.6,1.5,0,DARKW,0],['b',5.2,.02,.02,0,2.9,0,0xd8d0c0]];[0xe85a4a,0xf0e8dc,0xe0b84a,0x6a8ad0].forEach((c,i)=>L.push(['b',.6,.8,.03,-1.9+i*1.25,2.45,0,c]));deco(part(L,r),x,0,z)});
defAsset('mezquita','Mezquita',(x,z)=>{house(x,z,12,12,1,1,2);const L=[['d',2.8,0,3.4,0,0x4aa07a,1,.9,1],['c',.25,1.6,0,6,0,0xd9b13a,0]];deco(L,x,3.1,z);wall(x+10,z,3,15,3,PLASTER[2],undefined,'adobe');deco([['d',1.7,0,15.3,0,0x4aa07a,1,1.4,1],['c',.08,1.2,0,17.2,0,0xd9b13a,0]],x+10,0,z)});
defAsset('ruina','Edificio destruido',(x,z,r=0)=>ruin(x,z,10+(x*3|0)%3*2,10+(z*5|0)%3*2));
defAsset('escombros','Escombros',(x,z)=>rubble(x,z));
defAsset('coche_oxidado','Coche destrozado',(x,z,r=0)=>{hit(x,z,r?1.9:4.4,1.5,r?4.4:1.9);deco(part([['b',4.2,.7,1.8,0,.65,0,RUST],['b',2.1,.7,1.6,-.2,1.3,0,0x6a3e22],['b',.1,.5,1.4,.8,1.2,0,0x3a3a3c],['c',.4,.3,-1.4,.4,.9,0x1c1c1e,0,1.57],['c',.4,.3,1.4,.4,.9,0x1c1c1e,0,1.57]],r),x,0,z)});
defAsset('mansion_oleadas','Mansión de oleadas (puertas, ventanas, tienda)',(x,z,r=0)=>window.MANSION_BUILD(x,z));
defAsset('sacos','Sacos de arena',(x,z,r=0,len=2.8)=>{r?bags(x,z,.7,len):bags(x,z,len,.7)});
defAsset('puesto','Puesto de mercado',(x,z)=>stall(x,z,[0xb83a2e,0x3f6fae,0x4a8a52][(x+z|0)&1]));
defAsset('palmera','Palmera',(x,z)=>palm(x,z,.85+rnd()*.35));
defAsset('arbusto','Arbusto',(x,z)=>{const L=[];for(let i=0;i<4;i++)L.push(['d',.45+rnd()*.3,(rnd()-.5)*.9,.35+rnd()*.15,(rnd()-.5)*.9,shade(0x5d8a3a,.8+rnd()*.4),1,.8,1,rnd()*3]);deco(L,x,0,z,1)});
defAsset('cactus','Cactus',(x,z)=>{deco([['c',.22,1.8,0,.9,0,0x4a8a4a,0],['c',.14,.8,.38,1,0,0x4a8a4a,0],['c',.14,.5,.38,.55,0,0x4a8a4a,0],['c',.14,.7,-.34,1.2,0,0x4a8a4a,0]],x,0,z);hit(x,z,.5,1.8,.5)});
defAsset('arbol_seco','Árbol seco',(x,z)=>{const L=[['c',.14,2.6,0,1.3,0,0x5a4430,0]];for(let i=0;i<5;i++){const a=i*1.26;L.push(['c',.05,1.3,Math.cos(a)*.4,2.4+i*.12,Math.sin(a)*.4,0x5a4430,.9,a])}deco(L,x,0,z);hit(x,z,.4,2.6,.4)});
defAsset('roca','Roca',(x,z,r=0,k=1.2)=>{const w=k*(1.4+rnd()),d=k*(1.2+rnd()),h=k*(.9+rnd()*.7);hit(x,z,w*.8,h*.8,d*.8);deco([['d',1,0,h*.4,0,shade(0xa89478,.85+rnd()*.3),w*.55,h*.55,d*.55,rnd()*3],['d',.7,w*.25,h*.25,d*.15,shade(0x9a8668,.9+rnd()*.2),w*.45,h*.4,d*.4,rnd()*3]],x,0,z)});
defAsset('hierba','Hierba seca',(x,z)=>{const L=[];for(let i=0;i<8;i++){const a=rnd()*6.28,s=.3+rnd()*.5;L.push(['b',.05,s,.05,Math.cos(a)*.25,s/2,Math.sin(a)*.25,shade(0x8a9a4a,.8+rnd()*.4),(rnd()-.5)*.5,0,(rnd()-.5)*.5])}deco(L,x,0,z,1)});
// ---- ruinas ----
function rubble(x,z,k=1){hit(x,z,2.4*k,.5,2.4*k);const L=[];for(let i=0;i<9;i++){const w=.4+rnd()*.8;L.push(['b',w,.25+rnd()*.3,w*(.6+rnd()*.6),(rnd()-.5)*2.2*k,.12+rnd()*.3,(rnd()-.5)*2.2*k,shade(i%3?STONE:0x8a7a68,.75+rnd()*.35),rnd()*.6,rnd()*3,rnd()*.6])}for(let i=0;i<3;i++)L.push(['b',.12,.12,1.4+rnd(),(rnd()-.5)*1.5,.4,(rnd()-.5)*1.5,0x6a4426,rnd(),rnd()*3,rnd()*.4]);deco(L,x,0,z)}
function ruin(x,z,w,d,side=1){const c=PLASTER[(x*3+z*5|0)&3];const heights=[0,.9,1.8,2.7,3.2,3.2,1.4];
 for(const edge of['n','s','e','w']){const along=edge==='n'||edge==='s',len=along?w:d,sg=edge==='s'||edge==='e'?1:-1;for(let u=-len/2+1;u<len/2;u+=2){const h=heights[(rnd()*heights.length)|0];if(h<.5)continue;const px=along?x+u:x+sg*w/2,pz=along?z+sg*d/2:z+u;piece(px,pz,along?2:.4,h,along?.4:2,c,'adobe')}}
 for(let k=0;k<3;k++)rubble(x+(rnd()-.5)*(w-3),z+(rnd()-.5)*(d-3),.8+rnd()*.5);
 // rampa de escombros hasta un trozo de piso alto: puesto de francotirador
 const ex=x+side*(w/2-1.4);let y=0,zz=z-d/2+1.2;for(let i=0;i<7;i++){y+=.4;wall(ex,zz+i*.5+.25,1.5,y,.5,shade(STONE,.9),undefined,'escalon')}
 wall(ex,z-d/2+7,1.8,2.9,4.6,shade(c,.93),undefined,'piso',2.6);
 deco([['b',w+.4,.04,d+.4,0,.03,0,0x8a7a66],...[...Array(8)].map(()=>['b',.3+rnd()*.5,.12,.3+rnd()*.5,(rnd()-.5)*(w-1),.1,(rnd()-.5)*(d-1),shade(STONE,.7+rnd()*.3),rnd(),rnd()*3,0])],x,0,z)}
// ---- torres y bases ----
function tower(x,z,dir=1){const H=4.8,L=[];for(const sx of[-1,1])for(const sz of[-1,1])L.push(['b',.3,H,.3,sx*1.8,H/2,sz*1.8,0x5a3d22]);L.push(['b',4.6,.2,4.6,0,H+.1,0,0x6a4426],['b',4.8,.1,4.8,0,H+2.6,0,0x6a4426,0,0,0]);for(const s of[-1,1]){L.push(['b',4.6,1,.12,0,H+.7,s*2.2,0x7a5430]);if(s===dir)L.push(['b',.12,1,1.5,s*2.2,H+.7,-1.55,0x7a5430],['b',.12,1,1.5,s*2.2,H+.7,1.55,0x7a5430]);else L.push(['b',.12,1,4.6,s*2.2,H+.7,0,0x7a5430])}
 for(const sx of[-1,1])for(const sz of[-1,1])L.push(['b',.12,2.6,.12,sx*2.2,H+1.4,sz*2.2,0x5a3d22]);L.push(['b',5.2,.08,5.2,0,H+2.7,0,0x8a8a5c]);deco(L,x,0,z);
 for(const sx of[-1,1])for(const sz of[-1,1])hit(x+sx*1.8,z+sz*1.8,.4,H,.4);wall(x,z,4.6,H+.2,4.6,0x6a4426,undefined,'piso',H-.1);
 // ENTREGA 140: barandas con colisión (antes eran solo dibujo y el jugador/bots se caían por los lados); queda libre el hueco de la escalera
 for(const s of[-1,1]){hit(x,z+s*2.2,4.6,H+1.3,.2,H+.2);if(s===dir)hit(x+s*2.2,z-1.55,.2,H+1.3,1.5,H+.2),hit(x+s*2.2,z+1.55,.2,H+1.3,1.5,H+.2);else hit(x+s*2.2,z,.2,H+1.3,4.6,H+.2)}
 // escalera de bombero pegada a la torre (reemplaza los escalones sueltos): dos rieles y peldaños, el jugador la trepa (escaleras.js)
 {const lx=x+dir*2.38,LL=[];for(const sz of[-.32,.32])LL.push(['b',.07,H+1.1,.07,dir*.0,(H+1.1)/2,sz,0x8a8f96]);for(let i=0;i<14;i++)LL.push(['b',.06,.05,.64,0,.35+i*.33,0,0xb8813c]);
  // soportes que la unen a la torre
  for(const yy of[1,2.8,4.5])LL.push(['b',.2,.06,.06,-dir*.1,yy,-.32,0x5a5e62],['b',.2,.06,.06,-dir*.1,yy,.32,0x5a5e62]);
  deco(LL,lx,0,z);(window.LADDERS=window.LADDERS||[]).push({x:lx,z,nx:dir,nz:0,y0:0,y1:H+.2})}}
function base(s){const X=(x)=>x,Z=z=>z; // dibuja la base del equipo en z>0 y se refleja con s
 const P=(x,z)=>[x*s,z*s],mir=(f)=>(x,z,...a)=>f(x*s,z*s,...a);
 const w=mir(wall),pc=mir(piece);
 // muro perimetral con puerta al sur y alambre
 for(const[x,z,ww,dd]of[[-18,92,32,1],[18,92,32,1],[0,118.6,68,1],[-34.5,105.5,1,27.2],[34.5,105.5,1,27.2]])w(x,z,ww,3.4,dd,CONC,undefined,'adobe');
 const wire=(x,z,len,r)=>ASSETS.alambre.make(x*s,z*s,r,len);wire(-16.5,92,29,0);wire(16.5,92,29,0);wire(-34.5,105.5,27,1);wire(34.5,105.5,27,1);
 ASSETS.barrera.make(-3.5*s,92.6*s,0);
 tower(...P(-36,90.5),s);tower(...P(36,90.5),-s);tower(...P(-36,118),s);tower(...P(36,118),-s);
 // hangar con tejado alto
 for(const[x,z,ww,dd]of[[-27,116.6,16,.6],[-35,108,.6,16],[-19,108,.6,16]])w(x,z,ww,6.4,dd,0x8d8f86,undefined,'adobe');w(-27,108,16.8,6.9,16.6,0x777a72,undefined,'piso',6.5);
 // edificio de mando, tiendas, contenedores, radar, depósito
 house(...P(22,112),10,8,1,s,2);
 ASSETS.radar.make(...P(-26,100));ASSETS.antena.make(...P(30,101));ASSETS.tanque_combustible.make(...P(27,96),1);ASSETS.tanque_combustible.make(...P(31,96),1);
 for(const[x,z,r]of[[0,112,0],[0,108,1],[-10,114,0]])ASSETS.tienda_militar.make(x*s,z*s,r);
 for(const[x,z,r,c]of[[-31,94.4,1],[-31,100.7,1],[12,114,0],[12,110.5,0],[6,95,0]])ASSETS.contenedor.make(x*s,z*s,r);
 wall(12*s,114*s,6,5.2,2.4,0,undefined,'nada',2.6);deco([['b',6,2.6,2.4,0,1.3,0,TAN]],12*s,2.6,114*s);
 for(const[x,z]of[[-4,98],[4,98],[16,100],[-14,104]])ASSETS.caja_municion.make(x*s,z*s);
 for(const[x,z]of[[-8,96],[8,96]])ASSETS.sacos.make(x*s,z*s,0,3);
 ASSETS.red_camuflaje.make(...P(18,104));ASSETS.catre.make(...P(-2,111));ASSETS.catre.make(...P(2,111));ASSETS.catre.make(...P(-2,106));
 ASSETS.barriles.make(...P(33,108));ASSETS.neumaticos.make(...P(-32,112));ASSETS.palets.make(...P(26,106));ASSETS.palets.make(...P(26,103));
 deco([['c',3.2,.05,0,.03,0,0x6a6c6a,0],['b',.4,.04,3,-1,.07,0,0xffffff],['b',.4,.04,3,1,.07,0,0xffffff],['b',2,.04,.4,0,.07,0,0xffffff]],...[(-22*s),0,(100*s)]);
 if(ASSETS.mg_nido){const A=(k,x,z,r)=>ASSETS[k].make(x*s,z*s,r||0);
  A('mg_nido',-14,87);A('mg_nido',14,87);for(const x of[-9,-6,6,9])A('barrera_camino',x,88.2,1);
  A('torre_vigia',-41,97);A('torre_vigia',41,97);A('barracas',-24,127);A('garaje_militar',22,127);A('puesto_avanzado',-47,112,1);
  A('deposito_combustible',46,110);A('transformador',44,100);A('valla_militar',-12,121,0);A('valla_militar',-8,121,0);A('valla_militar',-4,121,0);
  A('bidon_gas',15,98);A('bidon_gas',16,98.8);A('barril_metal',33,104);A('barril_metal',33.9,105);A('caja_steel',-6,100);A('caja_steel',-5,100.9);A('palets_grandes',30,110);
  A('farola_militar',-9,105);A('farola_militar',9,105);A('caja_herramientas',-20,98)}
 occ(0,105*s,70,28)}

// ===== construcción de la isla =====
function island(){
 base(1);base(-1);
 // mar, playa y límite invisible
 // mar: 4 franjas alrededor de la isla (así las trincheras del interior ya no se llenan de agua)
 {const E=WH+1,L=3000;for(const[cx,cz,w,d]of[[0,-(E+L/2),2*L,L],[0,E+L/2,2*L,L],[-(E+L/2),0,L,2*E],[E+L/2,0,L,2*E]]){const sea=new T.Mesh(new T.PlaneGeometry(w,d),window.aguaMat?aguaMat({opacity:.95}):new T.MeshLambertMaterial({color:0x2c82b4}));sea.rotation.x=-Math.PI/2;sea.position.set(cx,-1.6,cz);scene.add(sea)}}
 const B=[];for(const sx of[-1,1]){B.push(['b',16,.3,2*WH+34,sx*(WH+9),-.55,0,0xe6d3a0,0,0,sx*.17],['b',16,.3,2*WH+34,0,-.55,sx*(WH+9),0xe6d3a0,sx*-.17,0,0].map((v,i)=>i===3?2*WH+34:i===1?16:v));}
 B.length=0;for(const sx of[-1,1]){B.push(['b',14,.3,2*WH+40,sx*(WH+8.5),-.6,0,0xe8d6a4,0,0,sx*.2],['b',2*WH+40,.3,14,0,-.6,sx*(WH+8.5),0xe8d6a4,-sx*.2,0,0],['b',6,.2,2*WH+44,sx*(WH+15),-1.1,0,0xc8b280,0,0,sx*.2],['b',2*WH+44,.2,6,0,-1.1,sx*(WH+15),0xc8b280,-sx*.2,0,0])}
 deco(B);
 for(const[x,z,w,d]of[[-WH-2,0,1,2*WH+6],[WH+2,0,1,2*WH+6],[0,-WH-2,2*WH+6,1],[0,WH+2,2*WH+6,1]])hit(x,z,w,30,d);
 // islotes lejanos
 deco([...Array(14)].map((_,i)=>{const a=i*.9+rnd(),r=240+rnd()*120;return['d',1,Math.cos(a)*r,3,Math.sin(a)*r,shade(0xa89478,.8+rnd()*.3),12+rnd()*25,5+rnd()*12,12+rnd()*25,rnd()*3]}));
 // calles
 const road=(x0,z0,x1,z1,w)=>{const cx=(x0+x1)/2,cz=(z0+z1)/2,lx=Math.abs(x1-x0)||w,lz=Math.abs(z1-z0)||w;deco([['b',lx,.06,lz,0,.03,0,0x3c3c40],['b',lx>lz?lx:.3,.07,lx>lz?.25:lz,0,.04,0,0xe0c060]],cx,0,cz);occ(cx,cz,lx,lz)};
 for(const s of[1,-1]){road(-76*s,88*s,76*s,88*s,7);road(76*s,-88*s,76*s,88*s,7);road(0,70*s,0,92*s,8)}
 // zonas de captura despejadas
 for(const x of[-92,92])occ(x,0,20,20);
 // barrios: parcelas con callejones; algunas son edificios destruidos
 for(const s of[1,-1]){const side=x=>x>0?-1:1;
  const mosque=[-97,78];const mx=mosque[0]*s,mz=mosque[1]*s;ASSETS.mezquita.make(mx,mz);occ(mx+4,mz,26,14);
  // oasis
  const ox=96*s,oz=80*s;deco([['b',17,.05,11,0,.02,0,0x3a9ac4],['b',19,.03,13,0,.01,0,0x9a8a58]],ox,0,oz);occ(ox,oz,20,14);for(let i=0;i<12;i++){const a=i/12*6.283;ASSETS.palmera.make(ox+Math.cos(a)*11,oz+Math.sin(a)*8.2)}
  for(const[cx,cz]of[[88,18],[106,18],[88,34],[106,34],[88,50],[106,50],[88,66],[106,66],[-88,18],[-106,18],[-88,34],[-106,34],[-88,50],[-106,50],[-88,66],[-106,66]]){const x=cx*s,z=cz*s,k=(Math.abs(cx)*7+cz*3)|0,[w,d]=[[10,12],[8,8],[10,8],[12,12]][k%4];if(taken(x,z,w+1,d+1,1))continue;
   if(k%3===0)ruin(x,z,Math.max(w,10),Math.max(d,10),side(cx));else house(x,z,w,d,1+(k%2),side(cx)*s,k);occ(x,z,w+1,d+1)}
  // depósito industrial y ruinas en las esquinas
  for(const[x,z,r]of[[-110,100,0],[-96,100,0],[-82,100,0],[-110,106,0],[-96,106,0],[-82,110,0],[-70,98,1],[-70,106,1]])if(!taken(x*s,z*s,7,3))ASSETS.contenedor.make(x*s,z*s,r);
  for(const[x,z]of[[-64,100],[-72,118],[-110,116]])if(!taken(x*s,z*s,8,4))ASSETS.tanque_combustible.make(x*s,z*s,1);
  ASSETS.tuberia.make(-90*s,96*s,0,40);ruin(-55*s,108*s,14,12,1);
  for(const[x,z]of[[62,106],[78,100],[94,110],[110,102],[60,118],[100,92]]){if(taken(x*s,z*s,12,12,0))continue;ruin(x*s,z*s,10+(x%3)*2,10+(z%3)*2,x>0?-1:1);occ(x*s,z*s,13,13)}
  ASSETS.coche_oxidado.make(70*s,91*s);ASSETS.coche_oxidado.make(-66*s,92*s,1);
 }
 // dentro del pueblo viejo: más objetos del catálogo en huecos libres
 const free=(x,z,w,d,m=.8)=>!walls.some(o=>o.h>.6&&Math.abs(x-o.x)<o.w+w/2+m&&Math.abs(z-o.z)<o.d+d/2+m)&&!pits.some(p=>x+w/2>p.x0-1&&x-w/2<p.x1+1&&z+d/2>p.z0-1&&z-d/2<p.z1+1)&&!taken(x,z,w,d,0);
 const put=(k,x,z,r=0,w=2.5,d=2.5)=>{if(!free(x,z,w,d))return false;ASSETS[k].make(x,z,r);return true};
 for(let i=0;i<260;i++){const x=(rnd()-.5)*136,z=(rnd()-.5)*136,k=['barril','barriles','caja_municion','carreta','pozo','farola','neumaticos','palets','poste_cartel','cuerda_ropa','toldo','coche_oxidado','escombros','escalera'][i%14];put(k,x,z,rnd()<.5?1:0,k==='coche_oxidado'?5:3,k==='coche_oxidado'?5:3)}
 for(const[x,z]of[[-30,-24],[30,24],[0,30],[0,-30]])put('red_camuflaje',x,z);
 // casetas, puestos de trabajo y más ruinas en los barrios y el exterior
 let nh=0,nru=0;for(let i=0;i<900&&(nh<16||nru<12);i++){const x=(rnd()-.5)*2*(WH-12),z=(rnd()-.5)*2*(WH-12);if((Math.abs(x)<74&&Math.abs(z)<74)||(Math.abs(x)<42&&Math.abs(z)>88)||(Math.abs(Math.abs(x)-92)<12&&Math.abs(z)<12))continue;
  if(i%3&&nh<16){const w=[6,8,8][i%3],d=[6,8,10][i%3];if(free(x,z,w+3,d+3,1.5)){house(x,z,w,d,1,x>0?-1:1,i);occ(x,z,w+3,d+3);nh++}}else if(nru<12&&free(x,z,13,13,1)){ruin(x,z,10+i%3*2,10+(i>>1)%3*2,x>0?-1:1);occ(x,z,13,13);nru++}}
 for(let i=0;i<30;i++){const x=(rnd()-.5)*2*(WH-10),z=(rnd()-.5)*2*(WH-10),k=['puesto','tienda_militar','muro_concreto','alambre','barrera','red_camuflaje','pozo','antena'][i%8];if(Math.abs(x)<74&&Math.abs(z)<74)continue;put(k,x,z,rnd()<.5?1:0,7,7)}
 for(let t=-84;t<=84;t+=21)for(const sx of[-1,1]){put('farola',sx*80.5,t,0,1,1);put('farola',t,sx*84.5,0,1,1)}
 // vegetación por toda la isla
 let np=0,nb=0,nr=0,nc=0;for(let i=0;i<2600&&(np<190||nb<300||nr<90);i++){const x=(rnd()-.5)*2*(WH-3),z=(rnd()-.5)*2*(WH-3),t=i%10;
  if(t<3&&np<190){if(put('palmera',x,z,0,1.6,1.6))np++}else if(t<7&&nb<300){if(free(x,z,1.4,1.4,.3)){ASSETS.arbusto.make(x,z);nb++}}else if(t<8&&nr<90){if(put('roca',x,z,0,3,3))nr++}else if(t<9){if(nc<60&&put('cactus',x,z,0,.8,.8))nc++}else if(put('arbol_seco',x,z,0,1,1)){}
  if(t===9&&free(x+1,z+1,.8,.8,.2))ASSETS.hierba.make(x+1,z+1)}
}

// ===== Sector 7B: catálogo apocalíptico (iglesia, comisaría, vehículos destruidos, campamento...) =====
const WD7=0x6a4a2c,DW7=0x4a3320,BR7=0x8a4a3a,GR7=0x8f8c84,DK7=0x3c3e42,BP7=0x2f4f7a;
const LW7=(x,z,r)=>(u,v,w,h,d,c,sty,y0)=>{const X=r?x+v:x+u,Z=r?z-u:z+v;wall(X,Z,r?d:w,h,r?w:d,c,undefined,sty||'adobe',y0||0)};
const LH7=(x,z,r)=>(u,v,w,h,d)=>{const X=r?x+v:x+u,Z=r?z-u:z+v;hit(X,Z,r?d:w,h,r?w:d)};
const dc7=(L,x,z,r)=>deco(part(L,r),x,0,z);
defAsset('iglesia','Iglesia en ruinas',(x,z,r=0)=>{const w=LW7(x,z,r),C=0x8d8579,DK=0x5a5048,h=LH7(x,z,r),L=[];
 for(const s of[-1,1]){for(const v of[-7.5,-2.5,2.5,7.5])w(s*5,v,.6,6.2,1.2,C);for(const v of[-5,0,5]){w(s*5,v,.6,1.3,3.8,C);w(s*5,v,.6,6.2,3.8,C,'adobe',4.6)}}
 w(-2.7,-8,5.2,6.2,.6,C);w(2.7,-8,5.2,2.8,.6,C);w(-3.7,8,3.4,6.2,.6,C);w(3.7,8,3.4,6.2,.6,C);w(0,8,4,6.2,.6,C,'adobe',3.7);
 w(-8,10,5,12.5,5,0x7a7266);
 L.push(['b',5.6,.25,16.4,-2.6,6.4,0,DK],['b',.3,.3,16.4,2.6,6.3,0,DW7],['b',.3,.3,16.4,.8,6.9,0,DW7],['b',.3,.3,6,4,6.1,-5,DW7,.3],['b',8,1,.6,0,6.7,8,C],['b',5,1,.6,0,7.7,8,C],['b',2,1,.6,0,8.7,8,C],['b',3,.15,3,-8,12.6,10,DK],['b',2.4,2.6,.1,-8,10.6,12.55,0x1a1a1c],['b',.3,1,.3,-8,13.2,10,0x7a7266],['b',.8,.12,.12,-8,13.3,10,0x7a7266]);
 for(const s of[-1,1])for(let k=0;k<5;k++){const v=-5.5+k*2.1,u=s*2.5;L.push(['b',2.6,.45,.5,u,.45,v,WD7],['b',2.6,.8,.12,u,.95,v-.25,DW7]);h(u,v,2.6,.9,.6)}
 for(const s of[-1,1]){L.push(['b',1.3,2.6,1.4,s*3.8,1.3,-6.6,DW7],['b',.9,1.8,.1,s*3.8,1.2,-5.88,0x1a120a]);h(s*3.8,-6.6,1.3,2.6,1.4)}
 L.push(['b',2.4,1,1,0,.5,-7.2,0x9a948a],['b',.12,1.2,.12,0,1.6,-7.2,0x7a5a30],['b',.6,.12,.12,0,1.9,-7.2,0x7a5a30]);h(0,-7.2,2.4,1,1);
 dc7(L,x,z,r)});
defAsset('comisaria','Comisaría de policía',(x,z,r=0)=>{house(x,z,12,14,2,r?-1:1,1);deco([['b',6,1.1,.3,0,5.6,-7.25,BP7],['b',5.2,.7,.1,0,5.6,-7.42,0xe8e8e8],['b',12.6,.5,.4,0,3.4,-7.3,BP7]],x,0,z)});
defAsset('apartamentos','Bloque de apartamentos',(x,z,r=0)=>{house(x,z,12,12,2,r?-1:1,2);const L=[];for(let k=0;k<4;k++)L.push(['b',1.6,.12,.9,-4.5+k*3,2.3,-6.1,0x3a3a3c],['b',1.6,.12,.9,-4.5+k*3,5.5,-6.1,0x3a3a3c],['b',1.4,.9,.08,-4.5+k*3,1.6,-6.2,WD7,0],['b',1.4,.9,.08,-4.5+k*3,4.8,-6.2,WD7,0]);deco(L,x,0,z)});
defAsset('gasolinera','Gasolinera',(x,z,r=0)=>{const w=LW7(x,z,r),h=LH7(x,z,r),L=[],C=0xa8a29a;
 for(const v of[-3,3])w(-4,v,.4,3,2,C);w(-4,0,.4,1.2,4,C);w(-4,0,.4,3,4,C,'adobe',2.2);w(4,-1.5,.4,3,5,C);w(4,2.5,.4,1.2,3,C);w(4,2.5,.4,3,3,C,'adobe',2.2);w(0,-3.7,8.4,3,.4,C);w(-2.6,3.7,3,3,.4,C);w(2.6,3.7,3,3,.4,C);w(0,3.7,2.2,3,.4,C,'adobe',2.4);w(0,0,8.8,3.2,7.8,C,'piso',3);
 for(const s of[-1,1])for(const v of[7,15]){L.push(['c',.25,4.6,s*5.5+(s>0?0:0),2.3,v,0x9a948a])}
 L.push(['b',14,.35,10,0,4.85,11,0xb03a2a],['b',14.2,.12,10.2,0,5.1,11,0xd8d8d0]);
 for(const s of[-1,1]){L.push(['b',.9,1.9,.7,s*3,.95,11,0xb8372a],['b',.8,.5,.05,s*3,1.5,11.4,0x222222]);h(s*3,11,.9,1.9,.7)}
 w(0,11,14,5.1,10,0,'nada',4.6);
 dc7(L,x,z,r)});
const car7=(x,z,r,c,roof,extra=[])=>{hit(x,z,r?2:4.6,1.6,r?4.6:2);dc7([['b',4.4,.75,1.9,0,.7,0,c],['b',2.2,.7,1.7,-.2,1.4,0,roof],['b',.1,.5,1.5,.85,1.3,0,0x2a3a44],['b',.1,.5,1.5,-1.25,1.3,0,0x2a3a44],['c',.4,.3,-1.4,.4,.95,0x141416,0,1.57],['c',.4,.3,1.4,.4,.95,0x141416,0,1.57],['c',.4,.3,-1.4,.4,-.95,0x141416,0,1.57],['c',.4,.3,1.4,.4,-.95,0x141416,0,1.57],...extra],x,z,r)};
defAsset('sedan_destruido','Coche destruido',(x,z,r=0)=>car7(x,z,r,0x6e6a5c,0x5a574c));
defAsset('patrulla','Patrulla de policía',(x,z,r=0)=>car7(x,z,r,0x1a1a1c,0xd8d8d8,[['b',.3,.18,1,-.2,1.85,0,0x2a5ad8],['b',.3,.18,.5,-.2,1.85,.5,0xd02a2a],['b',2,.3,.05,.2,.9,.98,0xe8e8e8]]));
defAsset('camioneta','Camioneta oxidada',(x,z,r=0)=>{hit(x,z,r?2.2:5,1.9,r?5:2.2);dc7([['b',5,.7,2.1,0,.7,0,0x7a3e22],['b',1.8,.8,1.9,-1,1.4,0,0x6a3418],['b',1.6,.5,.1,-1.9,1.5,0,0x2a3a44],['b',2,.5,2,1.5,1.05,0,0x5a2c14],['c',.45,.3,-1.5,.45,1.1,0x141416,0,1.57],['c',.45,.3,1.5,.45,1.1,0x141416,0,1.57],['c',.45,.3,-1.5,.45,-1.1,0x141416,0,1.57],['c',.45,.3,1.5,.45,-1.1,0x141416,0,1.57]],x,z,r)});
defAsset('autobus','Autobús destruido',(x,z,r=0)=>{hit(x,z,r?2.6:11,3.2,r?11:2.6);const L=[['b',11,2.6,2.5,0,1.9,0,0xb8b4a8],['b',11.05,.35,2.55,0,3.15,0,0x8a867a],['b',11.1,.4,2.6,0,.75,0,0x3a3c40]];for(let k=-4;k<=4;k++)L.push(['b',.9,.9,2.56,k*1.15,2.3,0,0x2a3a44]);L.push(['c',.5,.3,-3.5,.5,1.2,0x141416,0,1.57],['c',.5,.3,3.5,.5,1.2,0x141416,0,1.57],['c',.5,.3,-3.5,.5,-1.2,0x141416,0,1.57],['c',.5,.3,3.5,.5,-1.2,0x141416,0,1.57],['b',1.2,.5,.1,5.52,2.8,0,0x2a2a2a]);dc7(L,x,z,r)});
defAsset('banco_parque','Banco de madera',(x,z,r=0)=>{hit(x,z,r?.7:1.8,.9,r?1.8:.7);dc7([['b',1.8,.1,.55,0,.5,0,WD7],['b',1.8,.5,.1,0,.85,-.25,DW7],['b',.1,.5,.5,-.8,.25,0,0x3a3a3c],['b',.1,.5,.5,.8,.25,0,0x3a3a3c]],x,z,r)});
defAsset('valla_madera','Valla de madera',(x,z,r=0,len=3)=>{const L=[];for(let u=-len/2+.2;u<len/2;u+=.45)L.push(['b',.28,1.5,.1,u,.75,0,WD7,0]);L.push(['b',len,.12,.08,0,1.2,.08,DW7],['b',len,.12,.08,0,.5,.08,DW7]);r?hit(x,z,.3,1.6,len):hit(x,z,len,1.6,.3);dc7(L,x,z,r)});
defAsset('barricada_madera','Barricada de tablones',(x,z,r=0)=>{hit(x,z,r?.8:3,1.6,r?3:.8);dc7([['b',3,.2,.3,0,.4,0,WD7,.15],['b',3,.2,.3,0,.8,0,DW7,-.12],['b',3,.2,.3,0,1.2,0,WD7,.1],['b',.25,1.6,.25,-1.3,.8,0,DW7],['b',.25,1.6,.25,1.3,.8,0,DW7]],x,z,r)});
defAsset('barrera_new_jersey','Barrera de concreto',(x,z,r=0)=>{hit(x,z,r?.8:3,1.1,r?3:.8);dc7([['b',3,.45,.8,0,.22,0,0x9a978f],['b',3,.5,.45,0,.7,0,0x9a978f]],x,z,r)});
defAsset('generador','Generador',(x,z,r=0)=>{hit(x,z,1.2,1,.9);deco([['b',1.1,.8,.8,0,.5,0,0xd8742a],['b',.9,.1,.6,0,.95,0,0x2a2a2c],['b',.5,.4,.08,0,.5,.45,0x2a2a2c],['b',.1,.2,.1,.4,1.1,0,0x999999]],x,0,z)});
defAsset('fogata','Fogata con olla',(x,z)=>{const L=[];for(let k=0;k<8;k++){const a=k/8*6.28;L.push(['b',.3,.25,.3,Math.cos(a)*.6,.12,Math.sin(a)*.6,0x8a857c])}L.push(['b',.25,.45,.25,0,.3,0,0xffa020],['b',.15,.7,.15,0,.5,.05,0xffd040],['c',.35,.3,0,1.05,0,0x2a2a2c,0],['b',.08,1.2,.08,-.5,.7,0,DW7],['b',.08,1.2,.08,.5,.7,0,DW7],['b',1.1,.06,.06,0,1.3,0,DW7]);deco(L,x,0,z);hit(x,z,1.3,.5,1.3)});
defAsset('torre_vigia','Torre de vigilancia',(x,z,r=0)=>tower(x,z,r?-1:1));
// ----- piezas nuevas para el mapa de prisión en la isla (también salen en "Crea tu mapa") -----
defAsset('faro','Faro',(x,z,r=0)=>{const W=0xf0f0f0,Rd=0xc9322a,L=[['c',4.4,6,0,3,0,W,0],['c',3.7,3,0,7.5,0,Rd,0],['c',3.3,3,0,10.5,0,W,0],['c',2.9,3,0,13.5,0,Rd,0],['b',3.8,.3,3.8,0,15.3,0,STEEL],['c',1.8,1.8,0,16.4,0,0xffe08a,0],['c',2.6,.6,0,17.6,0,Rd,0]];deco(L,x,0,z);hit(x,z,4.2,15,4.2)});
defAsset('reja_celdas','Reja de celdas',(x,z,r=0,len=6)=>{const L=[['b',len,.12,.12,0,2.6,0,STEEL],['b',len,.12,.12,0,.1,0,STEEL],['b',len,.12,.12,0,1.3,0,STEEL]];for(let u=-len/2+.15;u<=len/2;u+=.3)L.push(['b',.05,2.6,.05,u,1.3,0,0x3a3d41]);deco(part(L,r),x,0,z);r?hit(x,z,.3,2.6,len):hit(x,z,len,2.6,.3)});
defAsset('bote','Bote de remos',(x,z,r=0)=>{const L=[['b',3.4,.45,1.3,0,.35,0,0x6a4a2a],['b',3.2,.08,1.1,0,.6,0,0x8a6a3c],['b',.12,.1,1.2,0,.7,0,0x8a6a3c],['b',1.6,.05,.12,.2,.9,.9,0x5a3a1a]];deco(part(L,r),x,0,z);r?hit(x,z,1.3,.8,3.4):hit(x,z,3.4,.8,1.3)});
defAsset('cabina_control','Cabina de control',(x,z,r=0)=>{const w=LW7(x,z,r);w(-1.1,0,.2,2.6,2.2,0x6a6a62);w(1.1,0,.2,2.6,2.2,0x6a6a62);w(0,-1,2,2.6,.2,0x6a6a62);w(0,1,.8,2.6,.2,0x6a6a62);w(-.7,1,.6,1.1,.2,0x6a6a62);w(0,0,2.6,2.8,2.6,0x55554e,'piso',2.6);dc7([['b',2.8,.12,2.8,0,2.76,0,0x3c3c38],['b',1.8,.04,.04,0,1,1.2,0x2a3a44]],x,z,r)});
defAsset('contenedor_basura','Contenedor de basura',(x,z,r=0)=>{hit(x,z,r?1.2:2.2,1.4,r?2.2:1.2);dc7([['b',2.2,1.1,1.2,0,.75,0,0x2f5a3a],['b',2.3,.1,1.3,0,1.35,0,0x24462c,0,0,.1],['b',2.2,.2,1.2,0,.1,0,0x1a1a1c]],x,z,r)});
defAsset('escudo_antidisturbios','Escudos antidisturbios',(x,z,r=0)=>{hit(x,z,r?.5:2.2,1.6,r?2.2:.5);dc7([['b',.7,1.5,.08,-.7,.8,0,0x2a2e34],['b',.7,1.5,.08,0,.8,.1,0x34383e],['b',.7,1.5,.08,.7,.8,0,0x2a2e34],['b',.5,.5,.1,-.7,1.1,.05,0x6a8aa0]],x,z,r)});
defAsset('estanteria','Estantería',(x,z,r=0)=>{hit(x,z,r?.5:1.6,2.2,r?1.6:.5);dc7([['b',.1,2.2,.5,-.75,1.1,0,WD7],['b',.1,2.2,.5,.75,1.1,0,WD7],['b',1.6,.08,.5,0,.3,0,DW7],['b',1.6,.08,.5,0,1,0,DW7],['b',1.6,.08,.5,0,1.7,0,DW7],['b',1.6,2.2,.04,0,1.1,-.25,DW7]],x,z,r)});
defAsset('mesa_silla','Mesa y silla',(x,z,r=0)=>{hit(x,z,1.6,.9,1.2);dc7([['b',1.4,.08,.8,0,.75,0,WD7],['b',.1,.7,.1,-.6,.35,-.3,DW7],['b',.1,.7,.1,.6,.35,-.3,DW7],['b',.1,.7,.1,-.6,.35,.3,DW7],['b',.1,.7,.1,.6,.35,.3,DW7],['b',.45,.06,.45,0,.45,.9,WD7],['b',.45,.5,.06,0,.75,1.12,WD7]],x,z,r)});
defAsset('botiquin_suelo','Botiquín',(x,z)=>deco([['b',.5,.3,.3,0,.15,0,0xd8d8d0],['b',.2,.04,.04,0,.31,.0,0xc02a2a],['b',.04,.2,.04,0,.31,0,0xc02a2a]],x,0,z));
defAsset('caja_militar_verde','Caja militar',(x,z,r=0)=>{hit(x,z,r?.8:1.4,.7,r?1.4:.8);dc7([['b',1.4,.6,.8,0,.35,0,0x4f5a34],['b',1.45,.06,.85,0,.7,0,0x3c4528],['b',.1,.2,.1,.6,.55,.43,0x8a8a60]],x,z,r)});
defAsset('arma_hierba_muerta','Arbusto reseco',(x,z)=>{deco([['b',.9,.6,.8,0,.3,0,0x58673a],['b',.6,.5,.6,.3,.6,.1,0x687a42],['b',.5,.4,.5,-.3,.5,-.2,0x4c5a30]],x,0,z)});
defAsset('acceso_metro','Acceso al metro',(x,z,r=0)=>{const L=[];for(const s of[-1,1]){L.push(['b',.2,1.1,10,s*4.2,.6,0,0x6a6a66]);for(let k=-4;k<=4;k+=1.25)L.push(['b',.08,1.1,.08,s*4.2,.55,k,0x3c3c3c])}L.push(['b',8.6,.9,.3,0,.45,-5.2,0x7a7872],['b',3,.6,.1,0,2.8,-5.3,0x2a3a5a],['b',.1,2.4,.1,-1.4,1.4,-5.3,0x3c3c3c],['b',.1,2.4,.1,1.4,1.4,-5.3,0x3c3c3c]);dc7(L,x,z,r);const hh=LH7(x,z,r);hh(-4.2,0,.3,1.1,10);hh(4.2,0,.3,1.1,10)});
// ===== Objetos de los mapas Nieve, Bosque y Ciudad (también salen en "Crea tu mapa") =====
const SN8=0xf2f6fa,PG8=0x2f5a34,PG9=0x3d6e3a,TR8=0x5a3d28;
function pino8(x,z,snow){const L=[['c',.2,1.6,0,.8,0,TR8,0]],cs=[PG8,PG9,PG8,PG9];let y=1.4,w=3.2;for(let i=0;i<4;i++){L.push(['b',w,.8,w,0,y+.4,0,shade(cs[i],.9+rnd()*.2),i*.4]);if(snow)L.push(['b',w*.92,.12,w*.92,0,y+.82,0,SN8,i*.4]);y+=.75;w-=.65}L.push(['b',.5,.8,.5,0,y+.3,0,PG8,0]);if(snow)L.push(['b',.4,.1,.4,0,y+.72,0,SN8,0]);deco(L,x,0,z);hit(x,z,.5,5,.5)}
defAsset('pino','Pino',(x,z)=>pino8(x,z,false));
defAsset('pino_nevado','Pino nevado',(x,z)=>pino8(x,z,true));
defAsset('roble','Roble',(x,z)=>{const L=[['c',.28,3.2,0,1.6,0,TR8,0]];for(const[a,b,c,k]of[[0,3.6,0,2.2],[1.1,3.2,.5,1.5],[-1,3.3,-.6,1.5],[.2,4.4,.1,1.4]])L.push(['d',1,a,b,c,shade(0x4f8a3a,.8+rnd()*.35),k,k*.85,k,rnd()*3]);deco(L,x,0,z);hit(x,z,.6,3.4,.6)});
defAsset('tronco_caido','Tronco caído',(x,z,r=0)=>{deco([['c',.32,3.4,0,.34,0,0x6a4a30,0,Math.PI/2],['c',.2,.1,1.72,.34,0,0xc9a070,0,Math.PI/2]],x,0,z);hit(x,z,.7,.7,3.4)});
defAsset('roca_nevada','Roca nevada',(x,z)=>{const k=1.2,w=k*(1.4+rnd()),d=k*(1.2+rnd()),h=k*(.9+rnd()*.7);hit(x,z,w*.8,h*.8,d*.8);deco([['d',1,0,h*.4,0,shade(0x8a8f96,.85+rnd()*.3),w*.55,h*.55,d*.55,rnd()*3],['d',.8,0,h*.72,0,SN8,w*.42,h*.2,d*.42,rnd()*3]],x,0,z)});
defAsset('muneco_nieve','Muñeco de nieve',(x,z)=>{deco([['d',1,0,.55,0,SN8,.6,.55,.6,0],['d',1,0,1.3,0,SN8,.45,.42,.45,1],['d',1,0,1.9,0,SN8,.32,.3,.32,2],['b',.05,.05,.35,0,1.9,.3,0xe0702a,0],['b',.06,.06,.06,-.1,1.97,.28,0x111111,0],['b',.06,.06,.06,.1,1.97,.28,0x111111,0],['b',.45,.05,.45,0,2.2,0,0x222222,0],['b',.28,.28,.28,0,2.36,0,0x222222,0]],x,0,z);hit(x,z,.8,2.2,.8)});
defAsset('rascacielos','Rascacielos',(x,z,r=0)=>{const L=[['b',10,34,10,0,17,0,0x7d8c99,0],['b',10.4,.5,10.4,0,34.2,0,0x4a5560,0],['b',4,3,4,0,36,0,0x4a5560,0]];for(let y=3;y<33;y+=3)L.push(['b',10.1,1.4,10.1,0,y+.7,0,0x2d4a63,0]);L.push(['b',2.8,3,.3,0,1.5,5.1,0x2a2c30,0]);deco(L,x,0,z);hit(x,z,10,34,10)});
defAsset('semaforo','Semáforo',(x,z)=>{deco([['c',.08,5,0,2.5,0,0x3a3d42,0],['b',.3,.9,.3,.3,5,0,0x1c1c1e,0],['b',.2,.2,.05,.3,5.3,.17,0xd23a2a,0],['b',.2,.2,.05,.3,5,.17,0xe0b43a,0],['b',.2,.2,.05,.3,4.7,.17,0x3aa34a,0]],x,0,z);hit(x,z,.3,5,.3)});
defAsset('cabana_troncos','Cabaña de troncos',(x,z,r=0)=>{house(x,z,8,8,1,r?-1:1,1);const L=[];for(let y=.4;y<3.4;y+=.7)L.push(['b',8.3,.16,.14,0,y,4.1,0x5a3a20,0],['b',8.3,.16,.14,0,y,-4.1,0x5a3a20,0],['b',.14,.16,8.3,4.1,y,0,0x5a3a20,0],['b',.14,.16,8.3,-4.1,y,0,0x5a3a20,0]);deco(L,x,0,z)});

defAsset('puente_madera','Puente de madera',(x,z,r=0)=>{const L=[],long=10,wide=3.4,y=.9;
 const B=(w,h,d,px,py,pz,c)=>r?L.push(['b',d,h,w,pz,py,px,c]):L.push(['b',w,h,d,px,py,pz,c]);
 B(long,.18,wide,0,y,0,0x8a5a34);for(let k=-4;k<=4;k+=1)B(.1,.04,wide+.05,k,y+.1,0,0x6a4326);
 for(const s of[-1,1]){B(long,.1,.1,0,y+.95,s*(wide/2),0x5a3a20);B(long,.1,.1,0,y+.5,s*(wide/2),0x5a3a20);for(let k=-4.5;k<=4.5;k+=1.5)B(.14,1,.14,k,y+.5,s*(wide/2),0x5a3a20)}
 B(long,.4,.3,0,y-.3,wide/2-.4,0x4a2f1c);B(long,.4,.3,0,y-.3,-wide/2+.4,0x4a2f1c);
 deco(L,x,0,z);
 const hw=(a,b,c,d,hh)=>r?hit(x+c,z+a,d,hh,b,-4):hit(x+a,z+c,b,hh,d,-4);
 hw(0,6,0,wide,y+.1);for(const s of[-1,1]){hw(s*3.6,1.2,0,wide,.7);hw(s*4.8,1.2,0,wide,.35)}
 for(const s of[-1,1])r?hit(x+s*(wide/2),z,.12,1.8,long):hit(x,z+s*(wide/2),long,1.8,.12)});
defAsset('techo_tunel','Techo de túnel',(x,z,r=0)=>{const L=[],len=6,w=5;
 const B=(a,b,c,px,py,pz,col)=>r?L.push(['b',c,b,a,pz,py,px,col]):L.push(['b',a,b,c,px,py,pz,col]);
 B(len,.5,w,0,.25,0,0x6a5238);B(len,.08,w-.3,0,-.02,0,0x2a241c);B(len,.12,w,0,.56,0,0x7c6244);
 for(const s of[-1,1])B(len,.14,.14,0,-.2,s*(w/2-.4),0xe8d9a0);
 deco(L,x,0,z);r?hit(x,z,w,.5,len):hit(x,z,len,.5,w)});

// ===== Sector 7B: edificios altos y decoración urbana =====
const S7C=0x7d8c99,S7G=0x2d4a63,S7R=0x7a4a32,S7D=0x4a5560;
const topOf=(n0,min)=>{let t=min;for(let i=n0;i<walls.length;i++)t=Math.max(t,walls[i].h);return t};
defAsset('torre_oficinas','Torre de oficinas',(x,z,r=0)=>{const n0=walls.length;house(x,z,14,14,4,r?-1:1,1);const top=topOf(n0,FH*4),L=[['b',9,18,9,0,top+9,0,S7C,0],['b',9.3,.5,9.3,0,top+18.2,0,S7D,0],['b',3,5,3,1.5,top+21,.8,S7C,0,.1,.12],['c',.08,9,-2,top+23,-2,0x2a2c30,0]];
 for(let y=1.5;y<17;y+=3)L.push(['b',9.1,1.5,9.1,0,top+y,0,S7G,0]);for(let k=0;k<5;k++)L.push(['b',.5,.9,.5,-4+k*2,top+2.2,-4.7,0x3a3a3c,0]);L.push(['b',2.4,5,.4,3,top+14,-4.6,0x1a1c1f,0],['b',1.6,.4,.4,-2.5,top+9,-4.6,0x4a5560,0,0,.5]);
 deco(part(L,0),x,0,z);hit(x,z,9,top+18,9,top)});
defAsset('hotel_ruinas','Hotel en ruinas',(x,z,r=0)=>{const n0=walls.length;house(x,z,18,10,4,r?-1:1,2);const top=topOf(n0,FH*4),L=[];for(let f=1;f<4;f++)for(let k=0;k<6;k++)L.push(['b',1.8,.12,.9,-6.5+k*2.6,f*FH-.1,-5.5,0x3a3a3c],['b',1.8,.7,.06,-6.5+k*2.6,f*FH+.35,-5.9,0x5a5e62]);
 L.push(['b',5,1.6,.3,0,top+1.6,-5,0xb8352a,0],['b',.2,1.6,.2,-2.2,top+.8,-5,0x3a3a3c],['b',.2,1.6,.2,2.2,top+.8,-5,0x3a3a3c]);deco(L,x,0,z)});
defAsset('grua_obra','Grúa de obra',(x,z,r=0)=>{const L=[['b',1.2,28,1.2,0,14,0,0xe0a020,0],['b',1.2,1.8,1.2,0,28.9,0,0xe0a020,0],['b',1.2,1.1,24,0,29.5,10,0xe0a020,0],['b',2.4,2.4,2.4,0,28.8,-4.5,0x6a6e72,0],['b',.1,5,.1,0,26.4,16,0x2a2c30,0],['b',1.6,.6,1.6,0,23.7,16,0x6a6e72,0],['b',5,1,5,0,.5,0,0x6a6e72,0]];
 for(let y=2;y<28;y+=4)L.push(['b',1.5,.15,1.5,0,y,0,0x8a6a1a,0]);deco(part(L,r),x,0,z);hit(x,z,1.4,28,1.4)});
defAsset('torre_agua','Torre de agua',(x,z,r=0)=>{const L=[['c',2.6,4.5,0,12.5,0,0x8a6a4a,0],['c',2.9,.3,0,15,0,0x4a3a2a,0],['c',.1,2,0,16.2,0,0x3a3a3c,0]];for(const[a,b]of[[-1.7,-1.7],[1.7,-1.7],[-1.7,1.7],[1.7,1.7]])L.push(['b',.3,10.3,.3,a,5.1,b,0x5a5e62,0]);L.push(['b',3.6,.12,.12,0,4,0,0x5a5e62,0,0,.78],['b',.12,.12,3.6,0,7,0,0x5a5e62,0,.78]);deco(L,x,0,z);hit(x,z,.5,10.4,.5);hit(x,z,5.4,15,5.4,10.3)});
defAsset('chimenea','Chimenea de fábrica',(x,z,r=0)=>{const L=[['c',1.9,6,0,3,0,0x8a4a3a,0],['c',1.45,20,0,16,0,0x7a4030,0],['c',1.6,.5,0,26.2,0,0x3a2a24,0],['b',4,2.4,4,0,1.2,0,0x6e3a2c,0]];for(let y=8;y<25;y+=4)L.push(['c',1.5,.2,0,y,0,0x2a2a2c,0]);deco(L,x,0,z);hit(x,z,3,26.4,3)});
defAsset('valla_publicitaria','Valla publicitaria',(x,z,r=0)=>{const L=[['b',.35,6.5,.35,-2.6,3.25,0,0x5a5e62,0],['b',.35,6.5,.35,2.6,3.25,0,0x5a5e62,0],['b',7.4,3.8,.25,0,7.6,0,0x2a2c30,0],['b',6.8,3.2,.1,0,7.6,-.17,0x3f6fae,0],['b',3.4,1.4,.1,-1.2,8,-.24,0xf4e8b8,0],['b',2,.9,.1,1.9,7,-.24,0xb83a2e,0,0,.08],['b',7,.15,.8,0,5.7,-.4,0x5a5e62,0]];deco(part(L,r),x,0,z);hit(x,z,.6,6.5,.6)});
defAsset('parada_autobus','Parada de autobús',(x,z,r=0)=>{const L=[['b',3.6,.12,1.5,0,2.5,0,0x5a5e62,0],['b',3.4,2.3,.08,0,1.25,.7,0x6a8a9a,0],['b',.1,2.4,.1,-1.7,1.2,-.6,0x3a3a3c,0],['b',.1,2.4,.1,1.7,1.2,-.6,0x3a3a3c,0],['b',2.4,.1,.5,0,.5,.3,WD7,0],['b',.5,1.2,.06,1.2,1.8,.75,0xb83a2e,0]];deco(part(L,r),x,0,z);hit(x,z,3.4,2.5,.3)});
defAsset('kiosco','Quiosco',(x,z,r=0)=>{const L=[['b',3.2,2.6,3,0,1.3,0,0x6a7a62,0],['b',3.8,.15,3.6,0,2.7,0,0x3a3a3c,0],['b',2.2,.9,.1,0,1.7,-1.52,0x1a1c1f,0],['b',2.8,.3,1,0,2.2,-2,0xb83a2e,0,.25],['b',.9,1.2,.1,1,1,-1.52,0x7a6a3a,0]];deco(part(L,r),x,0,z);hit(x,z,3.2,2.7,3)});
defAsset('hidrante','Hidrante',(x,z,r=0)=>{deco([['c',.16,.8,0,.4,0,0xc22b22,0],['c',.2,.12,0,.82,0,0xc22b22,0],['b',.5,.12,.12,0,.55,0,0xc22b22,0]],x,0,z);hit(x,z,.4,.8,.4)});
defAsset('cartel_neon','Cartel luminoso',(x,z,r=0)=>{const L=[['b',.25,9,.25,0,4.5,0,0x4a4e52,0],['b',3.2,2.2,.3,0,9.5,0,0x1a1c1f,0],['b',2.8,.35,.1,0,9.9,-.2,0xff4aa0,0],['b',2.2,.35,.1,-.2,9.1,-.2,0x4af0ff,0],['b',.3,.5,.1,1.1,9.5,.2,0x3a3a3c,0,0,.5]];deco(part(L,r),x,0,z);hit(x,z,.4,9,.4)});
// ===== mapa personalizado (editor "Crea tu mapa") =====
// CM = {id,name,half (celdas de 2 m a cada lado),h:[alturas en medios metros],g:[color del suelo],o:[[objeto,x,z,giro]],b:[[x,z,ancho,fondo,pisos,lado,tono]],sp:{a:[[x,z]],b:[[x,z]]},z:[[x,z]x3],v:[[tipo,equipo,x,z,giro]],e:{...}}
const GPAL=[0xdcb06a,0x6f9444,0x8a6a48,0xeef2f6,0x8c8f94,0x4a4d52,0xc2ae84,0x5f8aa6,0xb8603a,0x3f6a34];
const NAVSTART=[0,0,8];
function cmHeight(x,z){if(!CM)return 0;const N=CM.half*2,i=Math.floor((x+WH)/2),j=Math.floor((z+WH)/2);if(i<0||j<0||i>=N||j>=N)return 0;return(CM.h[j*N+i]||0)*.5}
function lifted(dy,fn){const c0=scene.children.length,w0=walls.length,d0=doors.length,q0=(window.LADDERS||[]).length;fn();if(!dy)return;for(let i=q0;i<(window.LADDERS||[]).length;i++){LADDERS[i].y0+=dy;LADDERS[i].y1+=dy}for(let i=d0;i<doors.length;i++)doors[i].y+=dy;   // las puertas también suben con el edificio (si no, no se podían abrir)
 const kids=scene.children;for(let i=c0;i<kids.length;i++)kids[i].position.y+=dy;for(let i=w0;i<walls.length;i++){walls[i].y0+=dy;walls[i].h+=dy}}
function buildCustom(){
 const N=CM.half*2,C=2,W=WH,H=CM.h,G=CM.g,e=CM.e||{};
 // suelo: tramos de celdas iguales por filas, agrupados en bloques de 24 m para dibujar solo lo cercano
 const chunks=new Map();let nRuns=0;
 for(let j=0;j<N;j++){let i=0;while(i<N){const h=H[j*N+i]||0,g=G[j*N+i]||0;let k=i+1;while(k<N&&(H[j*N+k]||0)===h&&(G[j*N+k]||0)===g)k++;
   const x0=-W+i*C,x1=-W+k*C,z0=-W+j*C,z1=z0+C,top=h*.5;walls.push({m:null,x:(x0+x1)/2,z:(z0+z1)/2,w:(x1-x0)/2,d:(z1-z0)/2,y0:BOT,h:top});nRuns++;
   // el tramo se parte en los bloques que cruza
   for(let a=i;a<k;){const ck=Math.floor(a/12),b=Math.min(k,(ck+1)*12),cj=Math.floor(j/12),key=ck+','+cj,ox=-W+ck*24+12,oz=-W+cj*24+12,col=GPAL[g]??GPAL[0];
    let L=chunks.get(key);if(!L)chunks.set(key,L={ox,oz,list:[]});const xa=-W+a*C,xb=-W+b*C;
    const dark=shade(col,.82+((i+j)%3)*.05);L.list.push(['b',xb-xa,top-BOT,C,(xa+xb)/2-ox,(top+BOT)/2,(z0+z1)/2-oz,dark]);a=b}
   i=k}}
 for(const L of chunks.values())deco(L.list,L.ox,0,L.oz);
 // fuera del mapa: suelo o mar, y muros invisibles
 const out=new T.Mesh(new T.PlaneGeometry(6000,6000),(e.edge==='mar'&&window.aguaMat)?aguaMat({opacity:.95}):new T.MeshLambertMaterial({color:e.edge==='mar'?0x2c82b4:shade(GPAL[G[0]||0],.9)}));out.rotation.x=-Math.PI/2;out.position.y=e.edge==='mar'?-1.6:-.08;scene.add(out);
 for(const[x,z,w,d]of[[-W-2,0,1,2*W+6],[W+2,0,1,2*W+6],[0,-W-2,2*W+6,1],[0,W+2,2*W+6,1]])hit(x,z,w,30,d);
 // agua: un plano azul que cubre los puntos bajos (ríos, lagos, cráteres)
 if(e.wl!==undefined&&e.wl!==null){const wt=new T.Mesh(new T.PlaneGeometry(2*W+4,2*W+4),(window.aguaMat?aguaMat({opacity:.7,shallow:0x4aa8c8}):new T.MeshLambertMaterial({color:0x3f86b8,transparent:true,opacity:.72,depthWrite:false})));wt.rotation.x=-Math.PI/2;wt.position.y=e.wl;scene.add(wt)}
 // edificios y objetos
 if(!EDIT3D){for(const[x,z,w,d,f,side,t]of CM.b||[]){const y=cmHeight(x,z);lifted(y,()=>house(x,z,w,d,f,side,t))}
 for(const[k,x,z,r]of CM.o||[]){const a=ASSETS[k];if(!a)continue;const y=cmHeight(x,z);lifted(y,()=>a.make(x,z,r||0))}}
 const zs=CM.z||[[-W*.6,0],[0,0],[W*.6,0]];CM.zz=zs;
 NAVSTART[0]=zs[1][0];NAVSTART[2]=zs[1][1];NAVSTART[1]=cmHeight(zs[1][0],zs[1][1])}
function cleanHouses(){let n=0;const owned=new Set();for(const h of houses){if(h.deco.m)owned.add(h.deco.m)}for(const w of walls)if(w.house&&w.m)owned.add(w.m);
 for(const h of houses){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const w of walls)if(w.house===h){a=Math.min(a,w.x-w.w);b=Math.max(b,w.x+w.w);c=Math.min(c,w.z-w.d);d=Math.max(d,w.z+w.d)}
  for(let i=walls.length-1;i>=0;i--){const w=walls[i];if(w.house||w.h<.5||w.h>4.2||w.w*2>14||w.d*2>14)continue;if(w.x+w.w>a+.05&&w.x-w.w<b-.05&&w.z+w.d>c+.05&&w.z-w.d<d-.05){scene.remove(w.m);walls.splice(i,1);n++}}
  for(const m of scene.children.slice()){if(!m.isMesh||m.material!==MAT||owned.has(m)||m.userData.veh)continue;if(m.position.x>a+.3&&m.position.x<b-.3&&m.position.z>c+.3&&m.position.z<d-.3&&(m.position.x||m.position.z)){scene.remove(m);n++}}}
 return n}
{
// ===== Objetos de mapa con modelos 3D (aparecen en "Crea tu mapa") =====
// El modelo se coloca al instante como un grupo vacío y se rellena cuando el .json termina de cargar (así funciona aunque el mapa se arme antes).
// hitF(x,z,r,dy,g) crea las colisiones (dy = altura a la que se levantó el objeto).
function glbAsset(k,label,nombre,opc,hitF){defAsset(k,label,(x,z,r=0)=>{const g=new T.Group();g.position.set(x,0,z);scene.add(g);
 let hecho=false;const poner=(dy)=>{if(hecho)return true;const G=window.GLBM,m=G&&G.make(nombre,opc);if(!m)return false;hecho=true;if(opc.dy)m.position.y+=opc.dy(nombre);m.rotation.y=r?Math.PI/2:0;g.add(m);if(hitF)hitF(x,z,r,dy,g);return true};
 if(!poner(0)){let n=0;const t=setInterval(()=>{if(poner(g.position.y)||++n>200)clearInterval(t)},300)}return g})}
const caja=(x,z,w,h,d,y0,dy)=>{try{wall(x,z,w,h+dy,d,0,undefined,'nada',y0+dy)}catch(e){}};
// pueblo del mini battle royale: edificios con colisión (cajas simplificadas calculadas al convertir el modelo)
const RMS=1.5;
glbAsset('rm_pueblo','Pueblo Mini Royale (estructuras)','royale_mini',{s:RMS,dy:n=>{const b=GLBM.bb(n);return -.3-(.2-b[1])*RMS}},(x,z,r,dy)=>{const b=GLBM.bb('royale_mini'),cs=GLBM.col('royale_mini');if(!cs)return;const cxm=(b[0]+b[3])/2,czm=(b[2]+b[5])/2,sh=-.3-(.2-b[1])*RMS;
 (window.NOGRASS=window.NOGRASS||[]).push([x-(b[3]-b[0])/2*RMS-2,z-(b[5]-b[2])/2*RMS-2,x+(b[3]-b[0])/2*RMS+2,z+(b[5]-b[2])/2*RMS+2]);   // sin hierba sobre el suelo del pueblo
 for(const[cx,cz,w,top,d,mn]of cs){let px=(cx-cxm)*RMS,pz=(cz-czm)*RMS,ww=w*RMS,dd=d*RMS;if(r){[px,pz,ww,dd]=[pz,-px,dd,ww]}
  const t=(top-b[1])*RMS+sh,y0=mn>1.2?(mn-b[1])*RMS+sh:0;caja(x+px,z+pz,ww,Math.max(t,.2),dd,Math.max(0,y0),dy)}});
glbAsset('cofre_botin','Cofre de botín (cerrado)','cofre',{only:['polySurface1_','polySurface19'],h:.9},(x,z,r,dy)=>caja(x,z,r?.7:1.1,.9,r?1.1:.7,0,dy));
glbAsset('cofre_abierto','Cofre de botín (abierto)','cofre',{only:['polySurface20','polySurface21'],h:1.3},(x,z,r,dy)=>caja(x,z,r?.7:1.1,.9,r?1.1:.7,0,dy));
glbAsset('caja_suministro','Caja de suministros (lanzada del cielo)','airdrop',{h:1.8},(x,z,r,dy)=>caja(x,z,1.8,1.7,1.8,0,dy));
glbAsset('mochila_militar','Mochila militar (nivel 1)','mochila1',{h:.6},null);
glbAsset('mochila_nivel2','Mochila grande (nivel 2)','mochila2',{h:.8},null);
glbAsset('paracaidas_deco','Paracaídas','paracaidas',{w:6},null);
glbAsset('ropa_tactica','Ropa táctica (percha)','ropa',{h:1.7},null);
}
if(window.NATUR)NATUR();   // ENTREGA 94: vegetación con modelos nuevos, cada una solo en su suelo
if(CM)buildCustom();else{island();cleanHouses()}
