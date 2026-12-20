// ENTREGA 91 — Puntos de aparición variados (decisión del usuario):
//  · Modos individuales (todos contra todos, francotiradores…): varios puntos repartidos por todo el mapa;
//    cada reaparición elige uno lejos de los enemigos y distinto a los últimos usados.
//  · Modos de equipos (Conquista, Colina, Bandera, Equipos): cada equipo sigue en su lado, pero con varios puntos en ese lado.
//  · Battle Royale y zombis siguen con su propio sistema.
(function(){
 const orig=spawn,MAXP=18;let cache=null,rec=[[],[]];
 const clave=()=>(CM?(CM.id||CM.name||'cm'):'isla')+'|'+(mode||'');
 // ¿punto válido? (suelo libre, en tierra firme, dentro del mapa)
 function bueno(x,z){if(Math.abs(x)>WH-6||Math.abs(z)>WH-6)return null;
  const y=CM?cmHeight(x,z):0;if(CM&&y<Math.max(.8,(CM.e&&typeof CM.e.wl==='number')?CM.e.wl+.8:0))return null;   // nunca en el agua ni en cuevas bajas
  try{if(!freeAt(x,z,y))return null}catch(e){return null}return y}
 // genera puntos separados entre sí; filtro opcional (lado del equipo)
 function genera(n,sep,filtro){const out=[];for(let k=0;k<1500&&out.length<n;k++){const x=(Math.random()-.5)*2*(WH-8),z=(Math.random()-.5)*2*(WH-8);
   if(filtro&&!filtro(x,z))continue;if(out.some(p=>Math.hypot(p[0]-x,p[1]-z)<sep))continue;const y=bueno(x,z);if(y===null)continue;out.push([x,z,y])}return out}
 const gente=()=>{const l=[];try{for(const b of bots)if(!b.down&&b.m)l.push(b.m.position);for(const o of others.values())if(o.m)l.push(o.m.position);if(playing)l.push(pos)}catch(e){}return l};
 function elige(pool,lado){if(!pool.length)return null;const g=gente(),ult=rec[lado]||(rec[lado]=[]);
  const sc=pool.map(p=>({p,d:g.length?Math.min(...g.map(q=>Math.hypot(q.x-p[0],q.z-p[1]))):99,r:ult.some(u=>u===p)?1:0}));
  // lejos de los demás y sin repetir los últimos 3 usados
  sc.sort((a,b)=>(a.r-b.r)||(b.d-a.d));const top=sc.slice(0,Math.max(2,Math.ceil(sc.length/3)));const c=top[(Math.random()*top.length)|0].p;
  ult.push(c);while(ult.length>3)ult.shift();return c}
 spawn=function(t){
  try{
   if(window.ROYALE&&ROYALE.isR&&ROYALE.isR())return orig.apply(this,arguments);
   if(mode==='zombis')return orig.apply(this,arguments);
   const k=clave();if(!cache||cache.k!==k){cache={k,solo:null,eq:[null,null]};rec=[[],[]]}
   if(CQ()){
     // equipos: el lado de cada equipo = mitad del mapa donde empiezan (según los puntos base o la zona norte/sur)
     const lado=t?1:0;if(!cache.eq[lado]){
      let cz=null;if(CM&&CM.sp){const l=CM.sp[t?'b':'a'];if(l&&l.length)cz=l.reduce((s,p)=>s+p[1],0)/l.length}
      const sg=cz===null?(lado?-1:1):(cz>=0?1:-1),lejos=CM?WH*.22:90;   // en la isla por defecto las bases están en z=±100
      const pts=genera(10,CM?9:12,(x,z)=>CM?z*sg>lejos*.0&&Math.abs(z)>WH*.12:(z*sg>86&&Math.abs(x)<34));
      // incluye los puntos originales del mapa si existen
      if(CM&&CM.sp&&CM.sp[t?'b':'a'])for(const p of CM.sp[t?'b':'a']){const y=bueno(p[0],p[1]);if(y!==null)pts.push([p[0],p[1],y])}
      cache.eq[lado]=pts}
     const c=elige(cache.eq[lado],lado);if(c)return new T.Vector3(c[0],c[2],c[1])
   }else{
     if(!cache.solo)cache.solo=genera(MAXP,Math.max(9,WH*.16));
     const c=elige(cache.solo,0);if(c)return new T.Vector3(c[0],c[2],c[1])}
  }catch(e){console.error('aparicion',e)}
  return orig.apply(this,arguments)}
})();
