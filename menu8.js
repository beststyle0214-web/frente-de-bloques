// ENTREGA 177 — Arte de Gemini en Inventario (y Soldado), Mapa, Ajustes, Misiones y pantalla final de victoria/derrota.
// Solo CSS, reutiliza las mismas piezas: fondo, barra, botones verde/oro/gris, categorías y tarjetas.
(function(){
 const F='fotos/';
 const b3=(img,h,sl,oh)=>`--h:${h};height:var(--h)!important;min-height:0!important;box-sizing:border-box!important;border:0 solid transparent!important;border-width:0 calc(var(--h)*${(sl/oh).toFixed(3)})!important;border-image:url(${F}${img}) 0 ${sl} 0 ${sl} fill/0 calc(var(--h)*${(sl/oh).toFixed(3)}) 0 stretch!important;border-radius:0!important;background:none!important;box-shadow:none!important;padding-top:0!important;padding-bottom:0!important`;
 const btn=(img,h='clamp(28px,9vh,38px)')=>b3(img,h,48,122);
 const cat=(img,h='clamp(30px,9.5vh,40px)')=>b3(img,h,48,95);
 const tar=(px=8)=>`background:none!important;border:0 solid transparent!important;border-width:${px}px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/${px}px stretch!important;border-radius:0!important`;
 const st=document.createElement('style');
 st.textContent=`
#panel,#vic{background:linear-gradient(#0009,#0009),url(${F}ui_fondo.jpg) center/cover!important}
/* barra de título de las pantallas viejas */
#inv .mtop,#selmapa .mtop{${b3('ui_barra.png','min(14vh,54px)',50,119)};border-width:0 calc(var(--h)*.42)!important;margin:2px 6px 0;display:flex;align-items:center;gap:10px}
#inv .mtop{left:0;right:0}
#inv .vol,#selmapa .vol{${btn('ui_cat.png')};color:#fff;font-weight:800;min-width:78px}
/* Inventario / Soldado */
#inv .izq>button{${cat('ui_cat.png')};justify-content:flex-start;color:#fff;font-weight:800;text-align:left;width:100%}
#inv .izq>button.on{border-image-source:url(${F}ui_cat_on.png)!important;color:#ffe9a6!important}
#inv .it{${tar(8)}}#inv .it.on{filter:drop-shadow(0 0 6px #ffd54acc)}
#inv .bt{${btn('ui_btn_verde.png','clamp(22px,6.5vh,28px)')};color:#0d2a00!important;font-weight:800;display:inline-flex;align-items:center;justify-content:center;min-width:76px}
#inv .bt.x{border-image-source:url(${F}ui_btn_oro.png)!important;color:#2a1a00!important}
/* Mapas */
#selmapa .elegir{${btn('ui_btn_oro.png','clamp(34px,10vh,44px)')};color:#2a1a00!important;font-weight:900;padding:0 14px!important}
#selmapa .tmap{${tar(9)}}#selmapa .tmap.on{filter:drop-shadow(0 0 6px #ffd54acc)}
#selmapa .mtop button:not(.vol){${btn('ui_btn_oro.png')};color:#2a1a00!important;font-weight:800}
/* Misiones */
#mis .lat button{${cat('ui_cat.png')};justify-content:flex-start;color:#fff;font-weight:800}
#mis .lat button.on{border-image-source:url(${F}ui_cat_on.png)!important;color:#ffe9a6!important}
#mis .cab .listo{${btn('ui_btn_oro.png')};color:#2a1a00!important;font-weight:800}
/* Ajustes y panel de modo */
#panel .lado .lb{${cat('ui_cat.png')};color:#fff;font-weight:800;justify-content:flex-start;width:100%}
#panel .lado .lb.on{border-image-source:url(${F}ui_cat_on.png)!important;color:#ffe9a6!important}
#panel .chip{${btn('ui_btn_gris.png','clamp(26px,8vh,34px)')};color:#e8eef5;font-weight:700;padding:0 4px!important}
#panel .chip.on{border-image-source:url(${F}ui_btn_verde.png)!important;color:#0d2a00!important}
#panel .chip.verde{border-image-source:url(${F}ui_btn_oro.png)!important;color:#2a1a00!important}
/* Pantalla final */
#vic .bj button{${btn('ui_btn_gris.png','min(12vh,46px)')};color:#fff;padding:0!important}
#vic .bj .go{${btn('ui_btn_oro.png','min(14vh,54px)')};color:#2a1a00;box-shadow:none!important}`;
 document.head.appendChild(st);

 // iconos en las categorías del Inventario (por orden) y de Opciones
 const INV=['sold','arma','vest','melee','lanz','veh','edit','glove','watch','band','sleeve','head','face','pants','boots','pack','belt','knee','skin','acc'].map(x=>'i_'+x);
 const OPC=['m_graficos','m_audio','m_sens','m_controles','m_juego','m_cuenta'];
 function ponIconos(sel,lista){document.querySelectorAll(sel).forEach((b,i)=>{if(!lista[i]||b.querySelector('.ic2'))return;const im=document.createElement('img');im.className='ic2';im.src=F+'ic_'+lista[i]+'.png';im.alt='';b.prepend(im)})}
 const obs=()=>{ponIconos('#inv .izq>button',INV);ponIconos('#panel .lado .lb',OPC)};
 new MutationObserver(obs).observe(document.body,{childList:true,subtree:true});obs();
 const st2=document.createElement('style');
 st2.textContent=`#inv .izq>button .ic2,#panel .lado .lb .ic2{width:22px;height:22px;margin-right:6px;flex:none}#inv .izq>button{font-size:12px!important;line-height:1.05;padding-left:8px!important;padding-right:6px!important}#inv .izq>button,#panel .lado .lb{display:flex;align-items:center}`;
 document.head.appendChild(st2);

 // ventana de recompensas diarias (la pantalla de victoria/derrota usa el mismo #rew pero con clase .fin y no se toca)
 const st3=document.createElement('style');
 st3.textContent=`#rew:not(.fin){background:linear-gradient(#000a,#000a),url(${F}ui_fondo.jpg) center/cover!important}
#rew:not(.fin) .w{background:none!important;border:0 solid transparent!important;border-width:14px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/14px stretch!important;border-radius:0!important;left:2.5vw;right:2.5vw;top:3vh;bottom:3vh}
#rew:not(.fin) h2{${b3('ui_barra.png','min(12vh,48px)',50,119)};border-width:0 calc(var(--h)*.42)!important;display:flex;align-items:center;justify-content:space-between;margin:0 0 4px}
#rew:not(.fin) .d{background:none!important;border:0 solid transparent!important;border-width:10px!important;border-image:url(${F}ui_casilla.png) 70 fill/10px stretch!important;border-radius:0!important}
#rew:not(.fin) .d.hoy{filter:drop-shadow(0 0 8px #ffd54a)}#rew:not(.fin) .d.g7{filter:drop-shadow(0 0 6px #ff9a2e)}
#rew .d .ic2{width:min(9vh,42px);height:min(9vh,42px)}#rew .d .mo{font-size:0!important;color:transparent!important;background:url(${F}ui_moneda.png) center/contain no-repeat!important;border-radius:0!important}
#rew:not(.fin) .pi button{${btn('ui_btn_gris.png','clamp(30px,9vh,40px)')};color:#e8eef5;font-weight:800;min-width:100px}
#rew:not(.fin) .pi button.go{border-image-source:url(${F}ui_btn_oro.png)!important;color:#2a1a00!important}`;
 document.head.appendChild(st3);

 // pantalla "Prepárate" (#previa)
 const st4=document.createElement('style');
 st4.textContent=`#previa{background:linear-gradient(#050a0fd0,#050a0fa0 45%,#050a0fd0),url(${F}ui_fondo.jpg) center/cover!important}
#previa .ti{${b3('ui_barra.png','100%',50,119)};clip-path:none!important;border-width:0 calc(min(15vh,60px)*.42)!important;display:flex;flex-direction:column;justify-content:center;padding-top:0!important}
#previa .tp{height:min(15vh,60px)!important;top:2px!important}
#previa .pf{${b3('ui_pildora.png','min(8.5vh,46px)',80,160)};border-width:0 calc(var(--h)*.5)!important;padding:0!important;gap:7px;top:5px!important}
#previa .pf .av{width:calc(var(--h) - 8px)!important;height:calc(var(--h) - 8px)!important;border-radius:50%;overflow:hidden}
#previa .cl button{background:none!important;border:0 solid transparent!important;border-width:6px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/6px stretch!important;border-radius:0!important;padding:0 4px!important}#previa .cl{gap:4px!important}
#previa .cl button.on{filter:drop-shadow(0 0 7px #5be483)}
#previa .eq .fi button,#previa .cp button{background:none!important;border:0 solid transparent!important;border-width:9px!important;border-image:url(${F}ui_casilla.png) 70 fill/9px stretch!important;border-radius:0!important}
#previa .eq .fi button.on{filter:drop-shadow(0 0 7px #ffd54a)}
#previa .ok{${b3('ui_btn_verde.png','min(12vh,50px)',48,122)};min-width:min(38vw,290px);color:#0d2a00!important;box-shadow:none!important;font-weight:900}
#previa .rg{${btn('ui_btn_gris.png','min(9vh,36px)')};color:#fff;padding:0!important;min-width:min(24vw,170px)}`;
 document.head.appendChild(st4);

 // pantalla de victoria / derrota (#vic)
 const st5=document.createElement('style');
 st5.textContent=`#vic{background:linear-gradient(#0007,#000a),url(${F}fondo_victoria.jpg) center/cover!important}
#vic:has(.ban.d){background:linear-gradient(#0007,#000a),url(${F}fondo_derrota.jpg) center/cover!important}
#vic .pun{${b3('ui_barra.png','min(20vh,78px)',50,119)};border-width:0 calc(var(--h)*.42)!important;display:flex;flex-direction:column;justify-content:center;align-items:center}
#vic .inf{${b3('ui_pildora.png','min(8.5vh,38px)',80,160)};border-width:0 calc(var(--h)*.5)!important;display:flex;align-items:center;justify-content:center;padding:0!important}
#vic .pl{background:none!important;border:0 solid transparent!important;border-width:10px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/10px stretch!important;border-radius:0!important}
#vic .pl.p1{filter:drop-shadow(0 0 9px #ffd54a)}
#vic .xp{${b3('ui_pildora.png','min(8vh,34px)',80,160)};border-width:0 calc(var(--h)*.5)!important;padding:0!important;display:flex;align-items:center;justify-content:center;gap:6px;min-width:min(30vw,200px)}`;
 document.head.appendChild(st5);

 // panel compartido (Perfil, Opciones, Modo...): barra de título y tarjetas con marco; iconos en las estadísticas del Perfil
 const st6=document.createElement('style');
 st6.textContent=`#panel header{${b3('ui_barra.png','min(13vh,52px)',50,119)};border-width:0 calc(var(--h)*.42)!important;display:flex;align-items:center;justify-content:space-between;margin:2px 6px 4px;border-bottom:0!important}
#panel header h2{margin:0}
#panel .tarjeta{background:none!important;border:0 solid transparent!important;border-width:9px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/9px stretch!important;border-radius:0!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
#panel .tarjeta .ic2{width:26px;height:26px;margin-bottom:1px}
#panel .fila input[maxlength]{border-radius:8px!important;border:2px solid #b07a3a!important;background:#0b1218!important;color:#fff!important}`;
 document.head.appendChild(st6);
 const TI={'Nivel':'m_medalla','Experiencia':'m_trofeo','Enemigos abatidos':'i_arma','Veces herido':'i_vest','Abatidos por herida':'i_melee','Tiros a la cabeza':'i_head','Monedas Mole':'../ui_moneda','Reanimaciones':'i_glove','Partidas terminadas':'i_veh','Victorias':'m_medalla'};
 const iconosPerfil=()=>document.querySelectorAll('#panel .tarjeta').forEach(t=>{if(t.querySelector('.ic2'))return;const k=(t.querySelector('small')||{}).textContent,n=TI[k];if(!n)return;const im=document.createElement('img');im.className='ic2';im.src=n.startsWith('../')?F+n.slice(3)+'.png':F+'ic_'+n+'.png';im.alt='';t.prepend(im)});
 new MutationObserver(iconosPerfil).observe(document.body,{childList:true,subtree:true});

 // menú "MÁS" (Inventario / Eventos): marco de acero y botones con icono propio
 const st7=document.createElement('style');
 st7.textContent=`#mp .mas2{background:none!important;border:0 solid transparent!important;border-width:10px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/10px stretch!important;width:150px!important;padding:0}
#mp .mas2 button{display:flex!important;align-items:center;gap:8px;color:#f2e6c9!important;font-family:inherit;letter-spacing:1.5px;border-bottom:1px solid #b07a3a55!important}
#mp .mas2 button:last-child{border-bottom:0!important}
#mp .mas2 button:active{background:#b07a3a33!important}
#mp .mas2 .ic2{width:22px;height:22px}`;
 document.head.appendChild(st7);
 new MutationObserver(()=>document.querySelectorAll('#mp .mas2 button').forEach(b=>{if(b.querySelector('.ic2'))return;const n=b.textContent.trim()==='INVENTARIO'?'i_pack':'m_trofeo';const t=b.textContent;b.textContent='';const im=document.createElement('img');im.className='ic2';im.src=F+'ic_'+n+'.png';b.append(im,t)})).observe(document.body,{childList:true,subtree:true});

 // pantalla de "Estás herido": título en barra, clases gris/oro, botones de reaparecer verde/oro (la pausa ya usa el panel de Opciones)
 const st8=document.createElement('style');
 st8.textContent=`#caido:not(.arrastre){padding-top:11vh}
#caido h2{display:inline-block;${b3('ui_barra.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.42)!important;padding:0;line-height:var(--h);min-width:34vw;font-size:min(4.6vh,19px);letter-spacing:2px;text-transform:uppercase}
#caido p#tiempo{display:inline-block;${b3('ui_pildora.png','min(8vh,32px)',50,119)};border-width:0 calc(var(--h)*.5)!important;line-height:var(--h);margin:6px 0}
#caido .clases button{${b3('ui_btn_gris.png','min(9vh,36px)',50,119)};border-width:0 calc(var(--h)*.45)!important;padding:0 4px!important;font-size:min(3.4vh,14px)!important;color:#fff;font-weight:700;margin:2px}
#caido .clases button.on{${b3('ui_btn_oro.png','min(9vh,36px)',50,119)};border-width:0 calc(var(--h)*.45)!important;color:#2a1a00}
#caido>button#base{${b3('ui_btn_verde.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.45)!important;color:#fff;font-weight:800;letter-spacing:1px;padding:0}
#caido>button#lider{${b3('ui_btn_oro.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.45)!important;color:#2a1a00;font-weight:800;letter-spacing:1px;padding:0}`;
 document.head.appendChild(st8);

 // pantalla de carga: fondo del hangar oscurecido, logo y puntos dorados con brillo
 const st9=document.createElement('style');
 st9.textContent=`#splash{background:radial-gradient(ellipse at center,#0007 25%,#000d 100%),url(${F}fondo_inicio.jpg) center/cover no-repeat,#070b10!important}
#splash img{box-shadow:0 0 40px #000c!important}
#splash .pt i{box-shadow:0 0 10px #f2c230}`;
 document.head.appendChild(st9);

 // Ajustes de partida (#sl2): fondo de acero, caja con marco, título dorado, casillas y campos con borde de metal
 const st10=document.createElement('style');
 st10.textContent=`#sl2{background:url(${F}ui_fondo.jpg) center/cover,#0a0f14!important}
#sl2 .bx{background:none!important;border:0 solid transparent!important;border-width:10px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/10px stretch!important;border-radius:0!important}
#sl2 .bx>h3{background:none!important;border-bottom:1px solid #b07a3a88!important;color:#f2c230;text-transform:uppercase;letter-spacing:2px}
#sl2 input[type=text],#sl2 select{border:2px solid #b07a3a!important;background:#0b1218!important}
#sl2 .ck{border:2px solid #b07a3a!important;background:#0b1218!important}`;
 document.head.appendChild(st10);

 // Misiones por dentro (actividad, tarjetas, botones IR) y pantalla de Eventos (barra, pestañas, tarjetas, reclamar)
 const st11=document.createElement('style');
 const TJ=`background:none!important;border:0 solid transparent!important;border-width:8px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/8px stretch!important;border-radius:0!important`;
 st11.textContent=`#mis .act,#mis .q{${TJ}}
#mis .q button{${b3('ui_btn_oro.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#2a1a00!important;background:none!important;min-width:min(20vw,130px)}
#mis .q button.on{${b3('ui_btn_verde.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#fff!important}
#mis .q .rw span{background:#0b1218!important;border:1px solid #b07a3a88!important;border-radius:6px}
#mis .q .br u i,#mis .act .bar i{background:linear-gradient(90deg,#f2c230,#ffdf7a)}
#mis #mAll:not(:disabled){${b3('ui_btn_verde.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#fff!important}
#mis #mAll:disabled{${b3('ui_btn_gris.png','min(11vh,44px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#9aa7b4!important;background:none!important}
#evt{background:url(${F}ui_fondo.jpg) center/cover,#0a0f14!important}
#evt .cab{${b3('ui_barra.png','min(15vh,58px)',50,119)};border-width:0 calc(var(--h)*.42)!important;background:none!important;border-bottom:0!important}
#evt .cu{top:min(16vh,62px)!important}
#evt .cab button{${b3('ui_btn_gris.png','min(9vh,36px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#fff!important;background:none!important}
#evt .tb button.on{${b3('ui_btn_oro.png','min(9vh,36px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#2a1a00!important}
#evt .card{${TJ};padding:12px 14px}
#evt .card h3{color:#f2c230;text-transform:uppercase;letter-spacing:1.5px}
#evt .go{${b3('ui_btn_oro.png','min(10vh,42px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#2a1a00!important;background:none!important}
#evt .go:disabled{${b3('ui_btn_gris.png','min(10vh,42px)',50,119)};border-width:0 calc(var(--h)*.42)!important;color:#9aa7b4!important;opacity:1}
#evt .nv{border:0 solid transparent!important;border-width:6px!important;border-image:url(${F}ui_casilla.png) 30 fill/6px stretch!important;background:none!important;border-radius:0!important}
#evt .nv.can{filter:drop-shadow(0 0 6px #f2c230)}#evt .nv.ok{filter:hue-rotate(60deg) saturate(1.3)}
#evt input{border:2px solid #b07a3a!important;background:#0b1218!important;border-radius:8px!important}`;
 document.head.appendChild(st11);

 // Crea tu mapa (#editor3, todo con estilos en línea → se fuerza con !important) y Editor de HUD (#editor)
 const st12=document.createElement('style');
 st12.textContent=`#editor3{background:url(${F}ui_fondo.jpg) center/cover,#0b1620!important}
#editor3>div:first-child{background:#000a!important;border-bottom:2px solid #b07a3a}
#editor3 button{border:0 solid transparent!important;border-width:4px!important;border-image:url(${F}ui_casilla.png) 30 fill/4px stretch!important;background:none!important;border-radius:0!important;color:#fff!important}
#editor3 button[style*="rgb(47, 125, 82)"]{border-image:url(${F}ui_btn_verde.png) 40 fill/5px stretch!important}
#editor3 button[style*="rgb(122, 42, 42)"]{filter:hue-rotate(-30deg) saturate(1.6)}
#editor3 #edpanel{background:#0b1218dd!important;border-left:3px solid #b07a3a!important}
#editor3 #edpanel>div:first-child{color:#f2c230!important;text-transform:uppercase;letter-spacing:1.5px}
#editor3 button{padding:1px 4px!important}
#editor{background:none!important;border:0 solid transparent!important;border-width:10px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/10px stretch!important;border-radius:0!important}
#editor .chip{border:0 solid transparent!important;border-width:4px!important;border-image:url(${F}ui_casilla.png) 30 fill/4px stretch!important;background:none!important;border-radius:0!important;color:#fff!important}
#editor .chip.hecho{border-image:url(${F}ui_btn_oro.png) 40 fill/5px stretch!important;color:#2a1a00!important}
#editor .chip.cancelar{filter:hue-rotate(-30deg) saturate(1.5)}`;
 document.head.appendChild(st12);

 // avisos en partida: bajas (kill feed), mensaje central y chat con marco de acero
 const st13=document.createElement('style');
 st13.textContent=`#hd .kf div{background:linear-gradient(90deg,#1c252fee,#0b1218b0)!important;border-left:3px solid #b07a3a;border-radius:3px;padding-top:1px;padding-bottom:1px}
#hd .kf .xp{background:linear-gradient(90deg,#3a2a08cc,#0b121800)!important;border-left-color:#f2c230;color:#ffd36a}
#aviso:not(:empty){${b3('ui_pildora.png','min(8vh,34px)',50,119)};border-width:0 calc(var(--h)*.5)!important;line-height:var(--h);text-shadow:none;color:#fff;font-size:min(3.6vh,16px)}
.chatbox #chatlog{background:none!important;border:0 solid transparent!important;border-width:6px!important;border-image:url(${F}ui_tarjeta.png) 30 fill/6px stretch!important;border-radius:0!important}
.chatbox #chatlog b{color:#f2c230}`;
 document.head.appendChild(st13);

 // iconos de Gemini en la barra de Crea tu mapa (por el nombre del botón) y en las acciones de objetos
 const EI={'Mapas':'mapas','Formas':'formas','Pincel':'pincel','Suelo':'suelo','Río':'rio','Camino':'camino','Trinchera':'trinchera','Objetos':'objetos','Casas':'casas','Marcas':'marcas','Vehículos':'vehiculos','Ajustes':'ajustes','Deshacer':'deshacer','Guardar':'guardar','Jugar':'jugar','Editar en 3D':'3d','Salir':'salir','Borrar':'borrar','Mover':'mover','Copiar':'copiar'};
 const st14=document.createElement('style');st14.textContent='#editor3 img.eic{width:30px;height:30px;display:block;margin:0 auto}#edpanel img.eic{width:24px;height:24px}';document.head.appendChild(st14);
 const ponEI=()=>{const e=document.getElementById('editor3');if(!e)return;e.querySelectorAll('button').forEach(b=>{if(b.querySelector('img.eic')){b.querySelectorAll(':scope>svg,:scope>.gicon,:scope>span.gicon').forEach(x=>x.remove());return}const sm=b.querySelector('small');const k=(sm?sm.textContent:b.textContent).replace(/[^\p{L}\p{N} ]/gu,'').trim();const n=EI[k];if(!n)return;const im=document.createElement('img');im.className='eic';im.src=F+'ic_e_'+n+'.png';im.alt='';[...b.children].forEach(x=>{if(x!==sm)x.remove()});if(sm)b.prepend(im);else{b.textContent=b.textContent.replace(/^[^\p{L}\p{N}]+/u,'');b.prepend(im)}})};
 new MutationObserver(ponEI).observe(document.body,{childList:true,subtree:true});

 // insignias de clase de Gemini (Prepárate y pantalla de caído)
 const CI=['lider','asalto','medico','apoyo','ingeniero','explorador'],CN={'Líder':0,'Asalto':1,'Médico':2,'Apoyo':3,'Ingeniero':4,'Explorador':5};
 const st15=document.createElement('style');st15.textContent='#caido .clases button img.ci{width:min(5.5vh,22px);height:min(5.5vh,22px);vertical-align:middle;margin-right:3px}#previa .cl button img{object-fit:contain}';document.head.appendChild(st15);
 const ponCI=()=>{document.querySelectorAll('#previa .cl button[data-c]').forEach(b=>{const im=b.querySelector('img'),n=CI[+b.dataset.c];if(im&&n&&!im.src.endsWith('ic_c_'+n+'.png'))im.src=F+'ic_c_'+n+'.png'});
  document.querySelectorAll('#caido .clases button').forEach(b=>{if(b.querySelector('img.ci'))return;const k=CN[b.textContent.trim()];if(k===undefined)return;const im=document.createElement('img');im.className='ci';im.alt='';im.src=F+'ic_c_'+CI[k]+'.png';b.prepend(im)})};
 new MutationObserver(ponCI).observe(document.body,{childList:true,subtree:true});

 // iconos de modos de Gemini: se cambia el src de cada .mico (modo_X.png -> ic_mo_X.png)
 const MO={conquista:'conquista',todos:'todos',colina:'colina',francotiradores:'franco',equipos:'equipos',bandera:'bandera',zombis:'zombis',royale:'royale'};
 const st16=document.createElement('style');st16.textContent='.mico{image-rendering:auto!important}';document.head.appendChild(st16);
 const ponMO=()=>document.querySelectorAll('img.mico').forEach(im=>{const m=/modo_([a-z]+)\.png$/.exec(im.getAttribute('src')||'');if(m&&MO[m[1]]){let n=MO[m[1]];try{if(n==='zombis'&&mode==='zombis'&&CM&&CM.id==='mansion'&&im.closest('#bmodo'))n='oleadas'}catch(e){}im.setAttribute('src','fotos/ic_mo_'+n+'.png')}});
 new MutationObserver(ponMO).observe(document.body,{childList:true,subtree:true});ponMO();

 // rarezas de Gemini: gema de color en la esquina de cada tarjeta de la Tienda (r0 común … r4 legendario)
 const st17=document.createElement('style');
 const RA=['comun','poco','raro','epico','legendario'];
 st17.textContent='#tnd .tk{position:relative}#tnd .tk::after{content:"";position:absolute;left:6px;top:6px;width:min(6.5vh,26px);height:min(6.5vh,26px);background:center/contain no-repeat;pointer-events:none;z-index:2}'+RA.map((n,i)=>`#tnd .tk.r${i}::after{background-image:url(${F}ic_ra_${n}.png)}`).join('');
 document.head.appendChild(st17);

 // cajas de Gemini: Tienda (cerrada / abierta al abrir) y Misiones (común, táctica, especial)
 const st18=document.createElement('style');st18.textContent='.caja3 img.cbox{width:min(24vh,110px);height:auto;float:right;margin:0 6px;filter:drop-shadow(0 4px 8px #000a)}#mis img.cbx{width:min(7vh,30px);height:min(7vh,30px)}';document.head.appendChild(st18);
 const ponCA=()=>{document.querySelectorAll('.caja3').forEach(c=>{let im=c.querySelector('img.cbox');if(!im){im=document.createElement('img');im.className='cbox';im.alt='';c.prepend(im)}const r=c.querySelector('#tRes'),ab=r&&r.textContent.trim().length>0,n=ab?'abierta':((S.boxes||0)>0?'tactica':'comun'),u=F+'ic_ca_'+n+'.png';if(!im.src.endsWith('ic_ca_'+n+'.png'))im.src=u});
  document.querySelectorAll('#mis .ic2[src$="ic_a_cargador.png"]').forEach(im=>{const t=(im.parentElement&&im.parentElement.textContent)||'',cell=im.closest('div');const tx=(cell?cell.textContent:t);const n=/táctica/i.test(tx)?'tactica':/especial/i.test(tx)?'especial':'comun';im.src=F+'ic_ca_'+n+'.png';im.classList.add('cbx')})};
 new MutationObserver(ponCA).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
