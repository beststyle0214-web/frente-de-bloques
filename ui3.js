// Armería / Equipamiento y Carga / Mejora de armas (diseño nuevo)
(function(){
const $$=id=>document.getElementById(id);
const I=(n,x='')=>(typeof ico==='function'?ico(n,x):'');
const css=document.createElement('style');css.textContent=`
#arm{--ab:min(33vh,132px);position:fixed;inset:0;z-index:8;display:none;color:#fff;font-family:var(--tit);text-align:left;background:linear-gradient(90deg,#0a0f14d0,#0a0f1488 40%,#0a0f14ee)}
#arm *{box-sizing:border-box}#arm.mej{background:radial-gradient(120% 100% at 50% 20%,#27323c,#0a0f14 75%)}
#arm .cab{height:min(14vh,54px);display:flex;align-items:center;gap:10px;padding:0 10px;background:#0009;border-bottom:1px solid var(--lin)}
#arm .cab .atr{width:36px;height:36px;border:2px solid var(--am);background:none;color:var(--am);display:flex;align-items:center;justify-content:center;border-radius:3px}#arm .cab .atr svg{width:20px;height:20px}
#arm .cab h2{margin:0;font-size:clamp(16px,3.6vh,24px);letter-spacing:1px;font-weight:700}#arm .cab h2 span{color:#9aa7b4;font-weight:600}
#arm .cab .mon{margin-left:auto;display:flex;align-items:center;gap:6px;font-weight:700;font-size:18px}#arm .cab .mon i{width:22px;height:22px;border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:12px}
#arm .b2{background:#0b1218ee;border:1px solid var(--lin);color:#fff;font-family:var(--tit);font-weight:700;letter-spacing:.5px;text-transform:uppercase;border-radius:2px}
#arm .b2.on{border-color:var(--am);color:var(--am);background:#f2c2301a}
#arm .oro{background:linear-gradient(#ffd54a,#d8a410);border:1px solid #fff3b0;color:#1b1500;font-family:var(--tit);font-weight:700;letter-spacing:1px;text-transform:uppercase;border-radius:2px;box-shadow:0 0 12px #f2c23066}
#arm .verde{background:linear-gradient(#58d27a,#2e9f50);border:1px solid #a8f3bc;color:#04210f;font-family:var(--tit);font-weight:700;letter-spacing:1px;text-transform:uppercase;border-radius:2px}
/* equipamiento */
#arm .eq{position:absolute;left:0;right:0;top:min(14vh,54px);bottom:0}
#arm .op{position:absolute;left:12px;top:10px;width:min(36vw,260px)}#arm .op small{font-size:12px;color:#cfd8e1;letter-spacing:1px}#arm .op h3{margin:0;font-size:clamp(20px,5vh,30px);letter-spacing:1px;font-weight:700;line-height:1}#arm .op .lv{color:var(--am);font-weight:700;font-size:15px;margin:3px 0 6px;display:flex;gap:6px;align-items:center}
#arm .op .lv svg{width:18px;height:18px}#arm .op button{height:26px;padding:0 12px;font-size:12px}
#arm .pn{position:absolute;right:8px;left:46%;top:6px;bottom:6px;display:flex;flex-direction:column;gap:5px}
#arm .tabs{display:flex;gap:4px}#arm .tabs button{flex:1;height:min(9vh,34px);font-size:clamp(11px,2.4vh,14px)}
#arm .arma{position:relative;flex:1.6;min-height:0;overflow:hidden;border:1px solid var(--lin);background:#0b1218dd;border-radius:2px;display:grid;grid-template-columns:1fr 1.4fr 1fr;grid-template-rows:auto 1fr;padding:4px 6px}
#arm .arma h4{grid-column:1/4;margin:0;font-size:clamp(11px,2.4vh,14px);letter-spacing:.5px;display:flex;justify-content:space-between;font-weight:700}#arm .arma h4 em{font-style:normal;background:#2b8fb8;font-size:10px;padding:1px 8px}
#arm .arma .img{display:flex;align-items:center;justify-content:center;min-height:0;cursor:pointer}#arm .arma .img img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 6px 8px #000a)}
#arm .col{display:flex;flex-direction:column;justify-content:space-around;gap:3px}#arm .sl{display:flex;align-items:center;gap:6px;cursor:pointer;min-height:0}#arm .sl .ic{width:min(8vh,32px);height:min(8vh,32px);background:#ffffff16;border:1px solid var(--lin);display:flex;align-items:center;justify-content:center;flex:none;color:#cfd8e1}#arm .sl .ic svg{width:70%;height:70%}
#arm .sl small{display:block;font-size:9.5px;color:var(--am);letter-spacing:1px;line-height:1}#arm .sl b{font-size:clamp(10px,2.3vh,13px);font-weight:600;line-height:1.05}#arm .col.d{text-align:right}#arm .col.d .sl{flex-direction:row-reverse}
#arm .bars{grid-column:1/4;display:grid;grid-template-columns:1fr 1fr 1fr;gap:1px 14px;margin-top:2px}#arm .br{font-size:clamp(9px,2vh,12px);color:#cfd8e1;display:grid;grid-template-columns:1fr auto;line-height:1.15}#arm .br u{grid-column:1/3;height:3px;background:#ffffff26;display:block;margin-bottom:1px}#arm .br u i{display:block;height:100%;background:#e8eef4}
#arm .fl{display:flex;gap:5px;height:min(19vh,76px);flex:none}#arm .fl>div{flex:1;border:1px solid var(--lin);background:#0b1218dd;padding:4px 7px;position:relative;border-radius:2px;cursor:pointer;display:flex;flex-direction:column}
#arm .fl h5{margin:0;font-size:clamp(9px,2.1vh,12px);letter-spacing:.5px;color:#dfe6ee;font-weight:700}#arm .fl .v{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;font-size:clamp(11px,2.5vh,15px);font-weight:600}
#arm .fl .v img{height:78%;max-width:55%;object-fit:contain}#arm .fl .v svg{width:min(8vh,32px);height:min(8vh,32px);color:#cfd8e1}
#arm .sel{position:absolute;left:0;right:0;bottom:100%;z-index:3;background:#0b1218f4;border:1px solid var(--am);display:flex;flex-wrap:wrap;gap:4px;padding:5px}
#arm .sel button{height:30px;padding:0 10px;font-size:12px}
#arm .pe2{display:flex;gap:5px;height:min(11vh,44px)}#arm .pe2 .n{display:flex;gap:4px;flex:1}#arm .pe2 .n button{flex:1;font-size:16px}#arm .pe2 .oro{flex:1.3;font-size:clamp(14px,3.2vh,20px)}
/* mejora */
#arm .mj{position:absolute;left:0;right:0;top:min(14vh,54px);bottom:0}
#arm .mj .tt{position:absolute;left:14px;top:6px;font-size:clamp(18px,5vh,30px);font-weight:700;letter-spacing:.5px}#arm .mj .tt span{color:#cfd8e1;font-weight:600}
#arm .cats{position:absolute;left:8px;top:min(12vh,48px);bottom:var(--ab);width:min(10vw,60px);display:flex;flex-direction:column;gap:4px;overflow:auto}
#arm .cats button{min-height:min(14vh,56px);flex:none;font-size:8.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;line-height:1;padding:2px}#arm .cats button svg{width:26px;height:26px}
#arm .lst{position:absolute;left:min(11.5vw,72px);top:min(12vh,48px);bottom:var(--ab);width:min(16vw,110px);overflow:auto;display:flex;flex-direction:column;gap:4px}
#arm .lst .w{flex:none;border:1px solid var(--lin);background:#0b1218dd;padding:3px 4px;font-size:clamp(10px,2.3vh,13px);font-weight:600;cursor:pointer;border-radius:2px;position:relative}#arm .lst .w.on{border-color:#8fd8ff;box-shadow:0 0 8px #8fd8ff66}#arm .lst .w img{width:100%;height:min(9vh,36px);object-fit:contain;display:block}#arm .lst .w.lk{opacity:.45}
#arm .gr{position:absolute;left:min(30vw,190px);right:min(36vw,255px);top:min(14vh,56px);bottom:calc(var(--ab) + 26px);display:flex;align-items:center;justify-content:center}#arm .gr img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 10px 14px #000c)}
#arm .g3{position:absolute;inset:0}#arm .gr .g3 img{position:absolute;inset:0;margin:auto}#arm .gr::after{content:'Arrastra para girar · pellizca para acercar';position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:10px;color:#8b98a5;pointer-events:none}
#arm.foco .cats,#arm.foco .lst,#arm.foco .ab .pt{display:none}#arm.foco .gr{left:14px}
#arm .gr .nv{position:absolute;right:0;bottom:2px;background:#0b1218dd;border:1px solid var(--lin);padding:3px 10px;font-size:12px;font-weight:600}
#arm .es{position:absolute;right:8px;top:6px;width:min(34vw,245px);bottom:var(--ab);background:#0b1218ee;border:1px solid var(--lin);padding:6px 9px;display:flex;flex-direction:column;border-radius:2px}
#arm .es h4{margin:0 0 4px;font-size:clamp(12px,2.8vh,16px);letter-spacing:1px;font-weight:700}#arm .es .b{display:grid;grid-template-columns:1fr auto;gap:0 6px;font-size:clamp(10px,2.3vh,13px);color:#dfe6ee;line-height:1.15;margin-bottom:2px}#arm .es .b u{grid-column:1/3;height:4px;background:#ffffff26;display:block;position:relative}#arm .es .b u i{position:absolute;top:0;bottom:0;left:0;background:#e8eef4}#arm .es .b u i.mj{background:#4dd36a}#arm .es .b u i.pj{background:#ff6b5a}
#arm .es .b b{font-weight:700}#arm .es .b b.g{color:#4dd36a}#arm .es .b b.r{color:#ff6b5a}
#arm .es .acc{margin-top:auto;display:flex;flex-direction:column;gap:4px}#arm .es .acc button{height:min(10vh,40px);font-size:clamp(12px,2.8vh,16px)}
#arm .ab{position:absolute;left:0;right:0;bottom:0;height:var(--ab);border-top:1px solid var(--lin);background:#0b1218f0;padding:4px 10px}
#arm .ab .lvs{display:flex;align-items:center;gap:4px;font-size:clamp(10px,2.4vh,14px);color:#6d7986;font-weight:600;height:min(7vh,26px)}#arm .ab .lvs span.ok{color:#fff}#arm .ab .lvs span.nx{color:var(--am)}#arm .ab .lvs i{flex:1;height:1px;background:#ffffff33}
#arm .ab .pt{display:flex;gap:5px;overflow:auto;margin-top:3px}#arm .ab .pt button{min-width:min(13vw,62px);height:min(12vh,48px);font-size:9.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;flex:none;line-height:1}#arm .ab .pt button svg{width:22px;height:22px}
#arm .ab .op2{display:flex;gap:5px;overflow:auto;margin-top:4px}#arm .ab .op2 button{flex:none;height:min(11vh,42px);padding:0 10px;font-size:clamp(10px,2.4vh,13px);text-align:left;line-height:1.1}#arm .ab .op2 small{display:block;font-size:9px;opacity:.8;font-weight:500}
#arm .ab .op2 button.lk{opacity:.4}
`;document.head.appendChild(css);
const root=document.createElement('div');root.id='arm';document.body.appendChild(root);
const PI={mira:'visor',boca:'silen',canon:'regla',bajo:'mano',carg:'carg',culata:'culata',agarre:'agarre',laser:'laserx',municion:'balaicon',camo:'pintura'};
const CI=['fusil','carabina','smg','lmg','dmr','franco','pistola','escopeta','cohete'];
let view='eq',ci=0,shown=null,part='mira',sel=null,wcat=0,foco=0;   /* foco=1: se abrió desde un aditamento → solo se ve ese aditamento */
const cl=()=>classSets(ci),SET=()=>cl().sets[cl().sel];
function open(v){foco=0;ci=next;view=v||'eq';sel=null;const lo=loadout(ci);shown=lo.w;wcat=WEAPONS[lo.w].cat;$$('menu').style.visibility='hidden';root.style.display='block';draw()}
function close(){root.style.display='none';$$('menu').style.visibility='';save()}
const head=(t1,t2)=>`<div class="cab"><button class="atr" id="aBack">${I('izq')}</button><h2>${t1} <span>${t2||''}</span></h2><div class="mon"><i>M</i>${S.coins}</div></div>`;
function bars(g,base,rows){return rows.map(r=>{const a=statRows(g),b=statRows(base),i=a.findIndex(x=>x[0]===r),v=a[i][1],w=b[i][1],d=Math.round((v-w)*100);return `<div class="b"><span>${r}</span><b class="${d>0?'g':d<0?'r':''}">${Math.round(v*100)}${d?` (${d>0?'+':''}${d})`:''}</b><u><i style="width:${Math.min(v,w)*100}%"></i>${d?`<i class="${d>0?'mj':'pj'}" style="left:${Math.min(v,w)*100}%;width:${Math.abs(v-w)*100}%"></i>`:''}</u></div>`}).join('')}
function draw(){const pv=root.dataset.v;root.dataset.v=view;root.className=view==='mej'?'mej'+(foco&&wcat!==6?' foco':''):'';root.style.display='block';view==='eq'?drawEq():drawMj();if(pv!==view){root.classList.remove('tr');void root.offsetWidth;root.classList.add('tr')}$$('aBack').onclick=()=>view==='mej'?(view='eq',foco=0,draw()):close()}
function drawEq(){
 const lo=loadout(ci),w=WEAPONS[lo.w],g=gunStats(lo.w,lo.a),base=gunStats(lo.w,{}),S3=cl(),keys=['mira','boca','bajo','carg','laser','culata'];
 const slot=k=>{const o=PARTS[k].o[lo.a[k]|0];return `<div class="sl" data-p="${k}"><div class="ic">${I(PI[k])}</div><div><small>${PARTS[k].t.toUpperCase()}</small><b>${o?o[0]:'—'}</b></div></div>`};
 const pis=WEAPONS[lo.p];
 root.innerHTML=head('ARMERÍA / EQUIPAMIENTO')+`<div class="eq"><div class="op"><small>OPERADOR:</small><h3>${classes[ci].n.toUpperCase()}</h3><div class="lv">${I('trofeo')} LVL ${classLevel(ci)}</div><button class="b2" id="aCls">CAMBIAR</button><div class="sel" id="aClsL" style="display:none;position:static;margin-top:4px;flex-direction:column"></div></div>
 <div class="pn"><div class="tabs">${[0,1,2].map(i=>`<button class="b2 ${i===S3.sel?'on':''}" data-s="${i}">ARMAMENTO ${i+1}</button>`).join('')}</div>
 <div class="arma"><h4><span>${CATS[w.cat].toUpperCase()} • ${w.n.toUpperCase()}</span><em>EQUIPADO</em></h4>
  <div class="col">${slot(keys[0])}${slot(keys[1])}${slot(keys[2])}</div><div class="img" id="aImg"><img src="${thumb(lo.w,lo.a)}" alt=""></div><div class="col d">${slot(keys[3])}${slot(keys[4])}${slot(keys[5])}</div>
  <div class="bars">${['Daño','Precisión','Alcance','Cadencia','Movilidad','Control'].map(r=>{const a=statRows(g),i=a.findIndex(x=>x[0]===r);return `<div class="br"><span>${r.toUpperCase()}</span><b>${Math.round(a[i][1]*100)}</b><u><i style="width:${a[i][1]*100}%"></i></u></div>`}).join('')}</div></div>
 <div class="fl"><div id="fSec"><h5>SECUNDARIA • ${pis.n.toUpperCase()}</h5><div class="v"><img src="${thumb(lo.p,{})}" alt=""></div></div>
  <div id="fLet"><h5>LETAL: ${eqNades().map(i=>NADES[i].n).join(' + ').toUpperCase()}</h5><div class="v"><img class="ic2" src="fotos/ic_a_letal.png" alt=""></div></div>
  <div id="fTac"><h5>EXPLOSIVO: ${BOOMS[S.cos.boom|0].n.toUpperCase()}</h5><div class="v"><img class="ic2" src="fotos/ic_a_c4.png" alt=""></div></div>
  <div id="fChl"><h5>CHALECO / CUERPO</h5><div class="v">${I('chaleco')} ${S.cos.vest?'Nv '+S.cos.vest:'Sin'} · ${MELEE[S.cos.melee|0].n}</div></div></div>
 <div class="pe2"><div class="n">${[0,1,2].map(i=>`<button class="b2 ${i===S3.sel?'on':''}" data-s="${i}">${i+1}</button>`).join('')}</div><button class="oro" id="aEq">EQUIPAR / ACTIVADO</button></div></div></div>`;
 root.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S3.sel=+b.dataset.s;save();draw()});
 root.querySelectorAll('.sl').forEach(b=>b.onclick=()=>{part=b.dataset.p;shown=lo.w;wcat=WEAPONS[lo.w].cat;foco=1;window.VISOR3D&&VISOR3D.reset();view='mej';draw()});   /* ENTREGA 155: se arregla wcat (si no, tras ver pistolas salían pistolas) */
 $$('aImg').onclick=()=>{shown=lo.w;wcat=WEAPONS[lo.w].cat;foco=0;view='mej';draw()};$$('fSec').onclick=()=>{wcat=6;shown=lo.p;foco=0;view='mej';draw()};
 const pop=(host,items)=>{root.querySelectorAll('.sel.p').forEach(x=>x.remove());const d=document.createElement('div');d.className='sel p';items.forEach(([t,f,on])=>{const b=document.createElement('button');b.className='b2'+(on?' on':'');b.textContent=t;b.onclick=e=>{e.stopPropagation();f();save();draw()};d.appendChild(b)});host.appendChild(d)};
 $$('fLet').onclick=()=>pop($$('fLet'),NADES.map((n,i)=>[n.n,()=>equipNade(i),eqNades().includes(i)]));$$('fTac').onclick=()=>pop($$('fTac'),BOOMS.map((n,i)=>[n.n,()=>S.cos.boom=i,S.cos.boom===i]));
 $$('fChl').onclick=()=>pop($$('fChl'),[...VESTS.map((v,i)=>['Chaleco '+(i?'Nv '+i:'ninguno'),()=>{if(i>1&&!S.owned['vest'+i]){say('Cómpralo en la tienda');return}S.cos.vest=i},S.cos.vest===i]),...MELEE.map((m,i)=>[m.n,()=>{if(i&&!S.owned['melee'+i]){say('Cómpralo en la tienda');return}S.cos.melee=i},S.cos.melee===i])]);
 $$('aCls').onclick=()=>{const l=$$('aClsL');l.style.display=l.style.display==='none'?'flex':'none';l.innerHTML='';classes.forEach((k,i)=>{const b=document.createElement('button');b.className='b2'+(i===ci?' on':'');b.style.cssText='height:28px;margin-top:3px;text-align:left;padding:0 8px';b.textContent=k.n;b.onclick=()=>{pick(i);S.cls=i;save();ci=i;draw()};l.appendChild(b)})};
 $$('aEq').onclick=close;
}
function drawMj(){
 const lo=loadout(ci),pist=wcat===6,ids=WEAPONS.map((w,i)=>i).filter(i=>WEAPONS[i].cat===wcat);if(!ids.includes(shown))shown=pist?lo.p:(ids.includes(lo.w)?lo.w:ids[0]);
 const isCur=pist?lo.p===shown:lo.w===shown,a=isCur&&!pist?lo.a:{},g=gunStats(shown,a),base=gunStats(shown,{}),W=WEAPONS[shown],lvl=weaponLevel(shown),ok=(pist||ALLOWED[ci].includes(shown))&&armaOk(shown),cu=lo.a[part];
 const rows=['Daño','Alcance','Precisión','Cadencia','Movilidad','Control'];
 const L=[1,2,3,4,5,6,7,8];
 const opts=pist?[]:PARTS[part].o;const used=Object.entries(lo.a).filter(([k,v])=>k!=='camo'&&v).length;
 root.innerHTML=head('ARMAMENTO /','MEJORA DE ARMAS')+`<div class="mj"><div class="tt">${W.n.toUpperCase()} <span>• ${foco&&!pist?PARTS[part].t.toUpperCase():CATS[W.cat].toUpperCase()}</span></div>
 <div class="cats">${CATS.map((n,i)=>WEAPONS.some(w=>w.cat===i)?`<button class="b2 ${i===wcat?'on':''}" data-c="${i}">${I(CI[i]||'pistola')}${n.toUpperCase().slice(0,12)}</button>`:'').join('')}</div>
 <div class="lst">${ids.map(i=>{const k=(pist||ALLOWED[ci].includes(i))&&armaOk(i);return `<div class="w ${i===shown?'on':''} ${k?'':'lk'}" data-w="${i}"><img src="${thumb(i,(!pist&&lo.w===i)?lo.a:{})}" alt="">${WEAPONS[i].n}${k?'':'<br><small>'+armaTxt(i,ci)+'</small>'}</div>`}).join('')}</div>
 <div class="gr"><div id="g3" class="g3"><img src="${thumb(shown,a)}" alt=""></div><div class="nv">Nivel ${lvl}</div></div>
 <div class="es"><h4>ESTADÍSTICAS</h4>${bars(g,base,rows)}<div class="acc"><button class="verde" id="mEq" ${ok?'':'disabled'}>${isCur?'EQUIPADA':ok?'EQUIPAR':'OTRA CLASE'}</button></div></div>
 <div class="ab"><div class="lvs">${L.map((n,i)=>`<span class="${n<=lvl?'ok':n===lvl+1?'nx':''}">Lv ${n}</span>${i<7?'<i></i>':''}`).join('')}</div>
 ${pist?'<div style="padding:8px;color:#9aa7b4;font-size:13px">Las pistolas no llevan aditamentos.</div>':`<div class="pt">${Object.keys(PARTS).map(k=>`<button class="b2 ${k===part?'on':''}" data-p="${k}">${I(PI[k])}${PARTS[k].t.toUpperCase().slice(0,12)}</button>`).join('')}</div>
 <div class="op2">${opts.map(([n,l,m],i)=>{const lk=l>level()||(part==='camo'&&PARTS.camo.o[i][3]&&!S.owned['camo'+i]),full=part!=='camo'&&i&&!cu&&used>=MAXPARTS;return `<button class="b2 ${i===(cu|0)&&isCur?'on':''} ${lk||full?'lk':''}" data-o="${i}">${n}<small>${lk?(l>level()?'Nv '+l:'Tienda'):full?'Máx. 5':part==='camo'?'':Object.entries(m||{}).map(([q,v])=>q==='quiet'?'silencio':({dmg:'daño',range:'alcance',rate:'cadencia',spread:'precisión',hip:'cadera',kick:'control',ads:'apuntado',mob:'movilidad',rl:'recarga',mag:'cargador',prone:'tumbado'}[q]||q)+(['rate','spread','hip','kick','ads','rl','prone'].includes(q)?(v<1?' ▲':' ▼'):(v>1?' ▲':' ▼'))).join(' · ')||'—'}</small></button>`}).join('')}</div>`}</div></div>`;
 {const g3=$$('g3');if(g3&&window.VISOR3D)VISOR3D.mount(g3,shown,a)}   /* ENTREGA 155: arma 3D que se gira con el dedo */
 root.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{wcat=+b.dataset.c;shown=null;drawMj();$$('aBack').onclick=()=>{view='eq';draw()}});
 root.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{shown=+b.dataset.w;draw()});
 root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{part=b.dataset.p;draw()});
 root.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const i=+b.dataset.o,[n,l]=opts[i],lk=l>level()||(part==='camo'&&PARTS.camo.o[i][3]&&!S.owned['camo'+i]),full=part!=='camo'&&i&&!cu&&used>=MAXPARTS;if(lk&&part==='camo'&&l<=level())say('Cómprala en la tienda');if(lk||full||!ok)return;const s=SET();if(!isCur){if(pist)return;s.w=shown}s.a={...(isCur?lo.a:{}),[part]:i};save();draw()});
 $$('mEq').onclick=()=>{if(!ok)return;const s=SET();if(pist)s.p=shown;else s.w=shown;save();draw()};
}
window.openArm=open;
const as0=aimStage;aimStage=function(far,high,side,fov){if(root.style.display==='block'&&view==='eq'&&innerWidth>innerHeight)side=(side||0)-1.0;return as0.call(this,far,high,side,fov)};
const hook=()=>{const b=$$('barmeria');if(b)b.onclick=()=>open('eq')};hook();
const o2=window.armory;armory=function(){open('eq')};
const mp=document.getElementById('mp');
// el menú principal llama a barmeria.click(): ya apunta aquí
})();
