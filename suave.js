// ENTREGA 97 — Bots sin temblores: (1) el giro del cuerpo se suaviza en vez de saltar cada imagen hacia el objetivo,
// (2) agacharse/levantarse solo cambia si la orden dura al menos 0,3 s (antes se alternaba muy rápido en combate).
(function(){
 const dif=(a,b)=>{let d=(a-b)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
 const esBot=m=>{const u=m.userData;if(u._eb===undefined){u._eb=bots.some(b=>b.m===m)?1:0;u._ebT=performance.now()}else if(u._eb===0&&performance.now()-u._ebT>1500){u._eb=undefined}return u._eb===1};
 const an0=animate;animate=function(m,dt,shot){try{if(dt&&esBot(m)&&m.userData.state!=='down'){const u=m.userData,w=m.rotation.y;if(u.rs===undefined||Math.abs(dif(w,u.rs))>3||!isFinite(u.rs))u.rs=w;else{u.rs+=dif(w,u.rs)*Math.min(1,dt*13);m.rotation.y=u.rs}}}catch(e){}return an0.apply(this,arguments)};
 const p0=pose;pose=function(m,d,c){try{const u=m.userData;if(!d&&u._eb===1&&(c===0||c===1)&&u.state!=='down'){const now=performance.now();if(u.cq!==c){u.cq=c;u.cqT=now}
   const act=u.cAp===undefined?c:u.cAp;if(c!==act&&now-u.cqT<300)c=act;else u.cAp=c}else if(d||c>1)u.cAp=c}catch(e){}return p0.call(this,m,d,c)};
})();
