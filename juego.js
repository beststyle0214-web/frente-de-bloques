const T=THREE,$=i=>document.getElementById(i);
const scene=new T.Scene();scene.background=new T.Color(0xa9c6df);scene.fog=new T.Fog(0xc9c4bc,55,170);
let distK=1,dynScale=1;const cam=new T.PerspectiveCamera(75,innerWidth/innerHeight,.1,200);cam.rotation.order='YXZ';
const ren=new T.WebGLRenderer({alpha:true});ren.setSize(innerWidth,innerHeight);document.body.prepend(ren.domElement);
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ren.setSize(innerWidth,innerHeight)};
scene.add(new T.HemisphereLight(0xdfe8ff,0x8a6a48,.85));
function box(w,h,d,c,x,y,z,p=scene){const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m}
// ---------- Mapa 1: isla desértica (ciudad vieja en el centro, distritos, bases militares) ----------
const WH=CM?CM.half*2:122,OCC=[];const occ=(x,z,w,d)=>OCC.push([x-w/2,z-d/2,x+w/2,z+d/2]);const taken=(x,z,w,d,m=1)=>OCC.some(([a,b,c,e])=>x+w/2+m>a&&x-w/2-m<c&&z+d/2+m>b&&z-d/2-m<e);
const SAND=0xdcb06a,PLASTER=[0xd9cbb4,0xcfbfa6,0xe3d6c0,0xc9b294],WOOD=0x8a4f2c,DARKW=0x5a3620,STONE=0xb59a7c;
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
function shade(c,k){return new T.Color(c).multiplyScalar(k).getHex()}
function art(w,h,d,c,style){const L=[],lx=w>=d,len=lx?w:d,th=lx?d:w;
 const B=(a,bh,t,u,y,v,col,tilt=0)=>L.push(lx?['b',a,bh,t,u,y,v,col,0,0,tilt]:['b',t,bh,a,v,y,u,col,tilt,0,0]);
 if(style==='adobe'){B(len,h,th,0,0,0,c);for(let k=0;k<(len>2.4?2:len>1?1:0);k++){const u=(rnd()-.5)*(len-.6),y=(rnd()-.5)*(h-.4);if(h>.8){B(.42,.16,th+.025,u,y,0,shade(c,.86));if(len>4)B(.3,.14,th+.025,u+.18,y-.18,0,shade(c,.9))}}
  if(h>2.5){B(len,.22,th+.1,0,-h/2+.11,0,shade(c,.78));B(.16,.16,th+.36,0,h/2-.35,0,DARKW)}}
 else if(style==='madera'){L.push(['b',w*.94,h*.94,d*.94,0,0,0,0x6a4426]);for(let k=0;k<4;k++)L.push(['b',w*.98,h/4-.05,d*.98,0,-h/2+h/4*(k+.5),0,shade(0xa8713c,.85+rnd()*.3)]);
  for(const sx of[-1,1])for(const sz of[-1,1])L.push(['b',.16,h+.04,.16,sx*(w/2-.06),0,sz*(d/2-.06),0x4a2e18]);for(const s of[-1,1]){L.push(['b',Math.hypot(w,h)*.88,.12,.05,0,0,s*d/2,DARKW,0,0,Math.atan2(h,w)]);L.push(['b',.05,.12,Math.hypot(d,h)*.88,s*w/2,0,0,DARKW,Math.atan2(h,d),0,0])}}
 else if(style==='sacos'){const rows=Math.max(3,Math.round(h/.27)),rh=h/rows;for(let k=0;k<rows;k++){const n=Math.max(2,Math.round(len/.6)),bw=len/n;for(let j=0;j<n-(k%2);j++){const u=-len/2+bw*(j+.5+(k%2)*.5),y=-h/2+rh*(k+.5),col=shade(0xc2a572,.82+rnd()*.3);L.push(['d',.5,lx?u:0,y,lx?0:u,col,lx?bw*1.08:th*1.05,rh*1.35,lx?th*1.05:bw*1.08])}}}
 else if(style==='puerta'){B(len-.08,h,th,0,0,0,0x7a4a26);for(let k=0;k<5;k++)B(.025,h,th*1.08,-len/2+(k+1)*len/6,0,0,0x4c2e18);for(const y of[-h*.32,h*.32])B(len*.8,.14,th*1.35,0,y,0,0x3a3a3c);B(.1,.1,th*2.2,len*.3,-.05,0,0xd9b13a)}
 else if(style==='piso'){L.push(['b',w,h,d,0,0,0,c]);for(let u=-w/2+.5;u<w/2-.2;u+=.75)L.push(['b',.34,.03,d-.7,u,h/2+.005,0,shade(WOOD,.85+rnd()*.35)]);for(const s of[-1,1])L.push(['b',w*.8,.04,.22,0,h/2+.012,s*d*.23,DARKW,0,s*.35,0])}
 else if(style==='escalon'){L.push(['b',w,h,d,0,0,0,c],['b',w+.04,.07,d+.02,0,h/2,0,0x9c6a40])}
 else{B(len,h,th,0,0,0,c);for(let u=-len/2+3;u<len/2;u+=6)B(1.1,h*.96,th+.5,u,-.1,0,shade(c,.86));B(len,.3,th+.3,0,h/2,0,shade(c,1.12));for(let u=-len/2+.8;u<len/2;u+=2)B(1,.7,th+.2,u,h/2+.45,0,shade(c,.96+rnd()*.1));for(let k=0;k<len/3;k++)B(.6,.22,th+.04,(rnd()-.5)*(len-1),(rnd()-.5)*(h-.6),0,shade(c,.84))}
 return merged(L)}
const walls=[],solid=new Map(),broken=new Set(),doors=[];
const HIDDEN=new T.MeshBasicMaterial({visible:false});
function wall(x,z,w,h,d,c=STONE,bid,style,y0=0){const m=style==='nada'?new T.Mesh(new T.BoxGeometry(w,h-y0,d),HIDDEN):art(w,h-y0,d,c,style);m.position.set(x,(y0+h)/2,z);scene.add(m);const o={m,x,z,w:w/2,d:d/2,h,y0,bid,style,c};walls.push(o);if(bid!==undefined)solid.set(bid,o);return o}
const DECOR=[];function deco(list,x=0,y=0,z=0,dc=0){const m=merged(list);m.position.set(x,y,z);if(dc)m.userData.dc=1;scene.add(m);return m}
// ---------- suelo con trincheras y túneles ----------
const BOT=-3.6,pits=[];
function pit(cx,cz,len,ax,depth,tunnel,st=[1,1]){pits.push({cx,cz,len,ax,depth,tunnel,st,x0:cx-(ax==='x'?len/2:.8),x1:cx+(ax==='x'?len/2:.8),z0:cz-(ax==='x'?.8:len/2),z1:cz+(ax==='x'?.8:len/2)});occ(cx,cz,ax==='x'?len+3:4.6,ax==='x'?4.6:len+3)}
// red de zanjas o túneles conectados: puntos en ángulos rectos; join=[inicio,fin] dice si ese extremo se une a otra zanja (sin escalones)
function trench(pts,depth,tunnel,join=[0,0]){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],ax=a[1]===b[1]?'x':'z';let u0=ax==='x'?a[0]:a[1],u1=ax==='x'?b[0]:b[1];const sg=Math.sign(u1-u0),j0=i===0?join[0]:1,j1=i===pts.length-2?join[1]:1;
  u0-=sg*(j0?.8:0);u1+=sg*(j1?.8:0);const cu=(u0+u1)/2,len=Math.abs(u1-u0);pit(ax==='x'?cu:a[0],ax==='x'?a[1]:cu,len,ax,depth,tunnel,[sg>0?+!j0:+!j1,sg>0?+!j1:+!j0])}}
if(!CM)for(const s of[1,-1]){const m=pts=>pts.map(([x,z])=>[x*s,z*s]);
 // (zanjas abiertas quitadas: la gente se caía dentro sin verlas)
 trench(m([[-58,74],[-40,74],[-40,84],[-12,84],[-12,74],[14,74]]),2.8,true);trench(m([[-40,79],[-56,79]]),2.8,true,[1,0]);trench(m([[96,12],[96,28],[108,28],[108,12]]),2.8,true)}
if(!CM)(function terrain(){const L=[],solidBox=(x0,x1,z0,z1,y0,h)=>walls.push({m:null,x:(x0+x1)/2,z:(z0+z1)/2,w:(x1-x0)/2,d:(z1-z0)/2,y0,h});
 const cuts=(a,b)=>[...new Set([-WH-1,WH+1,...pits.flatMap(p=>[p[a],p[b]])])].sort((m,n)=>m-n),xs=cuts('x0','x1'),zs=cuts('z0','z1');
 for(let j=0;j<zs.length-1;j++){const z0=zs[j],z1=zs[j+1];let start=null;for(let i=0;i<xs.length;i++){const x=xs[i],hole=i===xs.length-1||pits.some(p=>(x+xs[i+1])/2>p.x0&&(x+xs[i+1])/2<p.x1&&(z0+z1)/2>p.z0&&(z0+z1)/2<p.z1);
   if(!hole&&start===null)start=x;if(hole&&start!==null){solidBox(start,x,z0,z1,BOT,0);L.push(['b',x-start,-BOT,z1-z0,(start+x)/2,BOT/2,(z0+z1)/2,SAND]);start=null}}}
 for(const p of pits){const D=p.depth,at=(u,v)=>p.ax==='x'?[p.cx+u,p.cz+v]:[p.cx+v,p.cz+u],bx=(u,y,v,lu,h,lv,c)=>{const[x,z]=at(u,v);L.push(p.ax==='x'?['b',lu,h,lv,x,y,z,c]:['b',lv,h,lu,x,y,z,c])},slab=(u0,u1,y0,h)=>{const[a,b]=at(u0,-.8),[c,d]=at(u1,.8);solidBox(Math.min(a,c),Math.max(a,c),Math.min(b,d),Math.max(b,d),y0,h)};
  slab(-p.len/2,p.len/2,BOT,-D);bx(0,(BOT-D)/2,0,p.len,-D-BOT,1.6,p.tunnel?0x6a5238:0x9a7448);
  const n=p.tunnel?7:4,rise=D/n,run=p.tunnel?.5:.45;[-1,1].forEach((end,ei)=>{if(!p.st[ei])return;for(let k=1;k<n;k++){const a=end*(p.len/2-(n-k)*run),b=end*(p.len/2-(n-k-1)*run),h=-D+rise*k;slab(Math.min(a,b),Math.max(a,b),BOT,h);bx((a+b)/2,(BOT+h)/2,0,run,h-BOT,1.56,0x9a6c40)}});
  for(const v of[-.78,.78]){for(let u=-p.len/2+1;u<p.len/2;u+=1.6)bx(u,-D/2,v,.16,D,.06,0x5a3d22);bx(0,-D*.45,v,p.len-.2,.14,.035,0x6e4c2a)}
  if(p.tunnel){const h0=p.st[0]?p.len/2-n*run+.1:p.len/2,h1=p.st[1]?p.len/2-n*run+.1:p.len/2;slab(-h0,h1,-.4,0);bx((h1-h0)/2,-.205,0,h0+h1,.41,1.6,SAND);for(let u=-h0+.1;u<h1;u+=2.2){bx(u,-.46,0,.2,.14,1.56,0x4a3018);for(const v of[-.7,.7])bx(u,-1.6,v,.18,2.4,.14,0x4a3018)}
   [[-1,h0,0],[1,h1,1]].forEach(([end,half,ei])=>{if(!p.st[ei])return;for(const v of[-.95,.95])bx(end*half,.55,v,.25,1.1,.25,0x5a3d22);bx(end*half,1.12,0,.3,.18,2.2,0x5a3d22)})}
  else for(let u=-p.len/2+1.2;u<p.len/2-1;u+=.75)for(const v of[-1.02,1.02])if((Math.abs(u*7+v*3)|0)%5){const[x,z]=at(u,v);L.push(['d',.26,x,.07,z,0xc2a572,p.ax==='x'?1.35:.8,.55,p.ax==='x'?.8:1.35])}}
 const m=merged(L);scene.add(m)})();
let nextWall=0;function piece(x,z,w,h,d,c,style,y0=0){return wall(x,z,w,h,d,c,nextWall++,style,y0)}
if(!CM)for(const sx of[-1,1])for(const sz of[-1,1]){wall(sx*67,sz*67,6,9,6,PLASTER[1],undefined,'adobe');deco([['b',6.5,.4,6.5,0,9.1,0,STONE],...[-2.4,0,2.4].flatMap(u=>[['b',1,.8,.5,u,9.6,3,STONE],['b',1,.8,.5,u,9.6,-3,STONE],['b',.5,.8,1,3,9.6,u,STONE],['b',.5,.8,1,-3,9.6,u,STONE]]),['c',.06,2,0,10.3,0,DARKW,0],['b',1.2,.7,.05,.6,11,0,0xb83a2e]],sx*67,0,sz*67)}
const FH=3.2,doorList=(bid,x,z,y,ax,s)=>doors.push({bid,x,z,y,ax,s,open:false});
// Casa accesible: muros por tramos (rompibles), puertas, ventanas, escalera exterior hasta el techo
function building(cx,cz,w,d,floors,side,tone){const c=PLASTER[tone%PLASTER.length],xs=w/2,zs=d/2,landing=Math.min(cz+zs-1.2,cz-zs+4+1);
 const shell=[],landZ=cz-zs+5;
 for(let f=0;f<floors;f++){const y0=f*FH,top=y0+3;
  for(const edge of['n','s','e','w']){const along=edge==='n'||edge==='s',len=along?w:d,sgn=edge==='s'||edge==='e'?1:-1,n=len/2;
   const doorI=f===0?(edge==='n'||edge==='s'?Math.floor(n/2):-1):-1;
   for(let i=0;i<n;i++){const u=-len/2+1+i*2,x=along?cx+u:cx+sgn*xs,z=along?cz+sgn*zs:cz+u,ww=along?2:.4,dd=along?.4:2;
    const stairDoor=(f===1&&!along&&sgn===side&&Math.abs(z-landZ)<=1)||(floors>=3&&f===2&&!along&&sgn===side&&Math.abs(z-(cz-zs+11))<=1);   // edificios de 3 pisos: 2.ª puerta en el 2.º descanso
    if(i===doorI||stairDoor){const o=piece(x,z,along?1.9:.2,y0+2.45,along?.2:1.9,c,'puerta',y0);doorList(o.bid,x,z,y0+1.225,along?'x':'z',stairDoor?-sgn:sgn);piece(x,z,ww,top,dd,c,'adobe',y0+2.45);
     shell.push(along?['b',.14,2.5,.55,x-1.02,y0+1.25,z,DARKW]:['b',.55,2.5,.14,x,y0+1.25,z-1.02,DARKW],along?['b',.14,2.5,.55,x+1.02,y0+1.25,z,DARKW]:['b',.55,2.5,.14,x,y0+1.25,z+1.02,DARKW]);
     if(f===0)shell.push(['b',2.6,.08,1.2,x,y0+2.75,z+sgn*.8,[0x3f6fae,0xb83a2e,0x4a8a52][tone%3],sgn*.25],['c',.05,.9,x-1.2,y0+2.35,z+sgn*.75,DARKW,sgn*1.0],['c',.05,.9,x+1.2,y0+2.35,z+sgn*.75,DARKW,sgn*1.0]);continue}
    const blockedByStair=!along&&sgn===side&&z-cz<(floors>=2?-zs+11.8:-zs+6.5);
    if(i%2===1&&!blockedByStair){piece(x,z,ww,y0+1.05,dd,c,'adobe',y0);piece(x,z,ww,top,dd,c,'adobe',y0+2.35);
     shell.push(along?['b',2.05,.1,.62,x,y0+1.08,z,DARKW]:['b',.62,.1,2.05,x,y0+1.08,z,DARKW],along?['b',2.05,.14,.55,x,y0+2.32,z,DARKW]:['b',.55,.14,2.05,x,y0+2.32,z,DARKW]);
     for(const t of[-.95,.95])shell.push(along?['b',.12,1.3,.5,x+t,y0+1.7,z,DARKW]:['b',.5,1.3,.12,x,y0+1.7,z+t,DARKW])}
    else piece(x,z,ww,top,dd,c,'adobe',y0)}}
  // techo o piso de arriba
  wall(cx,cz,w+.4,y0+FH,d+.4,shade(c,.93),undefined,'piso',y0+3);
  shell.push(['b',w+.7,.14,.18,cx,y0+3.1,cz-zs-.25,shade(c,1.1)],['b',w+.7,.14,.18,cx,y0+3.1,cz+zs+.25,shade(c,1.1)],['b',.18,.14,d+.7,cx-xs-.25,y0+3.1,cz,shade(c,1.1)],['b',.18,.14,d+.7,cx+xs+.25,y0+3.1,cz,shade(c,1.1)])}
 for(const sx of[-1,1])for(const sz of[-1,1])wall(cx+sx*xs,cz+sz*zs,.6,floors*FH-.2,.6,shade(c,1.07),undefined,'adobe');
 // escalera: peldaños de 0.4 m
 const R=floors*FH,ex=cx+side*(xs+1);let z=cz-zs,y=0;
 const step=(len,top)=>{wall(ex,z+len/2,1.5,top,len,shade(c,.84),undefined,'escalon');z+=len};
 for(let k=0;k<8;k++){y+=.4;step(.5,y)}
 const landStart=z;step(2,y);
 if(floors>=2){for(let k=0;k<8;k++){y+=.4;step(.5,y)}step(1.6,y)}
 wall(ex,z+.12,1.5,R+.75,.24,shade(c,1.03),undefined,'adobe',R);
 const gapA=floors>=2?cz-zs+10:landStart,gapB=floors>=2?cz-zs+11.6:landStart+2;
 // pretil del techo, con hueco donde llega la escalera
 const par=(x,z,w,d)=>wall(x,z,w,R+.75,d,shade(c,1.03),undefined,'adobe',R);
 par(cx,cz-zs,w+.4,.3);par(cx,cz+zs,w+.4,.3);par(cx-side*xs,cz,.3,d);
 const a=cz-zs,b=cz+zs;if(gapA-a>.2)par(cx+side*xs,(a+gapA)/2,.3,gapA-a);if(b-gapB>.2)par(cx+side*xs,(gapB+b)/2,.3,b-gapB);
 for(let k=-xs+1;k<xs;k+=1.8)for(const sz of[-1,1])shell.push(['c',.12,.5,cx+k,R-.45,cz+sz*(zs+.35),DARKW]);
 shell.push(['b',w,.03,d,cx,.03,cz,0x9a6c48]);
 for(let k=0;k<5;k++)shell.push(['b',1.1,.03,1.1,cx-xs+1.2+rnd()*(w-2.4),.05,cz-zs+1.2+rnd()*(d-2.4),shade(0xa8764e,.85+rnd()*.3)]);
 deco(shell);
 piece(cx-side*(xs-1.1),cz+zs-1.1,1.2,.9,1.2,0,'madera');if(floors===2)wall(cx-side*(xs-1.1),cz-zs+1.1,1.2,FH+.9,1.2,0,nextWall++,'madera',FH)}
function palm(x,z,k=1){wall(x,z,.5,4*k,.5,0,undefined,'nada');const L=[];let px=0;const lean=(rnd()-.5)*.14;for(let i=0;i<5;i++){L.push(['c',.22-i*.022,1.06*k,px,(.5+i)*k,0,shade(0x8a5c34,.85+(i%2)*.25),0,-lean]);px+=lean*k}
 const top=5.1*k;for(let i=0;i<6;i++){const an=i*Math.PI/3+rnd()*.3;for(let j=0;j<3;j++){const r=(.4+j*.75)*k;L.push(['b',.85*k,.05,(.9-j*.2)*k,px+Math.cos(an)*r,top+.35-j*j*.14*k,Math.sin(an)*r,shade(0x62a83c,.8+rnd()*.35),0,-an,-.12-j*.28])}}
 L.push(['d',.22,px+.15,top-.1,.1,0x6a4420],['d',.2,px-.15,top-.15,-.1,0x7a5226]);deco(L,x,0,z)}
function crate(x,z,k=1.4){piece(x,z,k,k*.85,k,0,'madera')}
function stall(x,z,col){piece(x,z,2.6,1,1,0,'madera');const L=[];for(const sx of[-1.4,1.4])for(const sz of[-.9,.9])L.push(['c',.07,2.5,sx,1.25,sz,DARKW,0]);for(let i=0;i<6;i++)L.push(['b',.52,.07,2.2,-1.3+i*.52,2.55,0,i%2?0xeee4d0:col,.12]);for(let i=0;i<9;i++)L.push(['d',.12,-1+i*.25,1.1,(rnd()-.5)*.6,[0xd9472e,0xe0a030,0x6aa83c][i%3]]);deco(L,x,0,z)}
function jars(x,z){wall(x,z,1.2,.9,1.2,0,undefined,'nada');const L=[];for(const[u,v,k]of[[0,0,1],[.5,.35,.7],[-.45,.3,.8],[.1,-.5,.6]])L.push(['d',.34*k,u,.34*k,v,shade(0xb5663a,.85+rnd()*.3),1,1.2,1],['c',.13*k,.2*k,u,.76*k,v,0x8a4a28,0]);deco(L,x,0,z)}
function bags(x,z,w,d){piece(x,z,w,1.1,d,0,'sacos')}
function fountain(x,z){wall(x,z,1.4,2.2,1.4,0,undefined,'nada');for(const[u,v,w,d]of[[0,2.5,5.4,.5],[0,-2.5,5.4,.5],[2.5,0,.5,4.5],[-2.5,0,.5,4.5]])wall(x+u,z+v,w,.6,d,STONE,undefined,'escalon');deco([['b',4.6,.2,4.6,0,.28,0,0x58b8d8],['c',.55,1.8,0,.9,0,STONE,0],['c',1.1,.2,0,1.8,0,shade(STONE,1.15),0],['d',.38,0,2.15,0,0x9adcf0,1,1.3,1]],x,0,z);deco([...Array(60)].map(()=>['b',.9,.02,.9,(rnd()-.5)*12,.012,(rnd()-.5)*12,shade(0xc28c58,.85+rnd()*.3)]),x,0,z)}
// medio mapa; la otra mitad es su reflejo para que sea justo
// [x, z, ancho, fondo, pisos, lado de la escalera, tono]
const HOUSES=[[-56,18,10,12,2,1,0],[-27,15,10,12,2,-1,1],[-12,25,8,8,1,1,2],[13,16,10,12,2,1,3],[27,29,8,8,1,-1,0],[56,17,10,12,2,-1,2],[-42,36,10,8,1,1,3],[-19,45,12,12,2,-1,0],[6,40,8,10,1,1,1],[31,48,10,12,2,1,2],[53,43,8,8,1,-1,1],[-52,52,8,8,1,1,2]];
const houses=[];
function house(x,z,w,d,f,side,t){const first=walls.length,before=new Set(scene.children);building(x,z,w,d,f,side,t);
 const mine=walls.slice(first),owned=new Set(mine.map(o=>o.m)),extra=scene.children.filter(m=>!before.has(m)&&!owned.has(m)&&m.material===MAT);
 for(const o of mine)if(o.bid===undefined){o.bid=nextWall++;o.hard=true;solid.set(o.bid,o)}
 const h={x,z,w,d,fallen:false,deco:{m:extra[0]},ids:mine.map(o=>o.bid),base:mine.filter(o=>!o.hard&&o.y0<1&&o.h>1.5&&Math.abs(o.x-x)<=w/2+.1).map(o=>o.bid)};for(const o of mine)o.house=h;houses.push(h)}
if(!CM)for(const[x,z,w,d,f,side,t]of HOUSES){house(x,z,w,d,f,side,t);house(-x,-z,w,d,f,-side,t+1)}
if(!CM)fountain(0,0);
if(!CM)for(const s of[1,-1]){stall(-45*s,5*s,0xb83a2e);stall(-36*s,-6*s,0x3f6fae);stall(-33*s,4*s,0x4a8a52);
 for(const[x,z]of[[-43,-5],[-41.5,-4.6],[-47,-2],[-9,9],[-7.4,9.2],[22,8],[44,30],[43,31.6],[-6,56],[22,55],[-60,33],[62,-2]])crate(x*s,z*s,1.2+rnd()*.5);
 for(const[x,z]of[[-8,-11],[20,-4],[-18,3],[48,6],[-2,22],[10,56]]){bags(x*s,z*s,2.8,.7);bags((x+1.75)*s,(z+1.1)*s,.7,2.4)}
 for(const[x,z]of[[-5,14],[34,12],[-33,26],[46,52],[-62,6],[16,30],[-8,36],[60,32]])jars(x*s,z*s);
 for(const[x,z,k]of[[-6,-7,1],[8,8,.9],[-34,-12,1.1],[-64,24,1],[-64,40,.85],[-36,50,1],[-4,48,.9],[19,38,1.05],[42,18,1],[64,28,.95],[66,48,1],[-28,61,.9],[17,63,1],[44,63,.85],[-62,-14,1],[22,-18,.9],[-20,32,.9],[65,8,1.1]])palm(x*s,z*s,k);
 deco([['b',3,.1,3,0,.05,0,0xa8764e],['c',1,1,0,.5,0,STONE,0],['c',.8,.15,0,1.02,0,0x3a8ab0,0],['c',.07,2.2,-1,1.1,0,DARKW,0],['c',.07,2.2,1,1.1,0,DARKW,0],['b',2.4,.12,.5,0,2.25,0,WOOD]],47*s,0,-4*s);wall(47*s,-4*s,2,1.05,2,0,undefined,'nada')}
if(!CM){const pebbles=[];for(let k=0;k<1500;k++){const x=(rnd()-.5)*2*WH,z=(rnd()-.5)*2*WH;if(pits.some(p=>x>p.x0-1.6&&x<p.x1+1.6&&z>p.z0-1.6&&z<p.z1+1.6)){rnd();rnd();continue}pebbles.push(k%4?['d',.05+rnd()*.12,x,.02,z,shade(0xbd9058,.8+rnd()*.4),1.3,.6,1.3,rnd()*3]:['b',.8+rnd()*2,.012,.8+rnd()*2,x,.006+rnd()*.004,z,shade(SAND,.92+rnd()*.14),0,rnd()*3])}deco(pebbles,0,0,0,2);}
