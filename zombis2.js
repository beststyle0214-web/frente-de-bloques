// ENTREGA 100 · Arreglo del modo Zombis: más zombis desde el inicio, oleadas de refuerzo y olfato (siempre te encuentran)
(function(){
const R=Math.random,isHostNow=()=>typeof isHost==='undefined'||isHost;
let tOla=0,tOlfato=0,ola=0;
// zombis vivos en la partida
const zs=()=>bots.filter(b=>isZ(b.t)&&!b.down);
// supervivientes (jugador, amigos y bots humanos) = objetivos
const vivos=()=>{const a=[];if(typeof hp!=='undefined'&&hp>0&&!down&&team===0)a.push(pos);for(const o of others.values())if(o.t===0&&!o.down)a.push(o.m.position);for(const b of bots)if(b.t===0&&!b.down)a.push(b.m.position);return a};
function nuevoZombi(){
 const b=addBot(0,[1,2,3,4,5,0][bots.length%6]);infectBot(b);
 // aparece lejos de los supervivientes (más de 30 m) para que llegue en oleada
 const vs=vivos();let mejor=null,md=-1;
 for(let i=0;i<8;i++){const p=spawn(1).clone();let d=1e9;for(const v of vs)d=Math.min(d,Math.hypot(p.x-v.x,p.z-v.z));if(d>md){md=d;mejor=p}}
 if(mejor)b.m.position.copy(mejor);
 return b}
function alertar(b){const vs=vivos();if(!vs.length)return;const p=b.m.position;let m=null,md=1e9;for(const v of vs){const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<md){md=d;m=v}}
 if(m){b.al=Math.max(b.al||0,12);b.tp={x:m.x,y:m.y,z:m.z}}}
const uv=updateVehicles;
updateVehicles=function(dt){uv.apply(this,arguments);
 try{if(mode!=='zombis'||!playing||!infected||!isHostNow()||(window.OLE&&OLE.on()))return;
  tOla-=dt;tOlfato-=dt;
  // olfato: cada 5 s la mitad de los zombis dormidos huelen al superviviente más cercano
  if(tOlfato<=0){tOlfato=5;for(const b of zs())if(!(b.al>0)&&R()<.5)alertar(b);huntT=0}
  // oleadas: cada 18 s llegan zombis nuevos (más cuanto más avanza), tope 22 vivos
  if(tOla<=0){tOla=18;ola++;const n=Math.min(1+(ola>>1),4),vivosZ=zs().length;
   for(let i=0;i<n&&vivosZ+i<22;i++){const b=nuevoZombi();alertar(b)}
   if(ola%3===1){say('¡Se acerca una horda!');}}
 }catch(e){}};
// al empezar el brote: tercio de los bots infectados + 6 zombis extra
const so=startOutbreak;
startOutbreak=function(){so.apply(this,arguments);try{tOla=10;tOlfato=2;ola=0;for(let i=0;i<6;i++){const b=nuevoZombi();alertar(b)}}catch(e){}};
})();
