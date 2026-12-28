// Decorado militar con modelos 3D (Steelfront, Military Post y Gas Station). Se registran en el catálogo ASSETS, así salen en "Crea tu mapa".
(function(){
const T=THREE;
const DEF={
 mg_nido:['Nido de ametralladora','def',4,2.5,4],
 caja_steel:['Caja de munición grande','arm',.52,.46,1.01],
 barracas:['Barracas 12x12','base',12,6.1,12],
 torre_vigia:['Torre de vigía militar','mp',3.4,6.05,3.4],
 puesto_avanzado:['Puesto avanzado','mp',5.98,8.11,9.95],
 garaje_militar:['Garaje militar','mp',10.3,4,9.27],
 valla_militar:['Valla militar','mp',4.06,2.52,1.4],
 barril_metal:['Barril metálico','mp',.54,.9,.54],
 caja_herramientas:['Caja de herramientas','mp',.47,.95,.88],
 farola_militar:['Farola militar','mp',1.06,2,1.06],
 transformador:['Transformador eléctrico','mp',5.72,3.75,2.51],
 deposito_combustible:['Depósito de combustible','mp',8.8,3.4,6.86],
 bidon_gas:['Bidón con boquilla','gas',.28,.88,.65],
 palets_grandes:['Montón de palés','gas',1.61,1.62,1.31],
 barrera_camino:['Barrera de carretera','gas',1,1.06,.72]};
const ICO={mg_nido:'🪖',caja_steel:'📦',barracas:'🏕️',torre_vigia:'🗼',puesto_avanzado:'🏚️',garaje_militar:'🏭',valla_militar:'🚧',barril_metal:'🛢️',caja_herramientas:'🧰',farola_militar:'💡',transformador:'⚡',deposito_combustible:'⛽',bidon_gas:'⛽',palets_grandes:'🪵',barrera_camino:'🚧'};
const TEX={},MAT={},DAT={};
function tex(k){if(TEX[k])return TEX[k];const im=new Image();const t=new T.Texture(im);t.flipY=false;let cap=2;try{const A=window.FB_ANDROID_GFX,tier=A&&A.tier?A.tier():'medio';cap=({entrada:1,medio:2,alto:4}[tier]||2);if(window.ren&&ren.capabilities)cap=Math.min(cap,ren.capabilities.getMaxAnisotropy())}catch(e){}t.anisotropy=cap;im.onload=()=>{t.needsUpdate=true};im.src='/modelos/decor/t_'+k+'.jpg';return TEX[k]=t}
function mat(k){return MAT[k]||(MAT[k]=new T.MeshLambertMaterial({map:tex(k)}))}
function get(key){if(!DAT[key])DAT[key]=fetch('/modelos/decor/'+key+'.json').then(r=>r.json()).then(d=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.u,2));g.setIndex(d.i);return g}).catch(()=>null);return DAT[key]}
window.DECOR_INIT=function(defAsset,hit){
 for(const[key,[label,tk,w,h,d]]of Object.entries(DEF)){
  defAsset(key,label,(x,z,r=0)=>{const g=new T.Group();g.position.set(x,0,z);if(r)g.rotation.y=Math.PI/2;scene.add(g);
   get(key).then(ge=>{if(!ge)return;const m=new T.Mesh(ge,mat(tk));g.add(m)});
   if(w>.3||d>.3)r?hit(x,z,d,h,w):hit(x,z,w,h,d)})}};

// --- Pack de Smokey (colores por vértice) ---
const SK={};let SKP=null;
window.SMK_LOAD=function(){return SKP||(SKP=fetch('/modelos/smokey.json').then(r=>r.json()).then(D=>{for(const k in D){const d=D[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(d.n,3));g.setAttribute('color',new T.Float32BufferAttribute(d.c,3));g.setIndex(d.i);g.computeBoundingBox();SK[k]=g}return SK}).catch(()=>SK))};
window.SMK=SK;window.SMK_LOAD();
window.SMK_MESH=function(k,s=1){const g=SK[k];if(!g)return null;const m=new T.Mesh(g.clone(),new T.MeshLambertMaterial({vertexColors:true}));if(s!==1)m.scale.setScalar(s);return m};
const SKDEF={sk_barril_exp:['Barril explosivo','barril_exp',.55,.95,.56,'💥'],sk_barril_rot:['Barril destruido','barril_rot',.59,.47,.6,'🛢️'],sk_gasolina:['Bidón de gasolina','gasolina',.23,.55,.53,'⛽'],sk_caja_l:['Caja de armas grande','caja_l',1.2,.21,.41,'🧰'],sk_caja_m:['Caja de armas mediana','caja_m',.9,.25,.48,'🧰'],sk_caja_s:['Caja de armas pequeña','caja_s',.55,.26,.44,'🧰'],sk_muni556:['Caja munición 5.56','muni556',.14,.14,.28,'🔶'],sk_muni9:['Caja munición 9mm','muni9',.12,.06,.26,'🔶'],sk_muni12:['Caja munición calibre 12','muni12',.22,.16,.26,'🔶'],sk_dinamita:['Dinamita','dinamita',.1,.26,.09,'🧨'],sk_mina:['Mina terrestre','mina',.32,.07,.32,'⚠️']};
const PREV=window.DECOR_INIT;
window.DECOR_INIT=function(defAsset,hit){PREV(defAsset,hit);
 for(const[key,[label,mk,w,h,d,ico]]of Object.entries(SKDEF)){
  defAsset(key,label,(x,z,r=0)=>{const g=new T.Group();g.position.set(x,0,z);if(r)g.rotation.y=Math.PI/2;scene.add(g);
   window.SMK_LOAD().then(()=>{const m=window.SMK_MESH(mk,mk.startsWith('muni')||mk==='dinamita'||mk==='mina'?1.6:1);if(m)g.add(m)});
   if(h>.3||w>.5||d>.5)r?hit(x,z,d,h,w):hit(x,z,w,h,d)});
  ICO[key]=ico}};
window.addEventListener('load',()=>{try{for(const k in ICO)if(typeof EICO!=='undefined')EICO[k]=ICO[k]}catch(e){}});
})();
