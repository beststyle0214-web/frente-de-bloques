// Coches del kit Kenney (CC0): sustituyen el modelo de varios vehículos terrestres usando su textura colormap.png
(function(){
const KIT={camion:'truck',cisterna:'garbage-truck',sanitario:'ambulance',lanzacohetes:'truck-flat',patrulla:'police'};
const DAT={};let tex=null;const MATS={};
const T=THREE;
function mat(tm){if(MATS[tm])return MATS[tm];const c=new T.Color(0xffffff).lerp(new T.Color(colors[tm]),.28);return MATS[tm]=new T.MeshLambertMaterial({map:tex,color:c})}
function load(){const im=new Image();im.onload=()=>{tex=new T.Texture(im);tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.flipY=false;tex.encoding=T.sRGBEncoding;tex.needsUpdate=true;
  for(const n of new Set(Object.values(KIT)))fetch('/modelos/coches/'+n+'.json').then(r=>r.json()).then(d=>{DAT[n]=d}).catch(()=>{})};im.src='/modelos/coches/colormap.png'}
function body(n,type,tm){const d=DAT[n];if(!d||!tex)return null;const t=VTYPES[type];
 let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(const p of d.parts)for(let i=0;i<p.p.length;i+=3)for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],p.p[i+k]);mx[k]=Math.max(mx[k],p.p[i+k])}
 const s=Math.min(t.len/(mx[2]-mn[2]),(t.w*1.12)/(mx[0]-mn[0])),g=new T.Group();
 for(const p of d.parts){const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(new Float32Array(p.p),3));ge.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.u),2));ge.setIndex(p.i);ge.computeVertexNormals();const m=new T.Mesh(ge,mat(tm));g.add(m)}
 g.scale.setScalar(s);g.rotation.y=Math.PI;g.position.set(0,-mn[1]*s,-(mx[2]+mn[2])/2*s*-1);
 const w=new T.Group();w.add(g);return w}
const o=vehicleModel;
vehicleModel=function(type,tm){const r=o.apply(this,arguments),n=KIT[type];if(!n)return r;try{const b=body(n,type,tm);if(!b)return r;
  const keep=r.turret;const old=r.g.children.slice();for(const c of old)if(c!==keep){r.g.remove(c);if(c.geometry)c.geometry.dispose()}
  r.g.add(b);if(keep&&type!=='patrulla')r.g.add(keep);if(type==='patrulla')r.turret=null}catch(e){}return r};
load();
})();
