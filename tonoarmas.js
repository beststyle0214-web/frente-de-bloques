// ENTREGA 116: cada arma suena con un tono propio (solo cambia la afinación, ±8 %: no toca volumen, eco ni mezcla).
(function(){
 const BASE={0:1,1:.97,2:1.04,3:.93,4:.98,5:.92,6:1.03,7:.95};
 const tono=g=>{if(!g)return 1;let h=0;const n=String(g.n||'');for(let i=0;i<n.length;i++)h=(h*31+n.charCodeAt(i))%1009;
  const v=((h%17)-8)/8*.05;return(BASE[g.cat]||1)*(1+v)*(g.quiet?1.02:1)};
 const sg=sfxGun;
 sfxGun=function(g,p){try{window.GPT=tono(g)}catch(e){window.GPT=1}try{return sg.apply(this,arguments)}finally{window.GPT=1}};
 window.TONOARMAS=tono;
})();
