/* ---------- terrain ---------- */
const ISLE={cx:17,rx:13.5,rz:30};
function isleF(x,z){
  const n=(fbm(x*.045+5,z*.045+2,3)-.5)*.55;
  return 1-((x-ISLE.cx)/ISLE.rx)**2-(z/ISLE.rz)**2+n;
}
function terrainH(x,z){
  const r=Math.hypot(x,z);
  let y=-1.0-sstep(34,250,r)*13.5-(fbm(x*.03,z*.03,3)-.5)*.5*sstep(8,60,Math.abs(x))+(fbm(x*.25,z*.25,2)-.5)*.10;
  const f=isleF(x,z),s=sstep(0,.42,f);
  const hill=2.3*Math.exp(-((x-25)**2+(z+7)**2)/70)+.9*Math.exp(-((x-21)**2+(z-17)**2)/40);
  y=lerp(y,.86+hill+(fbm(x*.2,z*.2,2)-.5)*.12*s,s);
  // little sand bar in the foreground and reef shoals
  y+=1.18*Math.exp(-((x+17)**2+(z-30)**2)/30)+.55*Math.exp(-((x+30)**2+(z+8)**2)/90);
  // keep the track bed clear
  y=Math.min(y,lerp(-.95,5,sstep(2.2,5.5,Math.abs(x))));
  return y;
}
function buildTerrain(scene){
  const g=grid(760,760,220,220,(x,z)=>0);
  // denser sampling near the centre: warp the regular grid radially
  const p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    let x=p.getX(i)/380,z=p.getZ(i)/380;
    x=Math.sign(x)*Math.pow(Math.abs(x),1.9)*380;z=Math.sign(z)*Math.pow(Math.abs(z),1.9)*380;
    p.setXYZ(i,x,terrainH(x,z),z);
  }
  g.computeVertexNormals();
  const sand=new T.Color(0xe2d3ad),wet=new T.Color(0xc4b088),deep=new T.Color(0xc4cdb8),grass=new T.Color(0x86c05a),grass2=new T.Color(0x5fa648),path=new T.Color(0xd9c9a0);
  setVColor(g,(c,x,y,z)=>{
    if(y<-.05){c.copy(sand).lerp(deep,sstep(-.5,-5,y));const n=fbm(x*.12,z*.12,3);c.multiplyScalar(.9+n*.2)}
    else if(y<.34){c.copy(wet).lerp(sand,sstep(.0,.3,y))}
    else{const n=fbm(x*.35,z*.35,3);c.copy(sand).lerp(grass.clone().lerp(grass2,n),sstep(.34,.62,y+ (n-.5)*.2));
      // trodden path behind the station
      const d=Math.abs(x-14.5-Math.sin(z*.25)*1.2);if(d<1.1&&z>-9&&z<16)c.lerp(path,(1-d/1.1)*.85)}
  });
  const m=mat(0xffffff,.95,0,{vertexColors:true,normalMap:TEX.sandN,normalScale:new T.Vector2(.55,.55)});
  // world-space tiling for the ripple normal map
  const uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/3.2,p.getZ(i)/3.2);
  const me=new T.Mesh(g,m);me.receiveShadow=true;me.name='terrain';scene.add(me);
  APP.noReflect.push(me);
  return me;
}

/* ---------- water ---------- */
const WAKE={N:1024,z0:-1024,z1:1024,data:null,tex:null};
let water, waterU, refrRT, reflRT, reflCam;
const clipPlane=new T.Plane(V3(0,1,0),1e5);
function initWater(scene,renderer,camera){
  WAKE.data=new Uint8Array(WAKE.N*4);
  WAKE.tex=new T.DataTexture(WAKE.data,WAKE.N,1,T.RGBAFormat,T.UnsignedByteType);WAKE.tex.magFilter=WAKE.tex.minFilter=T.LinearFilter;WAKE.tex.needsUpdate=true;
  refrRT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:true});
  refrRT.depthTexture=new T.DepthTexture(4,4);refrRT.depthTexture.type=T.UnsignedIntType;
  reflRT=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,depthBuffer:true});
  reflCam=new T.PerspectiveCamera();
  waterU={
    uRefr:{value:refrRT.texture},uDepth:{value:refrRT.depthTexture},uRefl:{value:reflRT.texture},
    uNrm:{value:TEX.waterSlope},uCaus:{value:TEX.caustic},uWake:{value:WAKE.tex},uNoise:{value:TEX.noise},
    uReflMat:{value:new T.Matrix4()},uRes:{value:new T.Vector2(1,1)},uNear:{value:.3},uFar:{value:16000},uTime:SH.uTime,
    uSunDir:{value:ENV.sunDir},uSunCol:{value:ENV.sunCol},uShallow:{value:ENV.shallow},uDeep:{value:ENV.deep},uFog:{value:ENV.fog},uFoamCol:{value:new T.Color()},
    uFogD:{value:.0005},uCausI:{value:1},uRain:{value:0},uSpecI:{value:1},uWakeZ:{value:new T.Vector2(WAKE.z0,WAKE.z1)},uReflOn:{value:1},uSkyTint:{value:ENV.hor}
  };
  const m=new T.ShaderMaterial({uniforms:waterU,fog:false,
    vertexShader:`varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader:/* glsl */`
#include <packing>
varying vec3 vW;
uniform sampler2D uRefr,uDepth,uRefl,uNrm,uCaus,uWake,uNoise;
uniform mat4 uReflMat; uniform vec2 uRes,uWakeZ; uniform float uNear,uFar,uTime,uFogD,uCausI,uRain,uSpecI,uReflOn;
uniform vec3 uSunDir,uSunCol,uShallow,uDeep,uFog,uFoamCol,uSkyTint;
float vz(float d){return -perspectiveDepthToViewZ(d,uNear,uFar);}
float fin1(float v){return ((floatBitsToUint(v)>>23)&255u)==255u?0.:v;}
vec3 fin(vec3 c){return clamp(vec3(fin1(c.r),fin1(c.g),fin1(c.b)),0.,20.);}
vec2 sl(vec2 uv){return texture2D(uNrm,uv).xy*2.-1.;}
vec2 h22(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
vec2 rainRipple(vec2 p,float t){
  vec2 i=floor(p),f=fract(p),g=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 o=vec2(float(x),float(y)),h=h22(i+o);
    float tt=fract(t*.9+h.x*13.); vec2 c=o+.2+h*.6-f; float d=length(c)+1e-4;
    float r=d-tt*.75; float w=(1.-smoothstep(0.,.09,abs(r)))*(1.-tt)*(1.-tt);
    g+=c/d*cos(r*46.)*w;
  }
  return g;
}
void main(){
  vec3 toP=vW-cameraPosition; float dist=length(toP); vec3 V=-toP/dist;
  vec2 suv=gl_FragCoord.xy/uRes; float fz=vz(gl_FragCoord.z); float t=uTime;
  vec2 xz=vW.xz;
  // ---- surface slope: four scrolling ripple layers
  vec2 s=sl(xz*.021+t*vec2(.004,.0028))*.50
        +sl(xz*.073+t*vec2(-.009,.012))*.42
        +sl(xz*.23+t*vec2(.022,-.016))*.34
        +sl(xz*.71+t*vec2(-.036,.03))*.22;
  s*=.36*mix(1.,.55,smoothstep(120.,1500.,dist));
  // ---- train wake
  float wk=texture2D(uWake,vec2((vW.z-uWakeZ.x)/(uWakeZ.y-uWakeZ.x),.5)).r;
  float ax=abs(vW.x), ww=mix(5.2,1.8,wk);
  float wprof=wk*(1.-smoothstep(ww*.3,ww,ax));
  if(wprof>.004) s+=sl(xz*.55+t*vec2(.0,.12))*wprof*.9+sl(xz*1.4-t*.2)*wprof*.5;
  if(uRain>.01) s+=(rainRipple(xz*1.6,t)+rainRipple(xz*3.7+5.,t*1.3)*.7)*.55*uRain*(1.-smoothstep(20.,160.,dist));
  vec3 N=normalize(vec3(-s.x,1.,-s.y));
  // ---- scene behind the surface
  float d0=vz(texture2D(uDepth,suv).x);
  vec3 ray=toP/fz;
  float depthY0=max(-(cameraPosition.y+ray.y*d0),0.);
  vec2 off=N.xz*vec2(.045,.07)*clamp(depthY0*1.6,0.,1.)/(1.+dist*.035);
  float d1=vz(texture2D(uDepth,suv+off).x);
  if(d1<fz){off=vec2(0.);d1=d0;}
  vec3 refr=fin(texture2D(uRefr,suv+off).rgb);
  vec3 w1=cameraPosition+ray*d1; float depthY=max(-w1.y,0.); float path=min(length(w1-vW),80.);
  // ---- caustics on whatever lies below
  vec2 cp=w1.xz+N.xz*.6;
  float c1=texture2D(uCaus,cp*.19+t*vec2(.019,.012)).r, c2=texture2D(uCaus,cp*.27-t*vec2(.015,.021)+.37).r;
  float c3=texture2D(uCaus,cp*.19+t*vec2(.019,.012)+.012).r;
  vec3 ca=vec3(min(c3,c2),min(c1,c2),min(c1,c2)*.85+min(c3,c2)*.15);
  refr*=1.+ca*uCausI*3.4*exp(-depthY*.22)*smoothstep(.02,.35,depthY);
  // ---- absorption + in-scattering
  vec3 tr=exp(-path*vec3(.62,.13,.075));
  float sc=1.-exp(-path*.20);
  vec3 body=mix(uShallow,uDeep,1.-exp(-depthY*.20));
  vec3 col=mix(refr*tr,body,sc);
  // ---- reflection
  float nv=max(dot(N,V),0.);
  float fb=clamp(1.-nv,0.,1.); float F=.02+.98*fb*fb*fb*fb*fb;
  F*=mix(1.,.62,smoothstep(40.,700.,dist));
  vec4 rc=uReflMat*vec4(vW,1.);
  vec2 ruv=rc.xy/rc.w+N.xz*vec2(.05,.11)/(1.+dist*.004);
  vec3 refl=mix(uSkyTint,min(fin(texture2D(uRefl,clamp(ruv,.001,.999)).rgb),vec3(14.)),uReflOn);
  col=mix(col,refl,clamp(F,0.,.96));
  // ---- sun glitter
  vec3 Hh=normalize(V+uSunDir); float nh=max(dot(N,Hh),0.);
  float nhs=clamp(nh,1e-4,1.);
  col+=uSunCol*(pow(nhs,1400.)*26.+pow(nhs,160.)*.5)*uSpecI;
  // ---- foam: shoreline + wake
  float fn=texture2D(uNoise,xz*.045+t*vec2(.012,.006)).b*.6+texture2D(uNoise,xz*.13-t*vec2(.01,.018)).b*.4;
  float lap=.085+.035*sin(t*.9+fn*7.);
  float shore=(1.-smoothstep(lap*.3,lap,depthY0))*smoothstep(.18,.55,fn+.55*(1.-depthY0/lap));
  shore+=smoothstep(.72,.98,sin(depthY0*46.-t*1.6+fn*9.))*(1.-smoothstep(.04,.26,depthY0))*step(.5,ax-2.8)*.38;
  float fn2=texture2D(uNoise,xz*.31+vec2(.0,t*.06)).b;
  float wfoam=smoothstep(.44,.74,fn2*.62+fn*.38+wprof*.34-.1)*min(1.,wprof*2.2);
  float foam=clamp(max(shore,wfoam),0.,1.);
  col=mix(col,uFoamCol,foam*.92);
  // ---- aerial perspective
  col=mix(col,uFog,1.-exp(-uFogD*uFogD*dist*dist));
  gl_FragColor=vec4(col,1.);
}`});
  const g=new T.PlaneGeometry(24000,24000,1,1);g.rotateX(-PI/2);
  water=new T.Mesh(g,m);water.position.y=WATER_Y;water.frustumCulled=false;water.renderOrder=2;scene.add(water);
  renderer.clippingPlanes=[clipPlane];
}
function sizeWater(w,h,q){
  refrRT.setSize(Math.max(2,Math.round(w*q.refr)),Math.max(2,Math.round(h*q.refr)));
  reflRT.setSize(Math.max(2,Math.round(w*q.refl)),Math.max(2,Math.round(h*q.refl)));
  waterU.uRes.value.set(w,h);
}
const _rv=V3(),_rt=V3(),_ru=V3(),_bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const _foamA=new T.Color();
function renderWaterPasses(renderer,scene,camera,quality){
  waterU.uNear.value=camera.near;waterU.uFar.value=camera.far;
  waterU.uFogD.value=ENV.fogD;waterU.uCausI.value=ENV.caus;waterU.uRain.value=ENV.rain;waterU.uSpecI.value=ENV.spec;
  // foam picks up sun + sky light
  _foamA.copy(ENV.hemiSky).multiplyScalar(ENV.hemiI*.30);
  waterU.uFoamCol.value.copy(ENV.sunCol).multiplyScalar(ENV.sunI*.25*Math.max(ENV.sunDir.y,.15)).add(_foamA).multiply(ENV.foam);
  const oldT=renderer.getRenderTarget();
  water.visible=false;
  // --- refraction: only what is under the surface
  for(const o of APP.noRefract){o._v=o.visible;o.visible=false}sky.visible=false;
  clipPlane.normal.set(0,-1,0);clipPlane.constant=.4;
  renderer.setRenderTarget(refrRT);renderer.setClearColor(ENV.deep,1);renderer.clear();renderer.render(scene,camera);
  for(const o of APP.noRefract)o.visible=o._v;sky.visible=true;
  // --- reflection: mirrored camera, clip everything under water
  waterU.uReflOn.value=quality.refl>0?1:0;
  if(quality.refl>0){
    for(const o of APP.noReflect){o._v=o.visible;o.visible=false}
    camera.getWorldPosition(_rv);_rt.set(0,0,-1).applyQuaternion(camera.quaternion).add(_rv);
    _ru.set(0,1,0).applyQuaternion(camera.quaternion);
    reflCam.position.set(_rv.x,-_rv.y+2*WATER_Y,_rv.z);reflCam.up.set(_ru.x,-_ru.y,_ru.z);
    reflCam.lookAt(_rt.x,-_rt.y+2*WATER_Y,_rt.z);
    reflCam.near=camera.near;reflCam.far=camera.far;reflCam.projectionMatrix.copy(camera.projectionMatrix);reflCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    reflCam.updateMatrixWorld(true);
    waterU.uReflMat.value.copy(_bias).multiply(reflCam.projectionMatrix).multiply(reflCam.matrixWorldInverse);
    clipPlane.normal.set(0,1,0);clipPlane.constant=.03;
    renderer.setRenderTarget(reflRT);renderer.clear();renderer.render(scene,reflCam);
    for(const o of APP.noReflect)o.visible=o._v;
  }
  clipPlane.normal.set(0,1,0);clipPlane.constant=1e5;
  water.visible=true;renderer.setRenderTarget(oldT);
}
function updateWake(dt,trainZ,trainHalfLen,speed){
  const d=WAKE.data,N=WAKE.N,k=Math.exp(-dt/6.5),f=WAKE.f||(WAKE.f=new Float32Array(N));
  for(let i=0;i<N;i++)f[i]*=k;
  const a=Math.abs(speed);
  if(a>.3){
    const v=Math.min(255,a/13*255),i0=Math.floor((trainZ-trainHalfLen-WAKE.z0)/(WAKE.z1-WAKE.z0)*N),i1=Math.ceil((trainZ+trainHalfLen-WAKE.z0)/(WAKE.z1-WAKE.z0)*N);
    for(let i=Math.max(0,i0);i<=Math.min(N-1,i1);i++)if(f[i]<v)f[i]=v;
  }
  for(let i=0;i<N;i++)d[i*4]=f[i];
  WAKE.tex.needsUpdate=true;
}
