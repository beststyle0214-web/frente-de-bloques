// ENTREGA 106 — SENSACIÓN DE DISPARO
//  · El arma en pantalla "sube" y retrocede al disparar según su potencia (fusil, ametralladora, francotirador, escopeta...)
//  · Bocanada de humo en la boca del cañón (más humo en armas pesadas y con ráfagas largas; se apaga si el juego va justo de FPS)
//  · El cañón se va "calentando": tras muchos disparos seguidos sale un hilo de humo.
(function(){
 // fuerza extra del golpe por categoría: 0 fusil,1 carabina,2 sub,3 ametra,4 DMR,5 precisión,6 pistola,7 escopeta,8 cohete
 const FUERZA=[1,.85,.7,1.2,1.5,2.1,.8,2.2,2.6];
 let calor=0,tCalor=0;
 const v=new T.Vector3();
 const sh=shoot;
 shoot=function(){const m0=ammo,g=guns[gi];sh.apply(this,arguments);
  try{if(ammo>=m0||!g||typeof gunMesh==='undefined')return;
   const f=FUERZA[g.cat]||1,k=Math.min(.2,(g.kick||.02)*3.2*f+.02);
   gunMesh.rotation.x+=k;gunMesh.rotation.z+=(Math.random()-.5)*.03*f;gunMesh.position.z+=.015*f;
   // humo del cañón
   if(g.quiet||!view||!gunMesh.visible||typeof smoke==='undefined'||(window.GOB&&GOB.nivel>=3))return;
   const ahora=performance.now();calor=Math.max(0,calor-(ahora-tCalor)/1000*.9)+ (g.rate<.12?.12:.3)*f;tCalor=ahora;
   const lento=g.rate>=.16;if(!lento&&(Math.random()<.65))return;
   view.localToWorld(v.set(0,.018,view.userData.muzzle));
   const n=Math.min(4,Math.round((1+f)*(S.opt.part||1)));
   for(let i=0;i<n;i++)smoke.emit(v.x,v.y,v.z,(Math.random()-.5)*.4,.25+Math.random()*.3,(Math.random()-.5)*.4,.35+Math.random()*.3*f);
   if(calor>1.6)for(let i=0;i<2;i++)smoke.emit(v.x,v.y+.02,v.z,(Math.random()-.5)*.2,.5,(Math.random()-.5)*.2,.9)
  }catch(e){}};
})();
