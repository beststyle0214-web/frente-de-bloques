(function batch(){if(EDIT3D)return;const doorMesh=new Set(doors.map(d=>solid.get(d.bid).m)),owner=new Map([...walls.map(w=>[w.m,w]),...houses.map(h=>[h.deco.m,h.deco])]),groups=new Map();
 for(const m of[...scene.children]){if(!m.isMesh||m.material!==MAT||doorMesh.has(m)||owner.has(m)||m.geometry.index)continue;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox;if(bb.max.x-bb.min.x<30&&bb.max.z-bb.min.z<30)continue;
  const p=m.geometry.attributes.position.array,nn=m.geometry.attributes.normal.array,cc=m.geometry.attributes.color.array,parts=new Map(),q=m.position;
  for(let i=0;i<p.length;i+=9){const cx=q.x+(p[i]+p[i+3]+p[i+6])/3,cz=q.z+(p[i+2]+p[i+5]+p[i+8])/3,k=Math.floor((cx+72)/24)+','+Math.floor((cz+72)/24);let e=parts.get(k);if(!e)parts.set(k,e={p:[],n:[],c:[]});for(let j=0;j<9;j++){e.p.push(p[i+j]+(j%3===0?q.x:j%3===1?q.y:q.z));e.n.push(nn[i+j]);e.c.push(cc[i+j])}}
  for(const e of parts.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(e.n,3));g.setAttribute('color',new T.Float32BufferAttribute(e.c,3));g.setAttribute('tx',new T.BufferAttribute(new Float32Array(e.p.length/3).fill(1),1));const nm=new T.Mesh(g,MAT);if(m.userData.dc)nm.userData.dc=m.userData.dc;scene.add(nm)}
  scene.remove(m);m.geometry.dispose()}
 for(const m of[...scene.children]){if(!m.isMesh||m.material!==MAT||doorMesh.has(m))continue;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,cx=m.position.x+(bb.min.x+bb.max.x)/2,cz=m.position.z+(bb.min.z+bb.max.z)/2,k=Math.floor((cx+72)/24)+','+Math.floor((cz+72)/24)+'|'+(m.userData.dc||0);(groups.get(k)||groups.set(k,[]).get(k)).push(m)}
 // quita las caras que miran hacia abajo y están pegadas al suelo: nadie las ve (ahorra triángulos)
 const FL=new Map();let quitadas=0;
 const filtra=m=>{let r=FL.get(m);if(r)return r;const a=m.geometry.attributes,p=a.position.array,n=a.normal.array,c=a.color.array,P=[],N=[],C=[],y=m.position.y;
  for(let i=0;i<p.length;i+=9){if(n[i+1]<-.9&&Math.max(p[i+1],p[i+4],p[i+7])+y<=.03){quitadas++;continue}for(let j=0;j<9;j++){P.push(p[i+j]);N.push(n[i+j]);C.push(c[i+j])}}
  r={p:Float32Array.from(P),n:Float32Array.from(N),c:Float32Array.from(C)};FL.set(m,r);return r};
 window.BATCH_QUITADAS=()=>quitadas;
 for(const [k,list] of groups){const total=list.reduce((n,m)=>n+filtra(m).p.length,0),P=new Float32Array(total),Nn=new Float32Array(total),C=new Float32Array(total),g=new T.BufferGeometry(),TX=new Float32Array(total/3);let at=0;
  for(const m of list){const F=filtra(m),p=F.p,o=owner.get(m),q=m.position;{if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,big=Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)>=16,st=o&&o.style;TX.fill(((st==='adobe'||st==='piso'||st==='escalon'||st==='madera'||st==='puerta')||(!o&&big))?1:0,at/3,(at+p.length)/3)}for(let i=0;i<p.length;i+=3){P[at+i]=p[i]+q.x;P[at+i+1]=p[i+1]+q.y;P[at+i+2]=p[i+2]+q.z}Nn.set(F.n,at);C.set(F.c,at);if(o)o.part={g,at,len:p.length};at+=p.length;scene.remove(m);m.geometry.dispose()}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Nn,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('tx',new T.BufferAttribute(TX,1));g.computeBoundingSphere();const nm=new T.Mesh(g,MAT),dk=+k.split('|')[1];if(dk){nm.userData.dc=dk;DECOR.push(nm)}scene.add(nm)}})();
function show(o,on){const p=o.part;if(!p){if(on)scene.add(o.m);else scene.remove(o.m);return}const a=p.g.attributes.position;if(on){if(p.backup)a.array.set(p.backup,p.at)}else{if(!p.backup)p.backup=a.array.slice(p.at,p.at+p.len);a.array.fill(0,p.at,p.at+p.len)}a.needsUpdate=true}
function placeDoor(d){const o=solid.get(d.bid),i=d.open;if(d.ax==='x'){o.m.rotation.y=i?Math.PI/2:0;o.m.position.set(i?d.x-.86:d.x,d.y,i?d.z+d.s*.95:d.z)}else{o.m.rotation.y=i?Math.PI/2:0;o.m.position.set(i?d.x+d.s*.95:d.x,d.y,i?d.z-.86:d.z)}}
function setDoor(d,open){const o=solid.get(d.bid);if(d.open===open||broken.has(d.bid))return;d.open=open;const k=walls.indexOf(o);if(open){if(k>=0)walls.splice(k,1)}else if(k<0)walls.push(o);placeDoor(d)}
function roofs(){}
const colors=[0x2f62c9,0xc9462f];
// Soldados de pocos polígonos: uniforme arena (equipo azul) o gris oscuro (equipo rojo)
const KIT=[{cloth:0xa98c62,cloth2:0x98794f,vest:0x8a6f48,pouch:0x7a613e,gear:0x4d3f2b,boot:0x9a7a52,helm:0xb3976b},{cloth:0x45484d,cloth2:0x383b40,vest:0x2b2d31,pouch:0x3a3d42,gear:0x17181a,boot:0x55585e,helm:0x383b41}];
const SKIN=[0xe2b494,0xc68e68,0x9a6a48,0xeec4a6],HAIR=[0x4a2f1c,0x1d1815,0x7a5530];
// cabeza por clase
const LOOK=[{hat:'gorra',mask:1,radio:1},{hat:'casco',mask:1},{hat:'casco',glass:1},{hat:'pelo',beard:1,glass:1},{hat:'casco',glass:1,radio:1},{hat:'capucha',nvg:1,mask:1}];
// cambios de ropa por clase: pantalón verde oliva en Apoyo, camisa más oscura en Ingeniero
const WEAR=[[{},{},{},{legs:0x6f7440,cloth:0x7d7f78},{},{legs:0x6d6a48}],[{},{},{},{legs:0x555a38,cloth:0x24262a},{legs:0x2c2e32},{legs:0x3f4232}]];
function soldier(team,w=0,a={},k=1,variant=0){const g=new T.Group();g.rotation.order='YXZ';const K={...KIT[team],...WEAR[team][k]},tc=colors[team],look=LOOK[k]||LOOK[1],skin=SKIN[(variant+k)%4],hair=HAIR[(variant+k)%3],black=0x141517,metal=0x8d9096;
 const add=(list,name,y=0)=>{const m=merged(list);if(name)m.name=name;m.position.y=y;g.add(m);return m};
 const limb=(r1,r2,a,b,c)=>['s',r1,r2,a,b,c],ball=(r,x,y,z,c,sx=1,sy=1,sz=1)=>['d',r,x,y,z,c,sx,sy,sz];
 // torso y brazos
 const B=[limb(.2,.25,[0,.94,0],[0,1.2,0],K.cloth),limb(.25,.27,[0,1.2,0],[0,1.45,0],K.cloth),limb(.27,.1,[0,1.45,0],[0,1.57,0],K.cloth),
  ['c',.075,.1,0,1.57,0,look.mask?K.cloth2:skin,0],
  ['b',.42,.4,.14,0,1.26,-.17,K.vest],['b',.4,.42,.12,0,1.27,.18,K.vest],['b',.3,.13,.05,0,1.37,-.255,K.pouch],['b',.1,.2,.5,-.22,1.18,0,K.vest],['b',.1,.2,.5,.22,1.18,0,K.vest],
  ['b',.09,.06,.42,-.15,1.5,0,K.pouch],['b',.09,.06,.42,.15,1.5,0,K.pouch],['b',.08,.1,.06,-.15,1.46,-.23,K.gear],
  ['b',.5,.09,.38,0,.99,0,K.gear],['b',.09,.07,.03,0,.99,-.2,metal],['b',.15,.15,.11,-.24,.97,.14,K.pouch],['b',.12,.18,.09,.25,.95,.13,K.pouch]];
 for(const x of[-.15,-.05,.05,.15])B.push(['b',.088,.17,.08,x,1.14,-.27,K.pouch],['b',.092,.04,.09,x,1.225,-.272,K.gear],['b',.055,.05,.035,x,1.25,-.265,black]);
 if(k===3)for(let i=0;i<7;i++)B.push(['c',.016,.08,-.2+i*.032,1.4-i*.035,-.285,0xc9a23c,0,.7],['c',.016,.08,.04+i*.032,1.19+i*.035,-.285,0xc9a23c,0,-.7]);
 // brazos: hombro → codo → mano sobre el arma
 const sleeve=k===3||k===4?skin:K.cloth;
 for(const[s,e,h]of[[[.27,1.45,0],[.38,1.17,.02],[.14,1.1,-.22]],[[-.27,1.45,0],[-.27,1.18,-.27],[.06,1.16,-.58]]]){const m=[(e[0]+h[0])/2,(e[1]+h[1])/2,(e[2]+h[2])/2];
  B.push(ball(.092,s[0],s[1]-.01,s[2],K.cloth),limb(.09,.075,s,e,K.cloth),ball(.08,e[0],e[1],e[2],sleeve),limb(.074,.052,e,h,sleeve),limb(.062,.058,m,[h[0]*.7+m[0]*.3,h[1]*.7+m[1]*.3,h[2]*.7+m[2]*.3],k===2?0xe8e4da:sleeve),ball(.062,h[0],h[1],h[2],black,1,.9,1.15),['b',.13,.09,.13,s[0]*1.12,s[1]-.08,s[2],tc,0,0,s[0]>0?.35:-.35])}
 if(k===2)B.push(['b',.32,.34,.17,0,1.28,.32,0xe8e4da],['b',.2,.065,.02,0,1.29,.415,0xcc2b22],['b',.065,.2,.02,0,1.29,.415,0xcc2b22],['b',.1,.035,.02,.12,1.42,-.256,0xffffff],['b',.035,.1,.02,.12,1.42,-.256,0xcc2b22]);
 else if(k===3)B.push(['b',.4,.4,.2,0,1.24,.33,K.pouch],['b',.2,.16,.14,0,.98,.32,0x4a5538]);
 else if(k===4)B.push(['b',.38,.44,.2,0,1.27,.33,K.cloth2],['c',.07,.46,0,1.53,.34,0x6a6f58,0,Math.PI/2],['c',.022,.5,.2,1.45,.38,metal,0]);
 else if(k===0)B.push(['b',.3,.36,.15,0,1.27,.31,K.pouch],['c',.012,.62,.11,1.75,.36,black,0,-.12],['b',.09,.14,.06,.13,1.42,.34,black]);
 else if(k===5){B.push(['b',.24,.3,.13,0,1.22,.3,K.cloth2]);for(let i=0;i<14;i++)B.push(['b',.07,.16,.03,Math.sin(i*2.4)*.2,1.1+(i%5)*.1,.25+(i%3)*.05,i%2?0x6f6a45:K.cloth2,.3,0,i])}
 else B.push(['b',.34,.34,.14,0,1.26,.3,K.pouch],['c',.045,.16,-.1,1.18,.4,0x4a5538,0],['c',.045,.16,.1,1.18,.4,0x4a5538,0]);
 const body=merged(B);body.name='cuerpo';
 // cabeza
 const H=[ball(.158,0,1.755,0,skin,.95,1.12,1),['b',.2,.1,.14,0,1.665,-.055,skin],['b',.035,.065,.045,0,1.735,-.163,skin,-.2],
  ['b',.065,.018,.02,-.062,1.795,-.146,hair,0,0,.08],['b',.065,.018,.02,.062,1.795,-.146,hair,0,0,-.08],['b',.032,.018,.012,-.058,1.765,-.15,black],['b',.032,.018,.012,.058,1.765,-.15,black],
  ['b',.03,.075,.05,-.152,1.745,.01,skin],['b',.03,.075,.05,.152,1.745,.01,skin]];
 if(look.mask)H.push(ball(.135,0,1.675,-.02,K.cloth2,1.05,.72,1.08),['b',.19,.085,.05,0,1.69,-.135,K.cloth2,.12]);
 else H.push(['b',.07,.016,.015,0,1.682,-.13,0x8a4a40]);
 if(look.beard)H.push(ball(.105,0,1.645,-.065,hair,1.18,.7,.85),['b',.13,.028,.03,0,1.7,-.14,hair]);
 if(look.glass)H.push(['b',.098,.045,.018,-.063,1.767,-.168,0x1a2630],['b',.098,.045,.018,.063,1.767,-.168,0x1a2630],['b',.04,.012,.012,0,1.778,-.168,black],['b',.012,.014,.17,-.16,1.775,-.08,black],['b',.012,.014,.17,.16,1.775,-.08,black]);
 if(look.hat==='casco'){H.push(ball(.19,0,1.865,.015,K.helm,1,.72,1.08),['b',.35,.075,.37,0,1.855,.015,K.helm],['b',.37,.03,.39,0,1.825,.015,tc],['b',.08,.07,.03,0,1.9,-.185,black],['b',.014,.17,.014,-.15,1.7,-.04,K.gear,-.35],['b',.014,.17,.014,.15,1.7,-.04,K.gear,-.35]);for(const s of[-1,1])H.push(['b',.06,.12,.1,s*.18,1.755,.02,K.gear],['b',.022,.04,.2,s*.19,1.86,0,black])}
 else if(look.hat==='gorra')H.push(ball(.165,0,1.855,.01,K.helm,1,.62,1.03),['b',.2,.028,.15,0,1.85,-.19,K.helm,.1],['b',.31,.03,.31,0,1.845,.01,tc]);
 else if(look.hat==='pelo')H.push(ball(.162,0,1.855,.025,hair,1,.62,1.02),['b',.27,.07,.1,0,1.9,-.08,hair,-.25],['b',.31,.1,.12,0,1.8,.1,hair],['b',.33,.035,.33,0,1.845,.01,tc]);
 else{H.push(ball(.2,0,1.82,.05,K.cloth2,1,.95,1),['b',.36,.05,.1,0,1.9,-.13,K.cloth2,.25],['b',.2,.025,.02,0,1.915,-.185,tc]);for(let i=0;i<10;i++)H.push(['b',.06,.13,.025,Math.sin(i*1.9)*.19,1.78+(i%4)*.05,.07+Math.cos(i*1.9)*.1,0x6f6a45,.4,i,i])}
 if(look.nvg)H.push(['b',.07,.06,.05,0,1.95,-.17,black],['c',.032,.12,-.045,2.01,-.19,0x23262a],['c',.032,.12,.045,2.01,-.19,0x23262a],['c',.026,.012,-.045,2.01,-.255,0x58e07a],['c',.026,.012,.045,2.01,-.255,0x58e07a]);
 if(look.radio)H.push(['b',.055,.12,.1,-.19,1.75,.01,black],['b',.055,.12,.1,.19,1.75,.01,black],['b',.01,.01,.16,-.17,1.69,-.07,black,.15,-.5],['b',.035,.025,.025,-.11,1.675,-.15,black]);
 const head=merged(H);head.name='cabeza';
 // piernas de pie (se mueven al caminar) y piernas de rodilla (al agacharse)
 const pant=K.legs||K.cloth,leg=(s,hip,knee,ankle,toe)=>[ball(.118,hip[0],hip[1],hip[2],pant),limb(.128,.088,hip,knee,pant),ball(.092,knee[0],knee[1],knee[2],pant),limb(.09,.07,knee,ankle,pant),
  ['b',.13,.15,.06,knee[0],knee[1],knee[2]-.082,K.gear],limb(.082,.085,[ankle[0],ankle[1]+.08,ankle[2]],[ankle[0],ankle[1]-.04,ankle[2]],K.boot),['b',.15,.1,.27,toe[0],toe[1],toe[2],K.boot],['b',.16,.035,.29,toe[0],toe[1]-.06,toe[2],black],
  ['b',.15,.17,.09,(hip[0]+knee[0])/2+s*.085,(hip[1]+knee[1])/2,(hip[2]+knee[2])/2,K.pouch],['b',.19,.025,.19,(knee[0]+ankle[0])/2,(knee[1]+ankle[1])/2,(knee[2]+ankle[2])/2,K.gear]];
 const legs=[-1,1].map(s=>{const knee=[s*.15,-.43,-.015],L=leg(s,[s*.12,0,0],knee,[s*.16,-.82,.01],[s*.16,-.87,-.05]),thigh=[L[0],L[1],L[8]],shin=[...L.slice(2,8),L[9]];if(s===1)thigh.push(['b',.09,.19,.13,.255,-.2,0,black],['b',.05,.09,.07,.265,-.07,.01,0x25272b,.2]);return{x:s*.12,knee,thigh:merged(thigh),shin:merged(shin)}});
 const gun=gunModel(w,a);gun.position.set(.1,1.21,-.34);gun.name='arma';
 g.userData={w:w+JSON.stringify(a),team,k,v:variant,gunMesh:gun,gunZ:-.34};skeleton(g,{body,head,gun,legs});shadowOne(g);scene.add(g);return g}
function rearm(m,w,a){if(m.userData.w===w+JSON.stringify(a))return;const old=m.getObjectByName('arma'),holder=old.parent;holder.remove(old);old.geometry&&old.geometry.dispose();const g=gunModel(w,a);g.position.copy(old.position);g.rotation.copy(old.rotation);g.name='arma';holder.add(g);m.userData.gunMesh=g;shadowOne(m);m.userData.w=w+JSON.stringify(a)}
function dropSoldier(m){scene.remove(m);m.traverse(c=>c.geometry?.dispose())}
const guns=WEAPONS.map((w,i)=>gunStats(i));
MELEE.forEach((m,i)=>guns[100+i]={...m,melee:true,quiet:true,mag:1,mob:1.12,ads:.2,zoom:70,hip:0,spread:0,kick:0,prone:1,rl:0});
const classes=[{n:'Líder',g:0,v:3,d:'Tu equipo puede reaparecer a tu lado.'},{n:'Asalto',g:0,v:3,d:'Más cargadores para el combate.',res:6},{n:'Médico',g:2,v:8,d:'Mantén ACCIÓN para curar o reanimar rápido.'},{n:'Apoyo',g:3,v:3,d:'ACCIÓN deja una caja de munición.'},{n:'Ingeniero',g:2,v:3,d:'4 granadas potentes. ACCIÓN levanta una barricada.'},{n:'Explorador',g:1,v:3,d:'Rifle de precisión.'}];
let cls=1,next=1,bands=3,reserve=0,down=0,downMax=20,hold=0,holding=false,cd=0;const boxes=[];
function fill(){const c=classes[cls];reserve=guns[mainW||gi].mag*(c.res||4)}
let mainW=0,sideW=PISTOLS[0],myLoad={};
function pick(i){next=i;S.cls=i;save();document.querySelectorAll('.clases button').forEach((b,k)=>b.classList.toggle('on',k%classes.length===i));const d=$('desc');if(d)d.textContent=classes[i].d}
for(const el of document.querySelectorAll('.clases'))classes.forEach((c,i)=>{const b=document.createElement('button');b.textContent=c.n;b.onclick=()=>pick(i);el.append(b)});
const gunMesh=new T.Group();gunMesh.position.set(.2,-.2,-.5);cam.add(gunMesh);scene.add(cam);let view=null;
const sun=new T.DirectionalLight(0xffe2b8,.65);sun.position.set(45,60,25);scene.add(sun);
scene.add(sun.target);Object.assign(sun.shadow.camera,{left:-75,right:75,top:75,bottom:-75,near:1,far:240});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
function sunFollow(){if(!ren.shadowMap.enabled)return;const x=Math.round(pos.x/8)*8,z=Math.round(pos.z/8)*8;sun.target.position.set(x,0,z);sun.position.set(x+45,60,z+25);sun.target.updateMatrixWorld()}
function shadows(on){ren.shadowMap.enabled=on;sun.castShadow=on;scene.traverse(o=>{if(o.isSkinnedMesh)o.castShadow=on;if(o.isMesh&&o.material===MAT){o.castShadow=on&&o.userData.dc!==2;o.receiveShadow=on}});MAT.needsUpdate=true}
function setViewGun(){if(view){gunMesh.remove(view);view.geometry&&view.geometry.dispose()}view=gunModel(gi,gi===mainW?myLoad:{},true);gunMesh.add(view);flash.position.set(0,.018,view.userData.muzzle-.04);gunMesh.rotation.set(0,0,0)}
let id=0,team=0,online=false,hp=100,gi=0,ammo=30,cool=0,reload=0,yaw=0,pitch=0,vy=0,py=0,playing=false,firing=false;
const pos=new T.Vector3(),score=[0,0],others=new Map(),bots=[];
let turning=false;
let isHost=false,phase='menu',winner=0,botN=1,fillT=0,pointT=0,myName='',pref='';const people=new Map();
const zones=(CM?CM.zz.map(([x,z],k)=>['ABC'[k],x,z]):[['A',-92,0],['B',0,0],['C',92,0]]).map(([n,x,z])=>{const gy=CM?cmHeight(x,z):0,off=CM?0:(x?0:2.6),m=new T.Mesh(new T.RingGeometry(6.6,7,40),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,gy+.03,z);scene.add(m);const pole=box(.15,7,.15,0xdddddd,x+off,gy+3.5,z+off);const flag=box(1.4,.8,.1,0xffffff,x+(x?.75:3.35)-(CM?2.6:0),gy+6.5,z+off);return{n,x,z,y:gy,p:0,o:-1,m,flag,pole}});
const showZones=v=>{for(const z of zones)z.m.visible=z.flag.visible=z.pole.visible=v&&mode!=='bandera'&&mode!=='equipos'&&(!HILL()||z===zones[1])};
function paint(){for(const z of zones){const c=z.o<0?0xffffff:colors[z.o];z.m.material.color.set(c);z.flag.material.color.set(c)}}
let meleeW=100;const clip={};
function respawn(at){if(playing&&phase==='juego'&&at!==undefined)loading('Reapareciendo',[()=>{}],null,'reaparecer');if(typeof dragging!=='undefined')dragging.clear();if(typeof firing!=='undefined')firing=false;document.querySelectorAll('.dispara').forEach(e=>e.classList.remove('dispara'));cls=next;const lo=loadout(cls);myLoad=lo.a;mainW=gi=lo.w;sideW=lo.p;meleeW=100+(MELEE[S.cos.melee]?S.cos.melee:0);if(isZ(team))mainW=sideW=meleeW=gi=100+(Math.random()*4|0);else guns[gi]=gunStats(gi,myLoad);for(const w of[mainW,sideW,meleeW])clip[w]=guns[w].mag;prone=duck=false;slide=0;vault=null;adsT=0;['tirar','agacha','deslizar'].forEach(i=>toggle(i,false));setViewGun();bands=classes[cls].v;nades=cls===4?4:2;fill();down=0;cd=0;holding=false;gearUp();$('caido').style.display='none';pos.copy(at||spawn(team));yaw=team?Math.PI:0;pitch=0;hp=isZ(team)?150:100;ammo=guns[gi].mag;reload=0;py=pos.y;vy=0;recDebt=0;resetFeel();unstick()}
// ---------- choques en 3D ----------
const STEP=.55;
// rejilla espacial: cada pared se guarda en las celdas de 6 m que toca (se reconstruye sola cuando cambia la lista)
const GC=6;let gridV=-1,wallV=0,grid=new Map(),stampN=0;
for(const k of['push','splice'])walls[k]=function(...a){wallV++;return Array.prototype[k].apply(this,a)};
const gkey=(i,j)=>(i+512)*1024+(j+512);
function buildGrid(){grid=new Map();for(const w of walls){const i0=Math.floor((w.x-w.w)/GC),i1=Math.floor((w.x+w.w)/GC),j0=Math.floor((w.z-w.d)/GC),j1=Math.floor((w.z+w.d)/GC);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=gkey(i,j);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(w)}}gridV=wallV}
const EMPTY=[];
function cellAt(i,j){if(gridV!==wallV)buildGrid();return grid.get(gkey(i,j))||EMPTY}
function blocked(x,z,y=0,H=1.7,step=STEP,r=.4){if(Math.abs(x)>WH-.6||Math.abs(z)>WH-.6)return true;const i0=Math.floor((x-r)/GC),i1=Math.floor((x+r)/GC),j0=Math.floor((z-r)/GC),j1=Math.floor((z+r)/GC);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const w of cellAt(i,j))if(w.h>y+step&&w.y0<y+H&&Math.abs(x-w.x)<w.w+r&&Math.abs(z-w.z)<w.d+r)return true;return false}
function move(p,dx,dz,y,H,step){if(!blocked(p.x+dx,p.z,y,H,step))p.x+=dx;if(!blocked(p.x,p.z+dz,y,H,step))p.z+=dz}
let EDGE=WH+1.2;
function floor(x,z,y,step=STEP,r=.34){let f=Math.abs(x)>EDGE||Math.abs(z)>EDGE?0:BOT;const i0=Math.floor((x-r)/GC),i1=Math.floor((x+r)/GC),j0=Math.floor((z-r)/GC),j1=Math.floor((z+r)/GC);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const w of cellAt(i,j)){const g0=w.h<.05&&w.h>=0,rr=g0?r*.3:r;if(w.h<=y+(g0?.08:step)&&w.h>f&&Math.abs(x-w.x)<w.w+rr&&Math.abs(z-w.z)<w.d+rr)f=w.h}return f}
function ceiling(x,z,y){let c=99;const i0=Math.floor((x-.3)/GC),i1=Math.floor((x+.3)/GC),j0=Math.floor((z-.3)/GC),j1=Math.floor((z+.3)/GC);
 for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++)for(const w of cellAt(i,j))if(w.y0>=y+.4&&w.y0<c&&Math.abs(x-w.x)<w.w+.3&&Math.abs(z-w.z)<w.d+.3)c=w.y0;return c}
// distancia hasta la primera pared en una línea (o Infinity): recorre solo las celdas que cruza el rayo
function wallDist(o,d,max){let best=Infinity;const ix=1/(d.x||1e-9),iy=1/(d.y||1e-9),iz=1/(d.z||1e-9);const st=++stampN;
 const test=w=>{if(w._s===st)return;w._s=st;let a=(w.x-w.w-o.x)*ix,b=(w.x+w.w-o.x)*ix,lo=Math.min(a,b),hi=Math.max(a,b);if(hi<0||lo>max||lo>best)return;
  a=(w.y0-o.y)*iy;b=(w.h-o.y)*iy;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return;
  a=(w.z-w.d-o.z)*iz;b=(w.z+w.d-o.z)*iz;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi||hi<0)return;if(lo<best&&lo<=max)best=Math.max(0,lo)};
 let i=Math.floor(o.x/GC),j=Math.floor(o.z/GC);const sx=d.x>0?1:-1,sz=d.z>0?1:-1,tdx=Math.abs(GC/(d.x||1e-9)),tdz=Math.abs(GC/(d.z||1e-9));
 let tx=d.x===0?1e9:((d.x>0?(i+1)*GC:i*GC)-o.x)/d.x,tz=d.z===0?1e9:((d.z>0?(j+1)*GC:j*GC)-o.z)/d.z;
 for(let n=0;n<200;n++){for(const w of cellAt(i,j))test(w);const t=Math.min(tx,tz);if(best<=t||t>max)break;if(tx<tz){i+=sx;tx+=tdx}else{j+=sz;tz+=tdz}}
 return best}
function sees(a,b){const d=b.clone().sub(a),l=d.length();return wallDist(a,d.divideScalar(l||1),l-.05)===Infinity}
function shadowOne(m){const on=ren.shadowMap?.enabled;m.traverse(o=>{if(o.isMesh&&o.material===MAT)o.castShadow=o.receiveShadow=!!on})}
function send(m){if(online)fetch('/enviar',{method:'POST',body:JSON.stringify({...m,id,team})}).catch(()=>{})}
function removeBot(b){dropSoldier(b.m);bots.splice(bots.indexOf(b),1)}
function clearField(){showZones(CQ());resetFeel();clearDevices();$('ceguera').style.opacity=0;restoreMap();resetVehicles();resetAmbient();for(const g of flying.splice(0))scene.remove(g.m);for(const b of boxes.splice(0))scene.remove(b.m);for(const w of[...bars])removeWall(w)}
function leader(){if(!CQ())return;return [...bots,...others.values()].find(o=>o.t===team&&o.cls===0&&!o.down)}
function revived(){if(typeof firing!=='undefined')firing=false;down=0;hp=50;$('caido').style.display='none';$('caido').classList.remove('arrastre');prone=false;duck=true;toggle('tirar',false);toggle('agacha',true);if(gi!==mainW&&guns[mainW]){clip[gi]=ammo;gi=mainW;ammo=clip[gi];reload=0;setViewGun()}}
const ray=new T.Raycaster();
let ac=null,aim=false,duck=false,run=false,eyeH=1.65,stepT=0;
const SPARK_MAX=160,fx=[],sparkGeo=new T.BoxGeometry(.08,.08,.08),sparkInstanced=typeof T.InstancedMesh==='function',sparkColor=new T.Color();
const sparkMesh=sparkInstanced?new T.InstancedMesh(sparkGeo,new T.MeshLambertMaterial({color:0xffffff}),SPARK_MAX):null,sparkDummy=new T.Object3D();
if(sparkInstanced){
 sparkMesh.frustumCulled=false;
 if(sparkMesh.instanceMatrix.setUsage&&T.DynamicDrawUsage!==undefined)sparkMesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
 sparkDummy.scale.setScalar(0);sparkDummy.updateMatrix();
 for(let i=0;i<SPARK_MAX;i++){sparkMesh.setMatrixAt(i,sparkDummy.matrix);fx.push({life:0,v:new T.Vector3(),p:new T.Vector3()})}
 sparkMesh.instanceMatrix.needsUpdate=true;scene.add(sparkMesh);
}else{
 for(let i=0;i<SPARK_MAX;i++){const m=new T.Mesh(sparkGeo,new T.MeshLambertMaterial({color:0xffffff}));m.visible=false;scene.add(m);fx.push({m,life:0,v:new T.Vector3()})}
}
let sparkAt=0,sparkStamp=0;
function sound(dur,freq,vol,pan=0){vol*=S.opt.vol;if(!ac||vol<.005)return;const n=Math.floor(ac.sampleRate*dur),buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;
 const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;fl.type='lowpass';fl.frequency.value=freq;g.gain.value=vol;s.connect(fl).connect(g);
 if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p).connect(ac.destination)}else g.connect(ac.destination);s.start()}
function farSound(p,dur,freq,vol){const dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1;sound(dur,freq/(1+l/25),vol/(1+l/8),(dx*Math.cos(yaw)-dz*Math.sin(yaw))/l)}
function spark(p,c,n=6){for(let i=0;i<n;i++){sparkAt=(sparkAt+1)%SPARK_MAX;const f=fx[sparkAt];if(!f||!f.v||(!sparkInstanced&&!f.m))continue;f.life=.35;f.v.set(Math.random()-.5,Math.random(),Math.random()-.5).multiplyScalar(4);if(sparkInstanced){f.p.copy(p);sparkColor.setHex(c);sparkMesh.setColorAt(sparkAt,sparkColor);if(sparkMesh.instanceColor)sparkMesh.instanceColor.needsUpdate=true;sparkDummy.position.copy(p);sparkDummy.scale.setScalar(1);sparkDummy.updateMatrix();sparkMesh.setMatrixAt(sparkAt,sparkDummy.matrix);sparkMesh.instanceMatrix.needsUpdate=true}else{f.m.position.copy(p);f.m.material.color.setHex(c);f.m.scale.setScalar(1);f.m.visible=true}}}
const sparkRender=ren.render.bind(ren);
ren.render=function(s,c){if(s===scene&&c===cam){const now=performance.now(),dt=sparkStamp?Math.min(.05,(now-sparkStamp)/1000):0;sparkStamp=now;if(dt){let changed=false;for(let i=0;i<fx.length;i++){const f=fx[i];if(f.life<=0)continue;f.life-=dt;if(f.life<=0){f.life=0;if(sparkInstanced){sparkDummy.scale.setScalar(0);sparkDummy.updateMatrix();sparkMesh.setMatrixAt(i,sparkDummy.matrix);changed=true}else f.m.visible=false;continue}f.v.y-=9*dt;if(sparkInstanced){f.p.addScaledVector(f.v,dt);sparkDummy.position.copy(f.p);sparkDummy.scale.setScalar(.55+.45*f.life/.35);sparkDummy.updateMatrix();sparkMesh.setMatrixAt(i,sparkDummy.matrix);changed=true}else{f.m.position.addScaledVector(f.v,dt);f.m.scale.setScalar(.55+.45*f.life/.35)}}if(changed)sparkMesh.instanceMatrix.needsUpdate=true}}return sparkRender(s,c)};
const flash=new T.Mesh(new T.BoxGeometry(.1,.1,.1),new T.MeshBasicMaterial({color:0xffd34d}));flash.visible=false;gunMesh.add(flash);
function toggle(i,v){$(i).classList.toggle('on',v)}
function setAim(v){aim=v;toggle('apuntar',v);if(v&&run)setRunOff()}
function hitMark(){$('mira').classList.add('golpe');setTimeout(()=>$('mira').classList.remove('golpe'),120)}
// ---------- movimiento: esprint, deslizamiento, cuerpo a tierra y trepar ----------
let prone=false,slide=0,slideCd=0,slideDir=[0,0],vault=null,adsT=0;
const bodyH=()=>prone?.55:duck||slide>0?1.1:1.7;
function canStand(h){return !blocked(pos.x,pos.z,py,h)}
function setRun(v){if(v){if((prone||duck)&&!canStand(1.7))return;prone=false;duck=false;toggle('tirar',false);toggle('agacha',false);setAim(false)}run=v;toggle('correr',v)}
function setDuck(v){if(!v&&duck&&!canStand(1.7))return;if(v){prone=false;toggle('tirar',false);setRunOff()}else if(prone)return;duck=v;toggle('agacha',v)}
function setRunOff(){run=false;toggle('correr',false)}
function setProne(v){if(!v&&!canStand(1.7)){if(!canStand(1.1)){say('No hay espacio para levantarte');return}prone=false;duck=true}else{prone=v;if(v){duck=false;slide=0;setRunOff()}}toggle('tirar',prone);toggle('agacha',duck)}
function startSlide(){if(slideCd>0||vy||py>floor(pos.x,pos.z,py)+.05)return false;slide=.85;slideCd=1.1;slideDir=[-Math.sin(yaw),-Math.cos(yaw)];setRunOff();duck=true;toggle('agacha',true);toggle('deslizar',true);sound(.5,500,.45);return true}
// cancelar el deslizamiento: salir antes de tiempo y volver a correr
function cancelSlide(jump){slide=0;slideCd=.25;toggle('deslizar',false);duck=false;toggle('agacha',false);if(canStand(1.7)){setRun(true);if(jump)vy=6}else{duck=true;toggle('agacha',true)}}
function crouchButton(){if(down)return;if(slide>0)cancelSlide(false);else if(run&&Math.hypot(jx,jy)>.3){if(!startSlide())setDuck(true)}else if(prone){if(canStand(1.1)){prone=false;toggle('tirar',false);setDuck(true)}}else setDuck(!duck)}
// trepar: si delante hay algo que se puede alcanzar, el personaje sube o lo salta
function tryVault(){const fx=-Math.sin(yaw),fz=-Math.cos(yaw);let o=null;
 for(const w of walls){const top=w.h-py;if(top<=STEP||top>2.35||w.y0>py+1.5)continue;const x=pos.x+fx*.75,z=pos.z+fz*.75;if(Math.abs(x-w.x)<w.w+.15&&Math.abs(z-w.z)<w.d+.15&&(!o||w.h>o.h))o=w}
 if(!o)return false;
 const thin=Math.min(o.w,o.d)<=.4;for(const dist of[1.15,1.5,1.9,2.3]){const x=pos.x+fx*dist,z=pos.z+fz*dist;if(thin&&Math.abs(x-o.x)<o.w+.35&&Math.abs(z-o.z)<o.d+.35)continue;const onTop=floor(x,z,o.h,.1);if(Math.abs(x)>WH-1||Math.abs(z)>WH-1)continue;
  const y=onTop>=o.h-.1?o.h:onTop;if(blocked(x,z,y,1.1,.1))continue;if(blocked(pos.x+fx*.75,pos.z+fz*.75,o.h,.7,.1,.1))return false;
  vault={t:0,from:[pos.x,py,pos.z],to:[x,y,z],top:o.h,low:blocked(x,z,y,1.7,.1)};vy=0;slide=0;prone=false;toggle('tirar',false);toggle('deslizar',false);sound(.2,600,.4);return true}
 return false}
let swimming=false;const swimLvl=g=>{const w=CM&&CM.e&&CM.e.wl;return w!=null&&g<w-.9?w:null};
function jumpButton(){if(down||vault||swimming)return;if(vy!==0||py-floor(pos.x,pos.z,py)>.35)return;if(slide>0){cancelSlide(true);return}if(prone){setProne(false);return}if(tryVault())return;if(duck){setDuck(false);return}if(vy===0&&py-floor(pos.x,pos.z,py)<.2&&performance.now()-(window.lastJump||0)>380){vy=6.8;window.lastJump=performance.now()}}
function stepPlayer(dt){slideCd-=dt;
 if(vault){vault.t+=dt/.42;const k=Math.min(1,vault.t),a=vault.from,b=vault.to,up=Math.min(1,k*1.8),fw=Math.max(0,(k-.3)/.7);
  pos.x=a[0]+(b[0]-a[0])*fw;pos.z=a[2]+(b[2]-a[2])*fw;py=k<.55?a[1]+(vault.top+.1-a[1])*up:vault.top+.1+(b[1]-vault.top-.1)*(k-.55)/.45;
  if(k>=1){py=b[1];if(vault.low){duck=true;toggle('agacha',true)}vault=null}return}
 let mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0);const mag=Math.hypot(mx,my),g=guns[gi];
 if(S.opt.autoRun&&!run&&!aim&&!duck&&!prone&&slide<=0&&my<-.95)setRun(true);
 if(run&&mag<.15)setRunOff();
 if(slide>0){slide-=dt;const v=(3.8+6*Math.max(0,slide)/.85)*dt;move(pos,slideDir[0]*v,slideDir[1]*v,py,1.1);if(slide<=0){toggle('deslizar',false);if(!canStand(1.7)){duck=true}else{duck=true;toggle('agacha',true)}}}
 else{const spr=sprinting()&&!swimming,base=swimming?2.4:prone?1.3:duck?2.7:spr?8.2:aim?3.1:lean?3.5:5.1,s=base*g.mob*vest().mob*dt/Math.max(1,mag);
  move(pos,(mx*Math.cos(yaw)+my*Math.sin(yaw))*s,(my*Math.cos(yaw)-mx*Math.sin(yaw))*s,py,bodyH(),swimming?1.6:undefined);
  if(!vy&&mag>.2){bob+=dt*(prone?4.6:duck?6.2:spr?10.6:7.4);if(!duck&&!prone){stepT-=dt;if(stepT<=0){stepT=spr?.3:.47;{if(!(typeof smpStep==='function'&&smpStep(spr)))sound(.07,spr?420:320,spr?.55:.3)}}}}}
 if(keys.Space){keys.Space=0;jumpButton()}
 let ground=floor(pos.x,pos.z,py);{const sw=swimLvl(ground);swimming=sw!==null;if(swimming){ground=sw-1.1;if(prone)setProne(false);if(duck)setDuck(false)}}
 if(!vy&&py>ground&&py-ground<=STEP)py=ground;
 if(vy||py>ground){vy-=21*dt;let ny=py+vy*dt;if(vy>0){const c=ceiling(pos.x,pos.z,py);if(ny+bodyH()>c){ny=Math.max(py,c-bodyH());vy=0}}py=ny}
 if(py<=ground){py=ground;if(vy<0)vy=0}
 unstick()}
// arrastrarse herido: avanza muy despacio, puede mirar y disparar la pistola
function crawlStep(dt){const mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0),mag=Math.hypot(mx,my),s=.9*dt/Math.max(1,mag);
 move(pos,(mx*Math.cos(yaw)+my*Math.sin(yaw))*s,(my*Math.cos(yaw)-mx*Math.sin(yaw))*s,py,.5);py=floor(pos.x,pos.z,py);vy=0;unstick();
 cool-=dt;const g=guns[gi];
 if(reload){reload-=dt;if(reload<=0){reload=0;ammo=g.mag}}
 else if(firing&&cool<=0&&!g.melee&&!((semi||forcedSemi(g))&&pressShot)){pressShot=true;if(ammo>0)shoot();else doReload()}}
function addBot(t,c,bid){const v=bid?+bid.slice(1):botN,m=make(t,mode==='franco'?4:ALLOWED[c][0],{},c,v);shadowOne(m);m.position.copy(spawn(t));const b={id:'b'+v,name:'Bot '+BOTNAMES[v%BOTNAMES.length],m,t,cls:c,hp:isZ(t)?150:100,down:0,help:0,cool:1+Math.random(),dir:Math.random()*6};botArmor(b);botN=Math.max(botN+(bid?0:1),v+1);bots.push(b);return b}
// derribado por equipos: cada disparo acorta la barra blanca de vida (si llega a 0 mueres)
function crawl(){if((window.ROYALE&&window.ROYALE.isD()))return down>0&&playing&&downMax>10&&!turning&&!window.ROYALE.elim;return down>0&&playing&&CQ()&&!turning}
function hurt(d,from,i={}){if(crawl()){if(!i.nocrawl&&!i.force0){down-=Math.max(1,d)*.08;sound(.15,400,.7);if(S.opt.vibrate)navigator.vibrate?.(40);if(down<=0)die()}return}
 if(down||!playing||(!i.force&&armored(id)))return;if(!i.force)d=armor(d,i);use=null;hp-=d;sound(.15,400,.7);if(S.opt.vibrate)navigator.vibrate?.(60);document.body.style.filter='sepia(1) saturate(4) hue-rotate(-40deg)';setTimeout(()=>document.body.style.filter='',100);
 if(hp>0)return;hp=0;S.stats.deaths++;streak=0;save();if(from!=null){send({t:'caido',by:from,i});if(isHost)record(from,id,i)}else if(isHost)record(null,id);
 firing=false;holding=false;setAim(false);setRunOff();slide=0;vault=null;duck=prone=false;['agacha','tirar','deslizar'].forEach(k=>toggle(k,false));
 down=CQ()?20:((window.ROYALE&&window.ROYALE.isD())&&window.ROYALE.mateAlive())?20:DM()?4:isZ(team)?5:3;downMax=down;if(mode==='zombis'&&team===0&&!(window.OLE&&OLE.on())){team=1;turning=true}pick(next);
 if(crawl()){prone=true;toggle('tirar',true);if(gi!==sideW&&guns[sideW]){clip[gi]=ammo;gi=sideW;ammo=clip[gi];reload=0;setViewGun()}}// arrastrándose con la pistola

 $('caido').style.display='block';$('ctitulo').textContent=turning?'¡Te estás convirtiendo en zombi!':CQ()?'Estás herido':'Has muerto';$('base').style.display=CQ()?'inline-block':'none';$('caido').classList.toggle('arrastre',crawl());$('caido').querySelector('.clases').style.display=(isZ(team)||crawl())?'none':'flex'}
function die(at){const wasT=turning;try{if(CQ()){if(isHost)score[1-team]++;else send({t:'baja'})}if(turning){turning=false;at=new T.Vector3(pos.x,py,pos.z);if(!(py>-5))at=undefined}respawn(at)}
 catch(e){// si algo falla al reaparecer, nunca dejar la pantalla roja trabada
  console.error('die',e);try{turning=false;down=0;$('caido').style.display='none';$('caido').classList.remove('arrastre');hp=isZ(team)?150:100;prone=duck=false;toggle('tirar',false);toggle('agacha',false);pos.copy(spawn(team));py=pos.y;vy=0;say('Reapareciste')}catch(_){}}}
const meOrBot=o=>bots.includes(o)&&isHost;
function strike(o,dmg,i){if(!meOrBot(o)){send({t:'dano',to:o.id,d:dmg,i});bloodFx(o.m.position.clone().setY(o.m.position.y+1.2),null,6)}else damageBot(o,dmg,id,i)}
function info(o,dist,hs){const g=guns[gi],r=o.m.rotation.y,back=-Math.sin(r)*(o.m.position.x-pos.x)-Math.cos(r)*(o.m.position.z-pos.z)>.4*Math.hypot(o.m.position.x-pos.x,o.m.position.z-pos.z);return{w:gi,hs:hs?1:0,st:(g.melee||g.quiet)&&back&&!isZ(team)?1:0,far:dist>40?1:0,mel:g.melee?1:0}}
const foesOfMine=()=>[...bots,...others.values()].filter(o=>(enemy(team,id,o.t,o.id)||ffOn())&&!o.down&&o.m.visible);
let recDebt=0,shotN=0,recT=0;
// el retroceso se puede controlar bajando el dedo mientras disparas; al soltar, el arma vuelve sola parte del camino
function recoverRecoil(dt){if(firing){recT=0;return}recT+=dt;if(recT>.12)shotN=Math.max(0,shotN-dt*20);if(recDebt>0&&recT>.06){const r=Math.min(recDebt,recDebt*dt*4+dt*.03);pitch-=r*.6;recDebt-=r}}
function shoot(){const g=guns[gi];ammo--;cool=g.rate;gunMesh.position.z+=.05;flash.visible=!g.quiet;flash.rotation.z=Math.random()*3;setTimeout(()=>flash.visible=false,50);if(g.launcher)sfx('launch');else{sfxGun(g);if(!g.pellets&&view&&gunMesh.visible&&!g.quiet&&g.cat!==undefined){const r=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),u=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion);casingFx(view.localToWorld(new T.Vector3(.03,.03,view.userData.muzzle*.3)),r.multiplyScalar(1.6+Math.random()).addScaledVector(u,1.4+Math.random()*.8))}}send({t:'tiro',q:g.quiet?1:0,w:gi,c:g.cat});
 const steady=prone?.5:duck?.75:1,sp=(g.hip+(g.spread-g.hip)*adsT)*steady*(slide>0?1.7:vy?2:1)*(lean?.9:1),kick=g.kick*steady*(prone?g.prone:1)*(1.15-.15*adsT);
 {const add=kick*.7;pitch=Math.min(1.4,pitch+add);recDebt+=add;shotN++;yaw+=(Math.sin(shotN*1.3+gi)*.5+(Math.random()-.5)*.4)*kick*.45;recT=0}
 if(g.launcher){launchRocket(g);return}for(let i=0;i<(g.pellets||1);i++)fireRay(g,sp)}
// cohetes: viajan con humo y explotan donde habría chocado
const rockets=[];
function launchRocket(g){const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion),from=aimRay(d);ray.set(from,d);scene.updateMatrixWorld();
 const targets=foesOfMine(),hit=ray.intersectObjects(targets.map(o=>o.m),true).find(h=>h.object.visible),wd=wallDist(from,d,230),vh=vehicleHit(from,d,Math.min(wd,hit?hit.distance:230),mine_()?.v);
 const dist=Math.max(1,Math.min(230,wd,hit?hit.distance:230,vh?from.distanceTo(vh.p):230)-.6),m=new T.Group();box(.16,.16,.8,0x55603a,0,0,0,m);box(.2,.2,.25,0xc03020,0,0,-.5,m);m.userData.veh=1;scene.add(m);m.position.copy(from).addScaledVector(d,1.2);m.lookAt(from.clone().add(d));
 rockets.push({m,d:d.clone(),left:dist,sp:g.speed||60});dust.burst(cam.position.clone().addScaledVector(d,-1.2),10,2.4,.8,.8);smoke.burst(cam.position.clone().addScaledVector(d,-1.5),8,2,1,1.2)}
function updateRockets(dt){for(let i=rockets.length-1;i>=0;i--){const r=rockets[i],p=r.m.position,step=Math.min(r.left,r.sp*dt);p.addScaledVector(r.d,step);r.left-=step;smoke.emit(p.x,p.y,p.z,0,.3,0,1.6);fire.emit(p.x,p.y,p.z,0,0,0,.18);
  if(r.left<=.01){const q=p.clone();scene.remove(r.m);r.m.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});rockets.splice(i,1);explosion(q,'cohete',{id,t:team},true);send({t:'boom',k:'cohete',x:q.x,y:q.y,z:q.z})}}}
function fireRay(g,sp){const d=new T.Vector3((Math.random()-.5)*sp,(Math.random()-.5)*sp,-1).normalize().applyQuaternion(cam.quaternion);const from=aimRay(d);ray.set(from,d);scene.updateMatrixWorld();
 const targets=foesOfMine(),hit=ray.intersectObjects(targets.map(o=>o.m),true).find(h=>h.object.visible),wd=wallDist(from,d,150),vh=vehicleHit(from,d,Math.min(wd,hit?hit.distance:150),mine_()?.v);
 if(!g.quiet){const mz=view&&gunMesh.visible?view.localToWorld(new T.Vector3(0,.018,view.userData.muzzle)):from.clone().addScaledVector(d,.8);{const tp=from.clone().addScaledVector(d,Math.min(wd,hit?hit.distance:150)),dd=tp.clone().sub(mz).normalize();tracerFx(mz.clone().addScaledVector(dd,4),dd,Math.min(wd,hit?hit.distance:150)-4)}}
 if(vh){const t=VTYPES[vh.v.type];spark(vh.p,0xffe080,4);if(t.bala&&vh.v.seats.every(o=>o===null||o!==id)&&(DM()||vh.v.tm!==team)){hitMark();vdamage(vh.v.i,Math.round(g.dmg*t.bala),id)}return}
 const pr=propRay(from,d,Math.min(wd,hit?hit.distance:150));if(pr){spark(from.clone().addScaledVector(d,pr.d),0xffd080,4);hitMark();propDamage(pr.i,g.dmg,id,[d.x,d.y,d.z]);return}
 if(!hit||wd<hit.distance){if(wd<150)dust.burst(from.clone().addScaledVector(d,wd-.1),3,1.2,.8,.6);if(wd<150){hole(from.clone().addScaledVector(d,wd),d);spark(from.clone().addScaledVector(d,wd-.05),0xd8c49c,4);sfx('impact',from.clone().addScaledVector(d,wd-.05),.6)}return}
 const o=ownerOf(targets,hit.object);if(!o)return;hitTarget(o);const hs=hit.object.name==='cabeza',fall=hit.distance>g.range?Math.max(.55,1-(hit.distance-g.range)/g.range*.5):1,dmg=Math.round(g.dmg*(hs?2:1)*fall);
 spark(hit.point,0xb02020);bloodFx(hit.point,d,hs?14:9);sfx('hit',hit.point,.8);hitMark();strike(o,dmg,info(o,hit.distance,hs))}
let slash=0;
function swing(){const g=guns[gi];cool=g.rate;slash=1;sound(.16,900,.3);if(isZ(team))send({t:'tiro',q:0});
 const f=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);let best=null,bd=g.range;
 for(const o of foesOfMine()){const t=o.m.position.clone().setY(o.m.position.y+1.2),v=t.clone().sub(cam.position),dist=v.length();if(dist<bd&&v.normalize().dot(f)>.55&&sees(cam.position,t)){best=o;bd=dist}}
 if(!best)return;const i=info(best,bd,false);spark(best.m.position.clone().setY(best.m.position.y+1.3),0xb02020,10);sound(.1,1200,.6);hitMark();strike(best,Math.round(g.dmg*(i.st?2.5:1)),i)}
function damageBot(b,d,by,i={}){if(b.down||!playing||(!i.force&&d<900&&armored(b.id)))return;if(b.plate>0){const a=Math.min(b.plate,d*(i.hs?.35:.65)*(i.ap?.35:i.hh?1.35:1));b.plate-=a;d=Math.round(d-a)}else if(i.hh)d=Math.round(d*1.2);b.hp-=d;if(d>0)bloodFx(b.m.position.clone().setY(b.m.position.y+1.2),null,6);if(b.hp>0){if(typeof by!=='undefined'&&b.seen==null)b.look=0;return}
 record(by,b.id,i);if(by===id)kill(i);else if(typeof by==='number')send({t:'caido',by,i});
 b.down=CQ()||((window.ROYALE&&window.ROYALE.isD())&&window.ROYALE.mateAlive(b.id))?15:DM()?4:isZ(b.t)?6:3;b.help=0;b.m.position.y+=.25;pose(b.m,true)}
function upBot(b){b.down=0;b.hp=60;b.help=0;b.m.position.y=floor(b.m.position.x,b.m.position.z,b.m.position.y);pose(b.m,false)}
function downBot(b,dt){b.down-=dt;if(b.down>0)return;if(window.ROYALE&&window.ROYALE.isR()){removeBot(b);return}if(mode==='zombis'&&b.t===0&&!(window.OLE&&OLE.on())){infectBot(b);return}if(CQ())score[1-b.t]++;upBot(b);b.hp=isZ(b.t)?150:100;b.m.position.copy(spawn(b.t));b.seen=null;botArmor(b)}
function addBox(x,y,z,t){boxes.push({m:box(.6,.4,.4,t?0xe08a3c:0x3cc0e0,x,y+.2,z),t,life:40,used:0})}
const bars=[];function barricade(x,z,w,d,bid,y=0){fieldDirty=true;bars.push(wall(x,z,w,y+1.1,d,0xc9a45c,bid,'sacos',y));shadows(ren.shadowMap.enabled);if(bars.length>12){removeWall(bars[0])}}
function removeWall(o){const i=walls.indexOf(o);if(i<0)return;walls.splice(i,1);show(o,false);fieldDirty=true;const k=bars.indexOf(o);if(k>=0){bars.splice(k,1);solid.delete(o.bid)}}
function near(p){return Math.hypot(p.x-pos.x,p.z-pos.z)<2.5&&Math.abs(p.y-py)<1.6}
function target(){if(isZ(team))return null;const allies=(window.ROYALE&&window.ROYALE.isD())?[...bots,...others.values()].filter(o=>window.ROYALE.sq(o.id)===window.ROYALE.sq(id)&&near(o.m.position)):DM()?[]:[...bots,...others.values()].filter(o=>o.t===team&&near(o.m.position)&&(CQ()||!o.down));return allies.find(o=>o.down)||(cls===2?allies.find(o=>o.hp<100):null)}
let msg='',msgT=0;function say(s){msg=s;msgT=1.4}
function door(){return doors.filter(d=>!broken.has(d.bid)&&Math.abs(d.y-1.22-py)<1.3&&Math.hypot(d.x-pos.x,d.z-pos.z)<2.2).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0]}
function occupied(d){return[{x:pos.x,y:py,z:pos.z},...bots.map(b=>b.m.position),...[...others.values()].map(o=>o.m.position)].some(p=>Math.abs(p.y-d.y+1.22)<1.5&&Math.abs(p.x-d.x)<(d.ax==='x'?1.3:.5)&&Math.abs(p.z-d.z)<(d.ax==='x'?.5:1.3))}
function useDoor(d){if(d.open&&occupied(d)){say('La puerta está ocupada');return}setDoor(d,!d.open);sound(.12,700,.4);send({t:'puerta',n:d.bid,o:d.open})}
function act(dt){const o=target();
 if(o){if(bands<1){say('Sin vendas');return}hold+=dt;const need=cls===2?1.2:o.down?4:1;say((o.down?'Reanimando ':'Curando ')+Math.min(99,Math.round(hold/need*100))+'%');
  if(hold>=need){hold=0;holding=false;bands--;if(o.down){S.stats.revives++;if(typeof missionEv==='function')missionEv('rev');S.stats.xp+=75;save()}if(!isHost||!bots.includes(o)){send({t:o.down?'revive':'cura',to:o.id});if(o.down)o.down=0;o.hp=60}else if(o.down)upBot(o);else o.hp=Math.min(100,o.hp+40);say('Hecho')}return}
 holding=false;
 const dr=door();if(dr){useDoor(dr);return}
 if(cls!==3&&cls!==4){say('No hay nadie a quien ayudar');return}
 if(cd>0){say('Espera '+Math.ceil(cd)+' s');return}cd=15;const fx_=-Math.sin(yaw),fz=-Math.cos(yaw);
 if(cls===3){const x=pos.x,z=pos.z;addBox(x,py,z,team);send({t:'caja',x,y:py,z});say('Caja de munición')}
 else{const x=pos.x+fx_*2,z=pos.z+fz*2,side=Math.abs(fz)>Math.abs(fx_),w=side?2.4:.6,d=side?.6:2.4;if(blocked(x,z,py,1,.1)){cd=0;say('No hay sitio');return}const bid=id+'-'+(++built);barricade(x,z,w,d,bid,py);send({t:'barricada',x,z,w,d,bid,y:py});say('Barricada lista')}}
let nades=2,built=0;const flying=[];
function breakWall(bid){const o=solid.get(bid);if(!o)return;const k=walls.indexOf(o),open=doors.some(d=>d.bid===bid&&d.open);if(k<0&&!(open&&!broken.has(bid)))return;spark(o.m.position,0x9b8f7a,broken.size>40?2:8);if(typeof bid==='number')broken.add(bid);if(broken.size<140)debris(o.m.position,0xb59a7c,2);if(k>=0)removeWall(o);else show(o,false);if(o.house)checkHouse(o.house)}
function restoreMap(){rebuildHouses();for(const bid of broken){const o=solid.get(bid);if(!walls.includes(o))walls.push(o);show(o,true)}broken.clear();for(const d of doors){if(d.open)setDoor(d,false);else placeDoor(d)}fieldDirty=true;fieldT=0}
function updateSupport(dt){cd-=dt;msgT-=dt;
 for(let i=boxes.length-1;i>=0;i--){const b=boxes[i];b.life-=dt;b.used-=dt;if(!down&&b.t===team&&b.used<=0&&near(b.m.position)){const max=guns[gi].mag*(classes[cls].res||4);const full=cls===4?4:2;if(reserve<max||nades<full){reserve=Math.min(max,reserve+guns[gi].mag);nades=Math.min(full,nades+1);b.used=3;say('Munición recogida')}}if(b.life<=0){scene.remove(b.m);boxes.splice(i,1)}}
 if(down){down-=dt;$('tiempo').textContent=(window.ROYALE&&window.ROYALE.elim)?'Sigues la partida de otro jugador':((CQ()||(window.ROYALE&&window.ROYALE.isD()))&&!turning?'Un compañero puede reanimarte: ':'Reapareciendo en ')+Math.max(0,Math.ceil(down))+' s';$('lider').style.display=CQ()&&leader()?'inline-block':'none';if(down<=0)die()}
 else if(holding)act(dt)}
$('accion').onpointerdown=e=>{if(down)return;holding=true;hold=0;$('accion').setPointerCapture?.(e.pointerId)};$('accion').onpointerup=$('accion').onpointercancel=()=>{holding=false;hold=0};
$('venda').onpointerdown=()=>{if(down)return;if(hp>=100)say('Ya estás sano');else if(bands<1)say('Sin vendas');else{bands--;hp=Math.min(100,hp+40);say('Vendado')}};
$('base').onclick=()=>die();$('lider').onclick=()=>{const l=leader();if(l)die(new T.Vector3(l.m.position.x,Math.max(0,l.m.position.y),l.m.position.z))};
let jx=0,jy=0,joyId=null,lookId=null,lx,ly;const keys={};
const joy=$('joy');function setJoy(e){const r=joy.getBoundingClientRect(),k=r.width*.36;jx=Math.max(-1,Math.min(1,(e.clientX-r.x-r.width/2)/k));jy=Math.max(-1,Math.min(1,(e.clientY-r.y-r.height/2)/k));knob()}
function knob(){$('pomo').style.transform=`translate(${jx*60}%,${jy*60}%)`}
joy.onpointerdown=e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);setJoy(e)};joy.onpointermove=e=>{if(e.pointerId===joyId)setJoy(e)};joy.onpointerup=joy.onpointercancel=()=>{joyId=null;jx=jy=0;knob()};
const cv=ren.domElement;cv.onpointerdown=e=>{lookId=e.pointerId;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(lookId)};
function look(dx,dy){const k=aim?(guns[gi].scope?(guns[gi].scope<20?.0013:.002):.0035)*S.opt.sensAim:.006*S.opt.sens,v=dy*k*(S.opt.invert?-1:1);if(freeLook){fyaw=Math.max(-2.4,Math.min(2.4,fyaw-dx*k));fpitch=Math.max(-.8,Math.min(.8,fpitch-v));return}yaw-=dx*k;const p0=pitch;pitch=Math.max(-1.4,Math.min(1.4,pitch-v));if(pitch<p0&&recDebt>0)recDebt=Math.max(0,recDebt-(p0-pitch))}
cv.onpointermove=e=>{if(e.pointerId!==lookId)return;look(e.clientX-lx,e.clientY-ly);lx=e.clientX;ly=e.clientY};
const dragging=new Map();
function dragLook(i){const b=$(i);b.addEventListener('pointerdown',e=>{if(document.body.classList.contains('editando'))return;dragging.set(e.pointerId,[e.clientX,e.clientY]);try{b.setPointerCapture(e.pointerId)}catch{}});b.addEventListener('pointermove',e=>{const p=dragging.get(e.pointerId);if(!p)return;look(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>dragging.delete(e.pointerId))}
cv.onpointerup=cv.onpointercancel=()=>lookId=null;
const f=$('fuego');f.onpointerdown=e=>{firing=true;f.setPointerCapture(e.pointerId)};f.onpointerup=f.onpointercancel=()=>firing=false;
function doReload(){if((!down||crawl())&&!reload&&!guns[gi].melee&&(gi===sideW||reserve>0)&&ammo<guns[gi].mag){const g=guns[gi];reload=g.rl;const R=g.rl*1000,w=gi;if(g.cat===3||g.cat===5){setTimeout(()=>gi===w&&reload&&sfx('magin'),R*.35);setTimeout(()=>gi===w&&reload&&sfx(g.cat===3?'pump':'bolt'),R*.7)}else{setTimeout(()=>gi===w&&reload&&sfx('magout'),R*.22);setTimeout(()=>gi===w&&reload&&sfx('magin'),R*.66);setTimeout(()=>gi===w&&reload&&sfx('rack'),R*.82)}}}
$('rec').onpointerdown=doReload;$('salto').onpointerdown=jumpButton;$('tirar').onpointerdown=()=>{if(!down&&!vault)setProne(!prone)};$('deslizar').onpointerdown=()=>{if(down||vault)return;if(slide>0)cancelSlide(false);else if(!run||!startSlide())say('Corre para deslizarte')};$('apuntar').onpointerdown=e=>{$('apuntar').setPointerCapture?.(e.pointerId);setAim(S.opt.holdAim||!aim)};$('apuntar').onpointerup=$('apuntar').onpointercancel=()=>{if(S.opt.holdAim)setAim(false)};$('agacha').onpointerdown=crouchButton;$('correr').onpointerdown=()=>setRun(!run);$('arma').onpointerdown=()=>{if(down||isZ(team))return;const l=[mainW,sideW,meleeW];useSlot(l[(l.indexOf(gi)+1)%3])};
['fuego','apuntar'].forEach(dragLook);
onkeydown=e=>{keys[e.code]=1;if(!e.repeat&&playing){if(e.code==='KeyQ')setLean(-1);if(e.code==='KeyE')setLean(1)}};onkeyup=e=>keys[e.code]=0;
const flag=(i,c,v)=>$(i).classList.toggle(c,!!v);

let decT=0;function decorCull(t,force){if(!force&&t-decT<400)return;decT=t;const q=S.opt.quality,R=q==='baja'?40:q==='alta'?110:65,R2=R*R;for(const m of DECOR){const s=m.geometry.boundingSphere;if(m.userData.dc===2){m.visible=q!=='baja';continue}const dx=s.center.x-cam.position.x,dz=s.center.z-cam.position.z,r=R+s.radius;m.visible=dx*dx+dz*dz<r*r}}
function lowEnd(){const n=navigator;return(n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=6)}
function applyLow(){Object.assign(S.opt,{quality:'baja',scale:.75,shad:false,dist:'baja',part:.4,cap:60,dyn:true,blood:true});S.mo.bots=Math.min(S.mo.bots,8);save();applyOpt()}
