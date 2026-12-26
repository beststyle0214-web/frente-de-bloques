// HUD nuevo: botones agrupados (lanzables y curación con selector) y distribución parecida a la captura
(function(){
const $$=id=>document.getElementById(id);
const css=document.createElement('style');css.textContent=`
#granada,#explosivo,#botiquin,#placa,#venda,#gesto,#mochila,#invitar,#inspeccionar,#modotiro,#camara,#ojo,#tirar{display:none!important}
#lanzar i,#curar i{display:block}#ordbtn,#vozbtn{left:auto!important;right:8px;width:40px!important;height:40px!important;font-size:18px!important}#ordbtn{top:58px!important}#vozbtn{top:104px!important}
#selhud{position:fixed;z-index:6;display:none;gap:6px;padding:6px;background:#0b1218f2;border:1px solid #f2c230;border-radius:4px;flex-direction:column;font-family:var(--tit);min-width:150px}
#selhud button{display:flex;align-items:center;gap:8px;height:38px;padding:0 10px;background:#ffffff14;border:1px solid #ffffff33;color:#fff;font-family:var(--tit);font-weight:700;font-size:14px;letter-spacing:.5px;text-transform:uppercase;border-radius:2px;text-align:left}
#selhud button.on{border-color:#f2c230;color:#f2c230;background:#f2c2301a}#selhud button svg{width:22px;height:22px;flex:none}#selhud button b{margin-left:auto;font-size:13px}
#selhud h6{margin:0 0 2px;font-size:10px;letter-spacing:1px;color:#aab6c3;font-weight:600}
`;document.head.appendChild(css);
// distribución nueva (una vez)
Object.assign(DEF,{joy:[340,820,250],correr:[360,590,100],barravida:[1145,1044,580,50],contador:[1230,112,490,66],brujula:[1230,34,640,62],
 mapa:[215,330,220,220],escuadra:[246,540,440,224],
 fuego:[2040,830,200],apuntar:[2230,650,120],rec:[1860,700,100],salto:[2310,830,140],agacha:[2130,985,120],deslizar:[2330,985,90],
 golpe:[1860,985,100],arma:[1700,880,90],apoyo:[1690,700,96],pedirveh:[2330,290,90],accion:[2150,340,110],cancelar:[537,720,110],
 altavoz:[1940,52,64],microfono:[2040,52,64],pausa:[2140,52,70],chatbtn:[94,1022,80],inclizq:[76,890,92],incder:[204,980,92],detonar:[1700,120,90],
 lanzar:[1550,900,96],curar:[2330,500,100]});
// nuevos botones
const host=$$('granada').parentNode;
const mk=(id,label,ic)=>{const b=document.createElement('button');b.id=id;b.className='btn';b.setAttribute('aria-label',label);b.innerHTML=(ICON[ic]||ICON.accion)+'<i></i>';host.appendChild(b);LABEL[id]=label;return b};
const bl=mk('lanzar','Granadas y explosivos (mantén para elegir)','granada'),bc=mk('curar','Curación y blindaje (mantén para elegir)','botiquin');
for(const k of['lanzar','curar']){if(!HUD.includes(k))HUD.push(k)}
// reinicio del diseño del HUD una sola vez y ocultar botones secundarios
if((S.hudv||0)<4){S.hudv=4;S.huds={};for(const p of[0,1,2]){S.huds[p]={escuadra:{x:2130/SW,y:250/SH,s:.55},contador:{x:1200/SW,y:170/SH,s:.6},brujula:{x:1230/SW,y:34/SH,s:1,hide:true}};}save()}
// selección
S.sel=S.sel||{l:'n0',c:'kit'};
const LAN_ALL=[...NADES.map((n,i)=>['n'+i,n.n,'granada',()=>nades,i,'nade']),...BOOMS.map((n,i)=>['b'+i,n.n,'explosivo',()=>booms,i,'boom'])];
const lanList=()=>LAN_ALL.filter(x=>x[5]!=='nade'||eqNades().includes(x[4]));window.lanList=lanList;
const CUR=[['kit','Botiquín','botiquin',()=>kits],['plate','Placa de chaleco','placa',()=>spare],['band','Venda','venda',()=>bands]];
const pop=document.createElement('div');pop.id='selhud';document.body.appendChild(pop);
function openPop(btn,title,items,cur,pick){pop.innerHTML='<h6>'+title+'</h6>';for(const it of items){const b=document.createElement('button');b.className=it[0]===cur?'on':'';b.innerHTML=(ICON[it[2]]||'')+it[1]+'<b>'+it[3]()+'</b>';b.onpointerdown=e=>{e.stopPropagation();pick(it);pop.style.display='none'};pop.appendChild(b)}
 pop.style.display='flex';const r=btn.getBoundingClientRect();pop.style.left=Math.max(4,Math.min(innerWidth-pop.offsetWidth-4,r.left+r.width/2-pop.offsetWidth/2))+'px';pop.style.top=Math.max(4,Math.min(innerHeight-pop.offsetHeight-4,r.top-pop.offsetHeight-6))+'px'}
addEventListener('pointerdown',e=>{if(pop.style.display==='flex'&&!pop.contains(e.target)&&e.target!==bl&&e.target!==bc)pop.style.display='none'},true);
function hold(btn,short,long){let t=null,lng=false;btn.addEventListener('pointerdown',e=>{if(typeof editing!=='undefined'&&editing)return;lng=false;clearTimeout(t);t=setTimeout(()=>{lng=true;long()},380)});
 const up=()=>{if(typeof editing!=='undefined'&&editing){clearTimeout(t);return}if(t!==null){clearTimeout(t);t=null;if(!lng&&playing)short()}};btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',()=>{clearTimeout(t);t=null})}
const curL=()=>lanList().find(x=>x[0]===S.sel.l)||lanList()[0],curC=()=>CUR.find(x=>x[0]===S.sel.c)||CUR[0];
function useL(){const it=curL();if(it[5]==='nade'){S.cos.nade=it[4];$$('granada').onpointerdown()}else{S.cos.boom=it[4];$$('explosivo').onpointerdown()}}
function useC(){const k=curC()[0];if(k==='kit')startUse('kit');else if(k==='plate')startUse('plate');else $$('venda').onpointerdown()}
window.openLan=()=>openPop(bl,'LANZABLES',lanList(),S.sel.l,it=>{S.sel.l=it[0];if(it[5]==='nade')S.cos.nade=it[4];else S.cos.boom=it[4];save()});window.useL=useL;window.curL=curL;
hold(bc,useC,()=>openPop(bc,'CURACIÓN Y BLINDAJE',CUR,S.sel.c,it=>{S.sel.c=it[0];save()}));
// al soltar el botiquín/placa se cancela lo que ya hacía el original (si lo hacía)
setInterval(()=>{if(!playing)return;const zz=typeof isZ==='function'&&isZ(team)&&!editing;bl.classList.toggle('oculto',zz);bc.classList.toggle('oculto',zz);const a=curL(),c=curC();bl.lastChild.textContent=a[3]();bc.lastChild.textContent=c[3]();bl.innerHTML=(ICON[a[2]]||ICON.granada)+'<i>'+a[3]()+'</i>';bc.innerHTML=(ICON[c[2]]||ICON.botiquin)+'<i>'+c[3]()+'</i>';
 bc.classList.toggle('urge',hp<50&&c[0]!=='plate')},400);

// bloque de perfil arriba a la izquierda (nivel, nombre, clase, vida y placas)
const pcss=document.createElement('style');pcss.textContent=`#perfilhud{position:fixed;left:8px;top:6px;z-index:4;display:none;align-items:center;gap:8px;font-family:var(--tit);color:#fff;pointer-events:none;text-shadow:0 1px 3px #000}body.jugando #perfilhud{display:flex}body.editando #perfilhud{display:none}
#perfilhud .lvb{width:40px;height:46px;background:linear-gradient(#2a323a,#11161b);border:2px solid #d9b45a;clip-path:polygon(0 0,100% 0,100% 72%,50% 100%,0 72%);display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}#perfilhud .lvb small{font-size:8px;color:#d9b45a;letter-spacing:1px}#perfilhud .lvb b{font-size:17px}
#perfilhud .nm b{font-size:17px;font-weight:700;letter-spacing:.5px;display:block;line-height:1}#perfilhud .nm small{font-size:11px;color:#cfd8e1;letter-spacing:.5px;text-transform:uppercase}
#perfilhud .hp{width:min(30vw,260px);height:9px;background:#0008;border:1px solid #ffffff44;margin-top:3px}#perfilhud .hp u{display:block;height:100%;background:linear-gradient(#59e07a,#2ea84e)}
#perfilhud .sh{display:flex;gap:3px;margin-top:2px}#perfilhud .sh i{flex:1;height:5px;background:#0008;border:1px solid #ffffff22}#perfilhud .sh i.on{background:#2fa8e8}
#fps{display:none!important;right:150px!important;top:16px!important;color:#cfd8e1;font-family:var(--tit);font-size:13px!important}
#modohud{position:fixed;left:50%;top:0;transform:translateX(-50%);z-index:4;display:none;font-family:var(--tit);color:#fff;text-align:center;pointer-events:none;background:linear-gradient(#0009,#000a);clip-path:polygon(0 0,100% 0,92% 100%,8% 100%);padding:2px 28px 3px;text-shadow:0 1px 3px #000}body.jugando #modohud{display:block}body.editando #modohud{display:none}
#modohud b{font-size:clamp(12px,3vh,16px);letter-spacing:1px;text-transform:uppercase;display:block;line-height:1.1}
#zonas{top:calc(var(--u)*92)!important}`;document.head.appendChild(pcss);
const ph=document.createElement('div');ph.id='perfilhud';ph.innerHTML='<div class="lvb"><small>LEVEL</small><b>1</b></div><div class="nm"><b></b><small></small><div class="hp"><u></u></div><div class="sh"><i></i><i></i><i></i></div></div>';document.body.appendChild(ph);
const mh=document.createElement('div');mh.id='modohud';mh.innerHTML='<b></b>';document.body.appendChild(mh);
setInterval(()=>{if(!playing)return;try{ph.querySelector('.lvb b').textContent=level();ph.querySelector('.nm b').textContent=S.name||'Recluta';ph.querySelector('.nm small').textContent=classes[cls].n+' • '+Math.max(0,Math.round(hp))+' HP';
 ph.querySelector('.hp u').style.width=Math.max(0,Math.min(100,hp))+'%';const mx=vest().hp||1,n=vest().hp?Math.ceil(3*Math.max(0,plate)/mx):0;ph.querySelectorAll('.sh i').forEach((e,i)=>e.classList.toggle('on',i<n));
 mh.firstChild.textContent=MODES[mode].n}catch(e){}},250);
applyHud();
})();
