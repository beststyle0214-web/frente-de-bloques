// Vehículos militares de Steelfront (tanque, helicóptero, todoterreno con torreta MG)
(function(){
const T=THREE,D={},IM={},TX={};
const NAMES=['SM_Veh_Tank_Medium_02','SM_Air_Heli_Scout_01','SM_Veh_Utility_4x4_01','SM_Wep_RWS_MG_01'];
const ATLAS={tank:['armour','armour_mask'],light:['light','light_mask'],heli:['heli','heli_mask']};
for(const n of NAMES)fetch('/modelos/militar/'+n+'.json').then(r=>r.json()).then(d=>{D[n]=d}).catch(()=>{});
for(const[k,[a,m]]of Object.entries(ATLAS)){const A=new Image(),M=new Image();let c=0;const go=()=>{if(++c<2)return;IM[k]=[A,M]};A.onload=M.onload=go;A.src='/modelos/militar/'+a+'.png';M.src='/modelos/militar/'+m+'.png'}
function tex(k,tm){const key=k+tm;if(TX[key])return TX[key];const im=IM[k];if(!im)return null;
 const [A,M]=im,w=A.width,h=A.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.drawImage(A,0,0);
 const a=x.getImageData(0,0,w,h),cm=document.createElement('canvas');cm.width=w;cm.height=h;const xm=cm.getContext('2d');xm.drawImage(M,0,0);const m=xm.getImageData(0,0,w,h).data;
 const col=tm===1?[201,70,47]:[52,104,200],d=a.data;
 for(let i=0;i<d.length;i+=4){const v=m[i]/255;if(v>.1){const s=.55+.45*(d[i]+d[i+1]+d[i+2])/765;d[i]=d[i]*(1-v)+col[0]*s*v;d[i+1]=d[i+1]*(1-v)+col[1]*s*v;d[i+2]=d[i+2]*(1-v)+col[2]*s*v}}
 x.putImageData(a,0,0);const t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2;return TX[key]=t}
function mesh(p,atlas,tm){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(p.u,2));g.setIndex(p.i);
 const mat=p.g?new T.MeshLambertMaterial({color:0x8fb8cc,transparent:true,opacity:.55}):new T.MeshLambertMaterial({map:tex(atlas,tm)});return new T.Mesh(g,mat)}
const has=(p,n)=>p.n===n||p.chain.includes(n);
function place(list,atlas,tm,pivot){const g=new T.Group();for(const p of list){const m=mesh(p,atlas,tm);m.position.set(p.o[0]-pivot[0],p.o[1]-pivot[1],p.o[2]-pivot[2]);g.add(m)}return g}
function ready(atlas,...n){return IM[atlas]&&n.every(x=>D[x])}
function bounds(p0){let mn=1e9,mx=-1e9;const P=p0.p;for(let i=2;i<P.length;i+=3){mn=Math.min(mn,P[i]+p0.o[2]);mx=Math.max(mx,P[i]+p0.o[2])}return mx-mn}
function tank(tm,t){const parts=D.SM_Veh_Tank_Medium_02.parts,root=parts.find(p=>!p.chain.length),s=t.len/bounds(root)*1.0;
 const tur=parts.find(p=>p.n==='Turret'),body=parts.filter(p=>!has(p,'Turret')),top=parts.filter(p=>has(p,'Turret'));
 const g=new T.Group();g.add(place(body,'tank',tm,[0,0,0]));const tg=place(top,'tank',tm,tur.o);tg.position.set(...tur.o);g.add(tg);g.scale.setScalar(s);
 const w=new T.Group();w.add(g);return{root:w,turret:tg,tp:tur.o.map(x=>x*s)}}
function jeep(tm,t){const parts=D.SM_Veh_Utility_4x4_01.parts,root=parts.find(p=>!p.chain.length);let mn=1e9,mx=-1e9;for(const p of parts){for(let i=2;i<p.p.length;i+=3){mn=Math.min(mn,p.p[i]+p.o[2]);mx=Math.max(mx,p.p[i]+p.o[2])}}
 const s=t.len/(mx-mn),g=place(parts.filter(p=>!/Hatch/.test(p.n)||true),'light',tm,[0,0,0]);g.scale.setScalar(s);
 const rp=D.SM_Wep_RWS_MG_01.parts,gun=place(rp,'tank',tm,[0,0,0]);gun.scale.setScalar(s*1.15);gun.position.set(0,1.93*s,.42*s);
 const w=new T.Group();w.add(g);w.add(gun);return{root:w,turret:gun}}
function heli(tm,t){const parts=D.SM_Air_Heli_Scout_01.parts,rm=parts.find(p=>p.n==='Rotor_Main'),rt=parts.find(p=>p.n==='Rotor_Tail'),rest=parts.filter(p=>p!==rm&&p!==rt);let mn=1e9,mx=-1e9;for(const p of rest){for(let i=2;i<p.p.length;i+=3){mn=Math.min(mn,p.p[i]+p.o[2]);mx=Math.max(mx,p.p[i]+p.o[2])}}
 const s=t.len/(mx-mn),g=new T.Group();g.add(place(rest,'heli',tm,[0,0,0]));
 const ro=place([rm],'heli',tm,rm.o);ro.position.set(...rm.o);g.add(ro);const ta=place([rt],'heli',tm,rt.o);ta.position.set(...rt.o);g.add(ta);g.scale.setScalar(s);const w=new T.Group();w.add(g);return{root:w,rotor:ro,tail:ta}}
const o=vehicleModel;
vehicleModel=function(type,tm){const r=o.apply(this,arguments);try{const t=VTYPES[type];let b=null;
  if(type==='tanque'&&ready('tank','SM_Veh_Tank_Medium_02'))b=tank(tm,t);
  else if((type==='jeep'||type==='humvee')&&ready('light','SM_Veh_Utility_4x4_01','SM_Wep_RWS_MG_01')&&IM.tank)b=jeep(tm,t);
  else if(type==='heli'&&ready('heli','SM_Air_Heli_Scout_01'))b=heli(tm,t);
  if(!b)return r;
  for(const c of r.g.children.slice()){r.g.remove(c);if(c.geometry)c.geometry.dispose()}
  r.g.add(b.root);
  if(type==='tanque'){r.turret=b.turret;}
  else if(type==='jeep'||type==='humvee')r.turret=b.turret;
  else if(type==='heli'){r.rotor=b.rotor;r.tail=b.tail}
 }catch(e){console.error(e)}return r};
})();
