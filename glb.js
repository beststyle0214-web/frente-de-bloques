// Cargador de modelos 3D ligeros convertidos desde .glb (paracaídas, cofres, caja de suministros, mochilas, estructuras del mini royale...)
// Los modelos están en /modelos/glb/<nombre>/<nombre>.json (posiciones, normales, uv, índices + texturas jpg reducidas).
(function(){
const T=THREE,C={},TX={};
const LISTA=['paracaidas','airdrop','cofre','mochila1','mochila2','royale_mini','ropa','naturaleza','lancha','oasis'];
function textura(n,f){const k=n+'/'+f;if(TX[k])return TX[k];const im=new Image();const t=new T.Texture(im);t.flipY=false;let cap=2;try{const A=window.FB_ANDROID_GFX,tier=A&&A.tier?A.tier():'medio';cap=({entrada:1,medio:2,alto:4}[tier]||2);if(window.ren&&ren.capabilities)cap=Math.min(cap,ren.capabilities.getMaxAnisotropy())}catch(e){}t.anisotropy=cap;im.onload=()=>{t.needsUpdate=true};im.src='/modelos/glb/'+n+'/'+f;return TX[k]=t}
function construye(n,d){const mats=d.m.map(m=>{const o={color:new T.Color(m.c[0],m.c[1],m.c[2])};if(m.t){o.map=textura(n,m.t);o.color=new T.Color(1,1,1)}if(m.vc){o.vertexColors=true;o.color=new T.Color(1,1,1)}return new T.MeshLambertMaterial({...o,side:T.DoubleSide})});
 const geos=d.p.map(p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.v,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.n,3));if(p.u)g.setAttribute('uv',new T.Float32BufferAttribute(p.u,2));if(p.c)g.setAttribute('color',new T.Uint8BufferAttribute(p.c,3,true));g.setIndex(p.i);g.computeBoundingSphere();return g});
 C[n]={d,mats,geos}}
window.GLBM={
 listo:n=>!!C[n],
 // grupo con el modelo: h = altura deseada en metros (si no, escala 1); el pie queda en y=0 y centrado en x/z. only = nombres de partes a incluir
 // caja contenedora solo de las partes elegidas (para centrar bien un subconjunto del modelo)
 bbSub(n,o){const c=C[n];let b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];c.d.p.forEach((p,i)=>{if(o.only&&!o.only.some(k=>p.name.includes(k)))return;if(o.skip&&o.skip.some(k=>p.name.includes(k)))return;const g=c.geos[i];g.computeBoundingBox();const q=g.boundingBox;b=[Math.min(b[0],q.min.x),Math.min(b[1],q.min.y),Math.min(b[2],q.min.z),Math.max(b[3],q.max.x),Math.max(b[4],q.max.y),Math.max(b[5],q.max.z)]});return b},
 make(n,o={}){const c=C[n];if(!c)return null;const bb=(o.only||o.skip)?GLBM.bbSub(n,o):c.d.bb,hh=bb[4]-bb[1]||1,s=o.s||(o.h?o.h/hh:(o.w?o.w/((bb[3]-bb[0])||1):1)),g=new T.Group();
  c.d.p.forEach((p,i)=>{if(o.only&&!o.only.some(k=>p.name.includes(k)))return;if(o.skip&&o.skip.some(k=>p.name.includes(k)))return;const m=new T.Mesh(c.geos[i],c.mats[p.m]);g.add(m)});
  const w=new T.Group();w.add(g);g.scale.setScalar(s);g.position.set(-(bb[0]+bb[3])/2*s,-bb[1]*s,-(bb[2]+bb[5])/2*s);w.userData.glb=n;return w},
 // geometría suelta de una parte (para instancias): escalada a la altura h y con el pie en y=0 centrada
 geo(n,parte,h){const c=C[n];if(!c)return null;const i=c.d.p.findIndex(p=>p.name.includes(parte));if(i<0)return null;const g=c.geos[i].clone();g.computeBoundingBox();const b=g.boundingBox,s=h/((b.max.y-b.min.y)||1);g.translate(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);g.scale(s,s,s);return{g,mat:c.mats[c.d.p[i].m]}},
 bb:n=>C[n]&&C[n].d.bb,
 col:n=>C[n]&&C[n].d.col,
 partes:n=>C[n]?C[n].d.p.map(p=>p.name):[]
};

for(const n of LISTA)fetch('/modelos/glb/'+n+'/'+n+'.json').then(r=>r.json()).then(d=>construye(n,d)).catch(()=>{});
})();
