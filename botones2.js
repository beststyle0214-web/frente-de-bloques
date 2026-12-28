// ENTREGA 144 — ARTE NUEVO (hecho con Gemini) para los botones que faltaban:
//  rachas (8), acelerar/frenar, asiento, torreta, subir/bajar, bomba, pausa, chat, micrófono, altavoz,
//  palanca (base y perilla), marcador de arriba y marco del minimapa. Todo en fotos/*.png.
//  Para volver a lo anterior basta quitar la línea de botones2.js en index.html.
(function(){
 const B=(sel,f)=>sel+'{background:url(fotos/'+f+'.png) center/100% 100% no-repeat!important;border:none!important;box-shadow:none!important;border-radius:50%!important}'
  +sel+' svg,'+sel+' .gicon,'+sel+' img{opacity:0!important}'+sel+':active,'+sel+'.on{filter:brightness(1.3) drop-shadow(0 0 6px #f2c94c)}';
 let css='';
 // pausa, chat, micrófono, altavoz
 css+=B('#pausa','btn_pausa')+B('#chatbtn','btn_chat')+B('#microfono','btn_voz')+B('#altavoz','btn_sonido');
 // botones de vehículo (el texto/emoji se oculta con font-size:0)
 css+=B('body.envehiculo #vAsi','btn_asiento')+B('body.envehiculo #vTor','btn_torreta')+'body.envehiculo #vAsi,body.envehiculo #vTor{font-size:0!important}'
  +B('body.jugando.enaire #salto','btn_subir')+B('body.jugando.enaire #agacha','btn_bajar')+B('body.jugando.envehiculo #lanzar','btn_bomba');
 css+=B('body.jugando.envehiculo #accion','btn_salir')+B('body.jugando.envehiculo #fuego','btn_disparar_veh')+B('body.jugando.envehiculo #fuego2','btn_disparar_veh');   /* ENTREGA 148: salir y disparar dentro del vehículo */
 // palanca
 css+='#joy{background:url(fotos/joy_base.png) center/100% 100% no-repeat!important;border:none!important}'
  +'#pomo{background:url(fotos/joy_perilla.png) center/100% 100% no-repeat!important;border:none!important;box-shadow:0 3px 8px #0008!important;left:28%!important;top:28%!important;width:44%!important;height:44%!important}';
 // rachas del HUD: botones redondos con la imagen de cada racha; apagadas hasta que están listas
 css+='#hd .sk{transform:none!important;border:none!important;background-color:transparent!important;background-size:100% 100%!important;background-repeat:no-repeat!important;box-shadow:none!important;border-radius:50%;height:calc(var(--r)*60)!important;filter:grayscale(.85) brightness(.55)}'
  +'#hd .sk.ok{filter:drop-shadow(0 0 8px #ffd36a) brightness(1.1)}'
  +'#hd .sk svg{display:none!important}#hd .sk em{transform:none!important;right:50%;bottom:6%;margin-right:calc(var(--r)*-10);background:#000c;border-radius:8px;padding:0 5px;color:#fff;font-size:calc(var(--r)*15)}#hd .sk em:empty{display:none}';
 // acelerar y frenar
 css+='#vacel{background:url(fotos/btn_acelerar.png) center/100% 100% no-repeat!important;border:none!important;font-size:0!important}#vfren{background:url(fotos/btn_frenar.png) center/100% 100% no-repeat!important;border:none!important;font-size:0!important}#vacel.on,#vfren.on{filter:brightness(1.35)!important}';
 // minimapa: marco nuevo alrededor del círculo (el hueco del marco mide el 80,5 % de la imagen)
 css+='#mapa{border:none!important}#hdring::before{content:"";position:absolute;inset:-12.1%;background:url(fotos/minimapa.png) center/100% 100% no-repeat;pointer-events:none}';
 // ENTREGA 145: el panel del vehículo (nombre, vida, velocidad) baja para quedar DEBAJO del minimapa y no tapado por él
 css+='body.jugando.envehiculo #info{top:calc(var(--u)*522)!important;left:8px!important;background:url(fotos/panel_vehiculo.png) center/100% 100% no-repeat!important;border-radius:0!important;width:170px!important;padding:14px 18px 18px!important;box-sizing:border-box}';   /* ENTREGA 146: marco nuevo (Gemini) */
 // marcador de arriba
 css+='#hd .tc{opacity:0!important;pointer-events:none!important}'
  +'#mrc{position:fixed;left:50%;top:0;transform:translateX(-50%);width:calc(var(--r)*560);aspect-ratio:6.3/1;background:url(fotos/marcador.png) center/100% 100% no-repeat;z-index:3;pointer-events:none;display:none;font-family:var(--tit);color:#fff;text-shadow:0 1px 3px #000}'
  +'body.jugando #mrc{display:block}body.editando #mrc,body.mirx #mrc,body.zoomveh #mrc{display:none}'
  +'#mrc b{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:calc(var(--r)*24);white-space:nowrap;line-height:1}#mrc .i{left:27%}#mrc .c{left:50.5%;font-size:calc(var(--r)*28)}#mrc .d{left:73.5%}'
  +'#mrc .az{color:#7ab8ff}#mrc .ro{color:#ff7a70}#mrc .vr{color:#8be07f}#mrc small{position:absolute;left:50%;top:100%;transform:translateX(-50%);font-size:calc(var(--r)*13);white-space:nowrap;letter-spacing:.5px}';
 const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 const m=document.createElement('div');m.id='mrc';m.innerHTML='<b class="i"></b><b class="c"></b><b class="d"></b><small></small>';document.body.appendChild(m);
 const I=m.querySelector('.i'),C=m.querySelector('.c'),D=m.querySelector('.d'),T=m.querySelector('small');
 setInterval(()=>{try{const hd=document.getElementById('hd');if(!hd||!playing)return;const sp=hd.querySelectorAll('.tc .l span'),a=sp[0],b=sp[1];
  const f=(e,x)=>{if(!e){x.innerHTML='';return}x.className=x.className.replace(/ (az|ro|vr)\b/g,'')+' '+(e.className||'');x.textContent=e.textContent};
  f(a,I);f(b,D);C.textContent=hd.querySelector('.tm div').textContent;T.textContent=hd.querySelector('.tc .t').textContent}catch(e){}},250);
 // las rachas pasan a mostrar su imagen: lo hace rachas.js con window.RACHA_IMG
})();
