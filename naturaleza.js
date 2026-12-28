// ENTREGA 94 — Vegetación y adornos con los modelos del paquete de naturaleza y del Guardián del Oasis.
// Regla: cada cosa solo se coloca en el suelo que le corresponde (palmeras/cactus/arbustos secos en arena o tierra,
// hierba/flores/pinos/arbustos con bayas en suelo de hierba). Si el suelo no es el correcto, no se coloca.
window.NATUR=function(){
 const T=THREE,rnd=Math.random;
 // Registro compartido para que el perfil Android gestione la distancia de vegetación sin alterar el editor.
 const FB_NAT_OBJECTS=window.FB_NAT_OBJECTS||(window.FB_NAT_OBJECTS=new Set());
 // tipo de suelo del editor en (x,z): 0 arena,1 hierba,2 tierra,3 nieve,4 gris,5 asfalto,6 arena,7 mar,8 arcilla,9 hierba oscura; la isla grande es de arena
 const suelo=(x,z)=>{if(!CM)return 0;const N=CM.half*2,i=Math.floor((x+WH)/2),j=Math.floor((z+WH)/2);if(i<0||j<0||i>=N||j>=N)return -1;return CM.g?(CM.g[j*N+i]||0):0};
 const verde=g=>g===1||g===9,seco=g=>g===0||g===2||g===6||g===8,firme=g=>g!==4&&g!==5&&g!==7&&g!==-1;
 // pone un modelo (se rellena cuando el .json terminó de cargar)
 function modelo(nombre,opc,x,z,r){const g=new T.Group();g.position.set(x,0,z);g.userData.fbVegetacion=true;FB_NAT_OBJECTS.add(g);scene.add(g);let ok=false;
  const poner=()=>{if(ok)return true;const m=window.GLBM&&GLBM.make(nombre,opc);if(!m)return false;ok=true;m.rotation.y=opc.rot!==undefined?opc.rot:(r?Math.PI/2:rnd()*6.28);g.add(m);return true};
  if(!poner()){
  let n=0,timer=0,dead=false;
  const retry=()=>{if(dead||document.hidden)return;if(poner()||++n>200){dead=true;removeEventListener('visibilitychange',resume);return}timer=setTimeout(retry,300)};
  const resume=()=>{if(document.hidden){if(timer)clearTimeout(timer);timer=0}else if(!dead&&!timer)retry()};
  addEventListener('visibilitychange',resume);if(!document.hidden)retry();
 }return g}
 const pick=a=>a[(rnd()*a.length)|0];
 const PALMAS=['Palmera_0','Palmera.001_0','Palmera.002_0','Palmera.003_0'],CACTUS=['Cactus_0','Cactus.004_0','Cactus.006_0','Cactus.007_0'],PINOS=['default8_','default9_','default10_','default11_'];
 const sobre=(k,label,fn)=>{const a=ASSETS[k];const old=a&&a.make;ASSETS[k]={label:label||(a&&a.label)||k,make:(x,z,r=0,...m)=>fn(x,z,r,suelo(x,z),old,...m)}};
 sobre('hierba',null,(x,z,r,g)=>{if(verde(g))return modelo('naturaleza',{only:['default3_'],h:.5+rnd()*.3},x,z);if(seco(g))return modelo('oasis',{only:['Arbusto-P_0'],h:.5+rnd()*.3},x,z)});
 sobre('arbusto',null,(x,z,r,g)=>{if(verde(g))return modelo('naturaleza',{only:['default4_'],h:.8+rnd()*.4},x,z);if(seco(g))return modelo('oasis',{only:['Arbusto-P_0'],h:.7+rnd()*.3},x,z)});
 sobre('cactus',null,(x,z,r,g)=>{if(!seco(g))return;hit(x,z,.5,1.8,.5);return modelo('oasis',{only:[pick(CACTUS)],h:1.6+rnd()*.9},x,z)});
 sobre('palmera',null,(x,z,r,g)=>{if(!(seco(g)||verde(g)))return;hit(x,z,.45,4,.45);return modelo('oasis',{only:[pick(PALMAS)],h:4+rnd()*1.6},x,z)});
 sobre('pino',null,(x,z,r,g,old)=>{if(!verde(g))return old(x,z);hit(x,z,.5,6,.5);return modelo('naturaleza',{only:[pick(PINOS)],h:5.5+rnd()*2},x,z)});
 sobre('roca',null,(x,z,r,g,old,k)=>{if(!seco(g))return old(x,z,r,k);const s=(k||1.2);hit(x,z,s*1.4,s*1.0,s*1.4);return modelo('oasis',{only:['Rocas_0'],h:s*1.2},x,z)});
 sobre('tronco_caido',null,(x,z,r,g,old)=>{if(!firme(g))return old(x,z,r);hit(x,z,.7,.7,3.4);return modelo('naturaleza',{only:['default7_'],w:3.4,rot:Math.PI/2*0},x,z)});
 sobre('valla_madera',null,(x,z,r,g,old,len=3)=>{if(!firme(g))return old(x,z,r,len);r?hit(x,z,.3,1.5,len):hit(x,z,len,1.5,.3);return modelo('naturaleza',{only:['default2_'],w:len,rot:r?Math.PI/2:0},x,z)});
 // ---- objetos nuevos (aparecen solos en "Crea tu mapa") ----
 const nuevo=(k,label,fn)=>{ASSETS[k]={label,make:(x,z,r=0)=>fn(x,z,r,suelo(x,z))}};
 nuevo('tocon','Tocón de árbol',(x,z,r,g)=>{if(!firme(g))return;hit(x,z,.7,.5,.7);return modelo('naturaleza',{only:['default1_'],h:.6},x,z)});
 nuevo('cartel_madera','Cartel de madera',(x,z,r,g)=>{if(!firme(g))return;hit(x,z,.3,1.8,.3);return modelo('naturaleza',{only:['default6_'],h:1.8,rot:r?Math.PI/2:0},x,z)});
 nuevo('lena_piedras','Leña y piedras',(x,z,r,g)=>{if(!firme(g))return;hit(x,z,.9,.8,.9);return modelo('naturaleza',{only:['default_'],h:.9},x,z)});
 nuevo('matorral_seco','Matorral seco (desierto)',(x,z,r,g)=>{if(seco(g))return modelo('oasis',{only:['Arbusto-P_0'],h:.8},x,z)});
 nuevo('roca_roja','Roca roja (desierto)',(x,z,r,g)=>{if(!seco(g))return;hit(x,z,1.8,1.2,1.8);return modelo('oasis',{only:['Rocas_0'],h:1.6},x,z)});
 nuevo('palmera_dorada','Palmera de oasis',(x,z,r,g)=>{if(!(seco(g)||verde(g)))return;hit(x,z,.45,4,.45);return modelo('oasis',{only:[pick(PALMAS)],h:5},x,z)});
 nuevo('cactus_grande','Cactus grande',(x,z,r,g)=>{if(!seco(g))return;hit(x,z,.6,2.4,.6);return modelo('oasis',{only:['Cactus_0'],h:2.6},x,z)});
 nuevo('arbusto_bayas','Arbusto con bayas',(x,z,r,g)=>{if(!verde(g))return;return modelo('naturaleza',{only:['default4_'],h:1},x,z)});
};
