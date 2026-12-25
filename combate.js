// Combate: chalecos con placas, botiquines, granadas, minas, C4 y derribo de edificios
const VESTS=[{n:'Sin chaleco',hp:0,mob:1.04},{n:'Chaleco nivel 1',hp:35,mob:1},{n:'Chaleco nivel 2',hp:65,mob:.96},{n:'Chaleco nivel 3',hp:100,mob:.91}];
const NADES=[{k:'frag',n:'Fragmentación'},{k:'impacto',n:'Impacto'},{k:'proximidad',n:'Proximidad'},{k:'flash',n:'Cegadora (flash)'}];
const eqNades=()=>{const a=S.cos.nade|0,b=S.cos.nade2;return b===undefined||b===null||b<0||b===a?[a]:[a,b]};
function equipNade(i){const a=S.cos.nade|0,b=S.cos.nade2===undefined?-1:S.cos.nade2;if(i===a){if(b>=0){S.cos.nade=b;S.cos.nade2=-1}}else if(i===b)S.cos.nade2=-1;else if(b<0)S.cos.nade2=i;else S.cos.nade2=i;save()}
const BOOMS=[{k:'mina',n:'Mina terrestre'},{k:'c4',n:'C4 (derriba edificios)'}];
// R: radio, dmg: daño, rompe: radio de destrozo
const WDM={frag:70,impacto:60,proximidad:70,mina:60,c4:420,obus:260,cohete:200,bomba:600,barril:40};
function wallBase(w){const s=w.style;return w.hard?700:s==='madera'?140:s==='puerta'?110:(s==='piso'||s==='escalon')?380:260}
function wallDamage(w,d){if(w.hp===undefined)w.hp=wallBase(w);w.hp-=d;return w.hp<=0}
const BLAST={frag:{R:6,dmg:135,rompe:2},impacto:{R:4.5,dmg:105,rompe:1.6},proximidad:{R:5,dmg:125,rompe:1.6},mina:{R:4,dmg:170,rompe:1.2},c4:{R:6.5,dmg:180,rompe:4.3},obus:{R:5,dmg:150,rompe:2.4},cohete:{R:4.2,dmg:115,rompe:1.8},bomba:{R:7,dmg:180,rompe:6},barril:{R:4.5,dmg:105,rompe:1.5}};
let plate=0,spare=2,kits=1,booms=2,use=null,gadget=0,mapDirty=false;const devices=new Map();
const vest=()=>isZ(team)?VESTS[1]:VESTS[S.cos.vest]||VESTS[1],nadeType=()=>NADES[S.cos.nade]?.k||'frag',boomType=()=>BOOMS[S.cos.boom]?.k||'c4';
function gearUp(){plate=isZ(team)?0:vest().hp;spare=2;kits=cls===2?3:1;booms=cls===4?3:2;use=null}
function armor(d,i={}){if(plate<=0)return i.hh?Math.round(d*1.2):d;const a=Math.min(plate,d*(i.hs?.35:.7)*(i.ap?.35:i.hh?1.35:1));plate-=a;if(plate<=0){plate=0;say('¡Placa rota!')}return Math.round(d-a)}
function botArmor(b){b.plate=isZ(b.t)?0:[0,35,35,65,100][Math.random()*5|0];b.nades=1}
function startUse(type){if(down||!playing||use||isZ(team))return;if(type==='kit'){if(hp>=100){say('Ya estás sano');return}if(kits<1){say('Sin botiquines');return}use={type,t:0,need:cls===2?2:3.5}}else{if(!vest().hp)return;if(plate>=vest().hp){say('La placa está entera');return}if(spare<1){say('Sin placas de repuesto');return}use={type,t:0,need:1.6}}}
// ----- lanzamientos y artefactos -----
const newUid=()=>id+'-'+Math.random().toString(36).slice(2,8);
const COLOR={frag:0x2c4a2a,impacto:0x8a3a22,proximidad:0x2a3a6a,flash:0xd8d8d0,c4:0xc9b27a,mina:0x3a4428,bomba:0x2a2c30};
function throwG(g,mine){const[x,y,z,vx,vy,vz,type,uid,t,own,big]=g;if(!COLOR[type])return;const m=type==='c4'?box(.34,.14,.24,COLOR[type],x,y,z):box(.2,.24,.2,COLOR[type],x,y,z);flying.push({m,v:new T.Vector3(vx,vy,vz),t:type==='flash'?1.5:type==='frag'?2.2:8,mine,type,uid,team:t,own,big})}
function plant(d,mine){const[x,y,z,type,uid,t,own]=d;if(devices.has(uid)||!BLAST[type])return;const m=new T.Group();m.position.set(x,y,z);
 if(type==='c4'){box(.36,.14,.26,0xc9b27a,0,.07,0,m);box(.1,.05,.12,0x222222,0,.16,0,m)}else{box(.42,.08,.42,COLOR[type],0,.04,0,m);box(.16,.07,.16,0x1c1c1c,0,.1,0,m)}
 const led=box(.05,.05,.05,0xff3020,.1,.19,0,m);scene.add(m);devices.set(uid,{uid,type,m,led,team:t,own,mine,wait:1.3})}
function dropDevice(d){scene.remove(d.m);for(const c of d.m.children){c.geometry.dispose();c.material.dispose()}devices.delete(d.uid)}
function clearDevices(own){for(const d of[...devices.values()])if(own===undefined||d.own===own)dropDevice(d)}
function blow(d){const c=d.m.position.clone().setY(d.m.position.y+.15);dropDevice(d);send({t:'boom',uid:d.uid,k:d.type,x:c.x,y:c.y,z:c.z});explosion(c,d.type,{id:d.own,t:d.team},true)}
function remoteBoom(m){const d=devices.get(m.uid);if(d)dropDevice(d);if(BLAST[m.k])explosion(new T.Vector3(m.x,m.y,m.z),m.k,null,false)}
function dazzle(c){scene.updateMatrixWorld();const lamp_=c.clone().setY(c.y+.5);
 if(playing&&!down){const to=lamp_.clone().sub(cam.position),l=to.length();if(l<22&&sees(cam.position,lamp_)){const k=to.normalize().dot(new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion))>.3?1:.4,v=$('ceguera');v.style.transition='none';v.style.opacity=k;v.offsetWidth;v.style.transition=`opacity ${1.2+2.4*k}s ease-in ${.5*k}s`;v.style.opacity=0}}
 if(isHost)for(const b of bots){if(b.down)continue;const e=b.m.position.clone().setY(b.m.position.y+1.55);if(e.distanceTo(lamp_)<14&&sees(e,lamp_))b.stun=3.8}}
function explosion(c,type,own,mine,big){if(type!=='flash'){blastFx(c,type);if(isHost)propsBlast(c,BLAST[type].R*(big?1.25:1),own?own.id:null)}if(type==='flash'){sfxBoom('flash',c);spark(c,0xffffff,14);dazzle(c);return}
 const B=BLAST[type],k=big?1.25:1;sfxBoom(type,c);spark(c,0xffa030,type==='c4'?46:22);spark(c,0x555555,type==='c4'?30:12);
 if(S.opt.vibrate&&Math.hypot(c.x-pos.x,c.z-pos.z)<12)navigator.vibrate?.(120);if(!mine)return;scene.updateMatrixWorld();
 const from=c.clone().setY(c.y+.3);
 for(const a of everyone()){if(a.down||a.in||!(enemy(own.t,own.id,a.t,a.id)||(a.me&&own.id===id)||ffOn()))continue;const p=a.p.clone().setY(a.p.y+1),dist=p.distanceTo(c);if(dist>=B.R*k||!sees(from,p))continue;const d=dist<1.4?999:Math.round(B.dmg*k*(1-dist/(B.R*k)*.85));
  if(a.me)hurt(d,own.id===id?null:own.id);else if(a.b&&isHost)damageBot(a.b,d,own.id);else send({t:'dano',to:a.id,d,...(own.id===id?{}:{bot:1,by:own.id})})}
 vehBlast(c,type,own);
 const R=B.rompe*k,ids=walls.filter(w=>{if(w.bid===undefined||(w.hard&&type!=='c4'&&type!=='bomba'))return false;const dd=Math.hypot(Math.max(0,Math.abs(c.x-w.x)-w.w),Math.max(0,Math.abs(c.y-(w.y0+w.h)/2)-(w.h-w.y0)/2),Math.max(0,Math.abs(c.z-w.z)-w.d));return dd<R&&wallDamage(w,(WDM[type]||60)*(1-.6*dd/R))}).map(w=>w.bid);
 // las puertas abiertas no están en la lista de muros
 for(const d of doors)if(d.open&&Math.hypot(d.x-c.x,d.y-c.y,d.z-c.z)<R+.8)ids.push(d.bid);
 if(ids.length){ids.forEach(breakWall);send({t:'romper',ids})}}
function updateGrenades(dt){for(let i=flying.length-1;i>=0;i--){const g=flying[i],p=g.m.position;g.t-=dt;g.v.y-=14*dt;let hit=false,rest=false;
 const x=p.x+g.v.x*dt;if(blocked(x,p.z,p.y-.05,.1,0,.07)){g.v.x*=-.1;g.v.z*=.4;hit=true}else p.x=x;const z=p.z+g.v.z*dt;if(blocked(p.x,z,p.y-.05,.1,0,.07)){g.v.z*=-.1;g.v.x*=.4;hit=true}else p.z=z;p.y+=g.v.y*dt;
 const low=floor(p.x,p.z,p.y,.25,.1)+.11;if(g.v.y>0&&ceiling(p.x,p.z,p.y-.4)<p.y+.15){g.v.y=0;hit=true}if(p.y<low){p.y=low;if(g.v.y<-1)hit=true;g.v.y*=-.3;g.v.x*=.55;g.v.z*=.55;rest=Math.abs(g.v.y)<1.3}
 // la de impacto también estalla al tocar a un enemigo
 if((g.type==='impacto'||g.type==='bomba')&&!hit)hit=everyone().some(a=>!a.down&&a.id!==g.own&&enemy(g.team,g.own,a.t,a.id)&&Math.hypot(a.p.x-p.x,a.p.y+1-p.y,a.p.z-p.z)<.9);
 const isDevice=g.type==='c4'||g.type==='proximidad';
 if(g.type==='c4'&&hit)rest=true;if(isDevice&&(rest||g.t<=0)){flying.splice(i,1);scene.remove(g.m);plant([p.x,p.y-.11,p.z,g.type,g.uid,g.team,g.own],g.mine);continue}
 if(((g.type==='impacto'||g.type==='bomba')&&hit)||(!isDevice&&g.t<=0)){flying.splice(i,1);scene.remove(g.m);explosion(p.clone(),g.type,{id:g.own,t:g.team},g.mine,g.big)}}}
function updateCombat(dt){if(use){if(down||firing||vault)use=null;else{use.t+=dt;say((use.type==='kit'?'Usando botiquín ':'Cambiando placa ')+Math.min(99,Math.round(use.t/use.need*100))+'%');if(use.t>=use.need){if(use.type==='kit'){kits--;hp=100;say('Curado al máximo')}else{spare--;plate=vest().hp;say('Placa nueva puesta')}use=null}}}
 for(const d of[...devices.values()]){d.wait-=dt;d.led.visible=performance.now()%900<450;if(!d.mine||d.type==='c4'||d.wait>0)continue;const p=d.m.position,R=d.type==='mina'?1.35:3.4;
  if(everyone().some(a=>!a.down&&a.id!==d.own&&enemy(d.team,d.own,a.t,a.id)&&Math.hypot(a.p.x-p.x,a.p.z-p.z)<R&&Math.abs(a.p.y-p.y)<1.7))blow(d)}}
const myC4=()=>[...devices.values()].filter(d=>d.mine&&d.own===id&&d.type==='c4');
function botThrow(b,f){const p=b.m.position,t=1.15,type=Math.random()<.75?'frag':'flash',g=[p.x,p.y+1.6,p.z,(f.p.x-p.x)/t,(f.p.y+.2-p.y-1.6+7*t*t)/t,(f.p.z-p.z)/t,type,'b'+Math.random().toString(36).slice(2,8),b.t,b.id,0];b.nades--;throwG(g,true);send({t:'granada',g})}
$('granada').onpointerdown=()=>{if(down||!playing||isZ(team)||mine_())return;if(nades<1){say('Sin granadas');return}nades--;const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion).multiplyScalar(nadeType()==='impacto'?21:17);
 const g=[pos.x,py+eyeH-.1,pos.z,d.x,d.y+(nadeType()==='impacto'?3:4),d.z,nadeType(),newUid(),team,id,cls===4?1:0];throwG(g,true);send({t:'granada',g})};
$('explosivo').onpointerdown=()=>{if(down||!playing||isZ(team)||vault||mine_())return;if(booms<1){say('Sin explosivos');return}const fx_=-Math.sin(yaw),fz=-Math.cos(yaw);
 if(boomType()==='c4'){booms--;const g=[pos.x,py+1,pos.z,fx_*5,1.5,fz*5,'c4',newUid(),team,id,0];throwG(g,true);send({t:'granada',g});say('C4 colocado: aléjate y pulsa DETONAR')}
 else{let x=pos.x+fx_*1.1,z=pos.z+fz*1.1;if(blocked(x,z,py,1,.3,.2)){x=pos.x;z=pos.z}booms--;const d=[x,floor(x,z,py+.2,.3,.2),z,'mina',newUid(),team,id];plant(d,true);send({t:'mina',d});say('Mina colocada')}};
$('detonar').onpointerdown=()=>{if(down||!playing)return;myC4().forEach(blow)};
$('botiquin').onpointerdown=()=>startUse('kit');$('placa').onpointerdown=()=>startUse('plate');
// ----- derribo de edificios -----
function checkHouse(h){if(h.fallen)return;const gone=h.base.filter(b=>broken.has(b)).length;if(gone<h.base.length*.65)return;h.fallen=true;
 for(const b of h.ids)breakWall(b);for(const d of doors)if(h.ids.includes(d.bid)&&d.open){broken.add(d.bid);show(solid.get(d.bid),false)}show(h.deco,false);
 const L=[];let s=h.x*31+h.z*17+999;const r=()=>(s=Math.abs(s*16807+7)%2147483647)/2147483647;
 for(let i=0;i<70;i++){const k=.25+r()*.75;L.push(['b',k,k*.45,k*(.5+r()),(r()-.5)*h.w,r()*.35,(r()-.5)*h.d,[0xd9cbb4,0xb59a7c,0x8a5a36,0xcfbfa6][i%4],r()*.6,r()*3,r()*.6])}h.rubble=deco(L,h.x,0,h.z);
 spark(new T.Vector3(h.x,2,h.z),0xcbb894,60);sfxBoom('bomba',new T.Vector3(h.x,0,h.z));say('¡Un edificio se ha derrumbado!');mapDirty=true}
function rebuildHouses(){for(const h of houses){if(!h.fallen)continue;h.fallen=false;show(h.deco,true);scene.remove(h.rubble);h.rubble.geometry.dispose()}}

// ----- armas en el suelo: al caer un soldado suelta su arma y se recoge con el boton de accion -----
const drops=[];let dropSay=0;
function dropGun(p,w){if(!guns[w]||guns[w].melee)return;const m=gunModel(w,{});m.scale.setScalar(.9);m.position.set(p.x,floor(p.x,p.z,p.y+.5,.2,.2)+.12,p.z);m.rotation.set(0,Math.random()*6.28,Math.PI/2);scene.add(m);drops.push({m,w,life:40,y:m.position.y,p:m.position});while(drops.length>10){const o=drops.shift();scene.remove(o.m)}}
function nearDrop(){if(down||!playing||isZ(team)||(typeof mine_==='function'&&mine_()))return null;let best=null,bd=2.2;for(const d of drops){const l=Math.hypot(d.p.x-pos.x,d.p.z-pos.z);if(l<bd&&Math.abs(d.p.y-py)<2){bd=l;best=d}}return best}
function takeDrop(d){const w=d.w;scene.remove(d.m);drops.splice(drops.indexOf(d),1);const had=gi===mainW;mainW=w;guns[w]=gunStats(w,{});clip[w]=guns[w].mag;myLoad={};if(had||gi===w){gi=w;ammo=clip[w];reload=0;setViewGun()}fill();sound(.12,900,.5);say('Recogiste: '+(guns[w].n||'arma'))}
function updateDrops(dt){for(const b of bots){if(b.down&&!b._dr){b._dr=1;if(!isZ(b.t)){const w=botW(b);if(w!=null)dropGun(b.m.position,w)}}else if(!b.down)b._dr=0}
 for(const o of others.values()){if(o.down&&!o._dr){o._dr=1;if(!isZ(o.t)&&o.w!=null)dropGun(o.m.position,o.w)}else if(!o.down)o._dr=0}
 for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.life-=dt;d.m.position.y=d.y+Math.sin(performance.now()/400+i)*.03;d.m.rotation.y+=dt*.8;if(d.life<=0){scene.remove(d.m);drops.splice(i,1)}}
 const n=nearDrop();if(n){dropSay-=dt;if(dropSay<=0){dropSay=1;say('Pulsa ACCIÓN para recoger '+(guns[n.w].n||'arma'))}}}
