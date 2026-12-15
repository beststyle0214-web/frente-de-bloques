// Skins de armas (pinturas de la tienda): se compran una vez y sirven para todas las armas
(function(){
const SK=[['Azul hielo',0x6fc4e8,300],['Rosa neón',0xff4fa3,350],['Violeta',0x7a4bd1,500],['Naranja fuego',0xe8761c,500],['Verde ácido',0x9be31c,700],['Camuflaje urbano',0x4d5a6b,900],['Blanco ártico',0xe9eef2,900],['Oro negro',0x1c1608,1500]];
const base=PARTS.camo.o.length;
SK.forEach(([n,c,p])=>{CAMO.push(c);PARTS.camo.o.push([n,1,undefined,p])});
const cp=cleanParts;cleanParts=function(a){const o=cp(a);const p=PARTS.camo.o[o.camo|0];if(p&&p[3]&&!S.owned['camo'+o.camo])o.camo=0;return o};
window.SKINS=SK.map(([n,c,p],i)=>['camo',base+i,'Skin: '+n,p]);
})();
