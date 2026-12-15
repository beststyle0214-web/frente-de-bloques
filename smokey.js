// Pack de Smokey: granadas, minas y armas cuerpo a cuerpo con modelos 3D
(function(){
const T=THREE;
const NM={frag:['granada',1],impacto:['incend',1],proximidad:['mina2',1],flash:['flash',1],c4:['dinamita',1.5],mina:['mina',1.3],bomba:['mina',1.3]};
function skin(m,key,s){const g=window.SMK&&window.SMK[key];if(!g)return false;const ge=g.clone();ge.computeBoundingBox();const b=ge.boundingBox;ge.translate(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2);
 m.geometry.dispose();m.material.dispose();m.geometry=ge;m.material=new T.MeshLambertMaterial({vertexColors:true});m.scale.setScalar(s);return true}
const oT=throwG;
throwG=function(g){const n=flying.length;oT.apply(this,arguments);if(flying.length>n){const f=flying[flying.length-1],e=NM[f.type];if(e&&f.m&&f.m.isMesh)try{skin(f.m,e[0],e[1])}catch(_){}}};
const oP=plant;
plant=function(d){oP.apply(this,arguments);const D=devices.get(d[4]);if(!D||D.skinned)return;const e=NM[D.type];if(!e||!window.SMK||!window.SMK[e[0]])return;D.skinned=1;
 for(const c of[...D.m.children])if(c!==D.led){D.m.remove(c);c.geometry.dispose();c.material.dispose()}
 const mm=window.SMK_MESH(e[0],e[1]*(D.type==='c4'?1:1.25));if(!mm)return;mm.geometry.computeBoundingBox();D.m.add(mm);const h=mm.geometry.boundingBox.max.y*mm.scale.y;D.led.position.set(.07,h+.03,0);D.led.scale.setScalar(.6)};
// cuerpo a cuerpo: 0 cuchillo, 1 machete->espada, 2 hacha, 3 llave->palanca
const MK=['cuchillo','espada','hacha','palanca'],POS=[[0,-.055,.09],[0,-.055,.1],[0,-.07,.1],[0,-.06,.1]];
const oM=meleeModel;
meleeModel=function(i,hands){const k=MK[i];if(!k||!window.SMK||!window.SMK[k])return oM.apply(this,arguments);
 const gr=new T.Group();
 if(hands){const L=[];arm(L,[.002,-.07,.11],[.2,-.3,.42],false);gr.add(merged(L))}
 const w=window.SMK_MESH(k);w.position.set(...POS[i]);gr.add(w);
 gr.userData={muzzle:-.3,sight:.1};return gr};
window.SMK_LOAD();
})();
