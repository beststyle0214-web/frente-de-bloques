// ENTREGA 143 — ESCALA REAL DE LOS VEHÍCULOS respecto al soldado (antes se veían pequeños, sobre todo helicóptero y avión).
//  · se agranda el modelo, el tamaño de choque, los asientos y la cámara en la misma proporción.
//  · barcos (lancha y buque) no se tocan: su navegación está ajustada a su tamaño actual.
(function(){
 const F={bici:1.15,moto:1.2,jeep:1.3,humvee:1.3,camion:1.3,tanque:1.2,apc:1.25,cisterna:1.2,sanitario:1.3,lanzacohetes:1.2,patrulla:1.3,heli:1.8,avion:2};
 // largo real del modelo (medido) para cada tipo, antes de agrandar
 const L0={bici:1.9,moto:2.3,jeep:3.8,camion:5.3,tanque:7.7,heli:7.2,humvee:4.4,apc:7.5,cisterna:6.3,sanitario:6.1,lanzacohetes:5.4,patrulla:6.1,avion:7.2};
 if(window.ESCVEH)return;window.ESCVEH=F;
 for(const k in F){const t=VTYPES[k];if(!t)continue;const f=F[k];t.len*=f;t.w*=f;t.h*=f;t.seats=t.seats.map(s=>s.map(n=>n*f));if(t.cam)t.cam=t.cam.map(n=>n*f);t.esc=f}
 const o=vehicleModel;
 vehicleModel=function(type,tm){const r=o.apply(this,arguments);try{const f=F[type];if(f&&r&&r.g){const b=new T.Box3().setFromObject(r.g),L=b.max.z-b.min.z;if(L>0){const s=L0[type]*f/L;if(s>.01)r.g.scale.multiplyScalar(s)}}}catch(e){}return r};
})();
