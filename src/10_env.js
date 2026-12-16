/* ---------- atmosphere presets ---------- */
const MOODS={
  day:{
    sunDir:[-.50,.74,-.45], glowDir:[-.50,.74,-.45], sunCol:0xfff0d6, sunI:3.3, glowCol:0xfff3dc, disc:26, moon:0,
    zen:0x1859c9, mid:0x4797ea, hor:0xa4d3f4, fog:0xa8d5f2, fogD:.00034,
    hemiSky:0xb9dcff, hemiGnd:0x8fbfb8, hemiI:.95, envI:.62,
    cloudLit:0xffffff, cloudShade:0x86a8dc, cover:.58, high:.45, star:0, lamp:0,
    shallow:0x35d6c8, deep:0x0a57a6, foam:0xffffff, caus:1.0, spec:1.0, rain:0,
    exposure:.96, sat:1.08, contrast:.24, tint:0xffffff, bloom:.30, mount:0x6f9ad4 },
  dusk:{
    sunDir:[-.34,.115,-.93], glowDir:[-.34,.10,-.93], sunCol:0xff9a55, sunI:3.0, glowCol:0xffb070, disc:30, moon:0,
    zen:0x2a3f8f, mid:0xe58a82, hor:0xffc38a, fog:0xf2b896, fogD:.00050,
    hemiSky:0xa89be0, hemiGnd:0xc98f7a, hemiI:.95, envI:.9,
    cloudLit:0xffc9a2, cloudShade:0x7d5f9c, cover:.50, high:.7, star:.04, lamp:.55,
    shallow:0x4cc4c0, deep:0x2b3f86, foam:0xffe3d0, caus:.55, spec:1.3, rain:0,
    exposure:1.0, sat:1.12, contrast:.25, tint:0xfff1e6, bloom:.42, mount:0x8a6fa8 },
  blue:{
    sunDir:[-.30,.42,-.85], glowDir:[-.34,-.03,-.94], sunCol:0x7f9bff, sunI:.75, glowCol:0xff9d8a, disc:0, moon:0,
    zen:0x0a1848, mid:0x2a4aa6, hor:0xa58fd0, fog:0x6a78c4, fogD:.00052,
    hemiSky:0x4a66d8, hemiGnd:0x3a4a8a, hemiI:.9, envI:.8,
    cloudLit:0xb89ad6, cloudShade:0x2b3a80, cover:.42, high:.5, star:.45, lamp:1,
    shallow:0x2f8fc0, deep:0x0c1f66, foam:0xb8c6ff, caus:.12, spec:.12, rain:0,
    exposure:1.25, sat:1.08, contrast:.2, tint:0xeef0ff, bloom:.48, mount:0x34408a },
  night:{
    sunDir:[-.22,.33,-.92], glowDir:[-.22,.33,-.92], sunCol:0x9fb8ff, sunI:.62, glowCol:0x8fa8ff, disc:0, moon:1,
    zen:0x020614, mid:0x08153c, hor:0x1b2f66, fog:0x0f1e48, fogD:.00048,
    hemiSky:0x2a3f96, hemiGnd:0x101a40, hemiI:.75, envI:.9,
    cloudLit:0x4a5fa8, cloudShade:0x0a1230, cover:.30, high:.25, star:1, lamp:1,
    shallow:0x124a80, deep:0x020a2a, foam:0x8fa6e8, caus:.1, spec:.22, rain:0,
    exposure:1.35, sat:1.05, contrast:.22, tint:0xe8eeff, bloom:.5, mount:0x0c1638 },
  rain:{
    sunDir:[-.30,.86,-.40], glowDir:[-.30,.86,-.40], sunCol:0xd4dde6, sunI:1.0, glowCol:0xdfe6ec, disc:0, moon:0,
    zen:0x7890a6, mid:0x9db0c0, hor:0xc6d2da, fog:0xbccad4, fogD:.0021,
    hemiSky:0xc4d4e4, hemiGnd:0x90a6a2, hemiI:1.12, envI:.8,
    cloudLit:0xd3dbe2, cloudShade:0x8494a4, cover:1.0, high:1.0, star:0, lamp:.3,
    shallow:0x58b8b0, deep:0x2f6480, foam:0xeef4f6, caus:.08, spec:.15, rain:1,
    exposure:1.0, sat:.96, contrast:.14, tint:0xf2f8ff, bloom:.3, mount:0x8496a6 },
};
const MOOD_ORDER=['day','dusk','blue','night','rain'];
const ENV={};            // live (interpolated) values
const COLOR_KEYS=['sunCol','glowCol','zen','mid','hor','fog','hemiSky','hemiGnd','cloudLit','cloudShade','shallow','deep','foam','tint','mount'];
const NUM_KEYS=['sunI','disc','moon','fogD','hemiI','envI','cover','high','star','lamp','caus','spec','rain','exposure','sat','contrast','bloom'];
for(const k in MOODS){const m=MOODS[k];for(const c of COLOR_KEYS)m[c]=new T.Color(m[c]);m.sunDir=V3(...m.sunDir).normalize();m.glowDir=V3(...m.glowDir).normalize()}
for(const c of COLOR_KEYS)ENV[c]=new T.Color();
ENV.sunDir=MOODS.day.sunDir.clone();ENV.glowDir=MOODS.day.glowDir.clone();
for(const c of COLOR_KEYS)ENV[c].copy(MOODS.day[c]);for(const n of NUM_KEYS)ENV[n]=MOODS.day[n];
const moodState={from:'day',to:null,t:1,dur:1,cur:'day',auto:true,hold:0,envDirty:true,envClock:0};
function applyMoodMix(){
  const a=MOODS[moodState.from],b=MOODS[moodState.to],t=ease(moodState.t);
  for(const c of COLOR_KEYS)ENV[c].copy(a[c]).lerp(b[c],t);
  for(const n of NUM_KEYS)ENV[n]=lerp(a[n],b[n],t);
  ENV.sunDir.copy(a.sunDir).lerp(b.sunDir,t).normalize();
  ENV.glowDir.copy(a.glowDir).lerp(b.glowDir,t).normalize();
  // moon / sun disc must not sweep across the sky: fade out, swap, fade in
  if(a.moon!==b.moon){ENV.moon=b.moon?sstep(.6,1,t):1-sstep(0,.4,t);ENV.disc=a.moon?b.disc*sstep(.6,1,t):a.disc*(1-sstep(0,.4,t));
    ENV.glowDir.copy(t<.5?a.glowDir:b.glowDir);ENV.glowCol.multiplyScalar(Math.abs(2*t-1));}
}
function setMood(k,dur=7){
  if(k===moodState.to&&moodState.t>=1)return;
  // freeze current mix as a synthetic "from"
  const snap={};for(const c of COLOR_KEYS)snap[c]=ENV[c].clone();for(const n of NUM_KEYS)snap[n]=ENV[n];
  snap.sunDir=ENV.sunDir.clone();snap.glowDir=ENV.glowDir.clone();snap.moon=Math.round(ENV.moon);
  MOODS.__snap=snap;moodState.from='__snap';moodState.to=k;moodState.t=dur<=0?1:0;moodState.dur=Math.max(dur,.001);moodState.cur=k;moodState.hold=0;
  applyMoodMix();moodState.envDirty=true;
  const el=$('#stMood');if(el)el.textContent=tr('mood_'+k);
}

/* ---------- sky ---------- */
const SKY_GLSL=/* glsl */`
uniform sampler2D uNoise; uniform float uTime,uCover,uHigh,uStar,uDisc,uMoon,uEnvMode;
uniform vec3 uSunDir,uGlowDir,uSunCol,uGlowCol,uZen,uMid,uHor,uFog,uCloudLit,uCloudShade;
float n3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 uv=(p.xy+vec2(37.,17.)*p.z)+f.xy;vec2 rg=textureLod(uNoise,(uv+.5)/256.,0.).rg;return mix(rg.x,rg.y,f.z);}
float fbm5(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+vec3(13.1,7.7,5.3);a*=.5;}return s;}
float fbmB(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*(1.-abs(n3(p)*2.-1.));p=p*2.07+vec3(13.1,7.7,5.3);a*=.5;}return s;}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n3(p);p=p*2.03+vec3(13.1,7.7,5.3);a*=.5;}return s;}
float h13(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}
vec4 cumulus(vec3 d,float mu){
  float h=d.y; if(h<-.01||h>.72) return vec4(0.);
  float l=length(d.xz); vec2 c=d.xz/l; float el=h/l;
  float rot=uTime*.0022; mat2 R=mat2(cos(rot),-sin(rot),sin(rot),cos(rot)); c=R*c;
  vec3 P=vec3(c.x*3.1,el*4.4,c.y*3.1);
  float big=n3(vec3(c.x*1.7+3.,.37,c.y*1.7))*.6+n3(vec3(c.x*3.9,1.9,c.y*3.9+7.))*.4;
  float H=smoothstep(1.-uCover*.94,1.02,big+.06); H=H*(.07+.40*H);
  if(el>H*1.7+.02) return vec4(0.);
  float n=fbmB(P*1.55+vec3(0.,-uTime*.006,0.));
  float top=H*(.12+n*1.55);
  float a=smoothstep(0.,.007+H*.045,top-el);
  if(a<.002) return vec4(0.);
  vec2 sc=R*normalize(uGlowDir.xz+vec2(1e-4));
  vec3 L=normalize(vec3(sc.x*.6,.8,sc.y*.6));
  float n2=fbmB((P+L*.11)*1.55+vec3(0.,-uTime*.006,0.));
  float lit=clamp(.5+(n-n2)*3.0,0.,1.);
  float ht=smoothstep(0.,max(top,.02),el);
  float sm=clamp(lit*.78+ht*.5-.14,0.,1.);
  vec3 col=mix(uCloudShade,uCloudLit,smoothstep(.18,.72,sm));
  col=mix(col,uCloudLit*1.04,smoothstep(.75,1.,sm)*.5);
  col+=uGlowCol*pow(max(mu,1e-5),10.)*.35*(1.-a*.4);
  col=mix(col,uFog,exp(-el*13.)*.5);
  a*=smoothstep(-.005,.015,el);
  return vec4(col,a);
}
vec4 cirrus(vec3 d,float mu){
  if(d.y<.02) return vec4(0.);
  vec2 p=d.xz/(d.y+.14)*1.25+uTime*vec2(.0035,.0018);
  float n=fbm5(vec3(p*1.3,uTime*.004));
  float cov=mix(.70,.18,uHigh*uHigh);
  float a=smoothstep(cov,cov+.26,n)*smoothstep(.02,.22,d.y);
  if(a<.002) return vec4(0.);
  float n2=fbm3(vec3(p*1.3+uGlowDir.xz*.18,uTime*.004));
  float lit=clamp(.62+(n-n2)*2.6,0.,1.);
  vec3 col=mix(uCloudShade,uCloudLit,lit)+uGlowCol*pow(max(mu,1e-5),14.)*.3;
  return vec4(col,a*mix(.78,1.,uCover));
}
vec3 starField(vec3 d){
  vec3 p=d*150.,i=floor(p),f=fract(p)-.5; float h=h13(i);
  if(h<.9945) return vec3(0.);
  vec3 o=(vec3(h13(i+1.7),h13(i+5.3),h13(i+9.1))-.5)*.5;
  float r=length(f-o), tw=.72+.28*sin(uTime*(1.2+h*37.)+h*90.);
  float b=(1.-smoothstep(.0,.2,r))*tw*(.5+fract(h*813.)*2.6);
  return b*mix(vec3(.75,.86,1.),vec3(1.,.9,.72),fract(h*77.))*6.5;
}
vec3 skyColor(vec3 d){
  float h=max(d.y,0.);
  float mu=dot(d,uGlowDir), ms=dot(d,uSunDir);
  float hs=max(h,1e-5);
  vec3 col=mix(uMid,uZen,smoothstep(.0,.62,pow(hs,.72)));
  col=mix(uHor,col,smoothstep(0.,.26,pow(hs,.62)));
  // sun / afterglow scattering
  float g=max(mu,1e-5);
  col+=uGlowCol*(pow(g,6.)*.16+pow(g,40.)*.32+pow(g,400.)*.9)*(.35+.65*exp(-h*3.));
  float ih=clamp(1.-h,0.,1.); float ih2=ih*ih, ih4=ih2*ih2, ih8=ih4*ih4;
  col+=uGlowCol*(ih4*ih2*ih)*pow(g*.5+.5,3.)*.22;
  // stars / milky way
  if(uStar>.003 && uEnvMode<.5){
    float fadeH=smoothstep(.02,.3,d.y);
    vec3 mwN=normalize(vec3(.55,.35,.76)); float dm=dot(d,mwN); float band=exp(-dm*dm*18.);
    float mw=fbm5(d*5.5+3.)*band;
    col+=uStar*fadeH*(starField(d)+starField(d.zxy*1.7+.3)*.6);
    col+=uStar*fadeH*vec3(.20,.24,.50)*smoothstep(.28,.75,mw)*1.1+uStar*fadeH*vec3(.5,.36,.5)*mw*mw*mw*1.3;
  }
  // sun & moon disc
  if(uEnvMode<.5){
    float sd=smoothstep(.99962,.99978,ms);
    col+=uSunCol*sd*uDisc*step(.5,1.-uMoon);
    float md=smoothstep(.99935,.9995,ms);
    float crater=.82+.18*n3(d*90.);
    col=mix(col,vec3(1.,.98,.92)*2.4*crater,md*uMoon);
    col+=uMoon*vec3(.45,.55,.9)*(pow(max(ms,1e-5),300.)*.5+pow(max(ms,1e-5),30.)*.10);
  }
  vec4 ci=cirrus(d,mu); col=mix(col,ci.rgb,ci.a);
  vec4 cu=cumulus(d,mu); col=mix(col,cu.rgb,cu.a);
  col=mix(col,uFog,(ih8*ih8*ih8*ih2)*.92);
  if(d.y<0.) col=mix(uFog,uFog*.8,clamp(-d.y*3.,0.,1.));
  return col;
}`;
let sky, skyU, sunLight, hemiLight, pmrem, envRT=null, envScene;
function initEnv(scene,renderer){
  skyU={ uNoise:{value:TEX.noise}, uTime:SH.uTime, uCover:{value:.5}, uHigh:{value:.5}, uStar:{value:0}, uDisc:{value:20}, uMoon:{value:0}, uEnvMode:{value:0},
    uSunDir:{value:ENV.sunDir}, uGlowDir:{value:ENV.glowDir}, uSunCol:{value:ENV.sunCol}, uGlowCol:{value:ENV.glowCol}, uZen:{value:ENV.zen}, uMid:{value:ENV.mid}, uHor:{value:ENV.hor}, uFog:{value:ENV.fog}, uCloudLit:{value:ENV.cloudLit}, uCloudShade:{value:ENV.cloudShade} };
  const skyMat=new T.ShaderMaterial({ uniforms:skyU, side:T.BackSide, depthWrite:false, depthTest:true, fog:false,
    vertexShader:`varying vec3 vDir; void main(){ vDir=position; vec4 mv=viewMatrix*vec4(position,0.); gl_Position=projectionMatrix*vec4(mv.xyz,1.); gl_Position.z=gl_Position.w; }`,
    fragmentShader:`varying vec3 vDir;\n${SKY_GLSL}\nvoid main(){ gl_FragColor=vec4(skyColor(normalize(vDir)),1.); }` });
  sky=new T.Mesh(new T.SphereGeometry(50,48,24),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
  envScene=new T.Scene();const s2=new T.Mesh(sky.geometry,skyMat);s2.frustumCulled=false;envScene.add(s2);
  pmrem=new T.PMREMGenerator(renderer);

  sunLight=new T.DirectionalLight(0xffffff,3);sunLight.castShadow=true;
  const sc=sunLight.shadow;sc.mapSize.set(2048,2048);sc.camera.left=-46;sc.camera.right=46;sc.camera.top=46;sc.camera.bottom=-46;sc.camera.near=10;sc.camera.far=260;sc.bias=-.0004;sc.normalBias=.035;sc.radius=2.2;
  scene.add(sunLight,sunLight.target);
  hemiLight=new T.HemisphereLight(0xffffff,0x888888,1);scene.add(hemiLight);
  scene.fog=new T.FogExp2(0xffffff,.0005);
  setMood('day',0);
}
function updateEnv(dt,scene,renderer,focus){
  const ms=moodState;
  if(ms.t<1){ms.t=Math.min(1,ms.t+dt/ms.dur);applyMoodMix();ms.envDirty=true}
  else if(ms.auto){ms.hold+=dt;if(ms.hold>(ms.cur==='day'?52:ms.cur==='rain'?30:38)){const i=MOOD_ORDER.indexOf(ms.cur);setMood(MOOD_ORDER[(i+1)%MOOD_ORDER.length],14)}}
  skyU.uCover.value=ENV.cover;skyU.uHigh.value=ENV.high;skyU.uStar.value=ENV.star;skyU.uDisc.value=ENV.disc;skyU.uMoon.value=ENV.moon;
  sunLight.color.copy(ENV.sunCol);sunLight.intensity=ENV.sunI;
  // shadow box follows a snapped focus point so the texel grid stays stable
  const fx=Math.round(focus.x/4)*4,fz=Math.round(focus.z/4)*4;
  sunLight.target.position.set(fx,0,fz);sunLight.position.set(fx,0,fz).addScaledVector(ENV.sunDir,130);
  hemiLight.color.copy(ENV.hemiSky);hemiLight.groundColor.copy(ENV.hemiGnd);hemiLight.intensity=ENV.hemiI;
  scene.fog.color.copy(ENV.fog);scene.fog.density=ENV.fogD;
  scene.environmentIntensity=ENV.envI;
  for(const g of GLOW)g.m.emissiveIntensity=lerp(g.day,g.night,ENV.lamp);
  ms.envClock-=dt;
  if(ms.envDirty&&ms.envClock<=0){
    skyU.uEnvMode.value=1;const rt=pmrem.fromScene(envScene,0,.1,100);skyU.uEnvMode.value=0;
    scene.environment=rt.texture;if(envRT)envRT.dispose();envRT=rt;ms.envDirty=ms.t<1;ms.envClock=.4;
  }
}
