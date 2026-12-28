// ENTREGA 139 — UNIR OBJETOS ESTÁTICOS (más FPS en teléfonos). Medido en un móvil Mali-G57: el límite era el PROCESADOR (78 % de cada imagen),
// sobre todo por los ~140–500 "dibujos" por imagen y ~5600 objetos sueltos (árboles, rocas, vallas, cajas...). Aquí, UNA vez al empezar la primera partida:
//  1) se buscan los objetos que NO se mueven ni se rompen (se comprueba comparando su posición 2 s después) y no son de la lista de cosas especiales
//     (muros destruibles, puertas, ventanas, tienda de la mansión, soldados, vehículos, arma en mano…)
//  2) se unen por zonas de 36 m y por tipo de material en pocas mallas grandes con el color en cada vértice (igual de bonito, muchos menos dibujos).
// Se puede desactivar en Ajustes → Gráficos → "Unir objetos del mapa". Se aplica al abrir el juego de nuevo.
(function(){
 let hecho=false;const CELDA=36;
 const esMat=m=>m&&m.type==='MeshLambertMaterial'&&!m.map&&!m.transparent&&m.opacity===1&&!m.vertexColors&&!m.alphaMap&&!m.emissiveMap&&m.material!==MAT;
 const esTex=m=>m&&m.type==='MeshLambertMaterial'&&!!m.map&&!m.transparent&&m.opacity===1&&!m.vertexColors&&!m.alphaMap&&!m.emissiveMap&&m!==MAT;   // con textura: se une conservando su material (los de un mismo material van juntos)
 function refs(){const R=new Set();const add=o=>{if(o&&o.isObject3D)R.add(o)};
  const sc=(v,d)=>{if(!v||d>7)return;if(v.isObject3D){R.add(v);return}if(Array.isArray(v)){for(const x of v)sc(x,d+1);return}if(typeof v==='object'&&!(v instanceof Float32Array)){for(const k in v){try{const x=v[k];if(x&&typeof x==='object')sc(x,d+1)}catch(e){}}}};
  try{for(const w of walls)sc(w,0)}catch(e){}try{for(const o of solid.values())sc(o,0)}catch(e){}try{for(const d of doors)sc(d,0)}catch(e){}
  try{if(window.MANSION)sc(window.MANSION,0)}catch(e){}try{for(const v of vehs){add(v.g)}}catch(e){}try{for(const b of bots)add(b.m);for(const o of others.values())add(o.m)}catch(e){}
  try{add(cam);add(gunMesh);add(view)}catch(e){}return R}
 function candidatos(){const R=refs(),out=[];scene.updateMatrixWorld(true);
  const rec=(o,bloq)=>{if(!o.visible)return;if(R.has(o))bloq=true;
   if(!bloq&&o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&(esMat(o.material)||(esTex(o.material)&&o.geometry.attributes.uv))&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.normal&&!o.geometry.attributes.color&&!o.geometry.morphAttributes.position&&!Object.keys(o.userData).length){out.push(o)}
   for(const c of o.children)rec(c,bloq)};
  rec(scene,false);return out}
 function une(lista){const grupos=new Map();
  for(const m of lista){const bs=m.geometry.boundingSphere||(m.geometry.computeBoundingSphere(),m.geometry.boundingSphere),c=bs.center.clone().applyMatrix4(m.matrixWorld);
   const tex=!!m.material.map,k=(tex?'T'+m.material.uuid:'C'+m.material.side)+'|'+(m.material.flatShading?1:0)+'|'+Math.floor(c.x/CELDA)+','+Math.floor(c.z/CELDA);let g=grupos.get(k);if(!g)grupos.set(k,g=[]);g.push(m)}
  let nuevos=0;const mat={};
  for(const [k,ms] of grupos){if(ms.length<2)continue;const tex=k[0]==='T',side=tex?0:+k.split('|')[0].slice(1),flat=k.split('|')[1]==='1';
   let total=0;const geos=ms.map(m=>{const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry;total+=g.attributes.position.count;return g});
   const P=new Float32Array(total*3),N=new Float32Array(total*3),C=tex?null:new Float32Array(total*3),UV=tex?new Float32Array(total*2):null,v=new T.Vector3(),nm=new T.Matrix3();let at=0;
   ms.forEach((m,i)=>{const g=geos[i],p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,col=m.material.color;nm.getNormalMatrix(m.matrixWorld);
    for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld);P[(at+j)*3]=v.x;P[(at+j)*3+1]=v.y;P[(at+j)*3+2]=v.z;
     v.fromBufferAttribute(n,j).applyMatrix3(nm).normalize();N[(at+j)*3]=v.x;N[(at+j)*3+1]=v.y;N[(at+j)*3+2]=v.z;if(tex){UV[(at+j)*2]=uv.getX(j);UV[(at+j)*2+1]=uv.getY(j)}else{C[(at+j)*3]=col.r;C[(at+j)*3+1]=col.g;C[(at+j)*3+2]=col.b}}
    at+=p.count;if(g!==m.geometry)g.dispose()});
   const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));if(tex)G.setAttribute('uv',new T.BufferAttribute(UV,2));else G.setAttribute('color',new T.BufferAttribute(C,3));G.computeBoundingSphere();
   const key=side+'|'+flat;if(!tex&&!mat[key])mat[key]=new T.MeshLambertMaterial({vertexColors:true,side,flatShading:flat});
   const nuevo=new T.Mesh(G,tex?ms[0].material:mat[key]);nuevo.matrixAutoUpdate=false;nuevo.userData.unido=ms.length;scene.add(nuevo);nuevos++;
   for(const m of ms){let p=m.parent;m.removeFromParent();while(p&&p!==scene&&!p.children.length){const q=p.parent;p.removeFromParent();p=q}}}
  return nuevos}
 function ejecuta(){if(hecho)return;hecho=true;
  try{if(S.opt.noUnir)return;if(typeof MAT==='undefined')return;
   try{scene.traverse(o=>{if(o.isMesh&&o.parent===scene&&o.material&&o.material.visible===false&&!Object.keys(o.userData).length){o.updateMatrix();o.matrixAutoUpdate=false}})}catch(e){}
   const A=candidatos();if(A.length<20)return;
   const m0=A.map(m=>m.matrixWorld.elements.slice());
   setTimeout(()=>{try{scene.updateMatrixWorld(true);
     const fijos=A.filter((m,i)=>{if(!m.parent&&m!==scene)return false;const e=m.matrixWorld.elements,a=m0[i];for(let j=0;j<16;j++)if(Math.abs(e[j]-a[j])>1e-5)return false;return m.visible});
     const antes=ren.info.render.calls,t0=performance.now(),n=une(fijos);window.UNIR={candidatos:A.length,fijos:fijos.length,mallasNuevas:n,ms:Math.round(performance.now()-t0),callsAntes:antes};
     try{console.log('[unir] '+fijos.length+' objetos -> '+n+' mallas ('+window.UNIR.ms+' ms)')}catch(e){}
    }catch(e){console.error('unir',e)}},2500)}catch(e){console.error('unir',e)}}
 window.UNIR_AHORA=()=>{hecho=false;ejecuta()};   // para pruebas
 const nm0=newMatch;newMatch=function(){const r=nm0.apply(this,arguments);if(!hecho)setTimeout(ejecuta,2500);return r};
})();
