// Recompensas diarias de 7 días (al terminar cambian)
(function(){
const $$=id=>document.getElementById(id);
const GIFT='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12"/><rect x="2" y="6" width="20" height="4"/><path d="M12 6v15M12 6C10 2 6 3 8 6M12 6c2-4 6-3 4 0"/></svg>';
const MOL='<i class="mo">M</i>';
const css=document.createElement('style');css.textContent=`
#rew{position:fixed;inset:0;z-index:9;display:none;background:#05080cdd;color:#fff;font-family:var(--tit);text-align:left}
#rew *{box-sizing:border-box}
#rew .w{position:absolute;left:3vw;right:3vw;top:4vh;bottom:4vh;border:1px solid var(--lin);background:linear-gradient(#1a2430f5,#0a0f14f8);display:flex;flex-direction:column;border-radius:3px}
#rew h2{margin:0;padding:8px 14px;font-size:clamp(18px,4.4vh,28px);letter-spacing:1px;border-bottom:1px solid var(--lin);display:flex;justify-content:space-between;align-items:center}#rew h2 small{font-size:12px;color:#aab6c3;font-weight:600}
#rew .gr{flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:6px;padding:10px;min-height:0}
#rew .d{border:1px solid #ffffff33;background:#141c24;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:6px 3px;text-align:center;position:relative;min-width:0}
#rew .d b{font-size:clamp(11px,2.6vh,15px);letter-spacing:1px;color:#aab6c3}#rew .d svg{width:min(8vh,38px);height:min(8vh,38px)}#rew .d span{font-size:clamp(11px,2.7vh,15px);font-weight:600;line-height:1.1}
#rew .d .mo{width:min(8vh,36px);height:min(8vh,36px);border-radius:50%;background:radial-gradient(#ffe27a,#c8921a);color:#4a3000;font-style:normal;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px}
#rew .d.hoy{border-color:var(--am);box-shadow:0 0 12px #f2c23077;background:linear-gradient(#3a2e0c,#141c24)}#rew .d.ok{opacity:.55}#rew .d.ok::after{content:'RECLAMADO';position:absolute;bottom:2px;font-size:8px;letter-spacing:1px;color:#7fe08f}#rew .d.g7{grid-column:span 1;border-color:#ffb02a}
#rew .pi{display:flex;gap:8px;padding:8px 12px;border-top:1px solid var(--lin);align-items:center}#rew .pi p{margin:0;flex:1;font-size:clamp(11px,2.5vh,14px);color:#cfd8e1;font-family:var(--cuerpo)}
#rew button{height:min(11vh,44px);padding:0 22px;font-family:var(--tit);font-weight:700;letter-spacing:1px;font-size:clamp(14px,3.2vh,19px);border-radius:2px;text-transform:uppercase;background:#0b1218;border:1px solid var(--lin);color:#fff}
#rew button.go{background:linear-gradient(#ffd54a,#d8a410);border-color:#fff3b0;color:#1b1500}#rew button:disabled{opacity:.4}
`;document.head.appendChild(css);
const el=document.createElement('div');el.id='rew';document.body.appendChild(el);
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
S.rew=S.rew||{n:0,last:''};
const pool=(min,max)=>SHOP.filter(s=>s[3]>=min&&s[3]<=max&&!/^Sin /.test(s[2])&&!S.owned[s[0]+s[1]]);
// tipos: m=moles, x=xp, c=cajas, o=objeto de la tienda
function plan(cycle){
 if(cycle===0)return[{t:'m',v:60},{t:'c',v:1},{t:'m',v:100},{t:'x',v:150},{t:'m',v:150},{t:'c',v:2},{t:'m',v:300,c:2,big:1}];
 const A=cycle%2;
 return A?[{t:'x',v:200},{t:'c',v:2},{t:'m',v:200},{t:'o',lo:200,hi:700},{t:'x',v:350},{t:'m',v:400},{t:'o',lo:800,hi:2500,c:3,big:1}]
         :[{t:'m',v:120},{t:'x',v:250},{t:'c',v:2},{t:'m',v:250},{t:'o',lo:200,hi:800},{t:'c',v:3},{t:'m',v:600,c:3,big:1}]}
function txt(r,pick){let a=[];if(r.t==='m')a.push(r.v+' moles');if(r.t==='x')a.push(r.v+' XP');if(r.t==='c')a.push(r.v+(r.v>1?' cajas':' caja'));if(r.t==='o')a.push(pick?pick[2]:'Objeto raro');if(r.c&&r.t!=='c')a.push(r.c+' cajas');return a.join(' + ')}
const icon=r=>r.t==='m'?MOL:r.t==='x'?(typeof ico==='function'?ico('trofeo'):''):r.t==='c'?'<img class="ic2" src="fotos/ic_lotes.png" alt="" style="width:min(9vh,42px);height:min(9vh,42px)">':(typeof ico==='function'?ico('chaleco'):'');
const can=()=>S.rew.last!==today();
function draw(msg){
 const day=S.rew.n%7,cycle=Math.floor(S.rew.n/7),P=plan(cycle);
 el.innerHTML=`<div class="w"><h2><span>RECOMPENSAS DIARIAS</span><small>${cycle?'Ronda '+(cycle+1)+' · recompensas nuevas':'Día '+(day+1)+' de 7'}</small></h2><div class="gr">${P.map((r,i)=>`<div class="d ${i<day?'ok':''} ${i===day&&can()?'hoy':''} ${r.big?'g7':''}"><b>DÍA ${i+1}</b>${icon(r)}<span>${txt(r)}</span></div>`).join('')}</div>
 <div class="pi"><p>${msg||(can()?'Tu recompensa de hoy está lista.':'Ya reclamaste hoy. Vuelve mañana para el día '+(day+1)+'.')}</p><button id="rCer">Cerrar</button><button class="go" id="rGo" ${can()?'':'disabled'}>Reclamar</button></div></div>`;
 $$('rCer').onclick=()=>{el.style.display='none'};
 $$('rGo').onclick=()=>{if(!can())return;const r=P[day];let pick=null,t=[];
  if(r.t==='m'||r.c&&r.t!=='c'&&r.t==='m')S.coins+=r.v;
  if(r.t==='x'&&typeof gain==='function')gain(r.v);
  if(r.t==='c')S.boxes=(S.boxes||0)+r.v;
  if(r.t==='o'){const l=pool(r.lo,r.hi);if(l.length){pick=l[Math.floor(Math.random()*l.length)];S.owned[pick[0]+pick[1]]=1}else S.coins+=Math.round(r.lo*1.5)}
  if(r.c&&r.t!=='c')S.boxes=(S.boxes||0)+r.c;
  if(r.t==='o'&&!pick)t.push('(ya tenías todo: moles de regalo)');
  S.rew.n++;S.rew.last=today();save();try{wallet()}catch(e){}
  draw('¡Recibiste: '+txt(r,pick)+'! '+t.join(' '))}}
window.openRew=()=>{el.style.display='block';draw()};
window.rewReady=can;
// aviso automático una vez por sesión al ver el menú
let shown=false;
setInterval(()=>{const m=$$('menu');if(!shown&&m&&m.style.display!=='none'&&m.getClientRects().length&&can()&&!document.querySelector('#sl2[style*=block],#tnd[style*=block],#arm[style*=block]')){shown=true;setTimeout(()=>window.openRew(),900)}},1200);
window.GIFT_ICON=GIFT;
})();
