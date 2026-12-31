// ENTREGA 199 - Materiales PBR (relieve + brillo + metal) en las armas y en lo que está cerca de ti.
// - Armas: material "estándar" con metal/rugosidad según el color de cada pieza, rayitas finas de relieve
//   y reflejo del cielo (entorno hecho con código, no pesa nada en la APK).
// - Mundo: los trozos del mapa que están cerca de la cámara cambian a material estándar con relieve y rugosidad
//   generados a partir de las 16 texturas libres que el juego ya tiene (textura.js). Los lejanos siguen igual.
// - Se apaga en Ajustes > Gráficos, y solo se apaga solo el mundo si el juego va lento (AILITE).
(function(){
if(typeof EDIT3D!=='undefined'&&EDIT3D)return;
if(!ren.capabilities.isWebGL2)return;
if(S.opt.pbr===undefined)S.opt.pbr=true;
const act=()=>S.opt.pbr!==false;
const UP={uPbr:{value:1}};               // 1 = PBR encendido en armas
// ---------- función común: inclina la normal según un cambio de altura (igual que el bump de three.js) ----------
const PERT=`vec3 pbrPerturb(vec3 sp,vec3 sn,vec2 dH,float fd){vec3 sx=dFdx(sp),sy=dFdy(sp),R1=cross(sy,sn),R2=cross(sn,sx);float det=dot(sx,R1)*fd;vec3 g=sign(det)*(dH.x*R1+dH.y*R2);return normalize(abs(det)*sn-g);}`;
// ---------- entorno de reflejos (cielo, sol y suelo), solo para materiales estándar ----------
function creaEntorno(){try{
 const pm=new T.PMREMGenerator(ren),sc=new T.Scene();
 const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
  vertexShader:'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 vP;void main(){vec3 d=normalize(vP);float y=d.y;vec3 cielo=mix(vec3(.8,.82,.86),vec3(.5,.58,.74),smoothstep(0.,.8,y));vec3 suelo=mix(vec3(.5,.44,.36),vec3(.2,.17,.14),smoothstep(0.,-.6,y));vec3 c=y>0.?cielo:suelo;float s=pow(max(dot(d,normalize(vec3(.55,.75,.38))),0.),220.);c+=vec3(1.,.92,.75)*s*5.;gl_FragColor=vec4(c,1.);}'});
 sc.add(new T.Mesh(new T.SphereGeometry(50,24,16),m));
 const rt=pm.fromScene(sc,.03);scene.environment=rt.texture;pm.dispose();
}catch(e){console.warn('pbr entorno',e)}}
// ---------- ARMAS ----------
const WMAT=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:.7});
WMAT.onBeforeCompile=sh=>{Object.assign(sh.uniforms,UP);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vOb;uniform float uPbr;
 ${PERT}
 float pbH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float pbN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(pbH(i),pbH(i+vec3(1,0,0)),f.x),mix(pbH(i+vec3(0,1,0)),pbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pbH(i+vec3(0,0,1)),pbH(i+vec3(1,0,1)),f.x),mix(pbH(i+vec3(0,1,1)),pbH(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
 .replace('#include <roughnessmap_fragment>',`
 float pbMx=max(max(vColor.r,vColor.g),vColor.b),pbMn=min(min(vColor.r,vColor.g),vColor.b),pbS=(pbMx-pbMn)/max(pbMx,.001),pbL=dot(vColor,vec3(.3,.59,.11));
 float pbMet=(1.-smoothstep(.18,.34,pbS))*(1.-smoothstep(.45,.75,pbL));   // gris oscuro = acero
 float pbG=pbN(vOb*210.);
 float roughnessFactor=mix(mix(1.,.62,uPbr),mix(1.,.34,uPbr),pbMet)+(pbG-.5)*.16*uPbr;`)
 .replace('#include <metalnessmap_fragment>',`
 float metalnessFactor=pbMet*.85*uPbr;
 #ifndef USE_ENVMAP
 metalnessFactor*=.3;
 #endif`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float hk=(pbN(vOb*260.)*.6+pbN(vOb*950.)*.4)*.0011*uPbr;normal=pbrPerturb(-vViewPosition,normal,vec2(dFdx(hk),dFdy(hk)),faceDirection);}`)};
WMAT.customProgramCacheKey=()=>'wpbr1';
// copia para las armas con camuflaje (three no copia el "onBeforeCompile")
window.WMAT=WMAT;
window.WCLONE=()=>{const c=WMAT.clone();c.onBeforeCompile=WMAT.onBeforeCompile;c.customProgramCacheKey=WMAT.customProgramCacheKey;return c};
// ---------- MUNDO CERCANO ----------
const BASE=[.95,.95,.85,.9,.85,.75,.8,.8,.88,1,.55,.85,.8,.85,.9,.95];   // rugosidad base por textura
const UW={uTxP:{value:null},uBump:{value:.055},uPbrNear:{value:16},uPbrFar:{value:42}};
const MATP=new T.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0,envMapIntensity:.25});
MATP.onBeforeCompile=sh=>{
 if(MAT.onBeforeCompile)MAT.onBeforeCompile(sh);      // mismo atlas de color y mismas reglas que el material normal del mundo
 Object.assign(sh.uniforms,UW);
 let f=sh.fragmentShader;
 f=f.replace('#include <common>',`#include <common>
 uniform highp sampler2DArray uTxP;uniform float uBump,uPbrNear,uPbrFar;float pbrL=-1.;vec2 pbrUV=vec2(0.);
 ${PERT}`)
 .replace('if(L>-.5){vec3 t=','if(L>-.5){pbrL=L;pbrUV=uv;vec3 t=')
 .replace('#include <roughnessmap_fragment>',`float roughnessFactor=roughness;
 if(pbrL>-.5){float fd=1.-smoothstep(uPbrNear,uPbrFar,length(vViewPosition));roughnessFactor=mix(1.,texture(uTxP,vec3(pbrUV,pbrL)).g,fd);}`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if(pbrL>-.5){float fd=1.-smoothstep(uPbrNear,uPbrFar,length(vViewPosition));vec2 dx=dFdx(pbrUV),dy=dFdy(pbrUV);
  float h0=texture(uTxP,vec3(pbrUV,pbrL)).r,hx=texture(uTxP,vec3(pbrUV+dx,pbrL)).r,hy=texture(uTxP,vec3(pbrUV+dy,pbrL)).r;
  normal=pbrPerturb(-vViewPosition,normal,vec2(hx-h0,hy-h0)*uBump*fd,faceDirection);}`);
 sh.fragmentShader=f};
MATP.customProgramCacheKey=()=>'mpbr1';
// relieve (R) y rugosidad (G) sacados del color de cada textura: lo oscuro se hunde, lo claro sobresale
function blur(src,dst,r,N){const tmp=new Float32Array(N*N),k=1/(2*r+1);
 for(let y=0;y<N;y++){const o=y*N;let s=0;for(let x=-r;x<=r;x++)s+=src[o+((x+N)%N)];for(let x=0;x<N;x++){tmp[o+x]=s*k;s+=src[o+((x+r+1)%N)]-src[o+((x-r+N)%N)]}}
 for(let x=0;x<N;x++){let s=0;for(let y=-r;y<=r;y++)s+=tmp[((y+N)%N)*N+x];for(let y=0;y<N;y++){dst[y*N+x]=s*k;s+=tmp[((y+r+1)%N)*N+x]-tmp[((y-r+N)%N)*N+x]}}}
function generaMapas(tx){const N=tx.image.width,D=tx.image.depth,src=tx.image.data,out=new Uint8Array(N*N*4*D),lum=new Float32Array(N*N),a=new Float32Array(N*N),b=new Float32Array(N*N);
 for(let l=0;l<D;l++){const o=l*N*N*4;
  for(let i=0;i<N*N;i++)lum[i]=(src[o+i*4]*.3+src[o+i*4+1]*.59+src[o+i*4+2]*.11)/255;
  blur(lum,a,1,N);blur(lum,b,12,N);
  for(let i=0;i<N*N;i++){let h=.5+(a[i]-b[i])*2.6+(a[i]-.45)*.5;h=h<0?0:h>1?1:h;let r=(BASE[l]||.9)-(h-.5)*.35;r=r<.3?.3:r>1?1:r;
   out[o+i*4]=h*255;out[o+i*4+1]=r*255;out[o+i*4+2]=0;out[o+i*4+3]=255}}
 const t=new T.DataArrayTexture(out,N,N,D);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 try{t.anisotropy=Math.min(4,ren.capabilities.getMaxAnisotropy())}catch(e){}
 return t}
let listoMundo=false;
const esp=setInterval(()=>{try{if(window.TEX&&TEX.U.uTx.value){clearInterval(esp);UW.uTxP.value=generaMapas(TEX.U.uTx.value);listoMundo=true}}catch(e){clearInterval(esp);console.warn('pbr mapas',e)}},400);

// ---------- SOLDADOS, VEHÍCULOS Y OBJETOS CERCANOS ----------
// Los materiales simples (Lambert) de las mallas que están cerca cambian a su versión PBR y vuelven al alejarse.
// La versión PBR comparte el mismo Color que la original: si el juego cambia el color (destellos, tintes), se ve igual.
const NOISE=`float pbH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float pbN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(pbH(i),pbH(i+vec3(1,0,0)),f.x),mix(pbH(i+vec3(0,1,0)),pbH(i+vec3(1,1,0)),f.x),f.y),mix(mix(pbH(i+vec3(0,0,1)),pbH(i+vec3(1,0,1)),f.x),mix(pbH(i+vec3(0,1,1)),pbH(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const CAT={sol:{r:.82,m:.1,e:.3,b:.0007},veh:{r:.42,m:.38,e:.6,b:.0006},obj:{r:.75,m:.2,e:.35,b:.0008}};
const fl=v=>(+v).toFixed(3);
function hookG(c){return sh=>{Object.assign(sh.uniforms,UP);
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>','#include <begin_vertex>\nvOb=position*length(modelMatrix[0].xyz);');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vOb;uniform float uPbr;\n${PERT}\n${NOISE}`)
 .replace('#include <roughnessmap_fragment>',`float gL=dot(diffuseColor.rgb,vec3(.3,.59,.11)),gM=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b),gS=(gM-min(min(diffuseColor.r,diffuseColor.g),diffuseColor.b))/max(gM,.001);
 float gMet=(1.-smoothstep(.18,.34,gS))*(1.-smoothstep(.45,.75,gL));
 float roughnessFactor=mix(1.,${fl(c.r)},uPbr)-gMet*.16*uPbr+(pbN(vOb*150.)-.5)*.14*uPbr;`)
 .replace('#include <metalnessmap_fragment>',`float metalnessFactor=gMet*${fl(c.m)}*uPbr;`)
 .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 {float hk=(pbN(vOb*180.)*.6+pbN(vOb*700.)*.4)*${fl(c.b)}*uPbr;normal=pbrPerturb(-vViewPosition,normal,vec2(dFdx(hk),dFdy(hk)),faceDirection);}`)}}
const SMAP=new WeakMap();
function versionPbr(l,cat){let e=SMAP.get(l);if(!e)SMAP.set(l,e={});if(e[cat])return e[cat];const c=CAT[cat];
 const s=new T.MeshStandardMaterial({map:l.map||null,vertexColors:!!l.vertexColors,side:l.side,flatShading:!!l.flatShading,alphaTest:l.alphaTest||0,roughness:1,metalness:0,envMapIntensity:c.e});
 s.color=l.color;if(l.emissive){s.emissive=l.emissive;s.emissiveIntensity=l.emissiveIntensity}
 s.onBeforeCompile=hookG(c);s.customProgramCacheKey=()=>'gpbr_'+cat;return e[cat]=s}
const R_G_ON=28,R_G_OFF=34,V3=new T.Vector3();let cands=[];
function categoria(m){if(m.isSkinnedMesh)return'sol';for(let o=m,i=0;o&&i<5;o=o.parent,i++)if(o.userData&&o.userData.veh)return'veh';return'obj'}
function recogeG(){const r=[];scene.traverse(m=>{if(!m.isMesh||m.userData.noPbr)return;const l=m.material;if(!l||Array.isArray(l))return;
  if(m.userData._lamb){r.push(m);return}
  if(l.type!=='MeshLambertMaterial'||l===MAT||l.transparent||l.opacity<1||(l.map&&(l.map.isVideoTexture||l.map.isCanvasTexture)))return;r.push(m)});cands=r}
function vueltaG(){const si=act()&&!window.AILITE&&window.PBR.mundo!==false;let n=0;
 for(const m of cands){const orig=m.userData._lamb;
  if(orig&&m.material.type!=='MeshStandardMaterial'){m.userData._lamb=null;continue}      // otro código le puso un material nuevo
  if(!orig&&!si)continue;
  m.getWorldPosition(V3);const d=V3.distanceTo(cam.position);
  if(!orig){if(d<R_G_ON&&n<6){const l=m.material;if(l.type!=='MeshLambertMaterial'||l.transparent||l.opacity<1)continue;m.userData._lamb=l;m.material=versionPbr(l,categoria(m));n++}}
  else if(!si||d>R_G_OFF||orig.transparent||orig.opacity<1){m.material=orig;m.userData._lamb=null}}}
// ---------- cambio de material por cercanía ----------
const R_ON=44,R_OFF=50;let n0=-1,trozos=[],cont=0;
function recoge(){trozos=scene.children.filter(m=>m.isMesh&&(m.material===MAT||m.material===MATP)&&m.geometry&&m.geometry.attributes.tx&&m.geometry.attributes.color);n0=scene.children.length}
function vuelta(){
 if(scene.children.length!==n0)recoge();
 const p=cam.position,si=act()&&listoMundo&&window.TEX&&TEX.on()&&!window.AILITE&&window.PBR.mundo!==false;
 for(const m of trozos){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const c=g.boundingSphere.center,d=Math.hypot(c.x+m.position.x-p.x,c.y+m.position.y-p.y,c.z+m.position.z-p.z)-g.boundingSphere.radius;
  if(si&&d<R_ON){if(m.material!==MATP)m.material=MATP}else if(m.material===MATP&&(!si||d>R_OFF))m.material=MAT}}
const rr=ren.render.bind(ren);ren.render=function(s,c){if(s===scene){cont++;if(cont%15===0){try{vuelta()}catch(e){}try{if(cont%90===0||!cands.length)recogeG();vueltaG()}catch(e){}}}return rr(s,c)};
// las sombras se encienden/apagan por material: que también cuente el material cercano
const sh0=shadows;shadows=function(on){const r=sh0.apply(this,arguments);MATP.needsUpdate=true;for(const m of trozos)m.castShadow=m.receiveShadow=on;return r};
window.PBR={WMAT,MATP,UP,UW,mundo:true,vuelta,activos:()=>trozos.filter(m=>m.material===MATP).length,cercanos:()=>cands.filter(m=>m.userData._lamb).length,candidatos:()=>cands.length};
// entorno: un momento después de cargar, para no frenar el arranque
setTimeout(creaEntorno,1500);
// opción en Gráficos
const op=options;options=function(){op.apply(this,arguments);if(optTab===0){const b=document.querySelector('#pcuerpo .cont');if(b){onoff(b,'Materiales PBR (brillo y relieve en armas y cerca)','pbr');b.insertBefore(b.lastChild,b.firstChild)}}};
// al apagar/encender, las armas lo notan al instante
setInterval(()=>{UP.uPbr.value=act()?1:0;if(scene.environment)WMAT.envMapIntensity=act()?.7:0},500);
})();
