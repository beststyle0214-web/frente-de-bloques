// Misiones diarias (diseño nuevo) y selección de clase antes de la partida
(function(){
const $$=id=>document.getElementById(id);
const I=(n,x='')=>(typeof ico==='function'?ico(n,x):'');
const css=document.createElement('style');css.textContent=`
#mis,#previa{font-family:var(--tit);color:#fff;text-align:left}
#mis *,#previa *{box-sizing:border-box}
#mis{position:fixed;inset:0;z-index:8;display:none;background:radial-gradient(120% 100% at 30% 100%,#2a3640,#0a0f14 70%)}
#mis .cab{height:min(15vh,58px);display:flex;align-items:center;gap:10px;padding:0 10px;background:#0009;border-bottom:1px solid var(--lin)}
#mis .atr{width:38px;height:38px;border:2px solid #fff9;background:none;color:#fff;display:flex;align-items:center;justify-content:center;border-radius:3px}#mis .atr svg{width:20px;height:20px}
#mis .cab h2{margin:0;font-size:clamp(17px,4vh,26px);letter-spacing:1px;font-weight:700;line-height:1}#mis .cab h2 small{display:block;font-size:11px;color:#aab6c3;font-weight:600}
#mis .niv{display:flex;align-items:center;gap:8px;margin-left:10px}#mis .niv .lv{background:linear-gradient(#f2c230,#9a7210);color:#1b1500;font-weight:700;padding:2px 9px 7px;clip-path:polygon(0 0,100% 0,100% 72%,50% 100%,0 72%);font-size:14px;text-align:center}
#mis .niv b{font-size:15px;display:block;line-height:1}#mis .niv small{font-size:10px;color:#aab6c3}#mis .xpb{width:150px;height:5px;background:#ffffff26;margin:2px 0}#mis .xpb u{display:block;height:100%;background:var(--am)}
#mis .mon{margin-left:auto;display:flex;align-items:center;gap:12px;font-weight:700;font-size:18px}#mis .mon span{display:flex;align-items:center;gap:5px}#mis .mon i{width:24px;height:24px;border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-size:12px}#mis .mon svg{width:24px;height:24px;color:#d9a85a}
#mis .listo{height:min(10vh,40px);padding:0 22px;background:#2e7d46;border:1px solid #7fd69a;color:#fff;font-family:var(--tit);font-weight:700;font-size:16px;letter-spacing:1px}
#mis .cu{position:absolute;left:0;right:0;top:min(15vh,58px);bottom:0;display:flex;gap:8px;padding:8px 10px}
#mis .lat{width:min(26vw,200px);display:flex;flex-direction:column;gap:5px;flex:none}
#mis .lat button{min-height:min(12vh,50px);display:flex;align-items:center;gap:8px;padding:0 8px;background:#0b1218ee;border:1px solid var(--lin);color:#e8eef4;font-family:var(--tit);font-size:clamp(11px,2.5vh,15px);font-weight:700;letter-spacing:.3px;text-align:left;text-transform:uppercase;border-radius:2px;line-height:1.05}
#mis .lat button svg{width:24px;height:24px;flex:none}#mis .lat button small{display:block;font-size:8px;color:var(--am);border:1px solid #f2c23066;padding:0 4px;margin-top:2px;width:max-content}#mis .lat button.on{border-color:var(--am);background:linear-gradient(90deg,#f2c23030,#0b1218ee);box-shadow:0 0 10px #f2c23044}
#mis .der{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;min-height:0}
#mis .act{border:1px solid var(--lin);background:#0b1218ee;border-radius:2px;padding:4px 10px;flex:none}
#mis .act .fi{display:flex;align-items:center;gap:12px}#mis .act h3{margin:0;font-size:clamp(16px,4vh,24px);letter-spacing:1px;font-weight:700}
#mis .act .pt{display:flex;align-items:center;gap:6px;font-size:clamp(16px,4vh,22px);font-weight:700}#mis .act .pt svg{width:24px;height:24px;color:var(--am)}
#mis .trk{flex:1;position:relative;height:min(14vh,56px);margin-left:6px}#mis .trk .ln{position:absolute;left:0;right:0;top:50%;height:4px;background:#ffffff2e}#mis .trk .ln u{display:block;height:100%;background:var(--am)}
#mis .ms{position:absolute;top:0;transform:translateX(-50%);text-align:center;font-size:clamp(8px,1.9vh,11px);line-height:1.1;width:70px;color:#cfd8e1}#mis .ms svg{width:min(8vh,30px);height:min(8vh,30px);color:#cfd8e1}#mis .ms b{display:block;background:#000a;border:1px solid var(--lin);color:#ffd36a;font-size:9px;padding:0 5px;margin:1px auto;width:max-content}
#mis .ms.ok svg{color:var(--am)}#mis .ms.rc{animation:pulso 1.1s infinite}#mis .ms.ya{opacity:.45}
#mis .act small{display:block;font-size:10px;color:#9aa7b4;margin-top:1px;font-family:var(--cuerpo)}
#mis .lst{flex:1;overflow:auto;display:flex;flex-direction:column;gap:6px;min-height:0}
#mis .q{display:flex;align-items:center;gap:10px;padding:7px 10px;border:1px solid var(--lin);background:#0b1218ee;border-radius:2px;flex:none}
#mis .q .hx{width:min(14vh,54px);height:min(14vh,54px);flex:none;background:#1b2630;clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%);display:flex;align-items:center;justify-content:center;color:#e8eef4}#mis .q .hx svg{width:60%;height:60%}
#mis .q .c{flex:1;min-width:0}#mis .q h4{margin:0;font-size:clamp(14px,3.2vh,19px);font-weight:700}#mis .q p{margin:0;font-size:clamp(10px,2.3vh,13px);color:#cfd8e1;font-family:var(--cuerpo)}
#mis .q .br{display:flex;align-items:center;gap:8px;margin:3px 0}#mis .q .br u{flex:1;height:5px;background:#ffffff26;display:block;max-width:520px}#mis .q .br u i{display:block;height:100%;background:var(--am)}#mis .q .br span{font-size:12px;color:#cfd8e1}
#mis .rw{display:flex;gap:5px;flex-wrap:wrap}#mis .rw span{display:flex;align-items:center;gap:4px;background:#000a;border:1px solid var(--lin);padding:1px 7px;font-size:clamp(10px,2.3vh,13px);font-weight:600}#mis .rw svg{width:14px;height:14px}
#mis .q button{min-width:min(18vw,120px);height:min(11vh,44px);font-family:var(--tit);font-weight:700;font-size:clamp(15px,3.4vh,20px);letter-spacing:1px;border-radius:2px;background:linear-gradient(#ffd54a,#d8a410);border:1px solid #fff3b0;color:#1b1500;flex:none}
#mis .q button.rc{background:linear-gradient(#58d27a,#2e9f50);border-color:#a8f3bc;color:#04210f}#mis .q.ya{opacity:.5}#mis .q.ya button{background:#2a323a;border-color:#444;color:#8a96a3}
#mis .pi2{flex:none;display:flex;align-items:center;gap:10px;font-size:clamp(10px,2.3vh,13px);color:#cfd8e1;font-family:var(--cuerpo)}#mis .pi2 p{margin:0;flex:1}
#mis .pi2 button{height:min(10vh,40px);padding:0 18px;background:#2e7d46;border:1px solid #7fd69a;color:#fff;font-family:var(--tit);font-weight:700;font-size:15px;letter-spacing:.5px;text-transform:uppercase}#mis .pi2 button:disabled{background:#26332b;border-color:#3b4a40;color:#7f8f85}
#mis .soon{flex:1;display:flex;align-items:center;justify-content:center;border:1px solid var(--lin);background:#0b1218ee;color:#9aa7b4;font-size:18px;letter-spacing:1px}
/* previa */
#previa{position:fixed;inset:0;z-index:8;display:none;background:linear-gradient(#050a0fe0,#050a0fa0 45%,#050a0fd8);padding:0;overflow:hidden}
#previa .tp{position:absolute;left:0;right:0;top:0;height:min(15vh,60px);display:flex;justify-content:center}
#previa .pf{position:absolute;left:10px;top:8px;display:flex;align-items:center;gap:8px;background:#0008;border:1px solid var(--lin);padding:3px 12px 3px 3px}#previa .pf .av{width:42px;height:42px;background:#1b2630;display:flex;align-items:center;justify-content:center;border:1px solid var(--lin)}#previa .pf .av svg{width:26px;height:26px}#previa .pf b{font-size:15px;display:block;line-height:1}#previa .pf .xpb{width:110px;height:4px;background:#ffffff26;margin-top:3px}#previa .pf .xpb u{display:block;height:100%;background:var(--am)}
#previa .ti{width:min(46vw,380px);text-align:center;background:linear-gradient(#2a2a2acc,#101214e0);border:1px solid #f2c23077;border-top:0;clip-path:polygon(0 0,100% 0,94% 100%,6% 100%);padding-top:4px}#previa h2{text-transform:uppercase;margin:0;font-size:clamp(20px,5.4vh,34px);letter-spacing:2px;font-weight:700;line-height:1.05}#previa .pb{height:5px;background:#ffffff26;margin:3px 18px 0}#previa .pb u{display:block;height:100%;background:var(--am)}
#previa .ms2{position:absolute;left:0;right:0;top:min(16vh,64px);text-align:center;font-size:clamp(12px,2.8vh,17px);font-weight:700;letter-spacing:.5px}
#previa .sl3{position:absolute;left:4vw;right:4vw;top:21vh}#previa .sl3>h5,#previa .eqh{margin:0 0 4px;font-size:clamp(11px,2.6vh,15px);letter-spacing:.5px;border-bottom:1px solid #ffffff3a;padding-bottom:2px;font-weight:700;display:flex;justify-content:space-between}#previa .sl3>h5 span,#previa .eqh span{color:#aab6c3;font-weight:600}
#previa .cl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(30%,170px),1fr));gap:6px}#previa .cl button img{width:min(9vh,44px)!important;height:min(9vh,44px)!important;flex:none;border-radius:50%;object-fit:cover}#previa .cl button{min-height:0!important;overflow:hidden}
#previa .cl button{display:flex;align-items:center;gap:8px;padding:4px 10px;min-height:11.5vh;background:linear-gradient(#222b35e8,#141a21e8);border:1px solid #ffffff44;color:#fff;text-align:left;font-family:var(--tit);border-radius:3px;position:relative}
#previa .cl button svg{width:min(8vh,36px);height:min(8vh,36px);flex:none;color:#d9b45a}#previa .cl b{font-size:clamp(14px,3.4vh,20px);letter-spacing:.5px;display:block;line-height:1}#previa .cl small{font-size:clamp(9px,2.2vh,12px);color:#cfd8e1;font-family:var(--cuerpo);line-height:1.1;display:block}
#previa .cl button.on{border:2px solid #5be483;background:linear-gradient(#1c4a2ce8,#0f2a1ae8);box-shadow:0 0 12px #5be48355}#previa .cl button.on::after{content:'';position:absolute;right:8px;top:4px;width:8px;height:14px;border:solid #5be483;border-width:0 3px 3px 0;transform:rotate(40deg)}#previa .cl button.lk{opacity:.4}
#previa .eq{position:absolute;left:min(22vw,210px);right:min(22vw,210px);top:53vh}#previa .eq .fi{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
#previa .eq .fi button{height:12.5vh;background:#141a21e0;border:1px solid #ffffff3a;color:#e8eef4;font-family:var(--tit);font-size:clamp(11px,2.5vh,15px);font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05;gap:0;border-radius:3px}#previa .eq .fi button small{font-size:9px;color:#aab6c3;align-self:flex-start;margin-left:8px}#previa .eq .fi button img{height:60%;max-width:80%;object-fit:contain}
#previa .eq .fi button.on{border:2px solid var(--am);background:linear-gradient(#4a3a0ce0,#1c1608e0)}
#previa .cp{position:absolute;left:min(15vw,150px);right:min(15vw,150px);top:70.5vh;display:grid;grid-template-columns:repeat(4,1fr);gap:7px}
#previa .cp button{height:10vh;background:#141a21e0;border:1px solid #ffffff3a;color:#fff;font-family:var(--tit);display:flex;align-items:center;gap:6px;padding:0 8px;text-align:left;border-radius:3px;line-height:1.05}#previa .cp button svg{width:24px;height:24px;flex:none;color:#cfd8e1}#previa .cp b{font-size:clamp(10px,2.4vh,14px);display:block}#previa .cp small{font-size:clamp(9px,2.1vh,12px);color:#cfd8e1;display:block}
#previa .ok{position:absolute;left:50%;bottom:2.5vh;transform:translateX(-50%);min-width:min(34vw,260px);height:11vh;background:linear-gradient(#123a22,#0b2415);border:2px solid #5be483;color:#fff;font-family:var(--tit);font-weight:700;font-size:clamp(15px,3.8vh,22px);letter-spacing:1px;box-shadow:0 0 14px #5be48388;border-radius:3px}
#previa .rg{position:absolute;right:10px;bottom:2.5vh;height:min(9vh,36px);padding:0 14px;background:#0b1218ee;border:1px solid var(--lin);color:#fff;font-family:var(--tit);font-weight:600;font-size:12px;letter-spacing:.5px;text-transform:uppercase}
`;document.head.appendChild(css);
// ---------- MISIONES ----------
const DESC={kills:'Elimina a 15 enemigos en cualquier modo de juego.',hs:'Consigue 5 tiros a la cabeza en cualquier modo de juego.',play:'Completa 2 partidas en cualquier modo.',win:'Gana una partida en cualquier modo.',mel:'Elimina a 3 enemigos con ataques cuerpo a cuerpo en cualquier partida.',rev:'Revive a 2 compañeros en cualquier partida.'};
const MIC={kills:'calavera',hs:'mira',play:'escuadra',win:'trofeo',mel:'cuchillo',rev:'botiquin'};
const MS=[[20,'Caja común','carg',{b:1}],[40,'+140 moles','ficha',{m:140}],[60,'Caja táctica','carg',{b:2}],[80,'+150 moles','ficha',{m:150}],[100,'Caja especial','carg',{b:3}]];
const root=document.createElement('div');root.id='mis';document.body.appendChild(root);
let tab='dia';
const xpOf=m=>Math.round(m.rew/7);
function ensure(){const d=dailyInit();if(d.q.length<4){const m=MPOOL.find(x=>!d.q.some(q=>q.id===x.id));if(m){d.q.push({id:m.id,got:0,done:0});save()}}d.pts=d.pts||0;d.ms=d.ms||[];return d}
function claimM(q){const m=MPOOL.find(x=>x.id===q.id);if(q.done!==1)return;q.done=2;S.coins+=m.rew;S.boxes=(S.boxes||0)+1;S.stats.xp+=xpOf(m);const d=S.daily;d.pts=Math.min(100,(d.pts||0)+25);save();try{wallet()}catch(e){}}
function claimS(i){const d=S.daily,m=MS[i];if((d.pts||0)<m[0]||d.ms.includes(i))return;d.ms.push(i);if(m[3].m)S.coins+=m[3].m;if(m[3].b)S.boxes=(S.boxes||0)+m[3].b;save();try{wallet()}catch(e){}}
const left=()=>{const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1)-n;const h=Math.floor(t/36e5),m=Math.floor(t%36e5/6e4),s=Math.floor(t%6e4/1e3);return h+'h '+m+'m '+s+'s'};
function drawM(){
 const d=ensure(),lv=level(),xp=S.stats.xp,a=Math.pow(lv-1,2)*300,b=Math.pow(lv,2)*300,pc=Math.max(0,Math.min(100,100*(xp-a)/(b-a)));
 const listo=d.q.some(q=>q.done===1)||MS.some((m,i)=>d.pts>=m[0]&&!d.ms.includes(i));
 const side=[['dia','MISIONES DIARIAS','lista','SE RENUEVAN DIARIAMENTE'],['evento','EVENTO DESTACADO','trofeo'],['temp','DESAFÍOS DE TEMPORADA','escudo'],['cal','CALENDARIO DIARIO','dado'],['clan','MISIONES CLAN','escuadra']];
 let body='';
 if(tab==='dia'){
  body=`<div class="act"><div class="fi"><div><h3>ACTIVIDAD DIARIA</h3><div class="pt">${I('ficha')} ${d.pts} / 100</div></div><div class="trk"><div class="ln"><u style="width:${d.pts}%"></u></div>${MS.map((m,i)=>`<div class="ms ${d.pts>=m[0]?(d.ms.includes(i)?'ya':'rc'):''}" data-m="${i}" style="left:${m[0]*.9-6}%;cursor:pointer">${I(m[2])}<b>${m[0]} pts</b>${m[1]}</div>`).join('')}</div></div><small>Reinicia en: <span id="mRe">${left()}</span> • Completa misiones para ganar moles y cajas de botín.</small></div>
  <div class="lst">${d.q.map((q,i)=>{const m=MPOOL.find(x=>x.id===q.id);return `<div class="q ${q.done===2?'ya':''}"><div class="hx">${I(MIC[m.id]||'mira')}</div><div class="c"><h4>${m.t}</h4><p>${DESC[m.id]||''}</p><div class="br"><u><i style="width:${100*q.got/m.need}%"></i></u><span>[ ${q.got} / ${m.need} ]</span></div><div class="rw"><span>${I('ficha')}+${m.rew} moles</span><span>${I('carg')}1x Caja de botín</span><span>${I('trofeo')}+${xpOf(m)}</span></div></div><button data-q="${i}" class="${q.done===1?'rc':''}">${q.done===2?'LISTO':q.done===1?'RECLAMAR':'IR ›'}</button></div>`}).join('')}</div>
  <div class="pi2"><p>Se renuevan cada día. Completa misiones para ganar moles y cajas de botín.</p><button id="mAll" ${listo?'':'disabled'}>Reclamar todo</button></div>`}
 else if(tab==='cal'){body='<div class="soon"><button class="listo" id="mCal">ABRIR RECOMPENSAS DIARIAS</button></div>'}
 else body='<div class="soon">PRÓXIMAMENTE</div>';
 root.innerHTML=`<div class="cab"><button class="atr" id="mBk">${I('izq')}</button><h2><small>EVENTOS /</small>MISIONES</h2><div class="niv"><span class="lv">${lv}</span><div><b>${S.name||'Recluta'}</b><div class="xpb"><u style="width:${pc}%"></u></div><small>EXP ${xp} / ${b}</small></div></div><div class="mon"><span><i>M</i>${S.coins}</span><span>${I('carg')}${S.boxes||0}</span></div><button class="listo" id="mOk">LISTO</button></div>
 <div class="cu"><div class="lat">${side.map(s=>`<button data-t="${s[0]}" class="${tab===s[0]?'on':''}">${I(s[2])}<span>${s[1]}${s[3]?`<small>${s[3]}</small>`:''}</span></button>`).join('')}</div><div class="der">${body}</div></div>`;
 $$('mBk').onclick=$$('mOk').onclick=()=>{root.style.display='none'};
 root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;drawM()});
 root.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{const q=d.q[+b.dataset.q];if(q.done===1){claimM(q);drawM()}else if(q.done!==2){root.style.display='none';const p=$$('mpStart');if(p)p.click()}});
 root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{claimS(+b.dataset.m);drawM()});
 const al=$$('mAll');if(al)al.onclick=()=>{d.q.forEach(q=>{if(q.done===1)claimM(q)});MS.forEach((m,i)=>claimS(i));drawM()};
 const cl=$$('mCal');if(cl)cl.onclick=()=>{root.style.display='none';openRew()};
}
setInterval(()=>{const e=$$('mRe');if(e&&root.style.display==='block')e.textContent=left()},1000);
missionsPanel=function(){root.style.display='block';tab='dia';drawM()};
{const b=$$('bmisiones');if(b)b.onclick=missionsPanel}
// ---------- SELECCIÓN DE CLASE ANTES DE LA PARTIDA ----------
const CIC=['trofeo','pistola','botiquin','carg','llave','mira'];
const PBI=[['kit','botiquin','Botiquín',40],['plate','escudo','Placa repuesto',60],['nade','bomba','+2 granadas',30],['ammo','carg','Cargadores extra',25]];
drawPre=function(){const o=$$('previa');if(!o)return;const lv=level(),xp=S.stats.xp,a=Math.pow(lv-1,2)*300,b=Math.pow(lv,2)*300,pc=Math.max(0,Math.min(100,100*(xp-a)/(b-a)));
 o.innerHTML=`<div class="tp"><div class="pf"><div class="av">${typeof PI==='function'?PI(next,0,1+next,I('persona')):I('persona')}</div><div><b>${S.name||'Recluta'} · NV. ${lv}</b><div class="xpb"><u style="width:${pc}%"></u></div></div></div><div class="ti"><h2>PREPÁRATE · ${Math.ceil(preT)} s</h2><div class="pb"><u style="width:${Math.max(0,preT/15*100)}%"></u></div></div></div>
 <div class="ms2">${MODES[mode].n.toUpperCase()} · Moles: ${S.coins}</div>
 <div class="sl3"><h5>SELECCIÓN DE CLASE <span>/ CLASES</span><span style="margin-left:auto">PRE-PARTIDA</span></h5><div class="cl">${classes.map((c,i)=>{const lk=takenClass(i)&&i!==next;return `<button data-c="${i}" class="${i===next?'on':''} ${lk?'lk':''}">${lk?I('candado'):(typeof PI==='function'?PI(i,0,1+i,I(CIC[i]||'persona')):I(CIC[i]||'persona'))}<div><b>${c.n.toUpperCase()}</b><small>${lk?'Otro jugador la tiene':c.d}</small></div></button>`}).join('')}</div></div>
 <div class="eq"><div class="eqh">EQUIPAMIENTO <span>/ CLASE DE ARMA</span></div><div class="fi">${classSets(next).sets.map((st,i)=>{const w=ALLOWED[next].includes(st.w)?st.w:ALLOWED[next][0],ls=classSets(next);return `<button data-s="${i}" class="${i===ls.sel?'on':''}"><small>[EQUIPO ${i+1}]</small><img src="${thumb(w,{})}" alt="">${WEAPONS[w].n}</button>`}).join('')}</div></div>
 <div class="cp">${PBI.map(([k,ic,n,p])=>`<button data-b="${k}">${I(ic)}<div><b>${n.toUpperCase()}</b><small>${p} · llevas +${preBuy[k]}</small></div></button>`).join('')}</div>
 <button class="ok" id="pOk">¡LISTO! EMPEZAR YA</button><button class="rg" id="pRg">Reglas del modo</button>`;
 o.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const i=+b.dataset.c;if(takenClass(i)&&i!==next)return;pick(i);drawPre()});
 o.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const ls=classSets(next);ls.sel=+b.dataset.s;save();preSet=true;drawPre()});
 o.querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>{const it=PBI.find(x=>x[0]===b.dataset.b);if(S.coins<it[3]){say('No te alcanzan las moles');return}S.coins-=it[3];preBuy[it[0]]++;save();wallet();drawPre()});
 $$('pOk').onclick=endPre;$$('pRg').onclick=()=>say(MODES[mode].n+': '+(MODES[mode].d||'gana el equipo con más puntos'));
};
const up0=updatePre;updatePre=function(dt){up0(dt);const p=$$('previa');if(p&&p.style.display!=='none'&&preT>0){const u=p.querySelector('.pb u');if(u)u.style.width=Math.max(0,preT/15*100)+'%'}};
// el contenedor ya no usa el estilo en línea viejo
const o0=$$('previa');if(o0)o0.removeAttribute('style');
const pm0=prematch;prematch=function(){pm0.apply(this,arguments);const o=$$('previa');if(o){o.style.cssText='display:flex'}};
})();
