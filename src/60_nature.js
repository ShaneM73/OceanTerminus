/* ---------- nature: sakura, petals, grass, flowers, rocks, islands, lighthouse, boats, gulls ---------- */
const TREES=[];   // {c:Vector3 crown centre, r}
function swayPatch(m,code){
  m.onBeforeCompile=sh=>{sh.uniforms.uTime=SH.uTime;sh.uniforms.uWind=SH.uWind;
    sh.vertexShader='uniform float uTime,uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code);
    if(m.userData.softNormal)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);');};
  return m;
}
function perpDir(d,a){const u=Math.abs(d.y)<.9?V3(0,1,0):V3(1,0,0),e1=u.cross(d).normalize(),e2=d.clone().cross(e1);return e1.multiplyScalar(Math.cos(a)).add(e2.multiplyScalar(Math.sin(a)))}
function initNatureMaterials(){
  TEX.bark=canvasTex(128,256,(g,w,h)=>{g.fillStyle='#6e574d';g.fillRect(0,0,w,h);const r=mulberry32(6);
    for(let i=0;i<260;i++){g.globalAlpha=.25+r()*.4;g.strokeStyle=['#4a372f','#8a7265','#3a2a24','#9b8474'][i%4];g.lineWidth=1+r()*2.5;const x=r()*w,y=r()*h,l=10+r()*46;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+r()*6-3,y+l*.3,x+r()*6-3,y+l*.6,x+r()*8-4,y+l);g.stroke()}
    for(let i=0;i<26;i++){g.globalAlpha=.5;g.fillStyle='#b9a596';g.fillRect(r()*w,r()*h,6+r()*12,1.5)}g.globalAlpha=1},{repeat:true});
  M.bark=mat(0xffffff,.95,0,{map:TEX.bark});
  TEX.blossom=canvasTex(256,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);const r=mulberry32(21);
    const flower=(x,y,s,rot)=>{const cols=['#fff3f7','#ffe1ea','#ffd0de','#ffc3d6'];const c=cols[Math.floor(r()*cols.length)];
      for(let k=0;k<5;k++){const a=rot+k/5*TAU;g.fillStyle=c;g.beginPath();g.ellipse(x+Math.cos(a)*s*.52,y+Math.sin(a)*s*.52,s*.5,s*.36,a,0,TAU);g.fill()}
      g.fillStyle='#f08aa8';g.beginPath();g.arc(x,y,s*.2,0,TAU);g.fill();g.fillStyle='#ffe08a';g.beginPath();g.arc(x,y,s*.08,0,TAU);g.fill()};
    for(let i=0;i<40;i++){const a=r()*TAU,d=Math.pow(r(),.8)*82;flower(128+Math.cos(a)*d,128+Math.sin(a)*d,15+r()*13,r()*TAU)}
    for(let i=0;i<12;i++){const a=r()*TAU,d=r()*46;flower(128+Math.cos(a)*d,128+Math.sin(a)*d,20+r()*10,r()*TAU)}
  });
  M.blossom=new T.MeshStandardMaterial({map:TEX.blossom,alphaTest:.42,side:T.DoubleSide,vertexColors:true,roughness:.95,emissive:0xff8fb4,emissiveIntensity:.12});
  M.blossom.userData.softNormal=true;
  swayPatch(M.blossom,`float sw=sin(uTime*1.3+position.x*.33+position.z*.27)+.5*sin(uTime*2.6+position.z*.9+position.y*.6);
    transformed.x+=sw*.06*uWind; transformed.z+=cos(uTime*1.05+position.x*.4+position.y*.3)*.04*uWind; transformed.y+=sin(uTime*1.9+position.x*1.3+position.z*1.1)*.022*uWind;`);
}
function buildSakura(scene,x,z,scale,lean,sd){
  seed(sd);
  const y0=terrainH(x,z)-.2,B=new Batch(),clusters=[];
  const branch=(p,dir,len,r,depth)=>{
    const pts=[p.clone()],d=dir.clone();let q=p.clone();
    for(let i=1;i<=3;i++){d.add(V3(rnd(-.3,.3),depth===0?rnd(.0,.2):rnd(-.16,.14),rnd(-.3,.3)).multiplyScalar(depth===0?.35:.6)).normalize();q=q.clone().addScaledVector(d,len/3);pts.push(q)}
    const r1=r*(depth>=3?.3:.55);
    B.add(tube(pts,r,r1,depth<2?9:5,3),M.bark);
    if(depth>=3){clusters.push({p:q,r:rnd(1.15,1.65)*scale});clusters.push({p:pts[2],r:rnd(.9,1.3)*scale});return}
    if(depth===2)clusters.push({p:q,r:rnd(.9,1.2)*scale});
    const nb=depth===0?4:(rnd()<.45?3:2),a0=rnd(TAU);
    for(let k=0;k<nb;k++){
      const sp=depth===0?rnd(.75,1.15):rnd(.45,.95),nd=d.clone().multiplyScalar(Math.cos(sp)).add(perpDir(d,a0+k/nb*TAU+rnd(-.5,.5)).multiplyScalar(Math.sin(sp)));
      nd.y=nd.y*.72+.2;nd.normalize();
      branch(q,nd,len*rnd(.66,.86),r1,depth+1);
    }
  };
  branch(V3(x,y0,z),V3(lean[0],1,lean[1]).normalize(),2.9*scale,.30*scale,0);
  // root flare
  for(let k=0;k<5;k++){const a=k/5*TAU+rnd(.5);B.add(tube([[x,y0+.9*scale,z],[x+Math.cos(a)*.35*scale,y0+.3,z+Math.sin(a)*.35*scale],[x+Math.cos(a)*.95*scale,y0+.02,z+Math.sin(a)*.95*scale]],.17*scale,.05*scale,6,3),M.bark)}
  B.build(scene);
  // blossoms: cards with puffy (cluster-centred) normals
  let cmin=1e9,cmax=-1e9;const cc=V3();for(const c of clusters){cmin=Math.min(cmin,c.p.y-c.r);cmax=Math.max(cmax,c.p.y+c.r);cc.add(c.p)}cc.multiplyScalar(1/clusters.length);
  const pos=[],nor=[],uv=[],col=[],idx=[];const deep=new T.Color(0xe9769f),mid=new T.Color(0xffbdd3),pale=new T.Color(0xfff6f9),c0=new T.Color();
  const r1=V3(),r2=V3(),n=V3(),p=V3(),o=V3();let vi=0;
  for(const c of clusters){
    const cnt=Math.round(40*c.r*c.r/(scale*scale)+10);
    for(let i=0;i<cnt;i++){
      do{o.set(rnd(-1,1),rnd(-1,1),rnd(-1,1))}while(o.lengthSq()>1);
      o.y*=.72;p.copy(c.p).addScaledVector(o,c.r);
      n.copy(o).multiplyScalar(.9).add(V3().subVectors(p,cc).normalize().multiplyScalar(.45));n.y+=.42;n.normalize();
      r1.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).normalize();r2.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).cross(r1).normalize();
      const s=rnd(.5,.9)*Math.sqrt(scale)*.47;
      const t=clamp((p.y-cmin)/(cmax-cmin),0,1),k=clamp(t*.5+(o.y/.72*.5+.5)*.32+o.length()*.2+rnd(-.2,.22),0,1);
      c0.copy(deep).lerp(mid,sstep(0,.5,k)).lerp(pale,sstep(.45,1,k));
      const fl=rnd()<.5?1:0;
      for(const [a,b,u,v] of[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]]){
        pos.push(p.x+r1.x*a*s+r2.x*b*s,p.y+r1.y*a*s+r2.y*b*s,p.z+r1.z*a*s+r2.z*b*s);nor.push(n.x,n.y,n.z);uv.push(fl?1-u:u,v);col.push(c0.r,c0.g,c0.b)}
      idx.push(vi,vi+1,vi+2,vi,vi+2,vi+3);vi+=4;
    }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);
  const me=new T.Mesh(g,M.blossom);me.castShadow=true;me.receiveShadow=true;scene.add(me);APP.noRefract.push(me);
  TREES.push({c:cc.clone(),r:(cmax-cmin)*.6,top:cmax,bot:cmin});
}
/* ----- falling & floating petals ----- */
let petalU;
function buildPetals(scene){
  seed(909);
  const NF=2400,NW=1900,NP=260,N=NF+NW+NP,org=new Float32Array(N*3),sd=new Float32Array(N*4);
  for(let i=0;i<N;i++){
    let x,y,z;
    if(i<NF){const t=TREES[Math.floor(rnd(TREES.length))];const a=rnd(TAU),d=Math.sqrt(rnd())*t.r*1.05;x=t.c.x+Math.cos(a)*d;z=t.c.z+Math.sin(a)*d;y=lerp(t.bot+.4,t.top,rnd())}
    else if(i<NF+NW){x=1.3-Math.pow(rnd(),1.5)*34;z=rnd(-56,56);if(rnd()<.25){x=rnd(-6,24);z=rnd(-40,40)}y=-1}
    else{x=rnd(1.8,6.7);z=rnd(-19.5,19.5);y=-1}
    org[i*3]=x;org[i*3+1]=y;org[i*3+2]=z;sd[i*4]=rnd();sd[i*4+1]=rnd();sd[i*4+2]=rnd();sd[i*4+3]=rnd();
  }
  const g=new T.InstancedBufferGeometry();const q=new T.PlaneGeometry(1,1);
  g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('uv',q.attributes.uv);
  g.setAttribute('aOrigin',new T.InstancedBufferAttribute(org,3));g.setAttribute('aSeed',new T.InstancedBufferAttribute(sd,4));g.instanceCount=N;
  petalU={uTime:SH.uTime,uWind:SH.uWind,uLight:{value:new T.Color(1,1,1)},uFog:{value:ENV.fog},uFogD:{value:.0005}};
  const m=new T.ShaderMaterial({uniforms:petalU,side:T.DoubleSide,
    vertexShader:/* glsl */`
attribute vec3 aOrigin; attribute vec4 aSeed; uniform float uTime,uWind; varying vec2 vUv; varying float vFade,vSh,vDist;
float groundY(vec2 p){
  if(p.x>1.52&&p.x<6.9&&abs(p.y)<20.) return 1.012;
  float fx=(p.x-17.)/13.5, fz=p.y/30.; float f=1.-fx*fx-fz*fz;
  return mix(.012,.9,smoothstep(.02,.42,f));
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  vUv=uv;
  float T=mix(16.,26.,aSeed.x), ph=fract(uTime/T+aSeed.y), t=ph*T;
  vec2 wind=vec2(-1.25,.32)*mix(.7,1.3,aSeed.w)*(.6+.4*uWind);
  float vf=mix(.5,.95,aSeed.z);
  float oy=aOrigin.y;
  float tl=0.;
  if(oy>0.){ float tg=oy/vf; float g0=groundY(aOrigin.xz+wind*tg*.9); tl=max(oy-g0,0.)/vf; } else { oy=groundY(aOrigin.xz); }
  float te=min(t,tl), landed=step(tl,t);
  vec3 p=vec3(aOrigin.x,oy-vf*te,aOrigin.z);
  p.xz+=wind*te+vec2(sin(te*.9+aSeed.x*30.),cos(te*.7+aSeed.y*30.))*.5*smoothstep(0.,2.,te);
  p.xz+=vec2(-.06,.025)*(t-te)*step(p.y,.5);
  p.y+=(1.-landed)*sin(te*2.3+aSeed.w*20.)*.07;
  float sz=mix(.05,.085,aSeed.y);
  vec3 q=vec3(position.x*sz,0.,position.y*sz*1.25);
  q.xz=rot(aSeed.x*6.283+(t-te)*.08)*q.xz;
  float fl=1.-landed;
  q.yz=rot((te*mix(1.6,3.4,aSeed.z)+aSeed.w*6.)*fl)*q.yz;
  q.xy=rot((te*mix(1.2,2.6,aSeed.x)+aSeed.y*6.)*fl)*q.xy;
  vSh=.78+.22*abs(cos(te*2.+aSeed.x*9.))*fl+.16*landed;
  vFade=smoothstep(0.,.04,ph)*(1.-smoothstep(.9,1.,ph));
  vec4 mv=viewMatrix*vec4(p+q,1.); vDist=-mv.z; gl_Position=projectionMatrix*mv;
}`,
    fragmentShader:/* glsl */`
uniform vec3 uLight,uFog; uniform float uFogD; varying vec2 vUv; varying float vFade,vSh,vDist;
void main(){
  vec2 p=vUv*2.-1.;
  float w=.92*pow(max(smoothstep(-1.,-.05,p.y),1e-5),.65)*sqrt(max(1.-p.y*p.y,0.));
  if(abs(p.x)>w) discard;
  if(p.y>.66&&abs(p.x)<(p.y-.66)*.7) discard;
  float n=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  if(vFade<n) discard;
  vec3 col=mix(vec3(1.,.66,.78),vec3(1.,.93,.95),smoothstep(-.9,.5,p.y))*uLight*vSh;
  col=mix(col,uFog,1.-exp(-uFogD*uFogD*vDist*vDist));
  gl_FragColor=vec4(col,1.);
}`});
  const me=new T.Mesh(g,m);me.frustumCulled=false;me.renderOrder=4;scene.add(me);APP.noRefract.push(me);
  return me;
}
/* ----- grass & flowers ----- */
function landOK(x,z,y){
  if(y<.45)return false;
  if(x<PLAT.x1+.2&&Math.abs(z)<20.3)return false;
  if(x>6.5&&x<13.5&&z>-8.7&&z<4.7)return false;
  return true;
}
function buildGrass(scene){
  seed(31);
  const bg=new T.PlaneGeometry(.07,.42,1,3);bg.translate(0,.21,0);
  { const p=bg.attributes.position,nr=bg.attributes.normal;for(let i=0;i<p.count;i++){const t=p.getY(i)/.42;p.setX(i,p.getX(i)*(1-t*.9));p.setZ(i,t*t*.1);nr.setXYZ(i,0,.94,.34)}
    const a=new T.Color(0x3a7a36),b=new T.Color(0xa9d46c);setVColor(bg,(c,x,y)=>c.copy(a).lerp(b,Math.pow(y/.42,1.2))); }
  const gm=swayPatch(mat(0xffffff,.85,0,{vertexColors:true,side:T.DoubleSide}),
    `#ifdef USE_INSTANCING
      vec3 ip=instanceMatrix[3].xyz; float hh=position.y*position.y;
      transformed.x+=(sin(uTime*1.8+ip.x*.6+ip.z*.4)+.4*sin(uTime*3.7+ip.x*1.7))*hh*.9*uWind; transformed.z+=cos(uTime*1.4+ip.z*.7)*hh*.5*uWind;
     #endif`);
  gm.userData.softNormal=true;
  const N=34000,im=new T.InstancedMesh(bg,gm,N),m4=new T.Matrix4(),c=new T.Color();let n=0,guard=0;
  while(n<N&&guard++<N*12){
    const x=rnd(3,33),z=rnd(-33,33),y=terrainH(x,z);if(!landOK(x,z,y))continue;
    const d=Math.abs(x-14.5-Math.sin(z*.25)*1.2);if(d<.8&&z>-9&&z<16&&rnd()<.9)continue;
    const s=rnd(.5,1.15)*(y<.6?.6:1);m4.copy(X(x,y-.02,z,rnd(-.25,.25),rnd(TAU),0,s,s*rnd(.8,1.3),s));im.setMatrixAt(n,m4);
    const k=fbm(x*.3,z*.3,2);c.setHSL(.25+k*.08,.42,.46+rnd(-.07,.07));im.setColorAt(n,c);n++;
  }
  im.count=n;im.receiveShadow=true;im.frustumCulled=false;scene.add(im);APP.noRefract.push(im);APP.noReflect.push(im);
  // flowers
  const fgList=[];for(let k=0;k<5;k++){const a=k/5*TAU;const pg=new T.CircleGeometry(.5,7);pg.scale(.5,.34,1);pg.translate(.42,0,0);pg.rotateZ(a);fgList.push(pg.toNonIndexed())}
  const cg=new T.CircleGeometry(.17,8).toNonIndexed();cg.translate(0,0,.02);
  for(const g of fgList)setVColor(g,c=>c.set(0xffffff));setVColor(cg,c=>c.set(0xffd86a));
  const fg=T.mergeGeometries([...fgList,cg]);fg.rotateX(-PI/2);
  { const nr=fg.attributes.normal;for(let i=0;i<nr.count;i++)nr.setXYZ(i,0,1,0) }
  const fm=swayPatch(mat(0xffffff,.8,0,{vertexColors:true,side:T.DoubleSide}),
    `#ifdef USE_INSTANCING
      vec3 ip=instanceMatrix[3].xyz; transformed.x+=sin(uTime*1.8+ip.x*.6+ip.z*.4)*.25*uWind; transformed.z+=cos(uTime*1.4+ip.z*.7)*.15*uWind;
     #endif`);
  const NFl=3600,fi=new T.InstancedMesh(fg,fm,NFl);n=0;guard=0;
  const themes=[[0x8fc4ff,0xa8d4ff,0x7fb2f5],[0xffffff,0xfff6e0],[0xffe14a,0xffd020],[0xff9fc0,0xffc0d6,0xff7fa8],[0xc9a6ff,0xe2ccff]];
  const patches=[];for(let k=0;k<60;k++)patches.push({x:rnd(7,31),z:rnd(-30,30),r:rnd(1.2,3.6),th:themes[Math.floor(rnd(themes.length))],h:rnd(.2,.36)});
  while(n<NFl&&guard++<NFl*30){
    const pc=patches[Math.floor(rnd(patches.length))],a=rnd(TAU),d=Math.sqrt(rnd())*pc.r,x=pc.x+Math.cos(a)*d,z=pc.z+Math.sin(a)*d,y=terrainH(x,z);
    if(!landOK(x,z,y))continue;
    const s=rnd(.09,.16)*(pc.th===themes[2]?.8:1);m4.copy(X(x,y+pc.h*rnd(.7,1.2),z,rnd(-.4,.4),rnd(TAU),rnd(-.4,.4),s));fi.setMatrixAt(n,m4);c.set(pc.th[Math.floor(rnd(pc.th.length))]);fi.setColorAt(n,c);n++;
  }
  fi.count=n;fi.frustumCulled=false;scene.add(fi);APP.noRefract.push(fi);APP.noReflect.push(fi);
}
/* ----- rocks ----- */
function buildRocks(scene){
  seed(5);
  TEX.rockN=normalTex(256,(x,y)=>{const u=x/256*6,v=y/256*6;let h=0,a=.5,f=1;for(let i=0;i<5;i++){h+=a*Math.abs(vnoise(u*f+i*3.7,v*f+i*1.9,6*f)*2-1);a*=.55;f*=2}return h},2.6);
  M.rock=mat(0xffffff,.9,0,{vertexColors:true,normalMap:TEX.rockN,normalScale:new T.Vector2(1.1,1.1)});
  const B=new Batch(),base=new T.Color(0x8d8478),dark=new T.Color(0x3f3d3c),moss=new T.Color(0x6f9450),warm=new T.Color(0xb3a089),lightc=new T.Color(0xcfc4b0);
  const pn=V3(),q=V3();
  const rock=(x,z,sx,sy,sz,sink=.22)=>{
    const g=new T.SphereGeometry(1,30,22),p=g.attributes.position,sd=rnd(100),uvA=g.attributes.uv;
    const y0=Math.max(terrainH(x,z),-1.2)+sy*(1-sink)-.1,ry=rnd(TAU);
    const cuts=[];for(let k=0;k<9;k++){pn.set(rnd(-1,1),rnd(-.5,1),rnd(-1,1)).normalize();cuts.push([pn.clone(),rnd(.52,.86)])}
    for(let i=0;i<p.count;i++){q.set(p.getX(i),p.getY(i),p.getZ(i));
      const n=fbm3(q.x*1.1+sd,q.y*1.1,q.z*1.1,4);q.multiplyScalar(.84+n*.5);
      for(const [cn,cd] of cuts){const d=q.dot(cn)-cd;if(d>0)q.addScaledVector(cn,-d*.92)}
      q.multiplyScalar(1+(fbm3(q.x*4+sd,q.y*4,q.z*4,3)-.5)*.12);
      if(q.y<-.5)q.y=-.5+(q.y+.5)*.3;
      p.setXYZ(i,q.x*sx,q.y*sy,q.z*sz);uvA.setXY(i,uvA.getX(i)*Math.max(2,Math.round(sx*2.2)),uvA.getY(i)*Math.max(1,Math.round(sy*2)))}
    g.rotateY(ry);g.translate(x,y0,z);g.computeVertexNormals();
    const nr=g.attributes.normal;
    setVColor(g,(c,wx_,wy,wz,i)=>{const n=fbm3(wx_*.9,wy*.9,wz*.9,3),ny=nr.getY(i);c.copy(base).lerp(warm,n).lerp(lightc,sstep(.3,.95,ny)*.45);c.multiplyScalar(.74+n*.4);
      c.lerp(dark,(1-sstep(.0,.16+n*.14,wy))*.55);if(ny>.7&&wy>.5)c.lerp(moss,sstep(.7,.92,ny)*sstep(.35,.7,n+.2)*.85)});
    B.add(g,M.rock);
  };
  const list=[[-12.5,25.5,1.6,1.5,1.3],[-15.2,27.2,2.4,2.3,1.9],[-11.3,29.3,.9,.8,1.0],[-18.6,25.2,1.1,.9,.9],[-8.8,22.6,.6,.5,.7],[-21,31,1.4,1.1,1.2],
    [5.2,23.4,1.3,1.1,1.1],[8.6,27.6,1.9,1.6,1.5],[11.5,29.5,1.0,.8,.9],[25,23,1.7,1.5,1.6],[31,9,2.0,1.7,1.7],[31.5,-12,1.6,1.4,1.4],[23,-27,2.1,1.7,1.8],[10.5,-26.5,1.3,1.1,1.2],[6.2,-23,1.0,.9,.9],[32,-2,1.0,.8,.9],
    [-34,-10,2.6,2.0,2.0],[-37.5,-6,1.5,1.2,1.3],[-30.5,-14.5,1.2,1.0,1.0],[-56,44,3.0,2.6,2.4],[-60,40,1.6,1.3,1.4],[-26,-48,1.8,1.5,1.5],[40,52,2.6,2.1,2.2],[-9,-62,1.4,1.2,1.2],[-7.5,-64.5,.8,.7,.8]];
  for(const r of list)rock(...r);
  for(let k=0;k<26;k++){const a=rnd(TAU),d=rnd(.9,1.08);const x=ISLE.cx+Math.cos(a)*ISLE.rx*d,z=Math.sin(a)*ISLE.rz*d;if(x<7.5&&Math.abs(z)<22)continue;const s=rnd(.3,.8);rock(x,z,s*rnd(.9,1.4),s*.9,s*rnd(.9,1.3),.5)}
  B.build(scene);
}
/* ----- islands, lighthouse, mountains ----- */
function islandGeo(rx,rz,H,sd,res,steep=1.3){
  const g=grid(rx*2.3,rz*2.3,res,res,(x,z)=>{
    const d=Math.hypot(x/rx,z/rz),n=fbm(x/rx*2.2+sd,z/rz*2.2+sd*.7,4);
    const m=Math.pow(sstep(1.05,.1,d+(n-.5)*.5),steep);
    return -2+m*H*(.55+n*.9)+ (m>0?1.6*sstep(0,.2,m):0);
  });
  const nr=g.attributes.normal,rock=new T.Color(0x8f897f),green=new T.Color(0x3f7f5a),green2=new T.Color(0x66a05e),sand=new T.Color(0xd8cba6);
  setVColor(g,(c,x,y,z,i)=>{const n=fbm(x*.08+sd,z*.08,3);const sl=nr.getY(i);
    c.copy(green).lerp(green2,n);if(sl<.86)c.lerp(rock,sstep(.86,.62,sl));if(y<1.2)c.lerp(sand,sstep(1.2,.2,y));c.multiplyScalar(.85+n*.3)});
  return g;
}
let lighthouse;
function buildDistant(scene){
  seed(11);
  M.land=mat(0xffffff,.95,0,{vertexColors:true});
  const LX=-108,LZ=-392;
  const li=new T.Mesh(islandGeo(44,34,9,3.3,56,1.1),M.land);li.position.set(LX,0,LZ);li.receiveShadow=true;scene.add(li);
  // lighthouse
  const B=new Batch(),g=new T.Group(),by=terrainIsl(44,34,9,3.3,0,0)-.6;
  const lathe=(pts,m,seg=28)=>B.add(new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),seg),m);
  const rad=h=>2.75-h*.058;
  lathe([[3.3,0],[3.3,.7],[rad(.7),.9]],M.concrete);
  lathe([[rad(.9),.9],[rad(6),6]],M.white);lathe([[rad(6),6],[rad(9.5),9.5]],M.red);lathe([[rad(9.5),9.5],[rad(14.5),14.5]],M.white);lathe([[rad(14.5),14.5],[rad(17),17],[rad(17)+.5,17.4]],M.red);
  B.add(cyl(2.75,2.6,.28,28),M.concrete,X(0,17.54,0));
  B.add(new T.TorusGeometry(2.7,.04,6,36).rotateX(PI/2),M.iron,X(0,18.6,0));B.add(new T.TorusGeometry(2.7,.03,6,36).rotateX(PI/2),M.iron,X(0,18.15,0));
  for(let k=0;k<16;k++){const a=k/16*TAU;B.add(cyl(.035,.035,1.0,5),M.iron,X(Math.cos(a)*2.7,18.14,Math.sin(a)*2.7))}
  B.add(cyl(1.5,1.55,.5,20),M.white,X(0,17.9,0));
  B.add(cyl(1.42,1.42,2.2,20,true),M.glass,X(0,19.25,0));
  for(let k=0;k<10;k++){const a=k/10*TAU;B.add(box(.07,2.2,.07),M.iron,X(Math.cos(a)*1.43,19.25,Math.sin(a)*1.43,0,-a,0))}
  B.add(new T.ConeGeometry(1.85,1.5,20),M.red,X(0,21.1,0));B.add(cyl(1.62,1.62,.14,20),M.red,X(0,20.38,0));B.add(sph(.22,10,8),M.gold,X(0,21.95,0));B.add(cyl(.02,.02,1.0,5),M.iron,X(0,22.5,0));
  M.lhLamp=glowMat(0xfff6d8,0xffe6a0,1.2,14);B.add(sph(.6,14,10),M.lhLamp,X(0,19.2,0));
  for(const [h,a] of[[3.5,0.3],[7.8,2.2],[12,4.0]])B.add(rbox(.5,.9,.2,.2),M.black,X(Math.cos(a)*(rad(h)-.02),h,Math.sin(a)*(rad(h)-.02),0,-a+PI/2,0));
  B.add(rbox(1.0,1.9,.24,.3),M.ironGreen,X(0,1.7,rad(1.7)-.02));
  // keeper's house
  B.add(box(5.2,2.6,3.6),M.white,X(6.2,1.3,1.5));
  { const rs=new T.Shape();rs.moveTo(-2.1,0);rs.lineTo(2.1,0);rs.lineTo(0,1.5);rs.lineTo(-2.1,0);B.add(extrudeShape(rs,5.7),M.red,X(3.35,2.6,1.5,0,PI/2,0)); }
  for(const dx of[-1.3,1.3])B.add(box(.9,.9,.06),M.winGlow,X(6.2+dx,1.5,3.31));
  B.build(g);g.position.set(LX,by,LZ);scene.add(g);
  // rotating beam
  const beamM=new T.ShaderMaterial({uniforms:{uI:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false,
    vertexShader:`varying float vT; varying vec3 vN,vV; void main(){ vT=uv.y; vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader:`uniform float uI; varying float vT; varying vec3 vN,vV; void main(){ float f=abs(dot(normalize(vN),normalize(vV))); gl_FragColor=vec4(vec3(1.,.93,.72)*uI*pow(clamp(vT,0.,1.),1.6)*(.25+.75*f*f),1.); }`});
  const beam=new T.Group();
  for(const s of[0,PI]){const cg=new T.ConeGeometry(7.5,300,20,1,true);cg.translate(0,-150,0);cg.rotateZ(PI/2);const b=new T.Mesh(cg,beamM);b.rotation.y=s;b.frustumCulled=false;beam.add(b)}
  beam.position.set(LX,by+19.2,LZ);beam.rotation.z=.0;scene.add(beam);APP.noRefract.push(beam);
  lighthouse={beam,beamM,pos:V3(LX,by+19.2,LZ)};
  onUpdate((t)=>{beam.rotation.y=t*.35;beamM.uniforms.uI.value=sstep(.6,1,ENV.lamp)*.2;beam.visible=ENV.lamp>.61});
  // far islands
  for(const [x,z,rx,rz,H,sd] of[[520,-980,300,170,75,1.1],[-760,-1500,460,250,130,2.4],[980,-260,320,210,64,5.2],[-980,360,420,280,100,7.9],[300,1200,340,220,85,9.3],[-330,-640,90,60,22,4.4],[230,-520,60,44,16,6.1]]){
    const m=new T.Mesh(islandGeo(rx,rz,H,sd,34),M.land);m.position.set(x,0,z);scene.add(m);
  }
  // pale blue mountains on the horizon (fog‑independent silhouettes)
  M.mount1=new T.MeshBasicMaterial({color:0x88aadd,fog:false});M.mount2=new T.MeshBasicMaterial({color:0xa0c0ee,fog:false});
  const ring=(R,Hm,ranges,sd,m)=>{const pos=[],idx=[];let vi=0;
    for(const [a0,a1] of ranges){const n=Math.round((a1-a0)*2.2);
      for(let i=0;i<=n;i++){const t=i/n,a=(a0+(a1-a0)*t)*PI/180,w=Math.pow(Math.sin(t*PI),.6);
        const rdg=fbm(a*7+sd,sd,5)*.75+Math.abs(vnoise(a*23+sd,1.3)-.5)*.5,h=Hm*w*(.25+rdg*.95);
        pos.push(Math.cos(a)*R,-30,Math.sin(a)*R,Math.cos(a)*R,h,Math.sin(a)*R);if(i<n)idx.push(vi,vi+1,vi+2,vi+1,vi+3,vi+2);vi+=2}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);
    const me=new T.Mesh(g,m);me.frustumCulled=false;me.material.side=T.DoubleSide;scene.add(me)};
  ring(8200,640,[[-62,58],[122,257]],3.1,M.mount2);
  ring(6900,430,[[-46,40],[135,246]],8.7,M.mount1);
}
function terrainIsl(rx,rz,H,sd,x,z){const d=Math.hypot(x/rx,z/rz),n=fbm(x/rx*2.2+sd,z/rz*2.2+sd*.7,4),m=Math.pow(sstep(1.05,.1,d+(n-.5)*.5),1.1);return -2+m*H*(.55+n*.9)+(m>0?1.6*sstep(0,.2,m):0)}
/* ----- sail boats ----- */
function buildBoats(scene){
  M.sail=mat(0xfffdf6,.9,0,{side:T.DoubleSide});M.hull=mat(0xffffff,.45,0,{vertexColors:true});
  const mk=(sailCol)=>{
    const B=new Batch(),g=new T.Group();
    const hg=new T.SphereGeometry(1,20,12),p=hg.attributes.position;
    for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>0)y=0;const bow=sstep(.1,1,z);x*=1-bow*.85;y*=1-bow*.35;p.setXYZ(i,x*.95,y*.75+.45,z*3.1)}
    hg.computeVertexNormals();setVColor(hg,(c,x,y)=>c.set(y>.3?0xffffff:(y>.18?0x2a5f9e:0xf4f1e8)));
    B.add(hg,M.hull);
    B.add(rbox(1.1,.4,1.6,.12),M.white,X(0,.62,-.5));B.add(box(1.5,.03,4.4),M.woodWarm,X(0,.455,-.3));
    B.add(cyl(.045,.06,7.2,8),M.woodWarm,X(0,4.0,.5));B.add(rod([0,1.25,.5],[0,1.35,-2.6],.04,6),M.woodWarm);
    const sailGeo=(pts,belly)=>{const s=new T.Shape();s.moveTo(pts[0][0],pts[0][1]);for(const q of pts.slice(1))s.lineTo(q[0],q[1]);const sg=new T.ShapeGeometry(s);const tess=new T.BufferGeometry();
      // subdivide for a soft belly
      const P=sg.attributes.position,a=V3(P.getX(0),P.getY(0),0),b=V3(P.getX(1),P.getY(1),0),c=V3(P.getX(2),P.getY(2),0),n=8,v=[],ix=[];
      for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,w=j/n,q=a.clone().multiplyScalar(1-u-w).add(b.clone().multiplyScalar(u)).add(c.clone().multiplyScalar(w));v.push(q.x,q.y,belly*Math.sin(u*PI)*Math.sin((u+w)*PI*.5+.4)*4*u*w*(1-u-w)*6)}
      const id=(i,j)=>{let k=0;for(let q=0;q<i;q++)k+=n-q+1;return k+j};
      for(let i=0;i<n;i++)for(let j=0;j<n-i;j++){ix.push(id(i,j),id(i+1,j),id(i,j+1));if(j<n-i-1)ix.push(id(i+1,j),id(i+1,j+1),id(i,j+1))}
      tess.setAttribute('position',new T.Float32BufferAttribute(v,3));tess.setIndex(ix);tess.computeVertexNormals();return tess};
    const ms=sailCol?mat(sailCol,.9,0,{side:T.DoubleSide}):M.sail;
    B.add(sailGeo([[0,0],[2.9,0],[0,5.9]],.5),ms,X(.0,1.5,.42,0,PI/2,0));
    B.add(sailGeo([[0,0],[-2.3,-.1],[0,4.6]],-.4),M.sail,X(0,1.3,.62,0,PI/2,0));
    B.add(rod([0,7.5,.5],[0,.75,3.0],.012,4),M.wire);
    B.build(g);
    const fl=new T.Mesh(new T.PlaneGeometry(.5,.24).translate(.25,0,0),mat(0xe9483a,.8,0,{side:T.DoubleSide}));fl.position.set(0,7.75,.5);fl.rotation.y=PI/2;g.add(fl);
    return g;
  };
  const boats=[{x:-62,z:-118,h:2.3,v:.55,c:0},{x:-150,z:28,h:.5,v:.4,c:0xffe3ea},{x:74,z:-250,h:-2.0,v:.6,c:0},{x:-240,z:-210,h:1.2,v:.5,c:0xe8f4ff}];
  for(const b of boats){const g=mk(b.c);scene.add(g);b.g=g;b.x0=b.x;b.z0=b.z;
    onUpdate((t,dt)=>{b.x+=Math.sin(b.h)*b.v*dt;b.z+=Math.cos(b.h)*b.v*dt;if(Math.hypot(b.x-b.x0,b.z-b.z0)>260){b.h+=PI}
      g.position.set(b.x,-.08+Math.sin(t*.9+b.x0)*.05,b.z);g.rotation.set(Math.sin(t*.7+b.z0)*.035,b.h,.10+Math.sin(t*.8+b.x0)*.045,'YXZ')});}
}
/* ----- sea gulls ----- */
function buildGulls(scene){
  seed(64);
  M.gull=mat(0xffffff,.8,0,{vertexColors:true,side:T.DoubleSide});
  const wing=(s)=>{const sh=new T.Shape();sh.moveTo(0,-.09);sh.lineTo(.34,-.1);sh.quadraticCurveTo(.62,-.06,.82,-.02);sh.lineTo(.84,.03);sh.quadraticCurveTo(.5,.12,.3,.1);sh.lineTo(0,.1);sh.lineTo(0,-.09);
    const g=new T.ShapeGeometry(sh,5);g.rotateX(-PI/2);if(s<0){g.scale(-1,1,1)}const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,-Math.pow(Math.abs(p.getX(i)),2)*.12);
    setVColor(g,(c,x)=>c.set(Math.abs(x)>.66?0x30343c:(Math.abs(x)>.5?0xaab2be:0xf6f8fa)));g.computeVertexNormals();return g};
  const wl=wing(1),wr=wing(-1);
  const bg=new T.SphereGeometry(1,10,8);bg.scale(.075,.07,.24);setVColor(bg,(c,x,y,z)=>c.set(z>.2?0xffc84a:0xffffff));
  const tg=new T.ConeGeometry(.05,.16,6);tg.rotateX(-PI/2);tg.translate(0,0,-.26);setVColor(tg,c=>c.set(0xf0f2f4));
  const gulls=[];
  const flocks=[{c:[-8,13,6],r:[14,34],n:6},{c:[-108,24,-392],r:[20,50],n:4},{c:[-60,20,-80],r:[40,90],n:4},{c:[20,16,-10],r:[20,40],n:3}];
  for(const f of flocks)for(let i=0;i<f.n;i++){
    const g=new T.Group(),b=new T.Mesh(bg,M.gull),t2=new T.Mesh(tg,M.gull),l=new T.Mesh(wl,M.gull),r=new T.Mesh(wr,M.gull);
    l.position.x=.05;r.position.x=-.05;g.add(b,t2,l,r);g.scale.setScalar(rnd(1.0,1.35));scene.add(g);APP.noRefract.push(g);
    gulls.push({g,l,r,c:f.c,rad:rnd(f.r[0],f.r[1]),ph:rnd(TAU),w:rnd(.10,.2)*(rnd()<.5?-1:1),h:rnd(-3,5),fp:rnd(TAU),ff:rnd(6,8),e:rnd(.6,1)});
  }
  onUpdate(t=>{for(const q of gulls){
    const a=q.ph+t*q.w,rx=q.rad,rz=q.rad*q.e;
    const x=q.c[0]+Math.cos(a)*rx+Math.sin(a*2.3+q.fp)*4,z=q.c[2]+Math.sin(a)*rz,y=q.c[1]+q.h+Math.sin(a*1.7+q.fp)*2.5;
    const dx=-Math.sin(a)*rx*q.w,dz=Math.cos(a)*rz*q.w;
    q.g.position.set(x,y,z);q.g.rotation.set(0,Math.atan2(dx,dz),-Math.sign(q.w)*.35,'YXZ');
    const glide=sstep(-.2,.5,Math.sin(t*.35+q.fp*3)),fl=Math.sin(t*q.ff+q.fp)*(.55*glide+.06)+.12;
    q.l.rotation.z=fl;q.r.rotation.z=-fl;}});
}
function updateNature(){
  // petals & blossoms respond to light level
  const k=ENV.sunI*.26*Math.max(ENV.sunDir.y,.2);
  petalU.uLight.value.copy(ENV.sunCol).multiplyScalar(k).add(_foamA.copy(ENV.hemiSky).multiplyScalar(ENV.hemiI*.34));
  petalU.uFogD.value=ENV.fogD;
  M.blossom.emissiveIntensity=.05+.22*clamp(ENV.hemiI*ENV.hemiSky.g,0,1);
  M.mount1.color.copy(ENV.fog).lerp(ENV.mount,.62);M.mount2.color.copy(ENV.fog).lerp(ENV.mount,.36);
}
