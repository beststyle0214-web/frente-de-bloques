// ENTREGA 133 — MINIMAPA MÁS CLARO (se dibuja encima del original de modos.js, sin cambiar sus datos):
//  · cono de visión (hacia dónde miras) y anillos de distancia suaves
//  · compañeros caídos (a los que puedes revivir) con una cruz blanca "+"
//  · los vehículos amigos con una flecha de hacia dónde apuntan; los de otros equipos no se muestran
{const od=drawMap;drawMap=function(){const r=od.apply(this,arguments);try{
 const c=mini.getContext('2d');c.save();c.beginPath();c.arc(110,110,108,0,7);c.clip();
 // anillos de distancia (14 m y 28 m aprox.)
 c.strokeStyle='#ffffff30';c.lineWidth=1;[1/3,2/3].forEach(k=>{c.beginPath();c.arc(110,110,108*k,0,7);c.stroke()});
 // cono de visión
 const fv=(S.opt.fov||75)*Math.PI/180/2+.1,g=c.createRadialGradient(110,110,0,110,110,104);g.addColorStop(0,'#ffe23c66');g.addColorStop(1,'#ffe23c00');
 c.fillStyle=g;c.beginPath();c.moveTo(110,110);c.arc(110,110,104,-Math.PI/2-fv,-Math.PI/2+fv);c.closePath();c.fill();
 // caídos amigos
 const ally=(a)=>!enemy(team,id,a.t,a.id);
 for(const o of[...bots,...others.values()]){if(!o.down||!ally(o))continue;const[x,y]=mapPoint(o.m.position.x,0,o.m.position.z);if(Math.hypot(x-110,y-110)>100)continue;
  c.fillStyle='#fff';c.strokeStyle='#d02020';c.lineWidth=2;c.fillRect(x-2.5,y-7,5,14);c.fillRect(x-7,y-2.5,14,5);c.strokeRect(x-2.5,y-7,5,14)}
 // flechas en vehículos amigos
 for(const v of vehs){if(v.hp<=0||DM()||v.tm!==team)continue;const[x,y]=mapPoint(v.x,v.y+1,v.z);if(Math.hypot(x-110,y-110)>98)continue;
  const a=mapRot-(v.r||0);c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#fff';c.beginPath();c.moveTo(0,-9);c.lineTo(3.5,-4);c.lineTo(-3.5,-4);c.closePath();c.fill();c.restore()}
 c.restore();
}catch(e){}return r}}
