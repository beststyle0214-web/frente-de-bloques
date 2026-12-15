// Prepara la carpeta "www" (lo que va dentro de la APK) a partir del juego.
// - copia todo lo necesario, sin archivos de desarrollo (llaves, LEEME, servidor, apk...)
// - minimiza los .js con opciones SEGURAS (no cambia nombres: el juego se parchea unos scripts a otros)
// - genera mapas/index.json (la APK no tiene servidor que liste los mapas)
// Uso:  node construir_www.js            (minimiza)   |   node construir_www.js --sin-minimizar
const fs=require('fs'),path=require('path');
const SRC=path.resolve(__dirname,'..'),OUT=path.join(__dirname,'www');
const minimizar=!process.argv.includes('--sin-minimizar');
let terser=null;try{terser=require('terser')}catch(e){console.log('(terser no instalado: se copia sin minimizar)')}
const EXCLUIR=new Set(['apk','node_modules','.github','.git','servidor.js','LEEME.txt','certificado.pem','llave.pem','ranking.json','LICENCIA-three.txt']);
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
let tot=0,min=0;
async function copiar(d,o){
  fs.mkdirSync(o,{recursive:true});
  for(const n of fs.readdirSync(d)){
    if(d===SRC&&EXCLUIR.has(n))continue;
    if(/\.(pem|rar|zip|md|txt)$/.test(n)&&d!==path.join(SRC,'voz')&&n!=='LICENCIA-three.txt'&&!/^(vocab|merges)/.test(n)&&d===SRC)continue;
    const s=path.join(d,n),t=path.join(o,n),st=fs.statSync(s);
    if(st.isDirectory()){await copiar(s,t);continue}
    if(minimizar&&terser&&d===SRC&&n.endsWith('.js')&&n!=='three.min.js'){
      const code=fs.readFileSync(s,'utf8');tot+=code.length;
      const r=await terser.minify(code,{compress:{unused:false,toplevel:false,keep_fargs:true,keep_fnames:true,reduce_vars:false,side_effects:false,passes:1},mangle:false,format:{comments:false}});
      if(r.error||!r.code){console.log('AVISO: no se pudo minimizar',n,'(se copia igual)');fs.copyFileSync(s,t);min+=code.length}
      else{fs.writeFileSync(t,r.code);min+=r.code.length}
    }else fs.copyFileSync(s,t);
  }
}
(async()=>{
  await copiar(SRC,OUT);
  // lista de mapas incluidos
  const md=path.join(OUT,'mapas'),L=[];
  if(fs.existsSync(md))for(const f of fs.readdirSync(md).filter(f=>f.endsWith('.json')&&f!=='index.json')){try{const m=JSON.parse(fs.readFileSync(path.join(md,f)));L.push({id:f.slice(0,-5),n:m.name||f,half:m.half})}catch(e){}}
  fs.writeFileSync(path.join(md,'index.json'),JSON.stringify(L));
  console.log('www listo. Mapas:',L.length,'| JS:',(tot/1024|0)+' KB ->',(min/1024|0)+' KB');
})();
