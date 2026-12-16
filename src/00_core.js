const T = THREE;
const MANUAL = /manual/.test(location.hash);
const $ = s => document.querySelector(s);

/* ---------- interface language: English by default, 中文 as an option ---------- */
const I18N={
  en:{ title:'The Ocean Terminus', sub:'海 之 终 站', docTitle:'The Ocean Terminus · 海之终站',
    labCam:'CAMERA', cine:'Cinematic', hero:'Seaside', platform:'Platform', walk:'Stroll', follow:'Follow Train', cabin:'Carriage', aerial:'Aerial',
    labMood:'TIME', auto:'Flow', day:'Afternoon', dusk:'Dusk', blue:'Blue Hour', night:'Starry Night', rain:'Drizzle',
    mood_day:'Clear afternoon', mood_dusk:'Romantic dusk', mood_blue:'Blue hour', mood_night:'Starry night', mood_rain:'Misty drizzle',
    t_approach:'Train approaching', t_arriving:'Train arriving', t_open:'Arrived · doors opening', t_dwell:'At the platform', t_close:'Departing soon', t_departA:'Bound for the horizon', t_departB:'Bound for the far shore', t_away:'Awaiting the next train',
    h_cine:'Cinematic · drag to take over the camera', h_orbit:'Drag to orbit · scroll to zoom · right-drag to pan', h_follow:'Follow train · drag to orbit', h_walk:'Platform stroll · drag to look · W A S D / arrow keys to move', h_cabin:'Carriage view · drag to look outside', h_free:'Free camera · drag to orbit · scroll to zoom',
    h_soundOn:'Ambient sound · on', h_soundOff:'Ambient sound · off', h_saved:'Frame saved', h_lang:'Language · English',
    tipSound:'Ambient sound (M)', tipShot:'Save photo (P)', tipHide:'Photo mode · hide interface (H)', tipFull:'Fullscreen (F)', tipLang:'切换到中文 (L)', langBtn:'中',
    photoTip:'H  show interface  ·  P  save photo',
    errLost:'The graphics context was lost (GPU reset or out of memory). Recovering at a lighter quality… If nothing happens, reload the page.', errRun:'Runtime error: ', errInit:'Failed to start: ' },
  zh:{ title:'海之终站', sub:'THE OCEAN TERMINUS', docTitle:'海之终站 · THE OCEAN TERMINUS',
    labCam:'镜头', cine:'电影运镜', hero:'海上远望', platform:'站台', walk:'漫步', follow:'列车跟随', cabin:'车厢观景', aerial:'鸟瞰',
    labMood:'时光', auto:'流转', day:'午后', dusk:'黄昏', blue:'蓝调', night:'星夜', rain:'细雨',
    mood_day:'晴朗午后', mood_dusk:'浪漫黄昏', mood_blue:'蓝调时分', mood_night:'繁星之夜', mood_rain:'朦胧细雨',
    t_approach:'列车驶来', t_arriving:'列车进站中', t_open:'列车到站 · 开门', t_dwell:'停靠中', t_close:'即将发车', t_departA:'列车驶向海天尽头', t_departB:'列车驶向彼岸', t_away:'静候下一班',
    h_cine:'电影运镜 · 拖动画面即可接管镜头', h_orbit:'拖动旋转 · 滚轮缩放 · 右键平移', h_follow:'列车跟随 · 拖动旋转视角', h_walk:'站台漫步 · 拖动环视 · W A S D / 方向键移动', h_cabin:'车厢观景 · 拖动环视窗外', h_free:'自由视角 · 拖动旋转 · 滚轮缩放',
    h_soundOn:'环境音 · 开', h_soundOff:'环境音 · 关', h_saved:'已保存当前画面', h_lang:'界面语言 · 中文',
    tipSound:'环境音 (M)', tipShot:'拍照保存 (P)', tipHide:'摄影模式 · 隐藏界面 (H)', tipFull:'全屏 (F)', tipLang:'Switch to English (L)', langBtn:'EN',
    photoTip:'H 返回界面  ·  P 拍照',
    errLost:'图形上下文已丢失（显卡重置或显存不足），正在以较低画质恢复… 若未自动恢复，请刷新页面。', errRun:'运行出错：', errInit:'初始化失败：' }
};
let LANG='en';
try{ if(localStorage.getItem('ot_lang')==='zh')LANG='zh' }catch(e){}
if(/(^|[#&])zh\b/.test(location.hash))LANG='zh'; else if(/(^|[#&])en\b/.test(location.hash))LANG='en';
const tr = k => (I18N[LANG][k]!==undefined?I18N[LANG][k]:I18N.en[k])||k;
function applyLang(l,save){
  if(l){LANG=l;if(save){try{localStorage.setItem('ot_lang',l)}catch(e){}}}
  document.documentElement.lang=LANG==='zh'?'zh-CN':'en';document.title=tr('docTitle');
  document.querySelectorAll('[data-i18n]').forEach(e=>{e.textContent=tr(e.dataset.i18n)});
  document.querySelectorAll('[data-i18n-title]').forEach(e=>{e.title=tr(e.dataset.i18nTitle)});
  try{ if(moodState.cur){const e=$('#stMood');if(e)e.textContent=tr('mood_'+moodState.cur)} TRAIN._st=null; }catch(e){}   // not initialised yet during the first call
}
applyLang();

/* ---------- math / random / noise ---------- */
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let _rng = mulberry32(1207);
const seed = s => { _rng = mulberry32(s); };
const rnd = (a=1,b) => b===undefined ? _rng()*a : a+(b-a)*_rng();
const pick = arr => arr[Math.floor(_rng()*arr.length)];
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const lerp = (a,b,t) => a+(b-a)*t;
const sstep = (a,b,x) => { const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const ease = t => t*t*(3-2*t);
const PI = Math.PI, TAU = Math.PI*2;

function h2(x,y){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function h3(x,y,z){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(z|0,1440662683))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y,per){
  const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  const w=per?(a=>((a%per)+per)%per):(a=>a);
  const a=h2(w(xi),w(yi)),b=h2(w(xi+1),w(yi)),c=h2(w(xi),w(yi+1)),d=h2(w(xi+1),w(yi+1));
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
}
function fbm(x,y,oct=4,per=0){let s=0,a=.5,f=1,n=0;for(let i=0;i<oct;i++){s+=a*vnoise(x*f+i*17.3,y*f+i*9.1,per?per*f:0);n+=a;a*=.5;f*=2}return s/n}
function vnoise3(x,y,z){
  const xi=Math.floor(x),yi=Math.floor(y),zi=Math.floor(z);let u=x-xi,v=y-yi,w=z-zi;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
  const L=(a,b,t)=>a+(b-a)*t;
  return L(L(L(h3(xi,yi,zi),h3(xi+1,yi,zi),u),L(h3(xi,yi+1,zi),h3(xi+1,yi+1,zi),u),v),
           L(L(h3(xi,yi,zi+1),h3(xi+1,yi,zi+1),u),L(h3(xi,yi+1,zi+1),h3(xi+1,yi+1,zi+1),u),v),w);
}
function fbm3(x,y,z,oct=4){let s=0,a=.5,f=1,n=0;for(let i=0;i<oct;i++){s+=a*vnoise3(x*f+i*3.1,y*f+i*7.7,z*f+i*1.3);n+=a;a*=.5;f*=2}return s/n}

/* ---------- textures ---------- */
const FONT_CN = '"Noto Serif CJK SC","Source Han Serif SC","Noto Serif SC","Songti SC","STSong","SimSun","Microsoft YaHei","PingFang SC",serif';
const FONT_EN = 'Georgia,"Times New Roman",serif';
function canvasTex(w,h,draw,{repeat=false,srgb=true,aniso=8}={}){
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);
  const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=aniso;
  if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping}
  return t;
}
function dataTex(data,w,h,{repeat=true,mip=false}={}){
  const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.UnsignedByteType);
  if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;
  t.magFilter=T.LinearFilter;t.minFilter=mip?T.LinearMipmapLinearFilter:T.LinearFilter;t.generateMipmaps=mip;
  if(mip)t.anisotropy=8;t.needsUpdate=true;return t;
}
// noise texture for shaders: G(x,y)=R(x+37,y+17) so 3D value noise needs one fetch
function makeNoiseTex(){
  const N=256,d=new Uint8Array(N*N*4),r=mulberry32(99);const R=new Uint8Array(N*N);
  for(let i=0;i<N*N;i++)R[i]=r()*256;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;d[i]=R[y*N+x];d[i+1]=R[((y+17)%N)*N+((x+37)%N)];d[i+2]=r()*256;d[i+3]=255}
  return dataTex(d,N,N);
}
// height(x,y) periodic in [0,N) -> slope texture (rg = dh/dx, dh/dy encoded), b = height
function slopeTex(N,hf,scale){
  const H=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)H[y*N+x]=hf(x,y);
  const d=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const xm=(x+N-1)%N,xp=(x+1)%N,ym=(y+N-1)%N,yp=(y+1)%N;
    const dx=(H[y*N+xp]-H[y*N+xm])*scale,dy=(H[yp*N+x]-H[ym*N+x])*scale,i=(y*N+x)*4;
    d[i]=clamp(128+dx*127,0,255);d[i+1]=clamp(128+dy*127,0,255);d[i+2]=clamp(H[y*N+x]*255,0,255);d[i+3]=255;
  }
  return dataTex(d,N,N,{mip:true});
}
// tangent-space normal map from height
function normalTex(N,hf,scale){
  const H=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)H[y*N+x]=hf(x,y);
  const d=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const xm=(x+N-1)%N,xp=(x+1)%N,ym=(y+N-1)%N,yp=(y+1)%N;
    let nx=-(H[y*N+xp]-H[y*N+xm])*scale,ny=-(H[yp*N+x]-H[ym*N+x])*scale,nz=1;const l=Math.hypot(nx,ny,nz);
    const i=(y*N+x)*4;d[i]=(nx/l*.5+.5)*255;d[i+1]=(ny/l*.5+.5)*255;d[i+2]=(nz/l*.5+.5)*255;d[i+3]=255;
  }
  return dataTex(d,N,N,{mip:true});
}
function makeWaterSlopeTex(){
  const N=256;
  return slopeTex(N,(x,y)=>{
    const u=x/N*8,v=y/N*8;
    let h=0,a=.5,f=1;
    for(let i=0;i<5;i++){const n=vnoise(u*f+i*5.3,v*f+i*2.9,8*f);h+=a*(1-Math.abs(n*2-1));a*=.52;f*=2}
    return h;
  },5.5);
}
// caustic web texture (tileable worley edges, warped)
function makeCausticTex(){
  const N=256,C=7,r=mulberry32(5),pts=[];
  for(let j=0;j<C;j++)for(let i=0;i<C;i++)pts.push([(i+r())/C,(j+r())/C]);
  const d=new Uint8Array(N*N*4);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let u=x/N,v=y/N;
    u+=(vnoise(u*6,v*6,6)-.5)*.06;v+=(vnoise(u*6+9,v*6+4,6)-.5)*.06;
    let f1=9,f2=9;const ci=Math.floor(u*C),cj=Math.floor(v*C);
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
      const ii=((ci+a)%C+C)%C,jj=((cj+b)%C+C)%C,p=pts[jj*C+ii];
      let dx=p[0]-u,dy=p[1]-v;dx-=Math.round(dx);dy-=Math.round(dy);const dd=Math.hypot(dx,dy);
      if(dd<f1){f2=f1;f1=dd}else if(dd<f2)f2=dd;
    }
    const e=(f2-f1)*C;                       // 0 on cell borders
    const val=Math.pow(Math.max(0,1-e*1.9),3.2)*.9+Math.pow(Math.max(0,1-e*.8),2)*.12;
    const i=(y*N+x)*4;d[i]=d[i+1]=d[i+2]=clamp(val*255,0,255);d[i+3]=255;
  }
  return dataTex(d,N,N,{mip:true});
}
function makeSandNormalTex(){
  const N=256;
  return normalTex(N,(x,y)=>{
    const u=x/N,v=y/N;
    const w=(fbm(u*4,v*4,3,4)-.5)*1.6;
    const rip=Math.sin((u*9+w+Math.sin(v*TAU*2)*.06)*TAU)*.5+.5;
    return rip*.75+fbm(u*32,v*32,2,32)*.25;
  },2.2);
}

/* ---------- geometry helpers ---------- */
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const _e=new T.Euler(),_q=new T.Quaternion();
function X(x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy,sz){
  if(sy===undefined)sy=sx;if(sz===undefined)sz=sx;
  return new T.Matrix4().compose(V3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V3(sx,sy,sz));
}
const MX=(...ms)=>ms.reduce((a,b)=>a.clone().multiply(b));
function flipWinding(g){
  for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,arr=a.array;
    for(let i=0;i<a.count;i+=3){for(let c=0;c<s;c++){const t=arr[(i+1)*s+c];arr[(i+1)*s+c]=arr[(i+2)*s+c];arr[(i+2)*s+c]=t}}}
}
function prepGeo(geo,M4){
  const g=geo.index?geo.toNonIndexed():geo.clone();
  for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv'&&k!=='color')g.deleteAttribute(k);
  if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  if(!g.attributes.normal)g.computeVertexNormals();
  if(M4){g.applyMatrix4(M4);if(M4.determinant()<0)flipWinding(g)}
  return g;
}
class Batch{
  constructor(){this.m=new Map()}
  add(geo,mat,M4){const g=prepGeo(geo,M4);if(g.attributes.color&&!mat.vertexColors)g.deleteAttribute('color');
    if(!this.m.has(mat))this.m.set(mat,[]);this.m.get(mat).push(g);return this}
  // add every entry of another batch-like list with an extra transform
  build(parent,{cast=true,receive=true}={}){
    const out=[];
    for(const [mat,list] of this.m){
      const g=list.length>1?T.mergeGeometries(list,false):list[0];
      if(!g){console.warn('merge failed',mat.name);continue}
      const me=new T.Mesh(g,mat);me.castShadow=cast;me.receiveShadow=receive;parent.add(me);out.push(me);
    }
    this.m.clear();return out;
  }
}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d);
const rbox=(w,h,d,r=.03,s=2)=>new T.RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2-1e-4,h/2-1e-4,d/2-1e-4));
const cyl=(rt,rb,h,seg=16,open=false,ts=0,tl=TAU)=>new T.CylinderGeometry(rt,rb,h,seg,1,open,ts,tl);
const sph=(r,ws=16,hs=12)=>new T.SphereGeometry(r,ws,hs);
function rrPath(P,x0,y0,x1,y1,r){
  r=Math.min(r,(x1-x0)/2,(y1-y0)/2);
  if(r<=1e-4){P.moveTo(x0,y0);P.lineTo(x1,y0);P.lineTo(x1,y1);P.lineTo(x0,y1);P.lineTo(x0,y0);return P}
  P.moveTo(x0+r,y0);P.lineTo(x1-r,y0);P.quadraticCurveTo(x1,y0,x1,y0+r);P.lineTo(x1,y1-r);P.quadraticCurveTo(x1,y1,x1-r,y1);
  P.lineTo(x0+r,y1);P.quadraticCurveTo(x0,y1,x0,y1-r);P.lineTo(x0,y0+r);P.quadraticCurveTo(x0,y0,x0+r,y0);return P;
}
// extruded rectangular panel in XY with rounded-rect holes [x0,y0,x1,y1,r]; thickness along +Z from 0..depth
function panel(x0,y0,x1,y1,holes=[],depth=.06,{bevel=.01,r=0,hr=.06,seg=5}={}){
  const s=new T.Shape();rrPath(s,x0,y0,x1,y1,r);
  for(const h of holes){const p=new T.Path();rrPath(p,h[0],h[1],h[2],h[3],h[4]===undefined?hr:h[4]);s.holes.push(p)}
  const g=new T.ExtrudeGeometry(s,{depth:Math.max(1e-3,depth-2*bevel),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:seg});
  if(bevel>0)g.translate(0,0,bevel);
  return g;
}
function extrudeShape(shape,depth,bevel=0,seg=6){
  const g=new T.ExtrudeGeometry(shape,{depth:Math.max(1e-3,depth-2*bevel),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:seg});
  if(bevel>0)g.translate(0,0,bevel);return g;
}
// tube with radius function along a smooth curve through pts
function tube(pts,r0,r1=r0,rs=7,segPer=4){
  const curve=new T.CatmullRomCurve3(pts.map(p=>p.isVector3?p:V3(...p)),false,'centripetal');
  const N=Math.max(3,(pts.length-1)*segPer),fr=curve.computeFrenetFrames(N,false);
  const pos=[],nor=[],uv=[],idx=[];
  for(let i=0;i<=N;i++){
    const t=i/N,p=curve.getPoint(t),r=typeof r0==='function'?r0(t):lerp(r0,r1,t),n=fr.normals[i],b=fr.binormals[i];
    for(let j=0;j<=rs;j++){const a=j/rs*TAU,c=Math.cos(a),s=Math.sin(a);
      const nx=c*n.x+s*b.x,ny=c*n.y+s*b.y,nz=c*n.z+s*b.z;
      pos.push(p.x+r*nx,p.y+r*ny,p.z+r*nz);nor.push(nx,ny,nz);uv.push(j/rs,t*4)}
  }
  for(let i=0;i<N;i++)for(let j=0;j<rs;j++){const a=i*(rs+1)+j,b=a+rs+1;idx.push(a,b,a+1,b,b+1,a+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  return g;
}
// straight thin rod between two points
function rod(a,b,r=.02,seg=6){
  const A=V3(...a),B=V3(...b),d=B.clone().sub(A),L=d.length();
  const g=new T.CylinderGeometry(r,r,L,seg,1,false);
  const q=new T.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize());
  g.applyMatrix4(new T.Matrix4().compose(A.add(B).multiplyScalar(.5),q,V3(1,1,1)));return g;
}
function setVColor(g,fn){
  const p=g.attributes.position,c=new Float32Array(p.count*3),col=new T.Color();
  for(let i=0;i<p.count;i++){fn(col,p.getX(i),p.getY(i),p.getZ(i),i);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}
  g.setAttribute('color',new T.BufferAttribute(c,3));return g;
}
function grid(w,d,sx,sz,hf){   // XZ heightfield centred at origin
  const g=new T.PlaneGeometry(w,d,sx,sz);g.rotateX(-PI/2);const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,hf(p.getX(i),p.getZ(i)));
  g.computeVertexNormals();return g;
}

/* ---------- materials ---------- */
const SH = { uTime:{value:0}, uWind:{value:1} };         // shared uniforms injected into patched materials
const mat=(color,rough=.7,metal=0,extra={})=>new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});
const GLOW=[];   // {m, day, night}  emissiveIntensity driven by lamp factor
function glowMat(color,emissive,day,night,extra={}){
  const m=new T.MeshStandardMaterial({color,emissive,emissiveIntensity:day,roughness:.4,...extra});GLOW.push({m,day,night});return m;
}
function speckle(g,w,h,n,cols,smin,smax,alpha=1){
  for(let i=0;i<n;i++){g.globalAlpha=alpha*(.4+Math.random()*.6);g.fillStyle=cols[Math.floor(Math.random()*cols.length)];
    const s=smin+Math.random()*(smax-smin);g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,s,s*(.5+Math.random()*.6),Math.random()*3,0,TAU);g.fill()}
  g.globalAlpha=1;
}
function woodTex(base,dark,light,planks=0,horizontal=false){
  return canvasTex(256,256,(g,w,h)=>{
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let i=0;i<220;i++){g.globalAlpha=.05+Math.random()*.14;g.strokeStyle=Math.random()<.5?dark:light;g.lineWidth=.6+Math.random()*1.6;
      const y=Math.random()*h;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+Math.random()*6-3,w*.6,y+Math.random()*6-3,w,y+Math.random()*4-2);g.stroke()}
    g.globalAlpha=1;
    if(planks){g.fillStyle=dark;g.globalAlpha=.75;for(let i=0;i<planks;i++){g.fillRect(0,i*h/planks,w,2)}g.globalAlpha=.25;g.fillStyle=light;for(let i=0;i<planks;i++){g.fillRect(0,i*h/planks+2,w,1.5)}g.globalAlpha=1}
    if(horizontal){const im=g.getImageData(0,0,w,h);const c2=document.createElement('canvas');c2.width=w;c2.height=h;c2.getContext('2d').putImageData(im,0,0);g.save();g.translate(w/2,h/2);g.rotate(PI/2);g.drawImage(c2,-w/2,-h/2);g.restore()}
  },{repeat:true});
}
const TEX={};
function initTextures(){
  TEX.noise=makeNoiseTex();
  TEX.waterSlope=makeWaterSlopeTex();
  TEX.caustic=makeCausticTex();
  TEX.sandN=makeSandNormalTex();
  TEX.woodDark=woodTex('#5a3f2e','#2e1c12','#8a6a4c',4);
  TEX.woodWarm=woodTex('#b98a5a','#7a5230','#e0b98a',5);
  TEX.woodFloor=woodTex('#a77a4e','#6b4526','#d4a878',8);
  TEX.gravel=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8f8a80';g.fillRect(0,0,w,h);
    speckle(g,w,h,2600,['#6f6a62','#a8a297','#bdb6a8','#57534d','#9a8f7e','#c9c2b4'],1.5,4.5)},{repeat:true});
  TEX.stone=canvasTex(512,512,(g,w,h)=>{
    g.fillStyle='#6f6b66';g.fillRect(0,0,w,h);const rows=8,rh=h/rows;const r=mulberry32(4);
    for(let j=0;j<rows;j++){let x=-(r()*60);while(x<w){const bw=50+r()*70;const l=150+r()*60|0;
      g.fillStyle=`rgb(${l+8},${l+4},${l-6})`;g.fillRect(x+2,j*rh+2,bw-4,rh-4);
      g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+2,j*rh+2,bw-4,3);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x+2,j*rh+rh-6,bw-4,4);x+=bw}}
    speckle(g,w,h,1500,['#5d5953','#d0cabd','#8b8477'],.8,2.4,.5);
    // moss / waterline stains at the bottom
    const gr=g.createLinearGradient(0,h*.55,0,h);gr.addColorStop(0,'rgba(60,90,70,0)');gr.addColorStop(1,'rgba(40,78,66,.55)');g.fillStyle=gr;g.fillRect(0,0,w,h);
  },{repeat:true});
  TEX.paving=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#9a968c';g.fillRect(0,0,w,h);const r=mulberry32(8);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){const l=196+r()*26|0;g.fillStyle=`rgb(${l+6},${l+2},${l-8})`;g.fillRect(i*64+1.5,j*64+1.5,61,61)}
    speckle(g,w,h,900,['#b9b3a6','#e6e0d2','#a39c8d'],.7,2,.45)},{repeat:true});
  TEX.plaster=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f4efe4';g.fillRect(0,0,w,h);speckle(g,w,h,700,['#e6dfd0','#fffdf6','#dcd3c2'],2,9,.25)},{repeat:true});
}

/* ---------- global app state ---------- */
const APP={ time:0, dt:0, updaters:[], noReflect:[], noRefract:[] };
const onUpdate=f=>APP.updaters.push(f);
const WATER_Y=0, RAIL_Y=-0.075, PLAT_Y=1.0;
