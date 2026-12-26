// ENTREGA 103 · Miras y paneles estilo "militar": francotirador, tanque, ametralladora de convoy/todoterreno, torreta de la lancha y cañón naval.
// Todo se dibuja con SVG sobre el juego (pointer-events: none). Se elige solo según lo que estés usando:
//  sn = mira de francotirador (apuntando con arma de mira ≥ 20x) · tk = tanque · mg = ametralladora de vehículo · bt = torreta de lancha
//  nv = cañón naval (se muestra al pedir Apoyo > Artillería, como "misión de fuego")
(function(){
const NS='http://www.w3.org/2000/svg',FONT="font-family:'Rajdhani','Roboto Condensed','Arial Narrow',sans-serif;font-weight:600";
const st=document.createElement('style');st.textContent=`#opt{position:fixed;inset:0;z-index:5;pointer-events:none;display:none}#opt svg{width:100%;height:100%;display:block}
#opt text{${FONT};fill:#fff;letter-spacing:.02em}#opt .tint{position:absolute;inset:0}#opt .surr{position:absolute;inset:0;--r:calc(390*min(100vw/2200,100vh/900));background:radial-gradient(circle at 50% 50%,transparent 0,transparent calc(var(--r) - 1px),rgba(0,0,0,.97) var(--r))}#opt svg{position:relative}
body.opts #lente,body.opts #vmira,body.opts #mira{display:none!important}`;document.head.appendChild(st);
const root=document.createElement('div');root.id='opt';document.body.appendChild(root);
let cur=null,refs={},tAct=0,nvT=0,nvInfo=null;
// ---------- utilidades de dibujo ----------
const e=(t,a,h)=>`<${t} ${Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')}>${h||''}</${t}>`;
const line=(x1,y1,x2,y2,c,w=2,o=1)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
const circ=(x,y,r,c,w=2,f='none',extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
// Solo se dibujan CIFRAS (alcance, munición, grados...). Las palabras de las fotos de referencia eran explicaciones, no van en pantalla.
const soloCifras=s=>{const num=t=>/\d/.test(t)&&!/[A-Za-zÁ-ú]{3,}/.test(t);const ts=[...s.matchAll(/<tspan([^>]*)>(.*?)<\/tspan>/g)].filter(m=>num(m[2])||/^[\s\/\d.,°%+-]*$/.test(m[2]));
 if(ts.length)return ts.map(m=>m[0]).join(' ');return /^[-+\d.,°%\s]+$/.test(s)?s:''};
const txt=(x,y,s,sz,c,an='start',id,extra='')=>{const t=soloCifras(s);return t?`<text ${id?'id="o_'+id+'"':''} x="${x}" y="${y}" font-size="${sz}" fill="${c}" text-anchor="${an}" ${extra}>${t}</text>`:''};
const brk=(x,y,w,h,l,c,sw=3)=>`<path d="M${x} ${y+l}V${y}H${x+l}M${x+w-l} ${y}H${x+w}V${y+l}M${x+w} ${y+h-l}V${y+h}H${x+w-l}M${x+l} ${y+h}H${x}V${y+h-l}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;
const rect=(x,y,w,h,f,s,sw=2,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
const svg=h=>`<svg viewBox="-300 0 2200 900" preserveAspectRatio="xMidYMid meet">${h}</svg>`;
// cinta de brújula: se rellena al actualizar (rumbo en grados)
const CARD={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'};
function cinta(cx,y,w,c,sz){return `<clipPath id="cl${cx}${y}"><rect x="${cx-w/2}" y="${y-30}" width="${w}" height="60"/></clipPath><g clip-path="url(#cl${cx}${y})"><g id="o_cinta${cx}${y}" data-c="${cx}" data-y="${y}" data-w="${w}" data-col="${c}" data-sz="${sz}"></g></g>`+`<path d="M${cx-8} ${y+26}L${cx} ${y+14}L${cx+8} ${y+26}Z" fill="${c}"/>`}
function pintaCinta(g,b){const c=+g.dataset.c,w=+g.dataset.w,col=g.dataset.col,sz=+g.dataset.sz*1.4,k=4.2;let h='';
 for(let d=-Math.ceil(w/2/k/5)*5-10;d<=Math.ceil(w/2/k/5)*5+10;d+=5){const a=Math.round(b/5)*5+d,x=c+(a-b)*k,m=((a%360)+360)%360;if(x<c-w/2||x>c+w/2)continue;
  const big=m%15===0;h+=line(x,-6,x,big?4:0,col,big?2:1.2,.9);if(m%45===0)h+=`<text x="${x}" y="-12" font-size="${sz}" fill="${col}" text-anchor="middle" style="${FONT}">${CARD[m]||m}</text>`;else if(big&&m%30===0)h+=`<text x="${x}" y="-12" font-size="${sz-4}" fill="${col}" text-anchor="middle" opacity=".8" style="${FONT}">${m}</text>`}
 g.setAttribute('transform','translate(0 '+g.dataset.y+')');g.innerHTML=h}
const DIR=['N','NE','E','SE','S','SW','W','NW'],dirTxt=b=>DIR[Math.round(b/45)%8];
// ---------- 1. FRANCOTIRADOR ----------
function sn(){const C='#0b0b0b',cy='#7fe6ff';let t='';
 t+=circ(800,450,402,'#17181a',40)+circ(800,450,384,'#3a3c40',5)+circ(800,450,424,'#0a0a0b',10);
 // perilla lateral (torreta de ajuste)
 t+=rect(1196,400,58,110,'#17181a','#34363a',3,14)+[0,1,2,3,4,5,6].map(i=>line(1204,412+i*14,1246,412+i*14,'#2a2c30',2)).join('');
 // retícula: dos gruesos laterales que se afinan + cruz fina + puntos mil
 t+=`<path d="M450 440H760V460H450Z M840 440H1150V460H840Z M790 90H810V400H790Z M790 500H810V810H790Z" fill="${C}" opacity=".9" transform="translate(0 0)"/>`;
 t+=`<path d="M450 449H1150M800 90V810" stroke="#111" stroke-width="2"/>`;
 for(let i=-10;i<=10;i++){if(!i)continue;const x=800+i*34,s=i%5?6:10;t+=line(x,450-s,x,450+s,'#111',i%5?2:3);const y=450+i*34;if(i>0&&i<8)t+=line(800-s,y,800+s,y,'#111',i%5?2:3)}
 for(let i=1;i<=6;i++){t+=circ(800+i*34*0,450+i*34+17,2.2,'#111',1,'#111')}
 t+=circ(800,450,3,'#d33',1,'#d33');
 // marcas rojas del telemétrico
 t+=[[-150,-130],[150,-130]].map(([a,b])=>`<path d="M${800+a} ${450+b}l-10 -8M${800+a} ${450+b}l10 -8" stroke="#d33" stroke-width="5"/>`).join('');
 t+=`<path d="M690 395h-32v34M910 395h32v34M690 505h-32v-34M910 505h32v-34" fill="none" stroke="#c33" stroke-width="3" opacity=".85"/>`;
 t+=`<path d="M760 405h-14v-12M840 405h14v-12M840 495h14v12M760 495h-14v12" fill="none" stroke="#111" stroke-width="2"/>`;
 // brújula
 t+=cinta(800,120,520,'#e6e6e6',22);
 // textos con líneas guía
 t+=txt(300,232,'ZOOM:',22,cy,'start')+txt(300,258,'<tspan id="o_zoom" fill="#fff" font-size="24">8.5x</tspan> <tspan fill="#9ab" font-size="18">(VARIABLE)</tspan>',20,'#fff','start')
  +`<path d="M420 262L540 340" stroke="${cy}" stroke-width="2" fill="none"/>`+circ(540,340,6,cy,2,cy);
 t+=txt(1290,226,'<tspan id="o_rng">452m</tspan>',26,'#fff','end')+`<path d="M1120 270L1060 300" stroke="${cy}" stroke-width="2" fill="none"/>`+circ(1060,300,6,cy,2,cy);
 t+=txt(180,652,'WIND: <tspan id="o_wind">3 KM/H</tspan> →',20,'#fff')+`<path d="M330 630L470 560" stroke="${cy}" stroke-width="2"/>`+circ(470,560,6,cy,2,cy);
 t+=rect(170,690,380,40,'#0c1117cc','#4a5560',2,4)+txt(184,718,'RESPIRACIÓN: <tspan fill="#7fe6ff" id="o_resp">ESTABLE</tspan>',20,'#cfe',  'start');
 t+=txt(1300,742,'<tspan id="o_am" font-size="56">05</tspan> <tspan font-size="34" fill="#cbd">/ <tspan id="o_rs">20</tspan></tspan>',34,'#fff','end')+txt(1300,774,'<tspan id="o_cal" fill="#aab" font-size="22">.50 BMG</tspan>',22,'#aab','end');
 return svg(t)}
// ---------- 2. TANQUE ----------
function tk(){const A='#f2d36b',D='#0f1511';let t='';
 t+=`<path fill="${D}" fill-opacity=".92" fill-rule="evenodd" d="M-600 -300H2200V1200H-600Z M150 150h1300a70 70 0 0 1 70 70v470a70 70 0 0 1-70 70h-1300a70 70 0 0 1-70-70v-470a70 70 0 0 1 70-70Z"/>`;
 t+=rect(80,150,1440,610,'none','#2a3128',8,70)+rect(96,166,1408,578,'none','#8d9a70',2,60);
 t+=cinta(800,110,640,A,20)+txt(800,64,'AZIMUTH: <tspan id="o_az">142° SE</tspan>',22,'#e6e6d0','middle');
 // escalas
 t+=txt(190,260,'PITCH',22,A)+txt(1410,260,'CANT',22,A,'end')+brk(150,215,1300,480,40,A,3);
 for(let i=-30;i<=60;i+=10){const x=800+i*5.6;t+=line(x,244,x,i%30?252:260,A,2)+(i%30===0?txt(x,238,i,18,A,'middle'):'')}
 t+=`<path d="M792 270h16l-8 14z" fill="${A}"/>`;
 for(let i=-10;i<=10;i+=5){const y=450-i*14;t+=line(236,y,i%10?250:262,y,A,2)+(i%10===0?txt(214,y+6,i,18,A,'end'):'')+line(1364,y,i%10?1350:1338,y,A,2)+(i%10===0?txt(1386,y+6,i,18,A):'')}
 t+=`<path d="M236 450l-14 -8v16zM1364 450l14 -8v16z" fill="${A}"/>`;
 // retícula
 t+=line(560,450,760,450,A,3)+line(840,450,1040,450,A,3)+line(800,300,800,420,A,3)+line(800,480,800,640,A,3);
 for(let i=1;i<=8;i++){t+=line(760-i*25,444,760-i*25,456,A,2)+line(840+i*25,444,840+i*25,456,A,2)}
 t+=circ(800,450,18,A,2)+circ(800,450,2.5,'#f55',1,'#f55');
 t+=rect(792-30,426,0,0,'none','none')+brk(860,402,130,34,10,A,2);
 t+=txt(1000,402,'TARGET LOCK: <tspan id="o_rng">840</tspan>m',20,A);
 // escala balística (estadia)
 [[50,50,530],[100,100,555],[150,160,580],[200,200,605],[250,250,628],[300,300,650]].forEach(([a,b,y],i)=>{t+=txt(745,y,a,18,A,'end')+txt(855,y,b,18,A)+line(770,y-6,790,y-6,A,1.5)+line(810,y-6,830,y-6,A,1.5)});
 // inferior
 t+=rect(570,722,460,42,'#10150fcc',A,2,6)+txt(800,753,'<tspan id="o_stat">READY TO FIRE</tspan>',22,A,'middle');
 t+=txt(800,800,'<tspan id="o_ap" font-size="32" fill="#fff">16</tspan><tspan font-size="32" fill="#fff"> / <tspan id="o_he">12</tspan> / <tspan id="o_co">800</tspan></tspan>',32,'#fff','middle');
 t+=rect(160,756,210,32,'#10150fcc',A,2,4)+txt(172,779,'LRF: <tspan id="o_lrf">840</tspan>m',20,A)+rect(160,794,330,32,'#10150fcc',A,2,4)+txt(172,817,'AP / HE / COAX (READY)',20,A);
 t+=rect(1060,794,300,32,'#10150fcc',A,2,4)+txt(1072,817,'FLIR: WHITE-HOT / NVD',20,A);
 return svg(t)+'<div class="tint" style="background:rgba(90,120,50,.28);mix-blend-mode:multiply"></div>'}
// ---------- 3. AMETRALLADORA (convoy / todoterreno) ----------
function mg(){const O='#ff9a3c',F='#1b1d1a';let t='';
 t+=`<path fill="${F}" fill-opacity=".95" fill-rule="evenodd" d="M-600 -300H2200V1200H-600Z M290 170h1020a70 70 0 0 1 70 70v400a70 70 0 0 1-70 70h-1020a70 70 0 0 1-70-70v-400a70 70 0 0 1 70-70Z"/>`;
 t+=rect(220,170,1160,540,'none','#3a3c36',10,70)+rect(236,186,1128,508,'none','#6b6e60',2,56);
 for(const [x,y] of [[250,200],[1350,200],[250,680],[1350,680]])t+=circ(x,y,9,'#4a4c46',3,'#222');
 t+=txt(250,130,'OVERHEAT',20,O)+rect(250,140,250,18,'#2a2a28',O,2,3)+rect(252,142,0,14,O,'none',0,2).replace('width="0"','width="0" id="o_heat"')+txt(250,184,'TEMP: <tspan id="o_temp">68°C</tspan>',18,'#e8e0d0');
 t+=cinta(800,110,480,'#e8e0d0',18)+txt(800,64,'AZIMUTH: <tspan id="o_az">445°</tspan>',18,'#e8e0d0','middle');
 t+=txt(1350,110,'AUTO',28,O,'end')+line(1180,124,1350,124,'#bbb',3)+txt(1350,148,'AUTO',18,'#ccc','end');
 // retícula
 t+=circ(800,450,80,'#fff',2,'none','opacity=".7"')+circ(800,450,34,O,3)+circ(800,450,4,O,1,O)
  +line(800,330,800,410,'#fff',2,.8)+line(800,490,800,570,'#fff',2,.8)+line(560,450,740,450,'#fff',2,.8)+line(860,450,1040,450,'#fff',2,.8);
 for(let i=1;i<=3;i++){t+=line(800-i*40-100,442,800-i*40-100,458,'#fff',2,.8)+line(800+i*40+100,442,800+i*40+100,458,'#fff',2,.8)}
 t+=brk(660,320,280,260,40,'#fff',3)+`<path d="M722 346Q800 322 878 346" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
 // arco de calor (izquierda) y escala (derecha)
 t+=`<path d="M310 300Q276 450 310 600" fill="none" stroke="#6b3a1c" stroke-width="12"/><path id="o_arc" d="M310 600Q276 450 310 300" fill="none" stroke="${O}" stroke-width="12" stroke-dasharray="0 1000"/>`;
 for(let i=0;i<11;i++){t+=line(1296,300+i*30,i%5?1284:1272,300+i*30,'#e8e0d0',2)}
 t+=`<path d="M1300 450l18 -10v20z" fill="#e8e0d0"/>`;
 // inferior
 t+=txt(250,760,'<tspan id="o_am" font-size="64" fill="#fff">420</tspan> <tspan font-size="34" fill="#cbc"> / <tspan id="o_rs">1200</tspan></tspan>',34,'#fff')+txt(250,792,'<tspan id="o_cal">.50 CAL</tspan>',22,'#bbb');
 t+=rect(560,744,300,36,'#121212cc','#777',2,4)+txt(710,770,'STABILIZER: <tspan fill="'+O+'">ACTIVE</tspan>',20,'#ddd','middle');
 t+=txt(1350,760,'AUTO',26,'#fff','end')+txt(1350,792,'VEHICLE: <tspan id="o_vel">45</tspan> KM/H',20,'#ddd','end');
 return svg(t)}
// ---------- 4. TORRETA DE LANCHA ----------
function bt(){const G='#9affd0',F='#171b1e';let t='';
 t+=`<path fill="${F}" fill-opacity=".95" fill-rule="evenodd" d="M-600 -300H2200V1200H-600Z M330 190h940a60 60 0 0 1 60 60v360a60 60 0 0 1-60 60h-940a60 60 0 0 1-60-60v-360a60 60 0 0 1 60-60Z"/>`;
 t+=rect(270,190,1060,480,'none','#3a4146',10,60)+rect(286,206,1028,448,'none','#6a757a',2,50)+rect(150,160,30,0,'none','none');
 for(const [x,y] of [[300,220],[1300,220],[300,640],[1300,640]])t+=circ(x,y,8,'#4a5156',3,'#1d2125');
 t+=brk(30,70,100,0,0,'none',0)+`<text x="400" y="72" font-size="44" fill="${G}" style="${FONT}">04</text>`+line(462,38,462,90,'#8aa',2)+txt(486,62,'LANCHA DE COMBATE / NAVAL GUNBOAT WEAPON STATION',26,'#fff')+txt(486,92,'PRIMARY: 25mm AUTOCANNON [HE-T]   |   SECONDARY: .50 CAL COAXIAL MG',18,G);
 t+=cinta(800,196,420,'#cfe',16)+txt(800,168,'HEADING: <tspan id="o_az">204° SW</tspan>',18,'#fff','middle');
 t+=txt(1290,252,'VESSEL SPEED:',16,'#cde','end')+txt(1290,276,'<tspan id="o_vel">32 KTS (60 KM/H)</tspan>',18,'#fff','end');
 // retícula verde
 t+=circ(800,430,150,G,2,'none','opacity=".75"')+circ(800,430,90,G,2,'none','opacity=".6"')+circ(800,430,50,G,2,'none','opacity=".5"')
  +line(800,262,800,330,G,2,.7)+line(800,530,800,598,G,2,.7)+line(600,430,690,430,G,2,.7)+line(910,430,1000,430,G,2,.7)
  +brk(640,285,320,290,36,G,3)+brk(770,400,60,60,12,'#f0c040',3)+line(560,430,1040,430,G,1,.35);
 t+=rect(870,330,190,26,'#0f2a22cc',G,1.5,3)+txt(965,349,'TARGET ACQUIRED: <tspan id="o_rng">620</tspan>m',16,G,'middle');
 t+=line(965,356,830,408,G,1.5,.7);
 // escala lateral -5 / +5
 t+=`<path d="M425 330Q390 430 425 530" fill="none" stroke="${G}" stroke-width="2" opacity=".7"/>`+txt(380,442,'-5°',18,'#cde','end')+`<path d="M1175 330Q1210 430 1175 530" fill="none" stroke="${G}" stroke-width="2" opacity=".7"/>`+txt(1220,442,'+5°',18,'#cde');
 // icono de arma
 t+=rect(306,350,130,100,'#143a32cc','#f0c040',3,4)+`<path d="M330 400h70l8-12h18M340 400v18h22v-18M380 400v-10" stroke="${G}" stroke-width="6" fill="none"/>`+txt(371,438,'25mm CANNON',15,'#fff','middle');
 // indicador de cabeceo/balanceo
 t+=circ(1230,430,62,G,2,'none','opacity=".7"')+line(1180,430,1280,430,'#f0c040',3)+circ(1230,430,6,'#f0c040',2)+txt(1230,520,'PITCH: <tspan id="o_pit">+2.1°</tspan> | ROLL: <tspan id="o_rol">-1.4°</tspan>',13,'#cde','middle');
 // inferior
 t+=txt(310,590,'25mm CANNON: <tspan id="o_am">120</tspan> / 300 (HE-T)',16,'#fff')+txt(310,614,'.50 CAL MG: <tspan id="o_mg">650</tspan> / 1200',16,'#fff')+txt(310,638,'TEMP: <tspan id="o_temp" fill="#f0a040">42°C [STABLE]</tspan>',15,'#f0a040')+rect(640,626,110,12,'#3a2a22','#7a5a3a',1,2)+rect(642,628,0,8,'#f08030','none',0,1).replace('width="0"','width="0" id="o_heat"');
 t+=txt(800,646,'GYRO-STABILIZATION: ACTIVE [SEA STATE 3]',16,'#dff','middle');
 t+=txt(1290,590,'LEAD COMPENSATION: ON',15,'#fff','end')+txt(1290,614,'RANGE: <tspan id="o_rng2">620</tspan>m',15,'#fff','end')+txt(1290,642,'ZOOM: <tspan id="o_zoom">4.0x</tspan> / 8.0x (FLIR-TV)',16,'#fff','end');
 return svg(t)}
// ---------- 5. CAÑÓN NAVAL (misión de fuego de artillería) ----------
function nv(){const Y='#f0c960',F='#06090c';let t='';
 t+=`<path fill="${F}" fill-opacity=".9" fill-rule="evenodd" d="M-600 -300H2200V1200H-600Z M800 450m-690 0a690 380 0 1 0 1380 0a690 380 0 1 0-1380 0Z"/>`;
 t+=`<ellipse cx="800" cy="450" rx="700" ry="390" fill="none" stroke="#0a0c0e" stroke-width="30"/><ellipse cx="800" cy="450" rx="690" ry="380" fill="none" stroke="#3a3f44" stroke-width="3"/>`;
 t+=rect(400,102,800,34,'#0c1218cc','#46505a',2,4)+txt(436,127,'05',22,Y)+line(474,110,474,128,'#8aa',2)+txt(490,127,'CAÑÓN NAVAL DE BOMBARDEO / NAVAL ARTILLERY BOMBARDMENT (127mm)',18,'#fff');
 t+=rect(710,152,180,26,'#0c1218cc','#46505a',2,3)+txt(800,171,'BEARING: <tspan id="o_az">084° E</tspan>',16,'#fff','middle');
 t+=cinta(800,208,560,'#cde',14);
 // círculo de impacto
 t+=circ(800,450,300,Y,4)+circ(800,450,300,Y,2,'none','stroke-dasharray="2 8" transform="rotate(0 800 450)" r="280"')+circ(800,450,215,'#ccd',2,'none','opacity=".75"')+circ(800,450,150,'#ccd',2,'none','opacity=".6"')+circ(800,450,100,Y,3,'none','stroke-dasharray="2 9" opacity=".8"');
 t+=line(800,150,800,750,Y,2,.9)+line(500,450,1100,450,Y,2,.9);
 for(let i=-6;i<=6;i++){if(!i)continue;t+=line(800+i*22,450-(i%2?6:10),800+i*22,450+(i%2?6:10),'#fff',2,.9)+line(800-(i%2?6:10),450+i*22,800+(i%2?6:10),450+i*22,'#fff',2,.9)}
 t+=`<path d="M800 450 m0 -85 a85 85 0 0 1 85 85" fill="none" stroke="${Y}" stroke-width="5"/>`;
 t+=`<path d="M620 330l-30-30M980 330l30-30M620 570l-30 30M980 570l30 30" stroke="${Y}" stroke-width="2" stroke-dasharray="3 7"/>`;
 t+=txt(1080,282,'IMPACT PREDICTION ZONE',18,Y)+line(1030,300,1070,282,Y,1.5);
 // elevación (izquierda)
 t+=`<path d="M470 330Q420 450 470 600" fill="none" stroke="#8a8e92" stroke-width="3"/><path id="o_elv" d="M470 600Q420 450 470 330" fill="none" stroke="${Y}" stroke-width="8" stroke-dasharray="0 1000"/>`+rect(230,436,140,28,'#0c1218cc','#46505a',2,3)+txt(240,456,'ELEVATION: <tspan id="o_el">+32.4°</tspan>',15,'#fff')+`<path d="M380 450l22-8v16z" fill="#fff"/>`;
 // zona objetivo
 t+=rect(1030,330,260,92,'#0c1218cc',Y,2,3)+txt(1044,356,'TARGET AREA:',16,Y)+txt(1044,378,'BOMBARDMENT ZONE',16,'#fff')+txt(1044,400,'RANGE: <tspan id="o_rng">2,840</tspan>m',16,'#fff')+txt(1044,418,'TOF: <tspan id="o_tof">6.2</tspan>s (TIME OF FLIGHT)',13,'#ccd');
 t+=brk(1000,342,80,70,14,Y,3);
 t+=brk(1230,612,80,50,10,'#bbb',2)+txt(1330,628,'GRID: <tspan id="o_grid">34N UG 4821 9104</tspan>',14,'#fff')+txt(1330,648,'TARGET LOCK',14,'#bbb');
 // panel inferior
 t+=rect(40,728,1620,150,'#0a1015dd','#46505a',2,4);
 t+=txt(70,760,'HE BOMB (HIGH EXPLOSIVE): <tspan id="o_am">18</tspan> / 60',15,'#fff')+txt(130,826,'<tspan id="o_am2" font-size="54">18</tspan> <tspan font-size="30" fill="#aab">/ 60</tspan>',30,'#fff')+`<path d="M76 806l34-10h22v26h-22l-34-10z" fill="${Y}"/>`+txt(70,858,'PROPULSION: <tspan fill="'+Y+'">FULL CHARGE</tspan>',15,'#fff');
 t+=txt(440,760,'STATUS: <tspan id="o_stat" fill="#7ef08a">READY TO FIRE / DISPARAR</tspan>',15,'#fff')+rect(440,776,360,22,'#222','#556',2,2)+rect(442,778,0,18,'#5be26a','none',0,1).replace('width="0"','width="0" id="o_bar"')+rect(440,820,360,32,'#10161c','#667',2,3)+txt(454,842,'127mm HE-BOMB',16,'#fff');
 t+=circ(880,818,50,Y,6)+circ(880,818,40,'#2a2410',2,'#16130a')+txt(880,812,'CHAMBERED',9,'#bbb','middle')+txt(880,838,'100%',22,Y,'middle');
 t+=txt(990,760,'SHELL TYPE: 127mm HE-BOMB',14,'#fff')+txt(990,786,'MUZZLE VEL: 808 M/S',14,'#fff')+txt(990,812,'WIND CORRECTION: <tspan id="o_wc">-2.4° L</tspan>',14,'#fff')+txt(990,838,'IMPACT RADIUS: 45m',14,'#fff');
 t+=txt(1260,760,'ZOOM: <tspan id="o_zoom">6.0x</tspan> / 12.0x',15,'#fff')+txt(1260,790,'FIRE MISSION: <tspan fill="#7ef08a">ACTIVE</tspan>',15,'#fff')+txt(1260,820,'WARSHIP DECK STABILITY: <tspan fill="#7ef08a">ACTIVE</tspan>',14,'#fff')+txt(1260,842,'[COMPENSATING ROLL]',13,'#ccd');
 return svg(t)}
const MAKE={sn,tk,mg,bt,nv};
// ---------- estado de cada arma de vehículo (munición y calor de adorno que reacciona a tus disparos) ----------
const V={heat:0,mg:1200,can:300,ap:16,he:12,co:800,recT:0,shots:0};
{const vf=vehicleFire;vehicleFire=function(m){const c=vcool;const r=vf.apply(this,arguments);try{if(vcool>c||vcool>0){V.heat=Math.min(1,V.heat+.035);const w=weaponOf(m);
   if(w==='canon'){if(--V.ap<0){V.ap=16;V.recT=3}V.he=V.he}else if(m.t.boat){V.can=Math.max(0,V.can-1);V.mg=Math.max(0,V.mg-3);if(V.can<=0){V.can=300}}else{V.mg=Math.max(0,V.mg-3);if(V.mg<=0){V.mg=1200;V.recT=2}}}}catch(e){}return r}}
// ---------- elegir y actualizar ----------
function quien(){try{
 if(window.OPTICA&&OPTICA.f)return OPTICA.f;
 if(nvT>0)return 'nv';
 if(document.body.classList.contains('zoomveh')){const m=mine_();if(m){if(m.t.cannon)return 'tk';if(m.t.boat)return 'bt';return 'mg'}}
 // (la mira de francotirador ahora es la imagen de miras.js)
 }catch(e){}return null}
const T=(id,v)=>{v=String(v).replace(/\s*\[[^\]]*\]/g,'');if(/[A-Za-zÁ-ú]{3,}/.test(v))return;const n=refs[id]||(refs[id]=root.querySelector('#o_'+id));if(n&&n.textContent!==String(v))n.textContent=v};
const bearing=()=>{let b=(-yaw*180/Math.PI)%360;return b<0?b+360:b};
function rango(){try{const d=new THREE.Vector3();cam.getWorldDirection(d);const w=wallDist(cam.position.clone(),d,900);return w<900?Math.round(w):null}catch(e){return null}}
function pinta(k){if(k!==cur){cur=k;refs={};root.innerHTML=k?(k==='sn'?'<div class="surr"></div>':'')+MAKE[k]().replace(/font-size="(\d+(?:\.\d+)?)"/g,(m,n)=>'font-size="'+Math.round(n*1.4)+'"'):'';root.style.display=k?'block':'none';document.body.classList.toggle('opts',!!k)}}
function upd(dt){const k=quien();pinta(k);if(!k)return;tAct-=dt;if(tAct>0)return;tAct=.1;
 const b=bearing();root.querySelectorAll('[id^="o_cinta"]').forEach(g=>{pintaCinta(g,b)});
 // las cintas necesitan su posición vertical: se leen del id (x+y)
 T('az',Math.round(b)%360+'° '+dirTxt(b));
 const r=rango(),m=mine_();
 V.heat=Math.max(0,V.heat-.1*.25);
 if(V.recT>0)V.recT-=.1;
 if(k==='sn'){const g=guns[gi];T('zoom',(75/(cam.fov||40)).toFixed(1)+'x');T('rng',r?r+'m':'---');T('am',String(Math.max(0,ammo)).padStart(2,'0'));T('rs',reserve);T('cal',(g.n||'').toUpperCase());
  T('wind',(1+Math.round(Math.abs(Math.sin(performance.now()/20000))*5))+' KM/H');T('resp',aim&&Math.hypot(jx,jy)>.2?'INESTABLE':'ESTABLE')}
 else if(k==='tk'){T('rng',r||'---');T('lrf',r||'---');T('ap',V.ap);T('he',V.he);T('co',V.co);T('stat',V.recT>0?'RELOADING':(vcool>0?'LOADING':'READY TO FIRE'))}
 else if(k==='mg'){const v=m&&m.v?Math.abs(m.v.s||0):0;T('am',Math.round(V.mg*.35));T('rs',1200);T('vel',Math.round(v*3.6));T('temp',Math.round(40+V.heat*60)+'°C');
  const a=root.querySelector('#o_arc');if(a)a.setAttribute('stroke-dasharray',Math.round(V.heat*330)+' 1000');const h=root.querySelector('#o_heat');if(h)h.setAttribute('width',Math.round(V.heat*246))}
 else if(k==='bt'){const v=m&&m.v?Math.abs(m.v.s||0):0;T('vel',Math.round(v*1.944)+' KTS ('+Math.round(v*3.6)+' KM/H)');T('rng',r||'---');T('rng2',r||'---');T('am',V.can);T('mg',V.mg);T('zoom',(75/(cam.fov||38)).toFixed(1)+'x');
  T('temp',Math.round(40+V.heat*60)+'°C ['+(V.heat>.6?'HOT':'STABLE')+']');const h=root.querySelector('#o_heat');if(h)h.setAttribute('width',Math.round(V.heat*106));
  T('pit',(Math.sin(performance.now()/1100)*2.5).toFixed(1)+'°');T('rol',(Math.sin(performance.now()/1700)*1.6).toFixed(1)+'°')}
 else if(k==='nv'&&nvInfo){T('rng',nvInfo.r.toLocaleString('en-US'));T('tof',nvInfo.tof.toFixed(1));T('el',(nvInfo.el>=0?'+':'')+nvInfo.el.toFixed(1)+'°');T('grid','34N UG '+(4000+Math.round(nvInfo.x)).toString().slice(-4)+' '+(9000+Math.round(nvInfo.z)).toString().slice(-4));
  T('am',nvInfo.left);T('am2',nvInfo.left);const el=root.querySelector('#o_elv');if(el)el.setAttribute('stroke-dasharray',Math.round(Math.min(1,nvInfo.el/60)*300)+' 1000');
  const bar=root.querySelector('#o_bar');if(bar)bar.setAttribute('width',Math.round(Math.min(1,1-nvT/nvInfo.dur)*356));T('stat',nvT>nvInfo.dur*.5?'FIRING / FUEGO':'READY TO FIRE / DISPARAR')}}
// la cinta de brújula se coloca en su "y": se guarda en el atributo al crearla
const _cinta=cinta;
// misión de fuego: al pedir artillería se muestra el cañón naval unos segundos
{const ac=apCall;apCall=function(k){const antes=AP.q.length;const r=ac.apply(this,arguments);try{if(k==='art'&&AP.q.length>antes){const p=apTarget();const rr=p?Math.hypot(p.x-pos.x,p.z-pos.z):1200;nvInfo={r:Math.round(rr*5),tof:4.5+rr/200,el:Math.min(75,10+rr/9),x:p?p.x:0,z:p?p.z:0,left:7,dur:6};nvT=nvInfo.dur}}catch(e){}return r}}
const uv=updateVehicles;updateVehicles=function(dt){const r=uv.apply(this,arguments);try{if(nvT>0){nvT-=dt;if(nvInfo)nvInfo.left=Math.max(0,7-Math.floor((nvInfo.dur-nvT)/.85))}upd(dt)}catch(e){if(!window._oe){window._oe=1;console.error('opticas',e)}}return r};
window.OPTICA={quien,pinta,f:null};
})();
