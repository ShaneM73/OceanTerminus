/* ---------- rain ---------- */
let rain;
function buildRain(scene){
  const N=9000,base=new Float32Array(N*6),end=new Float32Array(N*2),spd=new Float32Array(N*2),r=mulberry32(77);
  for(let i=0;i<N;i++){const x=r()*60,y=r()*30,z=r()*60,s=15+r()*8;for(let k=0;k<2;k++){base[i*6+k*3]=x;base[i*6+k*3+1]=y;base[i*6+k*3+2]=z;end[i*2+k]=k;spd[i*2+k]=s}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(base,3));g.setAttribute('aEnd',new T.BufferAttribute(end,1));g.setAttribute('aSpd',new T.BufferAttribute(spd,1));
  const u={uTime:SH.uTime,uI:{value:0},uCol:{value:new T.Color(.8,.86,.92)}};
  const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,fog:false,
    vertexShader:`attribute float aEnd,aSpd; uniform float uTime; varying float vA;
      void main(){ vec3 box=vec3(60.,30.,60.); vec3 vel=vec3(-2.6,-aSpd,.8); vec3 p=position+vel*uTime;
        p=cameraPosition+mod(p-cameraPosition,box)-box*.5; p+=vel*aEnd*.034; vA=1.-aEnd*.75;
        vec4 mv=viewMatrix*vec4(p,1.); vA*=(1.-smoothstep(12.,34.,-mv.z))*smoothstep(.4,2.,-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform float uI; uniform vec3 uCol; varying float vA; void main(){ gl_FragColor=vec4(uCol,vA*uI*.5); }`});
  rain=new T.LineSegments(g,m);rain.frustumCulled=false;rain.renderOrder=6;rain.visible=false;rain.u=u;scene.add(rain);
  APP.noRefract.push(rain);APP.noReflect.push(rain);
}
/* ---------- post processing ---------- */
let composer,bloomPass,finalPass;
const FinalShader={
  uniforms:{tDiffuse:{value:null},uExposure:{value:1},uSat:{value:1},uContrast:{value:.2},uTint:{value:new T.Color(1,1,1)},uTime:{value:0},uSun:{value:new T.Vector3(.5,.5,0)},uGlow:{value:new T.Color(1,1,1)},uAspect:{value:1.7},uVig:{value:.24}},
  vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader:/* glsl */`
uniform sampler2D tDiffuse; uniform float uExposure,uSat,uContrast,uTime,uAspect,uVig; uniform vec3 uTint,uSun,uGlow; varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec3 c=texture2D(tDiffuse,vUv).rgb;
  // soft veil of light around the sun
  vec2 d=(vUv-uSun.xy)*vec2(uAspect,1.); float r=length(d);
  c+=uGlow*uSun.z*(exp(-r*r*5.)*.10+exp(-r*r*60.)*.12);
  c*=uExposure;
  // filmic curve applied on luminance‑preserving mix: keeps anime colours clean
  vec3 t1=aces(c); float l=dot(c,vec3(.2126,.7152,.0722)); vec3 t2=c*(aces(vec3(l)).x/max(l,1e-4));
  c=mix(t1,clamp(t2,0.,1.),.35);
  float lum=dot(c,vec3(.2126,.7152,.0722));
  c=mix(vec3(lum),c,uSat);
  c=mix(c,c*c*(3.-2.*c),uContrast);
  c*=uTint;
  c+=vec3(.010,.016,.030)*(1.-lum);                       // lifted, slightly blue shadows
  vec2 q=vUv-.5; c*=1.-uVig*smoothstep(.25,.95,length(q*vec2(1.15,1.)))*1.2;
  c=pow(clamp(c,1e-5,1.),vec3(1./2.2));
  c+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;
  gl_FragColor=vec4(c,1.);
}`};
function initPost(renderer,scene,camera){
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:APP.quality.msaa});
  composer=new T.EffectComposer(renderer,rt);
  composer.addPass(new T.RenderPass(scene,camera));
  composer.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null}},
    vertexShader:`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv; float fin1(float v){ return ((floatBitsToUint(v)>>23)&255u)==255u?0.:v; } void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; c=vec3(fin1(c.r),fin1(c.g),fin1(c.b)); gl_FragColor=vec4(clamp(c,0.,40.),1.); }`}));
  bloomPass=new T.UnrealBloomPass(new T.Vector2(256,256),.35,.6,1.55);composer.addPass(bloomPass);
  finalPass=new T.ShaderPass(FinalShader);composer.addPass(finalPass);
}
const _sv=V3();
function updatePost(camera){
  const u=finalPass.uniforms;
  u.uExposure.value=ENV.exposure;u.uSat.value=ENV.sat;u.uContrast.value=ENV.contrast;u.uTint.value.copy(ENV.tint);u.uTime.value=APP.time%100;u.uAspect.value=camera.aspect;
  _sv.copy(camera.position).addScaledVector(ENV.glowDir,1000).project(camera);
  const front=_sv.z<1&&ENV.glowDir.dot(camera.getWorldDirection(V3()))>0;
  u.uSun.value.set(_sv.x*.5+.5,_sv.y*.5+.5,front?(1-ENV.rain)*clamp(1.2-Math.max(Math.abs(_sv.x),Math.abs(_sv.y))*.6,0,1):0);
  u.uGlow.value.copy(ENV.glowCol).multiplyScalar(ENV.moon>.5?.25:1);
  bloomPass.strength=ENV.bloom;
  rain.visible=ENV.rain>.01;rain.u.uI.value=ENV.rain;rain.u.uCol.value.copy(ENV.fog).multiplyScalar(1.25);
}
