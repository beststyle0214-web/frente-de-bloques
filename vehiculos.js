// Vehículos: bicicleta, moto, todoterreno, camión de convoy, tanque, helicóptero y avión de combate
const VTYPES={
 bici:{n:'Bicicleta',hp:90,max:10.5,acc:9,turn:2.6,len:1.8,w:.7,h:1.5,seats:[[0,.35,.1]],bala:1,expl:1,cam:[3.6,2.3],quiet:1},
 moto:{n:'Moto',hp:180,max:19,acc:13,turn:2.2,len:2.2,w:.8,h:1.5,seats:[[0,.28,.05],[0,.36,.6]],bala:.8,expl:1,cam:[4.4,2.5]},
 jeep:{n:'Todoterreno',hp:450,max:15,acc:9,turn:1.6,len:3.8,w:2,h:2,seats:[[.45,.35,-.2],[0,.95,.9],[-.45,.35,-.2],[-.45,.45,.9]],gun:1,bala:.5,expl:1.3,cam:[7,3.6]},
 camion:{n:'Camión de convoy',hp:800,max:12,acc:6,turn:1.15,len:6,w:2.4,h:3,seats:[[.55,.75,-2],[-.55,.75,-2],[.7,.8,.1],[-.7,.8,.1],[.7,.8,1.2],[-.7,.8,1.2],[.7,.8,2.3],[-.7,.8,2.3]],bala:.3,expl:1.1,cam:[9.5,4.8]},
 tanque:{n:'Tanque',hp:1400,max:7.5,acc:4,turn:.95,len:5.4,w:2.8,h:2.5,seats:[[0,.6,0],[0,1.2,0]],cannon:1,gun:1,armor:1,bala:0,expl:1,cam:[9,4.6]},
 heli:{n:'Helicóptero',hp:650,max:20,acc:8,turn:1.5,len:6.4,w:2.2,h:2.6,seats:[[0,.75,-1.5],[1,.7,-.1],[-1,.7,-.1],[-1,.7,.7]],fly:1,lift:8,rocket:1,gun:1,bala:.45,expl:1.2,cam:[12,3.6]},
 humvee:{n:'Humvee',hp:600,max:17,acc:10,turn:1.6,len:4.4,w:2.2,h:2.2,seats:[[.55,.4,-.1],[0,1,.9],[-.55,.4,-.1],[-.55,.5,1.2]],gun:1,bala:.4,expl:1.3,cam:[7,3.6]},
 apc:{n:'Blindado 8x8',hp:1700,max:11,acc:5,turn:1,len:7.2,w:2.9,h:2.6,seats:[[.6,.9,-2.2],[0,1.5,.8],[-.6,.9,-2.2],[.7,.9,.5],[-.7,.9,.5],[.7,.9,1.8],[-.7,.9,1.8]],gun:1,armor:1,bala:.05,expl:1,cam:[10,4.8]},
 cisterna:{n:'Camión cisterna',hp:700,max:11,acc:5,turn:1.1,len:8,w:2.6,h:3.2,seats:[[.55,.9,-3],[-.55,.9,-3]],bala:.35,expl:2.2,cam:[10,5]},
 sanitario:{n:'Camión sanitario',hp:600,max:13,acc:6.5,turn:1.2,len:6.5,w:2.5,h:3.2,seats:[[.55,.9,-2.2],[-.55,.9,-2.2],[.6,.9,.2],[-.6,.9,.2]],bala:.4,expl:1.2,cam:[9.5,4.8],medic:1},
 lanzacohetes:{n:'Camión lanzacohetes',hp:800,max:11.5,acc:5.5,turn:1.1,len:7.5,w:2.6,h:3.4,seats:[[.55,.9,-2.8],[-.55,.9,-2.8]],rocket:1,bala:.3,expl:1.5,cam:[10,5]},
 patrulla:{n:'Patrulla',hp:380,max:21,acc:12,turn:2,len:4.2,w:1.95,h:1.7,seats:[[.45,.4,-.15],[-.45,.4,-.15],[.45,.4,.95],[-.45,.4,.95]],bala:.55,expl:1.3,cam:[7,3.4]},
 avion:{n:'Avión caza',hp:500,max:40,acc:14,turn:1.35,len:7,w:2.4,h:2,seats:[[0,.9,-1.2]],fly:2,lift:11,mg0:1,bombs:1,armor:1,bala:.35,expl:1.3,cam:[14,3.8]}};
function vehicleModel(type,tm){const g=new T.Group();g.rotation.order='YXZ';g.userData.veh=1;
 const olive=[0x8f8a52,0x4d5348][tm],dark=0x1b1c1e,tire=0x232325,rim=0x9a9da2,tc=colors[tm],glass=0x8fb8cc,L=[],U=[];
 const wheel=(x,y,z,r,t)=>L.push(['c',r,t,x,y,z,tire,0,Math.PI/2],['c',r*.5,t+.04,x,y,z,rim,0,Math.PI/2]);
 const bar=(a,b,r,c)=>L.push(['s',r,r,a,b,c]);
 let bikeParts=null;
 if(type==='bici'){bikeParts=[];for(const z of[-.62,.62]){const W=[];for(let k=0;k<12;k++){const a=k*Math.PI/6,b=a+Math.PI/6;W.push(['s',.035,.035,[0,Math.sin(a)*.32,Math.cos(a)*.32],[0,Math.sin(b)*.32,Math.cos(b)*.32],tire]);if(k%2)W.push(['s',.008,.008,[0,0,0],[0,Math.sin(a)*.3,Math.cos(a)*.3],rim])}W.push(['c',.05,.1,0,0,0,rim,0,Math.PI/2]);const wm=merged(W);wm.position.set(0,.34,z);bikeParts.push(wm)}
  const A=[0,.34,.62],B=[0,.36,.08],C=[0,.78,.2],D=[0,.82,-.45],E=[0,.34,-.62];for(const[p,q]of[[A,B],[A,C],[B,C],[B,D],[C,D],[D,E]])bar(p,q,.028,tc);bar(D,[0,1,-.42],.022,dark);bar([-.3,1,-.42],[.3,1,-.42],.022,dark);L.push(['b',.12,.06,.28,0,.88,.22,dark],['b',.34,.03,.07,0,.34,.08,rim]);{const cr=merged([['s',.03,.03,[0,0,.16],[0,0,-.16],rim],['s',.03,.03,[0,-.17,0],[0,.17,0],rim],['b',.16,.04,.1,.08,.17,0,dark],['b',.16,.04,.1,-.08,-.17,0,dark],['c',.07,.04,0,0,0,dark,0,Math.PI/2]]);cr.position.set(0,.34,.08);bikeParts.push(cr)}}
 else if(type==='moto'){wheel(0,.38,-.8,.38,.16);wheel(0,.38,.75,.38,.24);L.push(['b',.34,.34,.62,0,.55,-.05,dark],['b',.4,.26,.55,0,.84,-.22,olive],['b',.32,.14,.78,0,.84,.4,dark],['b',.3,.2,.35,0,.72,.82,olive],['b',.36,.1,.4,0,.82,-.76,olive],['b',.2,.18,.08,0,.98,-.7,olive],['b',.12,.1,.03,0,.98,-.75,0xfff2b0],['b',.4,.04,.42,0,.42,-.05,rim],['b',.14,.1,.04,0,.82,1.02,0xd02a1a],['b',.42,.05,.18,0,.9,-.2,tc]);
  for(const s of[-1,1]){bar([s*.12,.38,-.8],[s*.12,1.08,-.55],.035,rim);bar([s*.22,.5,.2],[s*.22,.46,1],.055,rim)}bar([-.38,1.13,-.52],[.38,1.13,-.52],.028,dark)}
 else if(type==='jeep'){for(const x of[-.95,.95])for(const z of[-1.25,1.25]){wheel(x,.45,z,.45,.34);L.push(['b',.42,.1,1.1,x*.98,.96,z,dark])}
  L.push(['b',1.65,.3,3.6,0,.62,0,olive],['b',1.7,.45,1.15,0,.98,-1.25,olive],['b',1.5,.06,1,0,1.23,-1.25,olive],['b',1.9,.28,.18,0,.62,-1.92,dark],['b',1.9,.28,.18,0,.62,1.92,dark],['b',1.1,.28,.04,0,.98,-1.84,dark],['b',.1,.5,2.3,.9,1.02,.6,olive],['b',.1,.5,2.3,-.9,1.02,.6,olive],['b',1.8,.5,.1,0,1.02,1.75,olive],['b',1.75,.08,.1,0,1.92,-.65,dark],['c',.4,.18,0,1.1,2.02,tire,Math.PI/2],['b',.02,.9,.02,.75,1.7,1.7,dark],['b',.42,.05,.5,.9,1.3,.2,tc],['b',.42,.05,.5,-.9,1.3,.2,tc]);
  for(let x=-.45;x<=.45;x+=.15)L.push(['b',.05,.24,.03,x,.98,-1.86,rim]);for(const s of[-1,1]){L.push(['b',.24,.18,.05,s*.65,1.02,-1.85,0xfff2b0],['b',.08,.7,.08,s*.85,1.58,-.65,dark],['b',.08,.9,.08,s*.85,1.7,.55,dark],['b',.08,.08,1.2,s*.85,2.12,.55,dark]);for(const[x,z]of[[.45,.05],[.45,1.15]])L.push(['b',.5,.14,.45,s*x,.84,z,0x4a3a28],['b',.5,.5,.12,s*x,1.12,z+.24,0x4a3a28])}
  L.push(['b',1.75,.5,.03,0,1.62,-.68,glass],['b',.12,.7,.12,0,1.2,.75,dark]);U.push(['b',.16,.18,.5,0,0,0,dark],['c',.04,.8,0,.03,-.6,dark,Math.PI/2],['b',.5,.45,.05,0,.05,-.2,olive],['b',.16,.2,.22,.18,-.02,0,0x5c5a30])}
 else if(type==='camion'){for(const x of[-1.1,1.1])for(const z of[-2.1,.9,2.15]){wheel(x,.55,z,.55,.38)}
  L.push(['b',1.6,.3,5.8,0,.75,0,dark],['b',2.3,1.5,1.5,0,1.7,-2.1,olive],['b',2.32,.12,1.55,0,2.5,-2.1,olive],['b',2.05,.65,.04,0,2.02,-2.87,glass],['b',.07,.68,.06,0,2.02,-2.89,olive],['b',2.4,.35,.2,0,.9,-2.95,dark],['b',2.3,.15,3.8,0,1.05,1.05,olive],['b',2.3,.7,.12,0,1.45,-.85,olive],['b',2.35,.2,.1,0,1.55,-2.88,tc]);
  for(const s of[-1,1]){L.push(['b',.04,.6,.95,s*1.17,2.02,-2.15,glass],['b',.1,.55,3.8,s*1.13,1.4,1.05,olive],['b',.28,.2,.05,s*.8,1.35,-2.9,0xfff2b0],['b',.12,.3,.08,s*1.25,2,-2.9,dark],['b',.34,.12,3.5,s*.82,1.35,1.2,0x6a4a2a]);for(const z of[-.65,1.05,2.85])L.push(['b',.07,1.45,.07,s*1.1,2.35,z,dark]);L.push(['b',.07,.07,3.55,s*1.1,3.07,1.1,dark])}
  for(const z of[-.65,.2,1.05,1.95,2.85])L.push(['b',2.27,.07,.1,0,3.1,z,0x9a8a60]);L.push(['b',2.3,.08,2.1,0,3.15,.2,0xb3a273])}
 else if(type==='heli'){const body_=[0x7d7a48,0x454b42][tm];
  L.push(['d',1.2,0,1.35,-1.1,body_,.95,.9,1.35],['d',.9,0,1.55,-1.85,glass,.9,.75,1],['b',1.9,.12,2.4,0,.62,.1,body_],['b',1.9,.14,2.4,0,2.25,.1,body_],['b',1.6,1.5,.5,0,1.45,1.35,body_],['s',.5,.16,[0,1.75,1.4],[0,1.85,5.2],body_],['b',.1,1.3,.6,0,2.35,5.2,body_,-.25],['b',1.7,.08,.4,0,1.85,4.6,tc],['c',.55,.06,.18,2.4,5.25,dark,0,Math.PI/2],['c',.2,.5,0,2.5,0,dark,0],['b',.5,.3,.9,0,2.45,.6,dark],['b',.3,.1,.1,0,1.1,-2.75,0xfff2b0],['b',1.94,.12,.3,0,2.12,.1,tc]);
  for(const s of[-1,1]){L.push(['b',.1,1.6,.1,s*.93,1.43,-1,dark],['b',.1,1.6,.1,s*.93,1.43,1.15,dark],['b',.09,.09,4,s*1.15,.06,-.2,dark],['b',.6,.09,.7,s*1.35,1,.9,body_]);bar([s*1.15,.1,-1.2],[s*.7,.65,-1.1],.05,dark);bar([s*1.15,.1,.9],[s*.7,.65,.8],.05,dark);L.push(['c',.2,1.1,s*1.6,.9,.7,0x55584c,Math.PI/2],['c',.12,.05,s*1.6,.9,.13,0xc03020,Math.PI/2])}
  L.push(['b',.12,.14,.8,1.15,1.05,-.7,dark],['c',.035,.7,1.15,1.07,-1.35,dark,Math.PI/2])}
 else if(type==='avion'){const body_=[0x9a9a86,0x5d636b][tm];
  L.push(['s',.62,.55,[0,1.25,2.6],[0,1.3,-1.2],body_],['s',.55,.08,[0,1.3,-1.2],[0,1.15,-4],body_],['d',.46,0,1.75,-1.35,glass,.85,.7,2],['c',.5,.5,0,1.25,2.85,dark,Math.PI/2],['c',.34,.52,0,1.25,2.86,0xff8a30,Math.PI/2],['b',.12,1.5,1.1,0,2.35,2.4,body_,.45],['b',.14,.35,.7,0,2.9,2.75,tc,.45]);
  for(const s of[-1,1]){L.push(['b',2.4,.12,1.5,s*1.55,1.15,.55,body_,0,s*-.45],['b',1,.1,.8,s*2.7,1.14,1.35,body_,0,s*-.45],['b',.5,.13,.8,s*3.05,1.16,1.55,tc,0,s*-.45],['b',1.2,.1,.75,s*.95,1.2,2.65,body_,0,s*-.35],['b',.5,.5,1.5,s*.65,1.15,.1,dark],['c',.13,1.9,s*1.8,.9,.7,0xe6e6e0,Math.PI/2],['s',.13,.02,[s*1.8,.9,-.25],[s*1.8,.9,-.6],0xc03020]);bar([s*.55,1,.8],[s*.95,.28,.8],.06,rim);L.push(['c',.27,.22,s*.95,.27,.8,tire,0,Math.PI/2])}
  bar([0,1,-2.4],[0,.25,-2.4],.06,rim);L.push(['c',.24,.2,0,.24,-2.4,tire,0,Math.PI/2])}
 else if(type==='humvee'){const tan=[0xc2a878,0x6a6e56][tm];for(const x of[-1.05,1.05])for(const z of[-1.4,1.4])wheel(x,.5,z,.5,.4);
  L.push(['b',2.1,.5,4.2,0,.85,0,tan],['b',1.9,.45,1.4,0,1.15,-1.45,tan],['b',2,.95,1.7,0,1.5,.3,tan],['b',1.9,.5,.04,0,1.65,-.57,glass],['b',2,.7,1.3,0,1.25,1.65,tan],['b',2.2,.25,.25,0,.7,-2.2,dark],['b',2.2,.25,.25,0,.7,2.2,dark],['b',.3,.2,.06,.7,1.2,-2.18,0xfff2b0],['b',.3,.2,.06,-.7,1.2,-2.18,0xfff2b0],['b',1.8,.1,1.8,0,2,.3,shade(tan,.85)]);
  for(const s of[-1,1])L.push(['b',.06,.55,.9,s*1.02,1.55,-.2,glass],['b',.5,.12,1.5,s*1.18,.55,0,dark]);
  U.push(['c',.5,.12,0,0,0,dark,0],['b',.9,.55,.06,0,.3,-.4,tan],['c',.05,1.1,0,.32,-.85,dark],['b',.14,.14,.4,0,.3,-.1,dark])}
 else if(type==='apc'){for(const x of[-1.4,1.4])for(const z of[-2.7,-.9,.9,2.7])wheel(x,.65,z,.65,.5);
  L.push(['b',2.9,.95,7,0,1.25,0,olive],['b',2.6,.7,4.6,0,2,.8,olive],['b',2.7,.14,2,0,1.85,-3,olive,-.45],['b',2.2,.3,.9,0,1.5,-3.5,olive],['b',2.3,.18,.12,0,.9,-3.6,dark],['b',.35,.22,.08,.9,1.6,-3.55,0xfff2b0],['b',.35,.22,.08,-.9,1.6,-3.55,0xfff2b0],['b',2.5,.1,.1,0,2.4,-1.4,dark]);
  for(const s of[-1,1])L.push(['b',.12,.9,5.5,s*1.5,1.45,0,shade(olive,.85)],['b',.08,.3,1.1,s*1.31,2.2,-1.4,glass]);
  U.push(['b',1.9,.6,2,0,.8,0,olive],['b',1.3,.3,1.2,0,1.2,.1,shade(olive,.9)],['c',.08,2.6,0,1.05,-1.7,dark],['c',.14,.5,0,1.05,-.7,dark],['b',.3,.3,.4,.6,1.2,.6,dark])}
 else if(type==='cisterna'){for(const x of[-1.15,1.15])for(const z of[-2.6,.2,1.6,3])wheel(x,.58,z,.58,.4);
  L.push(['b',1.7,.3,8,0,.85,0,dark],['b',2.4,1.6,1.7,0,1.8,-2.9,olive],['b',2.4,.12,1.7,0,2.65,-2.9,olive],['b',2.1,.7,.04,0,2.2,-3.76,glass],['b',2.4,.35,.2,0,.95,-3.85,dark],['b',.3,.2,.06,.8,1.3,-3.8,0xfff2b0],['b',.3,.2,.06,-.8,1.3,-3.8,0xfff2b0],['c',1.15,5.4,0,1.95,.8,0xd5d6d2],['c',.9,.15,0,3.08,.4,STEEL,0],['b',.14,.14,5.2,0,3.2,.8,STEEL],['c',1.17,.12,0,1.95,3.55,0x8a8d90],['c',1.17,.12,0,1.95,-1.9,0x8a8d90],['b',.4,.5,.4,1.2,.4,-.8,dark],['b',2.2,.25,.8,0,1.3,-1.5,olive]);
  for(const s of[-1,1])L.push(['b',.06,.5,.9,s*1.22,2.3,-2.9,glass],['b',.05,.2,4.8,s*1.2,1.2,.8,0xc9322a])}
 else if(type==='sanitario'){for(const x of[-1.15,1.15])for(const z of[-2.1,.9,2.3])wheel(x,.55,z,.55,.38);
  L.push(['b',1.7,.3,6,0,.8,0,dark],['b',2.3,1.5,1.5,0,1.7,-2.4,olive],['b',2.32,.12,1.55,0,2.5,-2.4,olive],['b',2.05,.65,.04,0,2.02,-3.17,glass],['b',2.4,.35,.2,0,.9,-3.25,dark],['b',.3,.2,.06,.8,1.2,-3.2,0xfff2b0],['b',.3,.2,.06,-.8,1.2,-3.2,0xfff2b0],['b',2.45,2.2,3.9,0,2.25,.9,0xf0f0ec],['b',2.5,.15,4,0,3.4,.9,0xd8d8d4],['b',.4,.14,.7,0,3.55,-.6,0xc9322a]);
  for(const s of[-1,1])L.push(['b',.05,.9,.28,s*1.24,2.4,.9,0xc9322a],['b',.05,.28,.9,s*1.24,2.4,.9,0xc9322a],['b',.04,.6,.95,s*1.17,2.02,-2.4,glass],['b',.08,.6,.08,s*1.1,2.3,-.9,dark]);L.push(['b',.9,.9,.05,0,2.4,2.86,0xc9322a],['b',.9,.2,.05,0,2.4,2.87,0xf0f0ec],['b',.2,.9,.05,0,2.4,2.87,0xf0f0ec])}
 else if(type==='lanzacohetes'){for(const x of[-1.15,1.15])for(const z of[-2.6,-.2,1.2,2.6])wheel(x,.58,z,.58,.4);
  L.push(['b',1.7,.3,7,0,.85,0,dark],['b',2.4,1.6,1.7,0,1.8,-2.8,olive],['b',2.4,.12,1.7,0,2.65,-2.8,olive],['b',2.1,.7,.04,0,2.2,-3.66,glass],['b',2.4,.35,.2,0,.95,-3.75,dark],['b',.3,.2,.06,.8,1.3,-3.7,0xfff2b0],['b',.3,.2,.06,-.8,1.3,-3.7,0xfff2b0],['b',2.3,.25,4.2,0,1.15,1.2,olive],['b',.8,.5,.6,1.3,.5,-2.8,dark]);
  U.push(['b',2.2,.5,3.2,0,-.2,.2,olive],['b',2.3,.15,3.4,0,.1,.3,shade(olive,.8)]);for(let i=0;i<6;i++){const x=-.7+(i%3)*.7,y=.35+Math.floor(i/3)*.65;U.push(['s',.2,.2,[x,y,1.8],[x,y+.9,-1.8],i%2?dark:0x55584c],['s',.12,.12,[x,y+.9,-1.8],[x,y+.95,-2.05],0xc03020])}}
 else{for(const s of[-1,1]){L.push(['b',.62,.7,5.2,s*1.12,.5,0,tire],['b',.7,.14,5.4,s*1.12,.98,0,olive],['b',.08,.45,4.4,s*1.46,.7,0,olive],['b',.1,.2,.8,s*1.48,.98,1.4,tc]);for(let z=-2.1;z<=2.2;z+=.7)L.push(['c',.3,.68,s*1.13,.38,z,0x5a5c52,0,Math.PI/2],['c',.1,.72,s*1.13,.38,z,rim,0,Math.PI/2]);for(let z=-2.55;z<=2.6;z+=.25)L.push(['b',.66,.05,.08,s*1.12,.13,z,0x4a4a4c])}
  L.push(['b',1.7,.7,4.9,0,.9,0,olive],['b',2.1,.35,.9,0,1.05,-2.35,olive,-.35],['b',1.6,.1,1.3,0,1.3,1.8,dark],['b',.25,.2,.1,.7,1.15,-2.75,0xfff2b0],['b',.25,.2,.1,-.7,1.15,-2.75,0xfff2b0]);for(let z=1.35;z<2.4;z+=.2)L.push(['b',1.3,.05,.07,0,1.37,z,0x55584c]);
  U.push(['b',2,.55,2.2,0,0,.15,olive],['b',1.5,.4,.7,0,-.02,-1.2,olive],['c',.13,3,0,.02,-2.9,0x4a4c44,Math.PI/2],['c',.19,.45,0,.02,-4.3,dark,Math.PI/2],['c',.2,.5,0,.02,-2.4,olive,Math.PI/2],['c',.42,.18,.45,.36,.35,dark,0],['c',.36,.08,-.45,.32,.35,olive,0],['b',.1,.12,.55,.45,.62,0,dark],['c',.03,.55,.45,.64,-.45,dark,Math.PI/2],['b',2.04,.1,.9,0,.08,.55,tc],['b',.02,1.2,.02,-.85,.85,1.05,dark],['b',1.4,.3,.35,0,-.05,1.4,0x5c5a30])}
 g.add(merged(L));if(bikeParts)for(const bp of bikeParts)g.add(bp);let turret=null;if(U.length){turret=merged(U);turret.position.set(0,type==='tanque'?1.55:1.85,type==='tanque'?0:.75);g.add(turret)}let rotor=null,tail=null;if(type==='heli'){rotor=merged([['b',9,.06,.32,0,0,0,dark],['b',.32,.06,9,0,0,0,dark],['c',.22,.22,0,0,0,rim,0],...[-4.3,4.3].flatMap(u=>[['b',.4,.07,.33,u,0,0,0xe0c030],['b',.33,.07,.4,0,0,u,0xe0c030]])]);rotor.position.set(0,2.85,0);tail=merged([['b',.05,1.7,.14,0,0,0,dark],['b',.05,.14,1.7,0,0,0,dark]]);tail.position.set(.38,2.4,5.25);g.add(rotor,tail)}
 scene.add(g);return{g,turret,rotor,tail,bike:bikeParts}}
// ----- estado -----
let vehs=[],vcool=0,vmode='';
const mine_=()=>{for(const v of vehs){const s=v.seats.indexOf(id);if(s>=0)return{v,s,t:VTYPES[v.type]}}return null};
function seatOf(pid){for(const v of vehs){const s=v.seats.indexOf(pid);if(s>=0)return{v,s,t:VTYPES[v.type]}}return null}
const armored=pid=>!!seatOf(pid)?.t.armor;
const isDriver=m=>m&&m.s===0;
// círculos que cubren el largo del vehículo
function body(type,x,z,r){const t=VTYPES[type],n=Math.max(1,Math.ceil((t.len-t.w)/(t.w*.8))),l=[];for(let i=0;i<=n;i++){const k=(t.len/2-t.w/2)*(i/n*2-1);l.push([x-Math.sin(r)*k,z-Math.cos(r)*k])}return l}
function canPlace(type,x,z,y,r,self){const t=VTYPES[type],rad=t.w/2,mine=body(type,x,z,r);
 for(const[px,pz]of mine)if(Math.abs(px)>WH-1||Math.abs(pz)>WH-1||blocked(px,pz,y,t.h,.45,rad*.92))return false;
 for(const o of vehs)if(o!==self&&o.hp>0&&Math.abs(o.y-y)<2&&Math.hypot(o.x-x,o.z-z)<8){const q=rad+VTYPES[o.type].w/2;if(body(o.type,o.x,o.z,o.r).some(([a,b])=>mine.some(([c,d])=>Math.hypot(a-c,b-d)<q*.95)))return false}return true}
// busca sitio libre y, si se puede, con camino despejado por delante
function spot(type,x,z,r){for(const ahead of[[0,3,6,9,12],[0,3],[0]])for(let q=0;q<22;q++)for(let a=0;a<(q?q*8:1);a++){const an=a/(q*8||1)*6.283,px=x+Math.cos(an)*q*1.2,pz=z+Math.sin(an)*q*1.2;if(ahead.every(k=>canPlace(type,px-Math.sin(r)*k,pz-Math.cos(r)*k,cmHeight(px,pz),r,null))&&Math.abs(floor(px,pz,cmHeight(px,pz)+.5,.1,1)-cmHeight(px,pz))<.05)return[px,pz]}return[x,z]}
function leaveAll(){wasIn=null;lift=liftDown=0;closeChute();document.body.classList.remove('envehiculo','enaire','enjet');if(myModelVisible.m){dropSoldier(myModelVisible.m);myModelVisible.m=null}}
function resetVehicles(){leaveAll();for(const v of vehs){scene.remove(v.g);v.g.traverse(o=>o.geometry?.dispose())}vehs=[];vmode=mode;
 const list=[];for(const tm of[0,1]){const q=tm?-1:1,r=tm?Math.PI:0;if(mode==='zombis'){list.push(['bici',tm,-9,20*q,r],['moto',tm,9,20*q,r]);if(!tm)list.push(['jeep',tm,22,8,r]);else list.push(['jeep',tm,-22,-8,r])}else list.push(['tanque',tm,-16*q,100*q,r],['jeep',tm,10*q,97*q,r],['camion',tm,-6*q,106*q,r],['moto',tm,22*q,98*q,r],['bici',tm,38*q,104*q,r],['heli',tm,20*q,108*q,r],['avion',tm,-24*q,101*q,r],['humvee',tm,4*q,97*q,r],['apc',tm,-30*q,96*q,r],['patrulla',tm,34*q,99*q,r],['sanitario',tm,26*q,96*q,r],['lanzacohetes',tm,-12*q,92*q,r],['cisterna',tm,34*q,98*q,r])}
 if(CM){list.length=0;if(!(CM.e&&CM.e.veh===false))for(const[ty,tm,x,z,r]of CM.v||[])if(mode!=='zombis'||['bici','moto','jeep'].includes(ty))list.push([ty,tm,x,z,r])}
 for(const[type,tm,x,z,r]of list){const[px,pz]=spot(type,x,z,r),m=vehicleModel(type,tm);const v={i:vehs.length,type,tm,x:px,y:cmHeight(px,pz),z:pz,r,s:0,tr:r,vy:0,hp:VTYPES[type].hp,home:[px,pz,r],gone:0,seats:VTYPES[type].seats.map(()=>null),g:m.g,turret:m.turret,rotor:m.rotor,tail:m.tail,bike:m.bike,ph:0,pt:performance.now(),roll:0,cool:0};vehs.push(v);placeVeh(v);v.g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=!!ren.shadowMap.enabled})}}
function placeVeh(v){v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.r;const t=VTYPES[v.type];if(t.fly){const air=v.y>.3;v.g.rotation.x=air?-v.s/t.max*(t.fly===1?.22:.07):0;v.g.rotation.z+=((air?v.roll*(t.fly===1?.2:.6):0)-v.g.rotation.z)*.15;if(v.rotor&&(air||v.seats[0]!==null)){const a=performance.now()/45;v.rotor.rotation.y=a;v.tail.rotation.x=a*1.7}}if(v.bike){const n=performance.now(),dt=Math.min(.1,(n-v.pt)/1000);v.pt=n;v.ph+=v.s*dt/.34;const [f,r,cr]=v.bike;f.rotation.x=r.rotation.x=v.ph;cr.rotation.x=v.ph*.9}v.g.visible=v.hp>0;if(v.turret)v.turret.rotation.y=v.tr-v.r}
function seatPoint(v,s){const[x,y,z]=VTYPES[v.type].seats[s],c=Math.cos(v.r),n=Math.sin(v.r);return new T.Vector3(v.x+x*c+z*n,v.y+y,v.z-x*n+z*c)}
// asientos: decide quien dirige la partida
function seatRequest(pid,i,change){if(!isHost)return;const cur=seatOf(pid);if(change){if(!cur)return;const v=cur.v,n=v.seats.length;for(let k=1;k<n;k++){const s=(cur.s+k)%n;if(v.seats[s]===null||typeof v.seats[s]==='string'){const other=v.seats[s];v.seats[s]=pid;v.seats[cur.s]=other;if(cur.s===0)v.s=0;return}}return}
 if(i<0){if(cur){cur.v.seats[cur.s]=null;if(cur.s===0)cur.v.s*=.4}return}
 const v=vehs[i];if(!v||v.hp<=0||cur)return;const a=everyone().find(a=>a.id===pid);if(!a||a.down||isZ(a.t))return;if(v.seats.some(o=>o!==null&&everyone().some(e=>e.id===o&&e.t!==a.t&&!DM())))return;if(DM()&&v.seats.some(o=>o!==null&&typeof o!=='string'))return;
 let s=v.seats.indexOf(null);if(s<0)s=v.seats.findIndex(o=>typeof o==='string');if(s>=0){v.seats[s]=pid;if(s===0)v.tm=a.t===1?1:0}}
function askSeat(i,change){if(isHost)seatRequest(id,i,change);else send({t:'asiento',i,c:change?1:0})}
const nearVeh=()=>down||isZ(team)?null:vehs.filter(v=>v.hp>0&&Math.abs(v.y-py)<1.8&&Math.hypot(v.x-pos.x,v.z-pos.z)<VTYPES[v.type].len/2+1.5).sort((a,b)=>Math.hypot(a.x-pos.x,a.z-pos.z)-Math.hypot(b.x-pos.x,b.z-pos.z))[0];
let wasIn=null;
function enterLeave(){const m=mine_();
 if(m&&!wasIn){setAim(false);setRunOff();slide=0;vault=null;duck=prone=false;['agacha','tirar','deslizar'].forEach(k=>toggle(k,false));reload=0;use=null;yaw=m.v.r;pitch=-.1;closeChute();lift=liftDown=0;if(m.t.bombs)bombs=4;say(m.t.n+(m.s===0?(m.t.fly?' · pilotas: usa subir y bajar':' · conduces'):m.s===1&&m.t.gun?' · artillero':' · pasajero'))}
 if(!m&&wasIn){const v=wasIn.v,t=VTYPES[v.type],c=Math.cos(v.r),n=Math.sin(v.r);let out=null;for(const[x,z]of[[t.w/2+.8,0],[-t.w/2-.8,0],[0,t.len/2+.9],[0,-t.len/2-.9],[t.w/2+1.8,1],[-t.w/2-1.8,1]]){const px=v.x+x*c+z*n,pz=v.z-x*n+z*c;if(!blocked(px,pz,v.y,1.1,.5)){out=[px,pz];break}}
  if(!down){const high=v.y-floor(v.x,v.z,v.y)>4;if(high){pos.x=Math.max(-WH+1,Math.min(WH-1,v.x));pos.z=Math.max(-WH+1,Math.min(WH-1,v.z));py=Math.max(6,v.y-1);vy=0;openChute()}else{if(out){pos.x=out[0];pos.z=out[1]}else{pos.x=v.x;pos.z=v.z}pos.x=Math.max(-WH+.5,Math.min(WH-.5,pos.x));pos.z=Math.max(-WH+.5,Math.min(WH-.5,pos.z));py=floor(pos.x,pos.z,v.y+.5);vy=0}}gunMesh.visible=true;cam.near=.1}
 wasIn=m;const b=document.body.classList;b.toggle('envehiculo',!!m);b.toggle('enaire',!!m&&!!m.t.fly&&m.s===0);b.toggle('enjet',!!m&&!!m.t.bombs)}
// ----- conducción -----
function steer(v,dt,gas,turn){const t=VTYPES[v.type],target=gas>0?gas*t.max:gas*t.max*.4;v.s+=Math.max(-t.acc*2*dt,Math.min(t.acc*dt,target-v.s));
 const nr=v.r-turn*t.turn*dt*Math.max(-1,Math.min(1,v.s/(t.armor?1.5:4)))-(t.armor&&Math.abs(v.s)<1?turn*t.turn*dt:0);if(nr!==v.r&&canPlace(v.type,v.x,v.z,v.y,nr,v))v.r=nr;
 const dx=-Math.sin(v.r)*v.s*dt,dz=-Math.cos(v.r)*v.s*dt;if(!dx&&!dz){return}
 // si quedó encajado, se le deja salir siempre que no atraviese una pared
 const stuck=!canPlace(v.type,v.x,v.z,v.y,v.r,v)&&!blocked(v.x+dx*3,v.z+dz*3,v.y,t.h,.45,.4);
 if(stuck||canPlace(v.type,v.x+dx,v.z+dz,v.y,v.r,v)){v.x+=dx;v.z+=dz}else{if(t.armor&&Math.abs(v.s)>2)crush(v,dx,dz);if(canPlace(v.type,v.x+dx,v.z,v.y,v.r,v)){v.x+=dx;v.s*=.9}else if(canPlace(v.type,v.x,v.z+dz,v.y,v.r,v)){v.z+=dz;v.s*=.9}else{if(Math.abs(v.s)>9)vdamage(v.i,Math.abs(v.s)*3,null);v.s*=-.15}}}
// vuelo: helicóptero y avión de despegue vertical
function airBlocked(v,x,y,z,r){const t=VTYPES[v.type];return body(v.type,x,z,r).some(([a,b])=>blocked(a,b,y,t.h,.2,t.w*.38))}
function fly(v,dt,gas,turn,lift){const t=VTYPES[v.type],ground=floor(v.x,v.z,v.y,.35,Math.max(.85,t.w*.4)),air=v.y>ground+.3,idle=v.seats[0]===null;
 const target=air?(gas>0?gas*t.max:gas<0?(t.fly===1?gas*t.max*.35:0):t.fly===2&&!idle?v.s*.995:0):0;v.s+=Math.max(-t.acc*1.4*dt,Math.min(t.acc*dt,target-v.s));
 const vy=idle?(air?-6:0):lift*t.lift;v.vy+=Math.max(-18*dt,Math.min(18*dt,vy-v.vy));v.roll=air?-turn:0;
 if(air&&turn){const nr=v.r-turn*t.turn*dt;if(!airBlocked(v,v.x,v.y,v.z,nr))v.r=nr}
 // límite del espacio aéreo: media vuelta hacia el mapa
 if(Math.max(Math.abs(v.x),Math.abs(v.z))>WH+90){const d=((Math.atan2(v.x,v.z)-v.r+9.425)%6.283)-3.1416;v.r+=Math.sign(d)*Math.min(Math.abs(d),2.5*dt)}
 const dx=-Math.sin(v.r)*v.s*dt,dz=-Math.cos(v.r)*v.s*dt;
 if(dx||dz){if(!airBlocked(v,v.x+dx,v.y,v.z+dz,v.r)){v.x=Math.max(-155,Math.min(155,v.x+dx));v.z=Math.max(-155,Math.min(155,v.z+dz))}else{if(Math.abs(v.s)>9){vdamage(v.i,Math.round(Math.abs(v.s)*15),null);spark(new T.Vector3(v.x,v.y+1,v.z),0xffa030,12)}v.s*=-.15}}
 let ny=Math.min(48,v.y+v.vy*dt);const g=floor(v.x,v.z,v.y,.35,Math.max(.85,t.w*.4));
 if(v.vy>0&&airBlocked(v,v.x,ny,v.z,v.r)&&!airBlocked(v,v.x,v.y,v.z,v.r)){ny=v.y;v.vy=0}
 if(ny<=g){if(v.vy<-9.5)vdamage(v.i,Math.round(-v.vy*22),null);ny=g;v.vy=0;if(gas<=0)v.s*=Math.max(0,1-5*dt)}v.y=ny}
// armas según el asiento
const weaponOf=m=>m.s===0?(m.t.cannon?'canon':m.t.rocket?'cohete':m.t.mg0?'mg':null):m.s===1&&m.t.gun?'mg':null;
let lift=0,liftDown=0,bombCool=0,bombs=4,bombT=0,chute=null;
function dropBomb(){const m=mine_();if(!m||!m.t.bombs||down||bombCool>0)return;const v=m.v;if(v.y<6){say('Sube más para soltar bombas');return}if(bombs<1){say('Sin bombas, espera');return}bombs--;bombCool=.5;
 const g=[v.x,v.y-.4,v.z,-Math.sin(v.r)*v.s*.8,Math.min(0,v.vy),-Math.cos(v.r)*v.s*.8,'bomba',newUid(),team,id,0];throwG(g,true);send({t:'granada',g});sound(.2,900,.5)}
// paracaídas al saltar desde el aire
function openChute(){closeChute();const m=merged([['d',1.4,0,3.9,0,0xc8b890,1,.45,1],['d',.9,0,4.2,0,colors[team===1?1:0],1,.35,1],['s',.012,.012,[-.25,1.4,0],[-1.1,3.8,0],0x222222],['s',.012,.012,[.25,1.4,0],[1.1,3.8,0],0x222222],['s',.012,.012,[0,1.4,.2],[0,3.8,1.1],0x222222],['s',.012,.012,[0,1.4,-.2],[0,3.8,-1.1],0x222222]]);m.userData.veh=1;scene.add(m);chute=m;say('Paracaídas abierto')}
function closeChute(){if(chute){scene.remove(chute);chute.geometry.dispose();chute=null}}
function updateChute(){if(!chute)return;if(down||mine_()||(py<=floor(pos.x,pos.z,py)+.12&&vy>=-5)){closeChute();return}if(vy<-4.2)vy=-4.2;chute.position.set(pos.x,py,pos.z)}
// el tanque aplasta cajas, sacos y muros
function crush(v,dx,dz){const t=VTYPES[v.type],l=Math.hypot(dx,dz)||1,x=v.x+dx/l*(t.len/2),z=v.z+dz/l*(t.len/2),ids=walls.filter(w=>w.bid!==undefined&&!w.hard&&w.y0<v.y+2&&w.h>v.y+.45&&Math.hypot(Math.max(0,Math.abs(x-w.x)-w.w),Math.max(0,Math.abs(z-w.z)-w.d))<t.w/2+.2&&Math.abs(v.s)>5&&wallDamage(w,40+Math.abs(v.s)*9)).map(w=>w.bid);
 if(ids.length){ids.forEach(breakWall);send({t:'romper',ids});sound(.5,300,.9);v.s*=.75}}
const hitT=new Map();
function runOver(v){if(Math.abs(v.s)<4.5)return;const t=VTYPES[v.type],c=Math.cos(v.r),n=Math.sin(v.r),now=performance.now();
 for(const a of everyone()){if(a.down||a.id===id||!enemy(team,id,a.t,a.id)||seatOf(a.id))continue;const x=a.p.x-v.x,z=a.p.z-v.z,lx=x*c-z*n,lz=x*n+z*c;if(Math.abs(lx)<t.w/2+.35&&Math.abs(lz)<t.len/2+.4&&Math.abs(a.p.y-v.y)<1.5&&now-(hitT.get(a.id)||0)>900){hitT.set(a.id,now);const d=Math.round(Math.abs(v.s)*(v.type==='bici'?3.5:11));
  if(a.b&&isHost)damageBot(a.b,d,id);else send({t:'dano',to:a.id,d});sound(.15,250,.9);v.s*=.85}}}
// ----- disparo desde vehículos y daño -----
function vehicleHit(origin,dir,max,skip){ray.set(origin,dir);const list=vehs.filter(v=>v.hp>0&&v!==skip);for(const v of list)v.g.updateMatrixWorld(true);const h=ray.intersectObjects(list.map(v=>v.g),true)[0];if(!h||h.distance>max)return null;let o=h.object;while(o.parent&&!o.userData.veh)o=o.parent;return{v:list.find(v=>v.g===o),d:h.distance,p:h.point}}
function vdamage(i,d,by){if(!isHost){send({t:'vdano',i,d,by});return}const v=vehs[i];if(!v||v.hp<=0||d<=0)return;v.hp-=d;if(v.hp>0)return;
 const who=v.seats.slice(),c=new T.Vector3(v.x,v.y+1,v.z);v.hp=0;v.seats.fill(null);v.s=0;v.gone=30;placeVeh(v);explosion(c,'obus',{id:by,t:-1},false);send({t:'boom',k:'obus',x:c.x,y:c.y,z:c.z});
 for(const p of who){if(p===null)continue;if(p===id)hurt(999,by===id?null:by,{force:1});else if(typeof p==='string'){const b=bots.find(b=>b.id===p);if(b){b.veh=false;b.plate=0;damageBot(b,999,by)}}else send({t:'dano',to:p,d:999,i:{force:1},...(typeof by==='string'?{bot:1,by}:{})})}}
function vehBlast(c,type,own){const B=BLAST[type];for(const v of vehs){if(v.hp<=0)continue;const t=VTYPES[v.type],dist=Math.max(0,Math.hypot(v.x-c.x,v.y+1-c.y,v.z-c.z)-t.w/2);if(dist>=B.R)continue;
 if(!DM()&&v.seats.some(o=>o!==null)&&own.t===v.tm&&v.seats[0]!==own.id)continue;const k={c4:4.5,mina:3,obus:2.6,cohete:2,bomba:2.8,proximidad:1.8,impacto:1.5,frag:1}[type]||1;vdamage(v.i,Math.round(B.dmg*(1-dist/B.R*.7)*k*t.expl*(t.armor&&(type==='frag'||type==='impacto')?.25:1)),own.id)}}
function aimPoint(skip){const o=cam.position,d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);let l=Math.min(wallDist(o,d,160),160);if(d.y<-.001){const q=o.y/-d.y;if(Math.abs(o.x+d.x*q)>WH+1||Math.abs(o.z+d.z*q)>WH+1)l=Math.min(l,q)}
 scene.updateMatrixWorld();ray.set(o,d);const foes=foesOfMine(),h=ray.intersectObjects(foes.map(f=>f.m),true).find(h=>h.object.visible);let who=null;if(h&&h.distance<l){l=h.distance;who=ownerOf(foes,h.object)}
 const vh=vehicleHit(o,d,l,skip);if(vh){l=vh.d;who=null}return{p:o.clone().addScaledVector(d,l),d,who,veh:vh,l}}
function vehicleFire(m){const v=m.v;if(vcool>0)return;const w=weaponOf(m);if(w==='cohete'){vcool=1.3;const a=aimPoint(v),p=a.p.clone().addScaledVector(a.d,-.3);sfx('launch',new T.Vector3(v.x,v.y+1,v.z),1.2);send({t:'tiro',q:0});const mz=new T.Vector3(v.x,v.y+.9,v.z),dir=p.clone().sub(mz);for(let k=1;k<9;k++)spark(mz.clone().addScaledVector(dir,k/9),k%2?0xffc040:0x999999,2);explosion(p,'cohete',{id,t:team},true);send({t:'boom',k:'cohete',x:p.x,y:p.y,z:p.z})}
 else if(w==='canon'){vcool=2.8;const a=aimPoint(v),p=a.p.clone().addScaledVector(a.d,-.3);sfx('launch',new T.Vector3(v.x,v.y+1.6,v.z),1.5,.5);send({t:'tiro',q:0});const mz=new T.Vector3(v.x-Math.sin(v.tr)*4.4,v.y+1.6,v.z-Math.cos(v.tr)*4.4);spark(mz,0xffc040,14);explosion(p,'obus',{id,t:team},true);send({t:'boom',k:'obus',x:p.x,y:p.y,z:p.z});if(S.opt.vibrate)navigator.vibrate?.(90)}
 else if(w==='mg'){vcool=.11;sfxGun({cat:4},new T.Vector3(v.x,v.y+1.5,v.z));send({t:'tiro',q:0});const a=aimPoint(v);spark(a.p,a.who?0xb02020:0xd8c49c,a.who?5:3);spark(new T.Vector3(v.x-Math.sin(v.tr)*(m.t.fly?3:1.6),v.y+(m.t.fly?1.1:m.t.armor?2.2:1.9),v.z-Math.cos(v.tr)*(m.t.fly?3:1.6)),0xffd040,2);
  if(a.who){hitMark();strike(a.who,24,{w:mainW})}else if(a.veh){const t=VTYPES[a.veh.v.type];if(t.bala){hitMark();vdamage(a.veh.v.i,Math.round(24*t.bala),id)}}}}
function updateVehicles(dt){if(!vehs.length)return;for(const v of vehs)if(VTYPES[v.type].medic&&v.hp>0&&!down&&hp<100&&Math.hypot(v.x-pos.x,v.z-pos.z)<5)hp=Math.min(100,hp+7*dt);enterLeave();updateChute();vcool-=dt;bombCool-=dt;bombT+=dt;if(bombT>5){bombT=0;bombs=Math.min(4,bombs+1)}const m=mine_();
 if(m&&down){askSeat(-1);}
 if(m&&!down){const v=m.v;
  if(m.s===0){const mx=jx+(keys.KeyD||0)-(keys.KeyA||0),my=jy+(keys.KeyS||0)-(keys.KeyW||0);const gas=(!m.t.fly&&!m.t.boat&&window.VBTN)?VBTN.gas(keys):Math.max(-1,Math.min(1,-my*1.25)),tn=Math.abs(mx)>.15?Math.max(-1,Math.min(1,mx)):0;if(m.t.fly)fly(v,dt,gas,tn,(lift||keys.Space?1:0)-(liftDown||keys.KeyC?1:0));else steer(v,dt,gas,tn);runOver(v);if(!isHost){vnet-=dt;if(vnet<=0){vnet=.1;send({t:'veh',i:v.i,x:v.x,y:v.y,z:v.z,r:v.r,s:v.s,tr:v.tr})}}}
  if(weaponOf(m)){let d=((yaw-v.tr+9.425)%6.283)-3.1416;const sp=m.t.cannon?1.5:8;v.tr+=Math.max(-dt*sp,Math.min(dt*sp,d));if(!isHost&&m.s===1){vnet-=dt;if(vnet<=0){vnet=.1;send({t:'veh',i:v.i,tr:v.tr})}}}
  if(firing&&weaponOf(m))vehicleFire(m)}
 for(const v of vehs){const t=VTYPES[v.type];
  if(isHost){if(v.hp<=0){v.gone-=dt;if(v.gone<=0){Object.assign(v,{vy:0,x:v.home[0],z:v.home[1],y:0,r:v.home[2],tr:v.home[2],s:0,hp:t.hp})}}
   const all=everyone();v.seats.forEach((o,k)=>{if(o===null)return;const a=all.find(a=>a.id===o);if(!a||a.down||isZ(a.t)){v.seats[k]=null;if(a?.b)a.b.veh=false}});
   if(v.hp>0){if(t.fly){if((v.seats[0]===null||typeof v.seats[0]==='string')&&(v.y>.01||v.s))fly(v,dt,0,0,0)}else if(v.seats[0]===null&&v.s){steer(v,dt,0,0);if(Math.abs(v.s)<.2)v.s=0}}
   if(isHost&&!t.fly)botDrive(v,dt);crew(v,dt)}
  if(!t.fly&&v.hp>0&&(v.seats[0]===id||(isHost&&(v.seats[0]===null||typeof v.seats[0]==='string')))){const under=floor(v.x,v.z,v.y,.45,Math.max(.85,t.w*.4));if(v.y>under+.01){v.vy-=15*dt;v.y=Math.max(under,v.y+v.vy*dt)}else{v.y=under;v.vy=0}}
  placeVeh(v)}
 // ocupantes en sus asientos
 for(const o of[...bots,...others.values()]){const s=seatOf(o.id);o.m.visible=!s?.t.armor;o.m.userData.seated=!!s;o.m.userData.driver=!!s&&s.s===0;if(s){o.m.position.copy(seatPoint(s.v,s.s)).y-=.3;o.m.rotation.y=s.t.gun&&s.s===1?s.v.tr:s.v.r;pose(o.m,false,s.t.gun&&s.s===1?0:1)}}
 const me=mine_();if(me&&!down){const p=seatPoint(me.v,me.s);pos.x=p.x;pos.z=p.z;py=p.y-.3;vy=0}
 else if(!down)for(const v of vehs){if(v.hp<=0||Math.abs(v.y-py)>1.6)continue;const r=VTYPES[v.type].w/2+.3,dx=pos.x-v.x,dz=pos.z-v.z,c=Math.cos(v.r),n=Math.sin(v.r),lz=dx*n+dz*c,half=Math.max(0,VTYPES[v.type].len/2-r+.3),k=Math.max(-half,Math.min(half,lz)),qx=pos.x-(v.x+k*n),qz=pos.z-(v.z+k*c),l=Math.hypot(qx,qz);if(l<r&&l>.001)move(pos,qx/l*(r-l),qz/l*(r-l),py,bodyH())}}
let vnet=0;
// ----- bots conductores: se suben a un vehiculo de su base y lo llevan a una zona que no es de su equipo -----
function botDrive(v,dt){const t=VTYPES[v.type];if(!CQ()||t.fly||v.hp<=0||playersAboard(v))return;
 v.bd=v.bd||{go:false,wait:Math.random()*8,stuck:0,rev:0,tz:null,life:0};const d=v.bd;
 if(!d.go){d.wait-=dt;if(d.wait>0||v.seats[0]!==null||Math.abs(v.s)>.5)return;const b=bots.find(b=>!b.veh&&!b.down&&b.t===v.tm&&!isZ(b.t)&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+9);if(!b){d.wait=3;return}
  const zs=zones.filter(z=>z.o!==v.tm&&z.x!==0).sort((a,c)=>Math.hypot(a.x-v.x,a.z-v.z)-Math.hypot(c.x-v.x,c.z-v.z));if(!zs.length){d.wait=10;return}
  d.tz=zs[(Math.random()*Math.min(2,zs.length))|0];{const xs=Math.sign(d.tz.x),sz=Math.sign(v.z)||1;const PX=Math.min(76,WH*.62),PZ=Math.min(90,WH*.74);d.path=[[xs*PX,sz*PZ],[xs*PX,0],[d.tz.x,d.tz.z]];d.i=0}b.veh=true;v.seats[0]=b.id;d.go=true;d.life=0;d.stuck=0;d.rev=0;d.nst=0;
  for(let k=1;k<v.seats.length;k++){if(v.seats[k]!==null)continue;const c=bots.find(c=>!c.veh&&!c.down&&c.t===v.tm&&!isZ(c.t)&&Math.hypot(c.m.position.x-v.x,c.m.position.z-v.z)<t.len/2+9);if(c){c.veh=true;v.seats[k]=c.id}}return}
 d.life+=dt;if(typeof v.seats[0]!=='string'){d.go=false;d.wait=15;return}
 const tz=d.tz;let wp=d.path[d.i];if(d.i<d.path.length-1&&Math.hypot(wp[0]-v.x,wp[1]-v.z)<9){d.i++;wp=d.path[d.i]}const dx=wp[0]-v.x,dz=wp[1]-v.z,dist=Math.hypot(tz.x-v.x,tz.z-v.z);
 if(dist<12||d.life>150||tz.o===v.tm||d.nst>=5){d.go=false;d.wait=20+Math.random()*20;v.seats[0]=null;v.bdOff=1;for(let k=0;k<v.seats.length;k++){const o=v.seats[k];if(typeof o==='string'){const b=bots.find(b=>b.id===o);v.seats[k]=null;if(b){b.veh=false;b.m.visible=true;b.m.userData.seated=false;b.m.position.set(v.x+t.w/2+1.2+k*.8,v.y,v.z+(k-1)*.8)}}}steer(v,dt,0,0);return}
 const want=Math.atan2(-dx,-dz);let diff=((want-v.r+9.4248)%6.2832)-3.1416;
 const ox=v.x-Math.sin(v.r)*(t.len/2+1),oz=v.z-Math.cos(v.r)*(t.len/2+1),ahead=wallDist(new T.Vector3(ox,v.y+.8,oz),new T.Vector3(-Math.sin(v.r),0,-Math.cos(v.r)),7);
 if(d.rev>0){d.rev-=dt;steer(v,dt,-.9,d.side);if(d.rev<=0)d.bias=3;return}
 d.pt=(d.pt||0)+dt;if(d.pt>1.5){if(Math.hypot(v.x-(d.px??1e9),v.z-(d.pz??1e9))<1.2){d.rev=1.8+d.nst*.6;d.side=Math.random()<.5?-1:1;d.nst++}else d.nst=Math.max(0,d.nst-.5);d.px=v.x;d.pz=v.z;d.pt=0}
 let turn=-Math.max(-1,Math.min(1,diff*1.8));if(ahead<6)turn=(turn<0?-1:1)||1;if(d.bias>0){d.bias-=dt;turn=-d.side}
 steer(v,dt,Math.abs(diff)>1.2?.35:(ahead<4?.3:.85),turn)}
function playersAboard(v){return v.seats.some(o=>typeof o==='number')}

// los bots cercanos se suben con el jugador y manejan la ametralladora
function crew(v,dt){const t=VTYPES[v.type],driver=v.seats[0],human=v.seats.find(o=>typeof o==='number');
 if(v.hp>0&&human!==undefined&&Math.abs(v.s)<1&&CQ()){const free=v.seats.findIndex((o,k)=>o===null&&k>0);if(free>0){const owner=everyone().find(a=>a.id===human),b=bots.find(b=>!b.veh&&!b.down&&owner&&b.t===owner.t&&Math.hypot(b.m.position.x-v.x,b.m.position.z-v.z)<t.len/2+3.5);if(b){b.veh=true;v.seats[free]=b.id}}}
 v.seats.forEach((o,k)=>{if(typeof o!=='string')return;const b=bots.find(b=>b.id===o);if(!b)return;b.veh=true;if(human===undefined&&!(v.bd&&v.bd.go)){v.seats[k]=null;b.veh=false;b.m.visible=true;b.m.position.set(v.x+t.w/2+.8,v.y,v.z);return}
  b.cool-=dt;if(!(t.gun&&k===1)&&t.armor)return;const eye=seatPoint(v,k).setY(v.y+(t.gun&&k===1?2.6:1.7));b.look=(b.look||0)-dt;if(b.look<=0){b.look=.3;b.aim=everyone().filter(a=>!a.down&&!a.in&&enemy(b.t,b.id,a.t,a.id)&&a.p.distanceTo(eye)<45&&sees(eye,a.p.clone().setY(a.p.y+a.h))).sort((a,c)=>a.p.distanceTo(eye)-c.p.distanceTo(eye))[0]?.id}
  const f=b.aim!==undefined&&everyone().find(a=>a.id===b.aim&&!a.down);if(!f)return;if(t.gun&&k===1)v.tr=Math.atan2(eye.x-f.p.x,eye.z-f.p.z);if(b.cool<=0){b.cool=t.gun&&k===1?.3:.8;b.shot=performance.now();send({t:'tirobot',i:b.id});farSound(eye,.15,1800,.6);if(Math.random()<.35)attack(b,f,t.gun&&k===1?10:11,{})}})
 for(const b of bots)if(b.veh&&!seatOf(b.id)){b.veh=false;b.m.visible=true}}
function vehicleCamera(){const m=mine_();if(!m||down)return false;const{v,t,s}=m,first=!(s===0||(t.gun&&s===1));
 if(first){const p=seatPoint(v,s);cam.position.set(p.x,p.y+1,p.z);cam.rotation.set(pitch,yaw,0);gunMesh.visible=true;return true}
 pitch=Math.max(t.fly?-1.05:-.6,Math.min(.45,pitch));if(s===0&&!t.cannon&&(Math.abs(v.s)>1.5||t.fly&&v.roll)&&lookId===null){const d=((v.r-yaw+9.425)%6.283)-3.1416;yaw+=d*(t.fly?.11:.05)}
 const[far,up]=t.cam,pivot=new T.Vector3(v.x,v.y+up,v.z),back=new T.Vector3(Math.sin(yaw)*Math.cos(pitch),-Math.sin(pitch)+.05,Math.cos(yaw)*Math.cos(pitch)).normalize(),room=Math.max(1.2,Math.min(far,wallDist(pivot,back,far)-.3));cam.position.copy(pivot).addScaledVector(back,room);cam.position.y=Math.max(.5,cam.position.y);if(cam.position.y<6.6&&Math.abs(v.x)<WH-.5&&Math.abs(v.z)<WH-.5){cam.position.x=Math.max(1-WH,Math.min(WH-1,cam.position.x));cam.position.z=Math.max(1-WH,Math.min(WH-1,cam.position.z));cam.position.y=Math.max(cam.position.y,v.y+t.cam[1])}cam.rotation.set(pitch-.04,yaw,0);gunMesh.visible=false;return true}
const myModelVisible={m:null};
// dibujar a mi propio soldado cuando veo el vehículo desde fuera
function selfModel(){const m=mine_(),show=m&&!down&&!m.t.armor&&(m.s===0||(m.t.gun&&m.s===1));if(!show){if(myModelVisible.m){dropSoldier(myModelVisible.m);myModelVisible.m=null}return}
 if(!myModelVisible.m){myModelVisible.m=soldier(team===1?1:0,mainW,myLoad,cls,1);if(!isZ(team))dress(myModelVisible.m)}const o=myModelVisible.m;o.position.set(pos.x,py,pos.z);o.rotation.y=m.s===1&&m.t.gun?m.v.tr:m.v.r;o.userData.seated=true;o.userData.driver=m.s===0;pose(o,false,m.s===1&&m.t.gun?0:1)}
function icon(i,k){const b=$(i);if((b.dataset.v||'')!==(k||'')){b.dataset.v=k||'';b.innerHTML=ICON[k||i]+'<i></i>'}}
function vehicleHud(){const m=mine_(),near=!m&&nearVeh();const a=$('accion'),air=m&&m.t.fly&&m.s===0;icon('agacha',air?'bajar':'');icon('granada',m?.t.bombs?'bomba':'');if(air)for(const i of['salto','agacha'])$(i).classList.remove('oculto','on');if(m?.t.bombs){$('granada').classList.remove('oculto');$('granada').lastChild.textContent=bombs}
 if(m||(near&&!target())){a.classList.remove('oculto');const k=m?'salir':'subir';if(a.dataset.k!==k){a.dataset.k=k;a.innerHTML=ICON[m?'puerta':'volante']+'<i></i>'}a.lastChild.textContent=''}
 if(!m)return;const w=weaponOf(m),fire=!!w,pass=!(m.s===0||(m.t.gun&&m.s===1));$('fuego').classList.toggle('oculto',!fire&&!pass&&!S.opt.all);$('arma').classList.toggle('oculto',m.t.seats.length<2);
 $('info').innerHTML=`<b>${m.t.n}</b><br><small>${m.s===0?(m.t.fly?'Piloto':'Conductor'):m.t.gun&&m.s===1?'Artillero':'Pasajero'}</small><div class="vida"><u style="width:${m.v.hp/m.t.hp*100}%;background:#f0a020"></u></div><div class="vida"><u style="width:${Math.max(0,hp)}%"></u></div><span class="municion">${Math.round(Math.abs(m.v.s)*3.6)}<small> km/h${m.t.fly?' · '+Math.round(m.v.y)+' m':''}</small></span><small style="display:block;line-height:1">${fire?(w==='canon'?(vcool>0?'Cargando cañón…':'Cañón listo'):w==='cohete'?(vcool>0?'Cargando cohetes…':'Cohetes listos'):m.t.bombs?'Bombas '+bombs:'Ametralladora'):pass?guns[gi].n+' · '+ammo:'Tripulantes: '+m.v.seats.filter(o=>o!==null).length}</small>`}
const vehState=()=>vehs.map(v=>[+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2),+v.r.toFixed(3),+v.tr.toFixed(3),+v.s.toFixed(1),Math.round(v.hp),v.seats,v.tm]);
function applyVehicles(list){if(!list)return;if(vehs.length!==list.length||vmode!==mode)resetVehicles();list.forEach(([x,y,z,r,tr,s,h,seats,tm],i)=>{const v=vehs[i];if(!v)return;const drive=seats[0]===id&&v.seats[0]===id&&h>0,gun=seats[1]===id&&VTYPES[v.type].gun;if(!drive)Object.assign(v,{x,y,z,r,s});if(!gun&&!(drive&&VTYPES[v.type].cannon))v.tr=tr;v.hp=h;v.seats=seats})}
function vehicleRemote(m){const v=vehs[m.i];if(!isHost||!v)return;if(v.seats[0]===m.id&&Number.isFinite(m.x))Object.assign(v,{x:m.x,y:m.y,z:m.z,r:m.r,s:m.s,tr:m.tr});else if(v.seats[1]===m.id&&Number.isFinite(m.tr))v.tr=m.tr}
// botones
const flying_=()=>{const m=mine_();return m&&m.t.fly&&m.s===0&&!down};
for(const[i,set]of[['salto',v=>lift=v],['agacha',v=>liftDown=v]]){const b=$(i),antes=b.onpointerdown;b.onpointerdown=e=>{if(flying_()){set(1);b.setPointerCapture?.(e.pointerId);return}if(mine_())return;antes(e)};b.onpointerup=b.onpointercancel=()=>set(0)}
const granadaAntes=$('granada').onpointerdown;$('granada').onpointerdown=e=>{if(mine_()){dropBomb();return}granadaAntes(e)};
// arena alrededor de la muralla, visible desde el aire

const accionAntes=$('accion').onpointerdown;$('accion').onpointerdown=e=>{if(down||!playing)return;const dr_=nearDrop();if(dr_){takeDrop(dr_);return}if(mine_()){askSeat(-1);return}const v=nearVeh();if(v&&!target()){askSeat(v.i);return}accionAntes(e)};
const armaAntes=$('arma').onpointerdown;$('arma').onpointerdown=e=>{if(mine_()){askSeat(0,true);return}armaAntes(e)};
