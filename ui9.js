// HUD de juego idéntico a la captura (CB_ZORRO)
(function(){
const $$=id=>document.getElementById(id);
const I=(n,x='')=>(typeof ico==='function'?ico(n,x):'');
const css=document.createElement('style');css.textContent=`
:root{--r:calc(var(--u,.4px)*1.4286)}
#perfilhud,#modohud,#zonas,#contador,#brujula,#escuadra,#ranuras,#barravida,#apoyo,#fuego2{display:none!important}
body.editando #perfilhud,body.editando #modohud{display:none!important}
.btn{background:rgba(28,34,40,.62)!important;border:2px solid rgba(255,255,255,.3)!important;box-shadow:0 2px 6px #0006!important;backdrop-filter:none}
#fuego{border:3px solid rgba(255,255,255,.55)!important;background:rgba(40,46,52,.55)!important}
.btn svg{color:#f3f6f9}
#hd{position:fixed;inset:0;pointer-events:none;z-index:3;font-family:var(--tit);color:#fff;display:none;text-shadow:0 1px 3px #000a}body.jugando #hd{display:block}body.editando #hd{display:none}
#hd *{box-sizing:border-box}
/* perfil */
#hd .pf{position:absolute;left:calc(var(--r)*22);top:calc(var(--r)*16)}
#hd .lv{position:absolute;left:0;top:0;width:calc(var(--r)*64);height:calc(var(--r)*96);background:linear-gradient(#caa24a,#7e5f1c);clip-path:polygon(0 0,100% 0,100% 78%,50% 100%,0 78%);padding:calc(var(--r)*3)}
#hd .lv>div{width:100%;height:100%;background:linear-gradient(#2d343b,#14181c);clip-path:polygon(0 0,100% 0,100% 78%,50% 100%,0 78%);display:flex;flex-direction:column;align-items:center;padding-top:calc(var(--r)*10);line-height:1}
#hd .lv small{font-size:calc(var(--r)*11);letter-spacing:1px;color:#d9d2c0;font-weight:600}#hd .lv b{font-size:calc(var(--r)*34);font-weight:700;color:#ffd36a}
#hd .nm{position:absolute;left:calc(var(--r)*78);top:calc(var(--r)*-2);width:calc(var(--r)*200)}
#hd .nm b{display:block;font-size:calc(var(--r)*23);font-weight:700;letter-spacing:.5px;line-height:1.05}#hd .nm small{display:block;font-size:calc(var(--r)*14);color:#d8dde3;letter-spacing:.5px;text-transform:uppercase;margin-top:calc(var(--r)*2)}
#hd .hp{height:calc(var(--r)*11);background:#0009;margin-top:calc(var(--r)*8);border:1px solid #0008}#hd .hp u{display:block;height:100%;background:#5ccf3a}
#hd .sh{display:flex;gap:calc(var(--r)*3);margin-top:calc(var(--r)*7)}#hd .sh i{flex:1;height:calc(var(--r)*9);background:#0a2a3c99;transform:skewX(-30deg);overflow:hidden}#hd .sh i u{display:block;height:100%;background:#29b6f0}
/* minimapa */
#hdring{position:fixed;z-index:2;pointer-events:none;display:none;font-family:var(--tit);color:#fff;text-shadow:0 1px 3px #000}body.jugando #hdring{display:block}body.editando #hdring{display:none}
#hdring .rot{position:absolute;inset:0}#hdring .rot span{position:absolute;font-size:calc(var(--r)*15);font-weight:600;line-height:1;transform:translate(-50%,-50%)}
#hdring .cono{position:absolute;inset:6%;border-radius:50%;background:conic-gradient(from -32deg,#4ee26a66 0 64deg,transparent 64deg);-webkit-mask:radial-gradient(circle,transparent 5%,#000 6%);mask:radial-gradient(circle,transparent 5%,#000 6%);opacity:.55}
#hdring .gr{position:absolute;left:0;right:0;text-align:center;font-size:calc(var(--r)*15);letter-spacing:.5px;color:#e5eaee}
/* panel superior */
#hd .tc{position:absolute;left:50%;top:0;transform:translateX(-50%);width:calc(var(--r)*400);text-align:center}
#hd .tc .a{background:#e0a23a;clip-path:polygon(0 0,100% 0,90% 100%,10% 100%);padding:0 calc(var(--r)*2) calc(var(--r)*2)}
#hd .tc .a>div{background:linear-gradient(#10151acc,#0a0e12e6);clip-path:polygon(0 0,100% 0,90% 100%,10% 100%);padding:calc(var(--r)*9) 0 calc(var(--r)*9)}
#hd .tc .t{font-size:calc(var(--r)*19);font-weight:600;letter-spacing:.5px;text-transform:uppercase;line-height:1.1;white-space:nowrap}
#hd .tc .l{font-size:calc(var(--r)*26);font-weight:700;margin-top:calc(var(--r)*7);line-height:1}#hd .l .az{color:#59a8ff}#hd .l .ro{color:#ff5a50}#hd .l .vr{color:#6fd16a}
#hd .tc .bar{display:flex;gap:calc(var(--r)*3);width:calc(var(--r)*300);margin:calc(var(--r)*6) auto 0;height:calc(var(--r)*7)}#hd .bar i{display:block;transform:skewX(-30deg)}
#hd .tc .tm{width:calc(var(--r)*120);margin:calc(var(--r)*-1) auto 0;background:#e0a23a;clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);padding:0 calc(var(--r)*2) calc(var(--r)*2)}#hd .tm div{background:#0b0f13f0;clip-path:polygon(0 0,100% 0,88% 100%,12% 100%);font-size:calc(var(--r)*26);font-weight:700;padding:calc(var(--r)*2) 0 calc(var(--r)*3);letter-spacing:1px}
#hd .cn{position:absolute;right:calc(var(--r)*20);top:calc(var(--r)*20);font-size:calc(var(--r)*17);color:#e5eaee;display:flex;gap:calc(var(--r)*20);align-items:center}#hd .cn .ms{color:#6fe06a;display:flex;align-items:center;gap:calc(var(--r)*5)}#hd .cn svg{width:calc(var(--r)*24);height:calc(var(--r)*24)}
/* bajas */
#hd .kf{position:absolute;left:calc(var(--r)*22);top:calc(var(--r)*388);width:calc(var(--r)*270);font-size:calc(var(--r)*17);line-height:1.25}#hd .kf div{background:#0007;padding:0 calc(var(--r)*5);margin-bottom:1px;white-space:nowrap;overflow:hidden}#hd .kf .xp{color:#ffd36a;background:none;font-weight:600}
/* barra de armas */
#hd .wb{position:absolute;left:50%;bottom:calc(var(--r)*20);transform:translateX(-50%);width:calc(var(--r)*580);height:calc(var(--r)*100);pointer-events:none}
#hd .sk{position:absolute;bottom:calc(var(--r)*34);width:calc(var(--r)*60);height:calc(var(--r)*58);transform:skewX(-8deg);background:linear-gradient(#17384ccc,#0c1c28cc);border:2px solid #3d8fc0;pointer-events:auto;display:flex;align-items:center;justify-content:center}
#hd .sk svg{width:72%;height:72%;color:#9fd4f2;transform:skewX(8deg)}#hd .sk.ok{border-color:#ffd36a;background:linear-gradient(#5a4310cc,#2a1e06cc);box-shadow:0 0 10px #ffd36a88}#hd .sk.ok svg{color:#ffe08a}#hd .sk em{position:absolute;right:2px;bottom:0;font-style:normal;font-size:calc(var(--r)*13);font-weight:700;color:#cfe8f7;transform:skewX(8deg)}
#hd .cw{position:absolute;left:calc(var(--r)*204);bottom:calc(var(--r)*34);width:calc(var(--r)*248);height:calc(var(--r)*62);transform:skewX(-8deg);background:linear-gradient(#3a2e0acc,#1b1504d9);border:2px solid #ffd36a;pointer-events:auto;display:flex;align-items:center;padding:0 calc(var(--r)*14)}
#hd .cw>*{transform:skewX(8deg)}#hd .cw .n{white-space:nowrap;font-size:calc(var(--r)*30);font-weight:700;line-height:1}#hd .cw .n small{font-size:calc(var(--r)*18);color:#e8dcb8;font-weight:600}#hd .cw .r{position:absolute;left:calc(var(--r)*14);bottom:calc(var(--r)*3);font-size:calc(var(--r)*12);color:#ffcf6a;letter-spacing:.5px;transform:skewX(8deg)}
#hd .cw img{margin-left:auto;height:calc(var(--r)*40);max-width:calc(var(--r)*96);object-fit:contain;filter:brightness(1.7) contrast(.95) drop-shadow(0 2px 2px #000)}
#hd .ps{position:absolute;left:calc(var(--r)*458);bottom:calc(var(--r)*34);width:calc(var(--r)*100);height:calc(var(--r)*54);transform:skewX(-8deg);background:linear-gradient(#262b30aa,#14171aaa);border:2px solid #7c848c88;pointer-events:auto;display:flex;align-items:center;justify-content:center}#hd .ps img{max-width:80%;max-height:80%;object-fit:contain;filter:brightness(1.7);transform:skewX(8deg)}
#hd .b1,#hd .b2{position:absolute;bottom:calc(var(--r)*6);height:calc(var(--r)*11);transform:skewX(-30deg);background:#0007;border:1px solid #fff3}#hd .b1{left:calc(var(--r)*0);width:calc(var(--r)*232)}#hd .b2{left:calc(var(--r)*238);width:calc(var(--r)*250)}#hd .b1 u,#hd .b2 u{display:block;height:100%}#hd .b1 u{background:#ffcc3a}#hd .b2 u{background:#f2f4f6}
body:not(.jugando) #perfilhud{display:none}
#mira.cruz{background:none!important;width:calc(var(--r)*70);height:calc(var(--r)*44);margin:calc(var(--r)*-22) calc(var(--r)*-35);color:#fff}
#mira.cruz::before{content:'';position:absolute;left:50%;top:50%;width:calc(var(--r)*4);height:calc(var(--r)*4);margin:calc(var(--r)*-2);background:#fff;border-radius:50%;box-shadow:calc(var(--r)*-9) 0 0 -1px #fff,calc(var(--r)*9) 0 0 -1px #fff,0 calc(var(--r)*-9) 0 -1px #fff,0 calc(var(--r)*9) 0 -1px #fff}
#mira.cruz::after{content:'{      }';position:absolute;inset:0;text-align:center;font-size:calc(var(--r)*44);line-height:calc(var(--r)*44);font-weight:200;color:#fff;white-space:pre}
`;document.head.appendChild(css);
// ---------- nueva distribución ----------
Object.assign(DEF,{joy:[370,840,205],chatbtn:[102,861,95],deslizar:[161,993,88],correr:[370,671,70],inclizq:[196,686,62],incder:[536,686,62],cancelar:[700,560,90],
 apuntar:[2229,654,95],rec:[1866,696,93],fuego:[2054,807,167],salto:[2297,800,95],lanzar:[1816,864,90],golpe:[1863,1000,90],curar:[2227,940,95],agacha:[2048,1000,95],
 accion:[2100,520,90],pedirveh:[2300,420,80],detonar:[1900,420,80],arma:[1700,760,78],altavoz:[2102,103,58],microfono:[2213,103,58],pausa:[2325,103,58],
 mapa:[223,329,220,220]});
if((S.hudv||0)<5){S.hudv=5;S.huds={};for(const p of[0,1,2]){S.huds[p]={mapa:{x:223/SW,y:329/SH,s:1.36}};for(const k of['brujula','contador','escuadra'])S.huds[p][k]={x:DEF[k][0]/SW,y:DEF[k][1]/SH,s:1,hide:true}}save()}
// ---------- elementos ----------
const hd=document.createElement('div');hd.id='hd';
hd.innerHTML=`<div class="pf"><div class="lv"><div><small>LEVEL</small><b>1</b></div></div><div class="nm"><b></b><small></small><div class="hp"><u></u></div><div class="sh"><i><u></u></i><i><u></u></i><i><u></u></i></div></div></div>
<div class="tc"><div class="a"><div><div class="t"></div><div class="l"></div><div class="bar"><i style="background:#2f7fe0"></i><i style="background:#4fbf3f"></i><i style="background:#d9382c"></i></div></div></div><div class="tm"><div>0:00</div></div></div>
<div class="cn"><span class="fp"></span><span class="ms">${I('senal')}<b>28 ms</b></span></div><div class="kf"></div>
<div class="wb"><div class="sk" data-k="air" style="left:0">${I('avion')}<em></em></div><div class="sk" data-k="art" style="left:calc(var(--r)*68)">${I('cohete')}<em></em></div><div class="sk" data-k="hum" style="left:calc(var(--r)*136)">${I('torre')}<em></em></div>
<div class="cw"><div class="n"><span></span> <small></small></div><span class="r"></span><img alt=""></div><div class="ps"><img alt=""></div><div class="b1"><u></u></div><div class="b2"><u></u></div></div>`;
document.body.appendChild(hd);
const ring=document.createElement('div');ring.id='hdring';ring.innerHTML='<div class="cono"></div><div class="rot"></div><div class="gr"></div>';document.body.appendChild(ring);
const rot=ring.querySelector('.rot');[['N',50,-3],['E',103,50],['S',50,103],['O',-3,50]].forEach(([t,x,y])=>{const e=document.createElement('span');e.textContent=t;e.style.left=x+'%';e.style.top=y+'%';rot.appendChild(e)});
const q=sel=>hd.querySelector(sel);

// toques en la barra
hd.querySelectorAll('.sk').forEach(b=>b.addEventListener('pointerdown',e=>{if(typeof editing!=='undefined'&&editing||!playing)return;e.stopPropagation();apCall(b.dataset.k)}));
q('.cw').addEventListener('pointerdown',e=>{if(!playing||down)return;const g=guns[gi];if(g.melee)return;semi=!semi;say(semi?'Tiro a tiro':'Automático')});
q('.ps').addEventListener('pointerdown',e=>{if(!playing)return;const l=slotList().filter(w=>w!==gi&&!guns[w].melee);if(l.length)useSlot(l[0])});
// ---------- bajas ----------
const kf=q('.kf');const feed=(h,c)=>{const d=document.createElement('div');d.innerHTML=h;if(c)d.className=c;kf.appendChild(d);while(kf.children.length>4)kf.removeChild(kf.firstChild);setTimeout(()=>d.remove(),3000)};
// registro de quién golpeó a quién por última vez
const LB={},NOW=()=>performance.now();
const nameOf=eid=>{if(eid===id)return S.name||'Tú';const b=bots.find(x=>x.id===eid);if(b)return b.name;const o=others.get(eid);return(o&&o.name)||(typeof people!=='undefined'&&people.get(eid)&&people.get(eid).name)||'Jugador'};
const teamOf=eid=>{if(eid===id)return team;const b=bots.find(x=>x.id===eid);if(b)return b.t;const o=others.get(eid);return o?o.t:0};
const dB=damageBot;damageBot=function(b,d,by,i){try{if(by!=null)LB[b.id]={by,w:(i||{}).w,t:NOW()}}catch(e){}return dB.apply(this,arguments)};
const h0=hurt;hurt=function(d,from,i){try{if(from!=null)LB[id]={by:from,w:(i||{}).w,t:NOW()}}catch(e){}return h0.apply(this,arguments)};
const sd0=send;send=function(m){try{if(m&&m.t==='dano')LB[m.to]={by:m.bot?m.by:id,w:(m.i||{}).w,t:NOW()}}catch(e){}return sd0.apply(this,arguments)};
NETX.on('dano',m=>{try{if(m.to!==id&&isHost)LB[m.to]={by:m.bot?m.by:m.id,w:(m.i||{}).w,t:NOW()}}catch(e){}});
function line(m){const mine=team,col=t=>(t===mine?'#7fc2ff':'#ff7a6a'),zt=t=>(mode==='zombis'&&t!==0);
 const d=document.createElement('div');const k=m.k?`<span style="color:${col(m.kt)}">${m.k}</span> ${m.w?'['+m.w+'] ':'➜ '}`:'';d.innerHTML=k+`<span style="color:${col(m.vt)}">${m.v}</span>`;kf.appendChild(d);while(kf.children.length>3)kf.removeChild(kf.firstChild);setTimeout(()=>d.remove(),3500)}
const xpLine=x=>{const d=document.createElement('div');d.className='xp';d.textContent='+'+x+' XP';kf.appendChild(d);while(kf.children.length>5)kf.removeChild(kf.firstChild);setTimeout(()=>d.remove(),5000)};
NETX.on('feed',m=>{line(m)});
function announce(vid){const lb=LB[vid],okb=lb&&NOW()-lb.t<9000;const kid=okb?lb.by:null;let w=null;
 if(okb&&lb.w!=null&&WEAPONS[lb.w])w=WEAPONS[lb.w].n;else if(okb&&kid===id&&guns[gi])w=guns[gi].n;else if(okb){const kb=bots.find(x=>x.id===kid);if(kb&&kb.g!=null&&guns&&WEAPONS[kb.w])w=WEAPONS[kb.w].n}
 const m={v:nameOf(vid),vt:teamOf(vid),k:kid!=null?nameOf(kid):'',kt:kid!=null?teamOf(kid):0,w:w};if(kid==null)m.w='';
 line(m);try{send({t:'feed',...m})}catch(e){}delete LB[vid]}
const prevDown=new Map();
setInterval(()=>{if(!playing||phase!=='juego'||!isHost)return;try{const seen=new Set();
 const chk=(eid,dn)=>{seen.add(eid);const p=prevDown.get(eid);if(p===false&&!!dn)announce(eid);prevDown.set(eid,!!dn)};
 chk(id,down);for(const b of bots)chk(b.id,b.down);for(const o of others.values())chk(o.id,o.down);
 for(const k of prevDown.keys())if(!seen.has(k))prevDown.delete(k)}catch(e){}},120);
const x0=gain;gain=function(xp){try{xpLine(xp)}catch(e){}return x0.apply(this,arguments)};
// ---------- actualización ----------
const fmt=t=>{t=Math.max(0,Math.ceil(t));return String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0')};
let img1='',img2='';
setInterval(()=>{if(!playing)return;try{
 const z=isZ(team),mx=z?150:100,v=z?{hp:0}:vest();
 q('.lv b').textContent=level();q('.nm b').textContent=(S.name||'Recluta').toUpperCase().replace(/\s+/g,'_');q('.nm small').textContent=classes[cls].n+' • '+Math.max(0,Math.round(hp))+' HP';
 q('.hp u').style.width=Math.max(0,Math.min(100,hp/mx*100))+'%';const ar=v.hp?Math.max(0,plate/v.hp):0;q('.sh').querySelectorAll('u').forEach((u,i)=>u.style.width=Math.round(Math.max(0,Math.min(1,ar*3-i))*100)+'%');
 // panel superior
 const el_=everyone(),alive=el_.filter(a=>!a.down).length;let t='',l='',b=[1,1,1];
 if(mode==='zombis'){const h=el_.filter(a=>a.t===0&&!a.down).length,zz=el_.filter(a=>a.t!==0).length;t='ZOMBIS · SUPERVIVENCIA';l=`<span class="az">VIVOS: ${h}</span> / <span class="vr">ZOMBIS: ${zz}</span>`;b=[Math.max(1,h),1,Math.max(1,zz)]}
 else if(CQ()){t=MODES[mode].n;l=`<span class="az">${Math.round(score[0])}</span> / <span class="ro">${Math.round(score[1])}</span>`;b=[Math.max(1,score[0]),Math.max(1,(score[0]+score[1])*.15),Math.max(1,score[1])]}
 else{t=MODES[mode].n;l=`<span class="ro">BAJAS: ${match.k}</span> / <span class="az">VIVOS: ${alive}</span>`}
 q('.tc .t').textContent=t;q('.tc .l').innerHTML=l;hd.querySelectorAll('.tc .bar i').forEach((e,i)=>e.style.flex=b[i]);q('.tm div').textContent=fmt(tleft);
 q('.cn .fp').textContent=($$('fps')&&$$('fps').textContent)||'';
 // armas
 const g=guns[gi],cw=q('.cw');cw.querySelector('.n span').textContent=g.melee?g.n:ammo;cw.querySelector('.n small').textContent=g.melee?'':'/ '+(gi===sideW?'∞':reserve);cw.querySelector('.r').textContent=g.melee?'':reload?'[RECARGANDO]':ammo<=Math.ceil(g.mag*.3)?'[RELOAD]':(semi||forcedSemi(g))?'[TIRO A TIRO]':'[AUTO]';
 const a=thumb(gi,gi===mainW?myLoad:{});if(a!==img1){img1=a;cw.querySelector('img').src=a}
 const other=slotList().filter(w=>w!==gi&&!guns[w].melee)[0],ps=q('.ps');ps.style.display=other===undefined?'none':'flex';if(other!==undefined){const b2=thumb(other,other===mainW?myLoad:{});if(b2!==img2){img2=b2;ps.querySelector('img').src=b2}}
 q('.b1 u').style.width=Math.max(0,Math.min(100,ammo/Math.max(1,g.mag)*100))+'%';q('.b2 u').style.width=Math.max(0,Math.min(100,ar*100))+'%';
 hd.querySelectorAll('.sk').forEach(e=>{const k=e.dataset.k,ok=AP.cd[k]<=0;e.classList.toggle('ok',ok);e.querySelector('em').textContent=ok?'':AP.cd[k]});
 // minimapa
 const m=$$('mapa');if(m){const r=m.getBoundingClientRect(),w=r.width;ring.style.left=r.left+'px';ring.style.top=r.top+'px';ring.style.width=w+'px';ring.style.height=r.height+'px';rot.style.transform='rotate('+(yaw*180/Math.PI)+'deg)';const hd_=((-yaw*180/Math.PI)%360+360)%360;ring.querySelector('.gr').style.top=(r.height+4)+'px';ring.querySelector('.gr').textContent='N / '+Math.round(hd_)+'° / S'}
}catch(e){}},120);
applyHud();
})();
