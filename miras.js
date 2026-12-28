// ENTREGA 129 — MIRAS NUEVAS (imágenes hechas con Gemini): sniper, x6, x4, x2, punto rojo y holográfica.
// La imagen se pone encima del juego cuando apuntas; la lente es transparente (se ve el mundo) y el resto del visor es el marco.
// Las miras "grandes" (sniper, x6, x4) tapan con negro todo lo de fuera del visor; punto rojo, holográfica y x2 dejan ver el mundo alrededor.
// Qué mira lleva cada arma: Armería → Mira (De hierro / Punto rojo / Holográfica / 4x / 6x / 2x). Los francotiradores traen la mira sniper de serie.
(function(){
 // f = archivo, v = alto de la lente en % de la altura de pantalla, fr = parte de la imagen que ocupa la lente, neg = negro por fuera
 const CFG={sniper:{ar:0.992,f:'mira_sniper',v:84,fr:.582,neg:0,dual:1},x6:{ar:1.108,f:'mira_x6',v:80,fr:.571,neg:0,dual:1},x4:{ar:1.093,f:'mira_x4',v:78,fr:.589,neg:0,dual:1},
            x2:{ar:1.245,f:'mira_x2',v:62,fr:.527,neg:0},punto:{ar:1.035,f:'mira_punto',v:54,fr:.556,neg:0},holo:{ar:1.036,f:'mira_holo',v:40,fr:.345,neg:0}};
 const st=document.createElement('style');
 st.textContent='body.mirx #aviso{opacity:0!important}#mirx{position:fixed;inset:0;z-index:5;pointer-events:none;display:none;align-items:center;justify-content:center;opacity:0;transition:opacity .1s}#mirx.neg img{box-shadow:0 0 0 200vmax #000}#mirx img{position:absolute;display:block;max-width:none}body.mirx #lente,body.mirx #mira,body.mirx #vmira{display:none!important}.tc,.wb{transition:opacity .12s}body.mirx .tc,body.mirx .wb{opacity:0!important}'   /* al apuntar con mira se ocultan el reloj/marcador y la barra de armas y munición */;
 document.head.appendChild(st);
 const root=document.createElement('div');root.id='mirx';const im=document.createElement('img');im.alt='';im.draggable=false;root.appendChild(im);const dot=document.createElement('div');dot.style.cssText='position:absolute;left:50%;top:50%;width:.9vh;height:.9vh;min-width:4px;min-height:4px;margin:-.45vh 0 0 -.45vh;border-radius:50%;background:#ff2a2a;box-shadow:0 0 4px #ff2a2a,0 0 0 1px #000a;display:none';root.appendChild(dot);document.body.appendChild(root);   /* ENTREGA 143: punto rojo en el centro de las miras grandes para apuntar con precisión */
 for(const k in CFG){const p=new Image();p.src='fotos/'+CFG[k].f+'.png'}           // se precargan para que no haya parpadeo
 let cur=null;
 function show(k){if(k===cur)return;cur=k;const c=k&&CFG[k];
  if(!c){root.style.opacity=0;document.body.classList.remove('mirx');setTimeout(()=>{if(!cur)root.style.display='none'},120);return}
  const h=c.v/c.fr;im.src='fotos/'+c.f+'.png';im.style.width=h+'vh';im.style.height=(h*c.ar)+'vh';im.style.left='50%';im.style.marginLeft=(-h/2)+'vh';im.style.top='calc(50vh - '+(h/2)+'vh)';   // el centro de la lente queda en el centro de la pantalla; hacia abajo el soporte sale por el borde
  root.classList.toggle('neg',!!c.neg);dot.style.display=c.dual?'block':'none';
  root.style.display='flex';document.body.classList.add('mirx');requestAnimationFrame(()=>{if(cur)root.style.opacity=1})}

 // ENTREGA 140: zoom variable en las miras grandes (sniper, x6, x4): dos botones + / − solo mientras miras. El mundo de fuera del visor va en negro, así que solo se amplía lo que ves por la lente.
 const NIV=[.6,.8,1,1.5,2.2,3.2];let zi=2;
 const css=document.createElement('style');css.textContent='.mzb{position:fixed;left:3.2vw;z-index:6;width:11vh;height:11vh;max-width:56px;max-height:56px;border-radius:50%;border:2px solid #ffd36a;background:#000a;color:#ffd36a;font:bold 6vh sans-serif;line-height:1;display:none;align-items:center;justify-content:center;pointer-events:auto;touch-action:none;user-select:none}#mzp{top:30vh}#mzm{top:44vh}#mzt{position:fixed;left:3.2vw;top:57vh;z-index:6;color:#ffd36a;font:bold 3.6vh sans-serif;display:none;text-shadow:0 0 4px #000;pointer-events:none}body.mirz .mzb{display:flex}body.mirz #mzt{display:block}';document.head.appendChild(css);
 const mk=(id,t,d)=>{const b=document.createElement('button');b.id=id;b.className='mzb';b.textContent=t;const f=e=>{e.preventDefault();e.stopPropagation();zi=Math.max(0,Math.min(NIV.length-1,zi+d));lab()};b.addEventListener('pointerdown',f);b.addEventListener('touchstart',e=>{e.stopPropagation()},{passive:true});document.body.appendChild(b)};
 mk('mzp','+',1);mk('mzm','−',-1);const tl=document.createElement('div');tl.id='mzt';document.body.appendChild(tl);
 const lab=()=>{tl.textContent='×'+NIV[zi].toFixed(1)};lab();
 // ENTREGA 141: en las miras grandes la pantalla NO se amplía: solo la lente (se dibuja una segunda vez, más cerca, recortada al círculo de la lente)
 let lensFov=0;
 function zf(fov,adsT,g){const c=g&&g.opt&&CFG[g.opt];if(!c||!c.dual)return fov;const L=Math.pow(NIV[zi],Math.min(1,adsT)),r=Math.PI/180;lensFov=2*Math.atan(Math.tan(fov*r/2)/L)/r;return S.opt.fov}
 // la lente se dibuja en una textura (más cerca) y se pega en un círculo exacto, así el exterior del visor sigue viéndose igual y sin zoom
 const R0=THREE.WebGLRenderer.prototype.render;let lens=false,RT=null,QS=null,QC=null;
 function prep(){if(RT)return;RT=new THREE.WebGLRenderTarget(640,640);QS=new THREE.Scene();QC=new THREE.OrthographicCamera(-1,1,1,-1,0,2);
  const m=new THREE.Mesh(new THREE.CircleGeometry(1,72),new THREE.ShaderMaterial({uniforms:{t:{value:RT.texture}},depthTest:false,depthWrite:false,vertexShader:'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=texture2D(t,u);}'}));m.frustumCulled=false;m.position.z=-1;QS.add(m)}
 const rr=ren.render;ren.render=function(sc,ca){const r=rr.apply(this,arguments);
  try{if(!lens&&ca===cam&&sc===scene&&cur&&CFG[cur]&&CFG[cur].dual&&lensFov&&root.style.opacity==='1'){lens=true;prep();
    const sz=this.getSize(new THREE.Vector2()),R=CFG[cur].v/100*sz.y/2*1.03,f0=cam.fov,a0=cam.aspect,ac=this.autoClear;
    cam.fov=lensFov;cam.aspect=1;cam.updateProjectionMatrix();
    this.setRenderTarget(RT);this.clear();R0.call(this,sc,ca);this.setRenderTarget(null);
    cam.fov=f0;cam.aspect=a0;cam.updateProjectionMatrix();
    this.autoClear=false;this.setViewport(sz.x/2-R,sz.y/2-R,2*R,2*R);R0.call(this,QS,QC);this.setViewport(0,0,sz.x,sz.y);this.autoClear=ac;lens=false}}
  catch(e){lens=false;try{this.setRenderTarget(null);this.setViewport(0,0,innerWidth,innerHeight);this.autoClear=true}catch(x){}}
  return r};
 const sh0=show;
 window.MIRAS={show:function(k){sh0(k);document.body.classList.toggle('mirz',!!(k&&CFG[k]&&CFG[k].dual))},CFG,zf};
})();
