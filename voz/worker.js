// Reconocimiento de voz en un hilo aparte, para que el juego no se congele mientras piensa.
let asr=null,loading=null;
async function cargar(){
  if(asr)return asr;if(loading)return loading;
  loading=(async()=>{
    const M=await import('/voz/transformers.min.js');const env=M.env;
    env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath='/voz/models/';env.useBrowserCache=false;
    env.backends.onnx.wasm.wasmPaths='/voz/';env.backends.onnx.wasm.numThreads=1;env.backends.onnx.wasm.proxy=false;
    asr=await M.pipeline('automatic-speech-recognition','Xenova/whisper-tiny',{quantized:true});return asr})();
  try{return await loading}catch(e){loading=null;throw e}}
onmessage=async e=>{const m=e.data;
  try{
    if(m.t==='cargar'){await cargar();postMessage({id:m.id,ok:true});return}
    const p=await cargar();const o=await p(m.audio,{language:'spanish',task:'transcribe'});
    postMessage({id:m.id,ok:true,text:(o&&o.text||'').trim()});
  }catch(err){postMessage({id:m.id,ok:false,error:String(err&&err.message||err)})}};
