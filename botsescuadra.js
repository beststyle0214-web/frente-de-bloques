// ENTREGA 114: escuadras de bots con líder. Cada equipo se divide en grupos de hasta 4: el líder va a los objetivos
// y los demás lo siguen en formación; si el líder cae, otro toma el mando. Las órdenes del jugador mandan sobre esto.
(function(){
 const SQ=[];let tk=1,nid=1;const MAX=4;
 const activo=()=>isHost!==false&&playing&&phase==='juego'&&mode!=='zombis'&&!(typeof DM==='function'&&DM());
 const vivo=b=>b&&!b.down&&bots.includes(b);
 const libre=b=>!b.down&&!b.veh&&!b.lad&&!isZ(b.t)&&(!b.ord||b.ord.escuadra);
 function marca(b,si){let m=b.m.userData.lidm;
  if(!m&&si){m=new T.Mesh(new T.OctahedronGeometry(.14),new T.MeshBasicMaterial({color:0xffd040}));m.position.y=2.35;b.m.add(m);b.m.userData.lidm=m}
  if(m)m.visible=!!si&&b.t===team}
 function quita(b){for(const s of SQ){const i=s.m.indexOf(b.id);if(i>=0){s.m.splice(i,1);if(s.l===b.id)s.l=null}}if(b.ord&&b.ord.escuadra)b.ord=null}
 function tick(){
  const porId=id=>bots.find(b=>b.id===id);
  for(const s of SQ){s.m=s.m.filter(id=>{const b=porId(id);return vivo(b)&&(!b.ord||b.ord.escuadra)&&!b.veh&&!b.lad});if(!s.m.includes(s.l))s.l=null}
  for(let i=SQ.length-1;i>=0;i--)if(SQ[i].m.length===0)SQ.splice(i,1);
  // reparte a los bots libres
  for(const b of bots){if(!libre(b)||SQ.some(s=>s.m.includes(b.id)))continue;const p=b.m.position;
   let s=SQ.filter(s=>s.t===b.t&&s.m.length<MAX).map(s=>({s,d:(()=>{const l=porId(s.l||s.m[0]);return l?Math.hypot(l.m.position.x-p.x,l.m.position.z-p.z):1e9})()})).filter(o=>o.d<30).sort((a,c)=>a.d-c.d)[0];
   if(s)s=s.s;else{s={id:nid++,t:b.t,m:[],l:null,F:null,tF:0};SQ.push(s)}s.m.push(b.id)}
  // líder y órdenes de seguir
  for(const s of SQ){
   if(!s.l){const nl=porId(s.m[0]);if(nl){s.l=nl.id;if(s.prev!==undefined&&nl.t===team&&window.botSay)try{botSay(nl,'raw','¡Yo tomo el mando!')}catch(e){}}}
   s.prev=s.l;
   s.m.forEach((id,i)=>{const b=porId(id);if(!b)return;
    if(id===s.l){if(b.ord&&b.ord.escuadra)b.ord=null;marca(b,true)}
    else{marca(b,false);b.ord={escuadra:1,sq:s,i}}})}
  for(const b of bots)if(!SQ.some(s=>s.l===b.id))marca(b,false)}
 const os0=window.ordStep;
 window.ordStep=function(b,dt){const o=b.ord;if(!(o&&o.escuadra))return os0?os0(b,dt):-1;
  const s=o.sq,l=bots.find(x=>x.id===s.l);if(!l||l.down||l===b)return -1;
  const p=b.m.position,q=l.m.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
  if(d>5){
   const now=performance.now();
   try{if((!s.F||now-s.tF>1500)&&nav&&typeof bfsBudget!=='undefined'&&bfsBudget>=1){bfsBudget--;s.F=field([{x:q.x,y:q.y,z:q.z}]);s.tF=now}}catch(e){}
   if(s.F&&follow(b,s.F,d>16?6:4.4,dt))return 0;
   if(Math.abs(q.y-p.y)<2){sidestep(b,dx/d*4.4,dz/d*4.4,dt);b.m.rotation.y=Math.atan2(-dx,-dz);return 0}
   return -1}
  // formación: cada uno vigila un lado distinto alrededor del líder
  b.m.rotation.y=Math.PI+(o.i||1)*1.9+Math.sin(performance.now()/1900+(+b.id.slice(1)))*.4;return 0};
 let last=performance.now();
 setInterval(()=>{const n=performance.now(),dt=(n-last)/1000;last=n;if(!activo()){if(SQ.length){SQ.length=0;for(const b of bots){marca(b,false);if(b.ord&&b.ord.escuadra)b.ord=null}}return}
  tk-=dt;if(tk<=0){tk=2.5;try{tick()}catch(e){}}},250);
 window.ESCUADRAS={SQ,tick};
})();
