// ENTREGA 176: cada jugador ve SOLO su propia bandeja; para elegir a quién escuchar/quién te escucha se marca la lista dentro del menú.
// ENTREGA 175 — Chat, micrófono y sonido como iconos debajo de cada jugador en el lobby (sin ventanas grandes que tapen todo).
//  TU bandeja: [chat] [micrófono] [sonido]. Chat = se abre y se esconde. Micrófono y sonido abren una listita de 3 opciones.
//  Bandeja de cada amigo: [micrófono: ¿me escucha?] [sonido: ¿lo escucho?]. Al tocarlos pasan a "elegir" y se marca quién sí.
(function(){
 const F='fotos/';
 const SVG=(d,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${d}${x}</svg>`;
 const IC={
  chat:SVG('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'),
  mic:SVG('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  snd:SVG('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>')};
 const NO='<path d="M4 4l16 16" stroke="#ff5a4f" stroke-width="3"/>';
 // estado: mic 'nadie'|'todos'|'elegir' ; snd igual. sel = ids elegidos.
 const V={mic:'nadie',snd:'nadie',selMic:new Set(),selSnd:new Set(),chat:false,unread:0,menu:''};
 window.VOZ_LOBBY=V;
 const ensalaOn=()=>typeof phase!=='undefined'&&phase==='sala';
 // --- capa de bandejas ---
 const cap=document.createElement('div');cap.id='bandeja';document.body.appendChild(cap);
 const st=document.createElement('style');
 st.textContent=`#bandeja{position:fixed;inset:0;z-index:7;pointer-events:none;display:none}body.ensala #bandeja{display:block}
#bandeja .bn{position:absolute;bottom:12px;transform:translateX(-50%);display:flex;gap:7px;pointer-events:auto}
#bandeja .bi{width:36px;height:36px;border:0;padding:0;background:url(${F}ui_circulo.png) center/100% 100% no-repeat;color:#fff;display:flex;align-items:center;justify-content:center;position:relative}
#bandeja .bi{outline:none}#bandeja .bi svg{width:18px;height:18px}#bandeja .bi:active{transform:scale(.92)}
#bandeja .bi.on{color:#7be34a;filter:drop-shadow(0 0 5px #7be34acc)}#bandeja .bi.sel{color:#ffd54a;filter:drop-shadow(0 0 5px #ffd54acc)}
#bandeja .bi i{position:absolute;right:-1px;top:-1px;min-width:14px;height:14px;border-radius:7px;background:#ff4a3d;color:#fff;font:700 9px/14px sans-serif;text-align:center;font-style:normal}
#vmenu{position:fixed;z-index:9;display:none;flex-direction:column;gap:5px;padding:7px;background:#0b1218f2;border:2px solid #b07a3a;border-radius:12px;width:min(52vw,230px);transform:translateX(-50%)}
#vmenu h6{margin:0 0 2px;font:700 10px var(--tit,sans-serif);letter-spacing:1px;color:#f2c230}
#vmenu button{display:flex;align-items:center;gap:8px;text-align:left;padding:7px 8px;border-radius:8px;border:1px solid #ffffff22;background:#ffffff0d;color:#fff;font:600 12px var(--tit,sans-serif)}
#vmenu button::before{content:'';width:13px;height:13px;border-radius:50%;border:2px solid #9aa7b4;flex:none}
#vmenu button.on{border-color:#7be34a88;background:#7be34a22}#vmenu button.on::before{background:#7be34a;border-color:#fff}
.chatbox{display:none!important;position:fixed!important;left:12px!important;bottom:60px!important;width:min(36vw,270px)!important;z-index:8}
.chatbox.ab{display:block!important}.chatbox #voz{display:none!important}
.chatbox .x{position:absolute;right:2px;top:-24px;width:24px;height:24px;border-radius:12px;background:#000a;color:#fff;border:1px solid #ffffff44;font:700 13px/22px sans-serif;padding:0}
body.ensala #mp .hint{display:none!important}
#mp .cerca{margin-top:3px;display:flex;flex-direction:column;gap:3px}#mp .cerca small{font-size:9px;letter-spacing:1px;color:#aab6c3}
#mp .cerca em{font-size:10px;color:#9aa7b4;font-style:normal}
#mp .cerca .sc{display:flex;justify-content:space-between;align-items:center;padding:3px 9px;border-radius:9px;border:1px solid #7be34a88;background:#7be34a22;color:#fff;font:700 11px var(--tit,sans-serif)}
#mp .cerca .sc i{font-style:normal;color:#9fe27a;font-size:10px}`;
 document.head.appendChild(st);
 const vm=document.createElement('div');vm.id='vmenu';document.body.appendChild(vm);
 // botón cerrar del chat
 const cb=document.querySelector('.chatbox');
 if(cb){const x=document.createElement('button');x.type='button';x.className='x';x.textContent='×';x.onclick=()=>{V.chat=false;cb.classList.remove('ab')};cb.appendChild(x)}
 // mensajes sin leer
 {const o=window.chatLine;if(typeof chatLine==='function'){const cl=chatLine;chatLine=function(n,x){cl.apply(this,arguments);if(!V.chat&&n!==myName&&n!=='Sala'){V.unread++;pinta(true)}}}}
 // --- micrófono y sonido reales ---
 async function ensureMic(){if(mic||V._pidiendo)return;V._pidiendo=1;try{await toggleVoice()}catch(e){}V._pidiendo=0}
 function aplicar(){const mt=mic&&mic.getAudioTracks()[0];if(mt)mt.enabled=true;
  peers.forEach((p,pid)=>{
   p.audio.muted=!(V.snd==='todos'||(V.snd==='elegir'&&V.selSnd.has(pid)));
   const manda=!!mt&&(V.mic==='todos'||(V.mic==='elegir'&&V.selMic.has(pid)));
   const s=p.pc.getSenders().find(z=>z.track===null||(z.track&&z.track.kind==='audio'))||p.pc.getSenders()[0];
   if(s){if(manda&&!s.track)s.replaceTrack(mt).catch(()=>{});else if(!manda&&s.track)s.replaceTrack(null).catch(()=>{})}})}
 setInterval(()=>{if(ensalaOn())aplicar()},700);
 function setModo(cual,modo){V[cual]=modo;if(modo!=='nadie')ensureMic();aplicar();pinta(true)}
 function tocaAmigo(cual,pid){const sel=cual==='mic'?V.selMic:V.selSnd;if(V[cual]!=='elegir'){V[cual]='elegir';sel.clear()}if(sel.has(pid))sel.delete(pid);else sel.add(pid);ensureMic();aplicar();pinta(true)}
 // --- dibujar bandejas ---
 let sig='';
 function btn(cls,ic,fn,extra){const b=document.createElement('button');b.type='button';b.className='bi '+cls;b.innerHTML=ic+(extra||'');b.onclick=e=>{e.stopPropagation();fn(b)};return b}
 function menu(cual,b){
  if(V.menu===cual){V.menu='';vm.style.display='none';return}
  V.menu=cual;const mic_=cual==='mic';
  const O=mic_?[['nadie','Silenciado para todos'],['todos','Que me escuchen todos'],['elegir','Solo los que yo elija']]:[['nadie','No escuchar a nadie'],['todos','Escuchar a todos'],['elegir','Solo a quien yo elija']];
  vm.innerHTML=`<h6>${mic_?'MI MICRÓFONO':'SONIDO'}</h6>`+O.map(([k,t])=>`<button data-k="${k}" class="${V[cual]===k?'on':''}">${t}</button>`).join('')+(V[cual]==='elegir'?`<h6 style="color:#9aa7b4;font-weight:600">${mic_?'¿QUIÉN TE ESCUCHA?':'¿A QUIÉN ESCUCHAS?'}</h6>`+([...people].map(([pid,p])=>`<button data-p="${pid}" class="pl ${(mic_?V.selMic:V.selSnd).has(pid)?'on':''}">${String(p.name).replace(/[<>&]/g,'').slice(0,14)}</button>`).join('')||'<h6 style="color:#9aa7b4;font-weight:600">Aún no hay más jugadores</h6>'):'');
  vm.querySelectorAll('button').forEach(x=>x.onclick=e=>{e.stopPropagation();if(x.dataset.p!==undefined){const pid=+x.dataset.p;tocaAmigo(cual,pid)}else setModo(cual,x.dataset.k);menu(cual,b);menu(cual,b)});
  vm.style.display='flex';const lb=cap.querySelector('.bn');const r=((lb&&lb.children[mic_?1:2])||b).getBoundingClientRect();vm.style.left=Math.min(innerWidth-120,Math.max(120,r.left+r.width/2))+'px';vm.style.bottom=(innerHeight-r.top+8)+'px';vm.style.top='auto'}
 document.addEventListener('click',e=>{if(V.menu&&!e.target.closest('#vmenu')){V.menu='';vm.style.display='none'}},true);
 function pinta(forzar){
  if(!ensalaOn()){return}
  const ids=[...people.keys()].slice(0,3);
  const k=JSON.stringify([ids,V.mic,V.snd,[...V.selMic],[...V.selSnd],V.chat,V.unread,!!mic,stage.length]);
  if(!forzar&&k===sig){pos();return}sig=k;cap.textContent='';
  // mi bandeja (stage[0])
  const mia=document.createElement('div');mia.className='bn';mia.dataset.i='0';
  mia.append(btn(V.chat?'on':'',IC.chat,()=>{V.chat=!V.chat;if(V.chat)V.unread=0;if(cb)cb.classList.toggle('ab',V.chat);pinta(true)},V.unread?`<i>${V.unread>9?'9+':V.unread}</i>`:''),
   btn(V.mic==='nadie'?'':V.mic==='todos'?'on':'sel',V.mic==='nadie'?SVG('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',NO):IC.mic,b=>menu('mic',b)),
   btn(V.snd==='nadie'?'':V.snd==='todos'?'on':'sel',V.snd==='nadie'?SVG('<path d="M4 9h4l5-4v14l-5-4H4z"/>',NO):IC.snd,b=>menu('snd',b)));
  cap.appendChild(mia);
  pos()}
 // las bandejas siguen a los soldados (debajo de cada uno)
 function pos(){cap.querySelectorAll('.bn').forEach(d=>{const m=stage[+d.dataset.i];if(!m)return;const v=m.position.clone();v.y+=1.0;v.project(cam);d.style.left=((v.x+1)*50)+'%'})}
 setInterval(()=>{if(!ensalaOn()){if(V.menu){V.menu='';vm.style.display='none'}if(cb)cb.classList.remove('ab');V.chat=false;return}pinta(false)},150);
})();
