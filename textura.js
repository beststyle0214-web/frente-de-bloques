// Texturas reales (Screaming Brain Studios, CC0) sobre el mundo: pasto, ladrillo, madera, techos
(function(){
if(typeof EDIT3D!=='undefined'&&EDIT3D)return;
if(!ren.capabilities.isWebGL2)return;
if(S.opt.tex===undefined)S.opt.tex=true;
const U={uTexOn:{value:0},uTx:{value:null},uAvg:{value:Array.from({length:16},()=>new T.Vector3(.5,.5,.5))},uMixK:{value:1}};
let ready=false,shader=null;
MAT.onBeforeCompile=sh=>{shader=sh;Object.assign(sh.uniforms,U);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float tx;varying float vTx;varying vec3 vWp;varying vec3 vWn;').replace('#include <begin_vertex>','#include <begin_vertex>\nvTx=tx;vWp=(modelMatrix*vec4(transformed,1.)).xyz;vWn=normalize(mat3(modelMatrix)*objectNormal);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTx;varying vec3 vWp;varying vec3 vWn;uniform float uTexOn;uniform float uMixK;uniform highp sampler2DArray uTx;uniform vec3 uAvg[16];')
 .replace('#include <color_fragment>',`#include <color_fragment>
 #ifdef USE_COLOR
 if(uTexOn>.5&&vTx>.5){vec3 c=vColor;vec3 n=normalize(vWn);float mx=max(max(c.r,c.g),c.b),mn=min(min(c.r,c.g),c.b),sat=(mx-mn)/max(mx,.001),lum=dot(c,vec3(.3,.59,.11));
  bool green=c.g>c.r*1.05&&c.g>c.b*1.15;float L=-1.;vec2 uv=vec2(0.);float mk=.4;
  bool snow=lum>.75&&sat<.14,gray=sat<.13,sandy=sat>.1&&lum>.55&&c.r>c.b*1.2&&c.g>c.b*1.1;
  if(n.y>.45){
   if(snow){L=10.;uv=vWp.xz/3.;mk=.4;}
   else if(green){if(lum<.32){L=15.;mk=.4;}else{L=0.;mk=.45;}uv=vWp.xz/3.;}
   else if(n.y>.93){uv=vWp.xz/3.;
    if(gray&&lum<.45){L=8.;mk=.5;}
    else if(gray&&lum<.78){L=11.;mk=.4;}
    else if(sandy){L=9.;mk=.35;}
    else if(sat>.12&&lum>.25){L=1.;mk=.15;}}
   else if(gray&&n.y>.7){L=11.;uv=vWp.xz/3.;mk=.4;}
   else if(sandy&&n.y>.7){L=9.;uv=vWp.xz/3.;mk=.35;}
   else if(sat>.12&&n.y>.85&&lum>.45){L=1.;uv=vWp.xz/3.;mk=.15;}
   else{L=6.;uv=vWp.xz/1.6;mk=.5;}
  }else if(abs(n.y)<=.45){
   uv=(abs(n.x)>abs(n.z)?vec2(vWp.z,vWp.y):vec2(vWp.x,vWp.y))/1.6;mk=.5;
   if(c.r>c.g*1.3&&c.r>c.b*1.4)L=2.;
   else if(snow){L=10.;mk=.4;}
   else if(gray){L=lum<.3?7.:(lum<.55?12.:4.);}
   else if(c.g>=c.r&&lum<.42&&sat>.12){L=13.;uv=vec2(vWp.x+vWp.z,vWp.y)/1.4;mk=.55;}
   else if(c.r>c.g*1.1&&lum<.42&&sat>.35){L=5.;uv*=.8;}
   else L=3.;
  }
  if(L>-.5){vec3 t=texture(uTx,vec3(uv,L)).rgb;int li=int(L+.5);vec3 tinted=c*clamp(t/uAvg[li],0.,2.4);diffuseColor.rgb=mix(tinted,t,mk*uMixK);}
 }
 #endif`)};
MAT.needsUpdate=true;
// cargar atlas y convertirlo en un arreglo de 8 capas
const im=new Image();im.onload=()=>{try{const N=128,cv=document.createElement('canvas');cv.width=N*8;cv.height=N*2;const x=cv.getContext('2d');x.drawImage(im,0,0);
 const data=new Uint8Array(N*N*4*16);
 for(let l=0;l<16;l++){const d=x.getImageData((l%8)*N,(l>>3)*N,N,N).data;data.set(d,l*N*N*4);let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const k=1/(N*N*255);U.uAvg.value[l].set(Math.max(.05,r*k),Math.max(.05,g*k),Math.max(.05,b*k))}
 const tx=new T.DataArrayTexture(data,N,N,16);tx.format=T.RGBAFormat;tx.type=T.UnsignedByteType;tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;tx.generateMipmaps=true;tx.needsUpdate=true;
 try{
  const tier=window.FB_ANDROID_GFX&&window.FB_ANDROID_GFX.tier?window.FB_ANDROID_GFX.tier():'medio';
  const cap={entrada:1,medio:2,alto:4}[tier]||2;
  tx.anisotropy=Math.min(cap,ren.capabilities.getMaxAnisotropy());
 }catch(e){}
 U.uTx.value=tx;ready=true;apply()}catch(e){console.error('texturas',e)}};
im.src='fotos/texturas.jpg';
const on=()=>ready&&S.opt.tex!==false&&!EDIT3D;
function apply(){U.uTexOn.value=0}
const rr=ren.render.bind(ren);let last=-1;ren.render=function(s,c){if(s===scene){const v=on()?1:0;if(v!==last){last=v;U.uTexOn.value=v}}return rr(s,c)};
window.TEX={U,on};
// opción en Gráficos
const op=options;options=function(){op.apply(this,arguments);if(optTab===0){const b=document.querySelector('#pcuerpo .cont');if(b){onoff(b,'Texturas realistas (ladrillo, pasto, madera)','tex');b.insertBefore(b.lastChild,b.firstChild)}}};
})();
