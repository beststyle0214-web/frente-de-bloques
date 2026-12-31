// Lobby, opciones, editor de HUD, perfil, armería e inventario
const LABEL={fuego:'Disparar',rec:'Recargar',salto:'Saltar',arma:'Cambiar arma',apuntar:'Apuntar',agacha:'Agacharse',correr:'Correr',granada:'Granada',venda:'Vendarse',accion:'Acción',botiquin:'Botiquín',placa:'Cambiar placa',explosivo:'Mina o C4',detonar:'Detonar C4',tirar:'Cuerpo a tierra',deslizar:'Deslizarse',pausa:'Opciones'};
ICON.tirar=ICON.cuerpo;ICON.deslizar=ICON.slide;
for(const k in LABEL){const b=$(k);b.innerHTML=ICON[k]+'<i></i>';b.setAttribute('aria-label',LABEL[k])}
document.querySelectorAll('[data-ic]').forEach(e=>e.insertAdjacentHTML('afterbegin',ICON[e.dataset.ic]));
function el(tag,cls,text,parent){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;if(parent)parent.append(e);return e}
function applyOpt(){const o=S.opt;const base=o.quality==='baja'?.7:o.quality==='alta'?Math.min(devicePixelRatio,2):1;ren.setPixelRatio(Math.max(.35,base*o.scale*dynScale));ren.setSize(innerWidth,innerHeight);if(ren.shadowMap.enabled!==!!o.shad)shadows(!!o.shad);distK=(o.dist==='baja'?.6:o.dist==='alta'?1.5:1)*(window.GOB?GOB.dk:1);cam.far=Math.max(120,200*distK);cam.updateProjectionMatrix();if(typeof setSky==='function')setSky(night,storm);
 const m=$('mira');m.className=o.cross;m.style.color=o.crossColor;document.documentElement.style.setProperty('--op',o.opacity);$('fps').style.display=o.fps?'block':'none'}
function refreshProfile(){if(!$('pnombre'))return;$('pnombre').textContent=S.name;$('pnivel').textContent='Nivel '+level();$('avatar').style.background=S.avatar;const l=level(),a=300*(l-1)**2,b=300*l*l;$('xp').style.width=(S.stats.xp-a)/(b-a)*100+'%'}
let preview=null;
function closePanel(){$('panel').style.display='none';if(preview){preview.stop=true;preview.r.dispose();preview.r.forceContextLoss();preview=null}save();refreshProfile();pick(next);if(typeof soldierButton==='function'){soldierButton();wallet()}}
// recuerda por dónde ibas: al volver atrás desde un apartado no salta arriba del todo
let PSY={t:'',y:0,at:0};
function openPanel(title){closePanel();$('panel').style.display='block';$('ptitulo').textContent=title;const c=$('pcuerpo');c.textContent='';c.onscroll=null;const y0=PSY.t===title&&performance.now()-PSY.at<25000?PSY.y:0;c.scrollTop=0;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(y0)c.scrollTop=y0;setTimeout(()=>{c.onscroll=()=>{PSY={t:title,y:c.scrollTop,at:performance.now()}}},80)}));return c}
$('cerrar').onclick=closePanel;
function row(c,label){const r=el('div','fila',undefined,c);el('span','',label,r);return r}
function choices(c,label,list,value,on){const r=row(c,label),g=el('div','grupo',undefined,r);list.forEach(([v,t,lock])=>{const b=el('button','chip'+(v===value?' on':'')+(lock?' lock':''),lock?`${t} · nivel ${lock}`:t,g);b.onclick=()=>{if(lock)return;[...g.children].forEach(x=>x.classList.remove('on'));b.classList.add('on');on(v)}})}
function slider(c,label,key,min,max,step,fmt){const r=row(c,label),i=el('input','',undefined,r),v=el('b','',fmt(S.opt[key]),r);Object.assign(i,{type:'range',min,max,step});i.value=S.opt[key];i.oninput=()=>{S.opt[key]=+i.value;v.textContent=fmt(+i.value);applyOpt();save()}}
function onoff(c,label,key){choices(c,label,[[true,'Sí'],[false,'No']],S.opt[key],v=>{S.opt[key]=v;applyOpt();save()})}
function options(){const c=openPanel('Opciones'),pc=v=>Math.round(v*100)+'%',pickO=k=>v=>{S.opt[k]=v;applyOpt();save()};
 const top=el('div','grupo',undefined,c);el('button','chip verde','Editar HUD (mover botones)',top).onclick=editHud;if(phase!=='menu')el('button','chip rojo','Salir al lobby',top).onclick=()=>{save();location.reload()};
 el('h3','','Controles',c);slider(c,'Sensibilidad de la vista','sens',.3,2.5,.05,pc);slider(c,'Sensibilidad al apuntar','sensAim',.3,2.5,.05,pc);onoff(c,'Invertir vista vertical','invert');
 choices(c,'Modo de apuntar',[[false,'Un toque'],[true,'Mantener']],S.opt.holdAim,pickO('holdAim'));onoff(c,'Vibración','vibrate');onoff(c,'Correr solo al empujar la palanca a fondo','autoRun');
 el('h3','','Pantalla y gráficos',c);choices(c,'Calidad',[['baja','Baja'],['media','Media'],['alta','Alta']],S.opt.quality,pickO('quality'));slider(c,'Campo de visión','fov',60,90,1,v=>v+'°');onoff(c,'Mostrar fotogramas (FPS)','fps');
 el('h3','','Mira e interfaz',c);choices(c,'Forma de la mira',[['cruz','Cruz'],['punto','Punto'],['circulo','Círculo']],S.opt.cross,pickO('cross'));choices(c,'Color de la mira',[['#ffffff','Blanco'],['#4dff6a','Verde'],['#ffd23c','Amarillo'],['#40e0ff','Celeste']],S.opt.crossColor,pickO('crossColor'));
 slider(c,'Opacidad de los botones','opacity',.3,1,.05,pc);choices(c,'Botones de ayuda',[[false,'Solo cuando sirven'],[true,'Siempre visibles']],S.opt.all,pickO('all'));
 el('h3','','Sonido',c);slider(c,'Volumen','vol',0,1,.05,pc);
 el('button','chip rojo','Restablecer opciones',c).onclick=()=>{Object.assign(S.opt,BASE.opt);applyOpt();save();options()}}
function profile(){const c=openPanel('Perfil');if(window.REG)REG.fila(c);else{const r=row(c,'Nombre'),i=el('input','',undefined,r);i.maxLength=12;i.value=S.name;i.oninput=()=>{S.name=i.value.trim()||'Recluta';save();refreshProfile()}}
 choices(c,'Color de la insignia',[['#e0a030','Ámbar'],['#3f8cff','Azul'],['#e05545','Rojo'],['#4caf6a','Verde'],['#a76be0','Violeta']],S.avatar,v=>{S.avatar=v;save();refreshProfile()});
 const s=S.stats,g=el('div','tarjetas',undefined,c);for(const[t,v]of[['Nivel',level()],['Experiencia',s.xp],['Enemigos abatidos',s.kills],['Veces herido',s.deaths],['Abatidos por herida',(s.kills/Math.max(1,s.deaths)).toFixed(2)],['Tiros a la cabeza',s.headshots||0],['Monedas Mole',S.coins],['Reanimaciones',s.revives],['Partidas terminadas',s.matches],['Victorias',s.wins]]){const k=el('div','tarjeta',undefined,g);el('b','',v,k);el('small','',t,k)}
 el('h3','','Últimas partidas',c);if(!S.history.length)el('small','','Aún no has terminado ninguna partida.',c);for(const h of S.history)el('div','fila',`${h.f} · ${MODES[h.m]?.n||h.m} · ${h.g?'Victoria':'Derrota'} · ${h.k} bajas (${h.hs} a la cabeza) · +${h.xp} XP · +${h.mole} Mole`,c)}
function armory(c0,keep){const c=openPanel('Armería'),ci=c0===undefined?next:c0,data=classSets(ci),set=data.sets[data.sel],again=()=>{const y=$('pcuerpo').scrollTop;save();armory(ci);$('pcuerpo').scrollTop=y};
 choices(c,'Soldado',classes.map((k,i)=>[i,k.n]),ci,v=>armory(v));
 choices(c,'Clase de armas',[0,1,2].map(i=>[i,'Clase '+(i+1)+' · '+WEAPONS[data.sets[i].w]?.n]),data.sel,v=>{data.sel=v;again()});
 const wrap=el('div','armero',undefined,c),left=el('div','vista',undefined,wrap),right=el('div','',undefined,wrap);
 const cv=el('canvas','',undefined,left),name=el('h3','','',left),bars=el('div','',undefined,left);
 const r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});r.setSize(300,140,false);const sc=new T.Scene(),ca=new T.PerspectiveCamera(32,300/140,.1,10);ca.position.set(0,.12,2);ca.lookAt(0,0,0);sc.add(new T.HemisphereLight(0xffffff,0x445566,1.25));const dl=new T.DirectionalLight(0xffffff,.7);dl.position.set(1,2,2);sc.add(dl);const hold=new T.Group();sc.add(hold);
 const me=preview={r,stop:false},lo=loadout(ci),g=gunStats(lo.w,lo.a),base=statRows(gunStats(lo.w,{}));
 const model=gunModel(lo.w,lo.a);model.position.z=-(model.userData.muzzle+.4)/2;hold.add(model);name.textContent=g.n+' · '+CATS[g.cat];
 statRows(g).forEach(([t,v,txt],i)=>{const f=el('div','barra',undefined,bars);el('small','',t,f);const u=el('u','',undefined,f),was=base[i][1];el('em','',undefined,u).style.width=Math.min(v,was)*100+'%';if(Math.abs(v-was)>.004){const d=el('em',v>was?'mejor':'peor',undefined,u);d.style.left=Math.min(v,was)*100+'%';d.style.width=Math.abs(v-was)*100+'%'}el('small','',String(txt),f)});
 const used=Object.entries(lo.a).filter(([k,v])=>k!=='camo'&&v).length;el('small','',`Aditamentos: ${used} de ${MAXPARTS}. Verde mejora, rojo empeora.`,left);
 const sel=(label,list,value,on)=>{const f=row(right,label),s=el('select','',undefined,f);for(const[v,t,off]of list){const o=el('option','',t,s);o.value=v;o.disabled=!!off}s.value=value;s.onchange=()=>on(+s.value)};
 sel('Arma principal',ALLOWED[ci].map(i=>[i,CATS[WEAPONS[i].cat]+': '+WEAPONS[i].n]),lo.w,v=>{set.w=v;again()});
 sel('Pistola',PISTOLS.map(i=>[i,WEAPONS[i].n]),lo.p,v=>{set.p=v;again()});
 const effects=m=>{if(!m)return'';const N={dmg:'daño',range:'alcance',rate:'cadencia',spread:'precisión',hip:'cadera',kick:'control',ads:'apuntado',mob:'movilidad',rl:'recarga',mag:'cargador',prone:'control tumbado',quiet:'silencio'},low=['rate','spread','hip','kick','ads','rl','prone'];return Object.entries(m).map(([k,v])=>k==='quiet'?'+silencio':((low.includes(k)?v<1:v>1)?'+':'−')+N[k]).join(' ')};
 for(const k in PARTS){const cur=lo.a[k];sel(PARTS[k].t,PARTS[k].o.map(([n,l,m],i)=>{const locked=l>level(),full=k!=='camo'&&i&&!cur&&used>=MAXPARTS;return[i,locked?`${n} (nivel ${l})`:n+(m&&Object.keys(m).length?'  ['+effects(m)+']':''),locked||full]}),cur,v=>{set.a={...lo.a,[k]:v};again()});if(cur&&PARTS[k].o[cur][2])el('small','efecto',effects(PARTS[k].o[cur][2]),right)}
 sel('Chaleco (más en la Tienda)',VESTS.map((v,i)=>[i,v.n+(i?' · aguanta '+v.hp:' · corres más'),i>1&&!S.owned['vest'+i]]),S.cos.vest,v=>{S.cos.vest=v;again()});
 sel('Granada',NADES.map((n,i)=>[i,n.n]),S.cos.nade,v=>{S.cos.nade=v;again()});
 sel('Explosivo',BOOMS.map((n,i)=>[i,n.n]),S.cos.boom,v=>{S.cos.boom=v;again()});
 sel('Cuerpo a cuerpo (más en la Tienda)',MELEE.map((m,i)=>[i,m.n,i&&!S.owned['melee'+i]]),S.cos.melee,v=>{S.cos.melee=v;again()});
 el('small','efecto',`Nivel del arma: ${weaponLevel(lo.w)} (${S.wxp[lo.w]||0} XP) · Nivel del soldado: ${classLevel(ci)}`,right);
 const use=el('button','chip verde','Usar este soldado y clase',right);use.onclick=()=>{pick(ci);S.cls=ci;save();closePanel()};
 el('small','','Los cambios se aplican al volver a aparecer.',right);
 (function spin(t){if(me.stop)return;hold.rotation.y=Math.PI/2+Math.sin((t||0)/1400)*.7;r.render(sc,ca);requestAnimationFrame(spin)})()}
function inventory(){const c=openPanel('Inventario'),card=(g,icon,title,sub,locked)=>{const k=el('div','tarjeta'+(locked?' lock':''),undefined,g);k.insertAdjacentHTML('afterbegin',ICON[icon]);el('b','',title,k);el('small','',sub,k)};
 CATS.forEach((cat,n)=>{const list=PRIMARY([n]);el('h3','',`${cat} (${list.length})`,c);const g=el('div','tarjetas',undefined,c);list.forEach(i=>{const w=WEAPONS[i];card(g,'armeria',w.n,`Nivel ${weaponLevel(i)} · Daño ${w.dmg} · ${Math.round(60/w.rate)}/min · ${w.mag} balas`)})});
 el('h3','','Equipo',c);let g=el('div','tarjetas',undefined,c);card(g,'venda','Vendas','Todos. El médico lleva más');card(g,'botiquin','Botiquín','Cura todo. El médico lleva 3');card(g,'placa','Placas','3 niveles de chaleco');card(g,'explosivo','Minas y C4','C4 derriba edificios');for(const n of NADES)card(g,'granada','Granada '+n.n,'Se elige en la Armería');card(g,'granada','Granadas','2 por vida. Ingeniero: 4');card(g,'caja','Caja de munición','Apoyo');card(g,'muro','Barricada','Ingeniero');card(g,'revivir','Reanimación','Todos. El médico es más rápido');
 el('h3','','Aditamentos por desbloquear',c);g=el('div','tarjetas',undefined,c);for(const k in PARTS)for(const[n,l]of PARTS[k].o)if(l>1)card(g,k==='mira'?'apuntar':'armeria',n,PARTS[k].t+(l>level()?' · nivel '+l:' · disponible'),l>level())}
$('bopciones').onclick=options;$('pausa').onclick=options;$('bperfil').onclick=profile;$('chipperfil').onclick=profile;$('barmeria').onclick=()=>armory();$('binventario').onclick=inventory;
refreshProfile();
