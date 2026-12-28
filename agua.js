// ENTREGA 93 — Agua realista: olas que se mueven, reflejo del cielo según el ángulo (fresnel), brillo del sol y niebla del mapa.
// Se usa en el mar de la isla, en el borde de los mapas y en ríos/lagos/charcos (nivel de agua del mapa).
(function(){
const T=window.THREE;if(!T)return;
const U={t:{value:0}};
window.aguaMat=function(opts={}){
 const deep=new T.Color(opts.deep||0x0f4f7a),shal=new T.Color(opts.shallow||0x2f9ac4);
 const uni=T.UniformsUtils.merge([T.UniformsLib.fog,{}]);uni.t=U.t;uni.deep={value:deep};uni.shal={value:shal};uni.op={value:opts.opacity===undefined?.82:opts.opacity};
 return new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,fog:true,
  vertexShader:`varying vec3 vW;
   #include <fog_pars_vertex>
   void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`uniform float t;uniform vec3 deep;uniform vec3 shal;uniform float op;varying vec3 vW;
   #include <fog_pars_fragment>
   // altura de las olas: suma de ondas cruzadas (se calcula la pendiente a mano)
   vec2 grad(vec2 p){vec2 g=vec2(0.);
    g+=vec2(.9,.0)*cos(p.x*.9+t*1.1)*.5+vec2(.0,1.3)*cos(p.y*1.3-t*.9)*.5+vec2(.5,.5)*cos((p.x+p.y)*.5+t*.7)*.5;
    vec2 q=p*2.3+7.;g+=.5*2.3*(vec2(.8,.3)*cos(q.x*.8+q.y*.3-t*1.7)+vec2(-.4,.9)*cos(q.y*.9-q.x*.4+t*1.3))*.5;
    vec2 r=p*5.1-3.;g+=.25*5.1*(vec2(1.,.2)*cos(r.x*1.+r.y*.2+t*2.3)+vec2(.1,1.)*cos(r.y*1.-r.x*.1-t*2.1))*.5;return g;}
   void main(){vec3 V=cameraPosition-vW;float d=length(V);V/=d;
    vec2 g=grad(vW.xz)*(.045/(1.+d*.03));
    vec3 n=normalize(vec3(-g.x,1.,-g.y));
    float f=.04+.96*pow(1.-max(dot(n,V),0.),4.);
    vec3 sky=vec3(.62,.78,.95);
    vec3 col=mix(deep,shal,clamp(.55+g.x*3.+g.y*2.,0.,1.));
    col=mix(col,sky,f*.9);
    vec3 L=normalize(vec3(.45,.8,.35));vec3 R=reflect(-L,n);col+=vec3(1.,.96,.82)*pow(max(dot(R,V),0.),120.)*1.1;
    // destellos pequeños que se mueven
    col+=vec3(.9)*smoothstep(.97,1.,sin(vW.x*3.1+t*2.)*sin(vW.z*2.7-t*1.7))*.12*(1.-f);
    gl_FragColor=vec4(col,clamp(mix(op,1.,f*.7),0.,1.));
    #include <fog_fragment>
   }`})};
// reloj del agua (una sola vez por cuadro)
(function(){
 let raf=0;
 function tick(){if(document.hidden){raf=0;return}U.t.value=performance.now()/1000;raf=requestAnimationFrame(tick)}
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else if(!raf)tick()});
 if(!document.hidden)tick();
})();
})();
