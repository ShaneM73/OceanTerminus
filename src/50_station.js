/* ---------- Umi-no-Hate station ---------- */
const PLAT={x0:1.52,x1:6.9,z0:-20,z1:20};
const LAMPS=[];   // {l, day, night}
function boxUV(w,h,d,sc=2){
  const g=new T.BoxGeometry(w,h,d),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
  for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));
    if(ax>.5)uv.setXY(i,p.getZ(i)/sc,p.getY(i)/sc);else if(ay>.5)uv.setXY(i,p.getX(i)/sc,p.getZ(i)/sc);else uv.setXY(i,p.getX(i)/sc,p.getY(i)/sc)}
  return g;
}
const wx=(x0,flip)=>flip?new T.Matrix4().set(0,0,-1,x0, 0,1,0,0, 1,0,0,0, 0,0,0,1):new T.Matrix4().set(0,0,1,x0, 0,1,0,0, 1,0,0,0, 0,0,0,1);
const txt=(g,s,x,y,font,fill,align='center')=>{g.font=font;g.fillStyle=fill;g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y)};
function signMat(tex,glowDay=0,glowNight=0,extra={}){
  const m=new T.MeshStandardMaterial({map:tex,roughness:.95,envMapIntensity:.35,...extra});
  if(glowNight>0){m.emissiveMap=tex;m.emissive=new T.Color(0xffffff);m.emissiveIntensity=glowDay;GLOW.push({m,day:glowDay,night:glowNight})}
  return m;
}
function flowerBall(B,M4,r,cols,n=60){
  B.add(sph(r*.9,12,9),M.leafDark,M4);
  const th=[pick(cols),pick(cols),0xffffff];
  for(let i=0;i<n;i++){const a=rnd(TAU),b=Math.acos(rnd(-.35,1)),rr=r*rnd(.9,1.06),leaf=rnd()<.28;
    const col=leaf?0x62ad52:th[Math.floor(rnd(3))],key='fl'+col;M[key]=M[key]||mat(col,.8);
    B.add(sph(r*(leaf?rnd(.2,.3):rnd(.13,.2)),6,5),M[key],MX(M4,X(Math.sin(b)*Math.cos(a)*rr,Math.cos(b)*rr,Math.sin(b)*Math.sin(a)*rr,0,0,0,1,leaf?.55:.8,1)));}
}
const FLOWER_COLS=[0xff8fb0,0xffd24a,0xffffff,0x8fb8ff,0xff6f6f,0xc79bff,0xffb26b];
function buildBench(B,M4){
  for(const sx of[-.75,.75]){
    B.add(rbox(.05,.42,.42,.02),M.iron,MX(M4,X(sx,.21,0)));
    B.add(rbox(.05,.5,.05,.02),M.iron,MX(M4,X(sx,.62,-.2,-.16)));
    B.add(rbox(.05,.05,.5,.02),M.iron,MX(M4,X(sx,.60,.02)));
  }
  for(let i=0;i<4;i++)B.add(rbox(1.8,.035,.085,.012),M.woodWarm,MX(M4,X(0,.44,-.14+i*.105)));
  for(let i=0;i<3;i++)B.add(rbox(1.8,.085,.03,.012),M.woodWarm,MX(M4,X(0,.58+i*.115,-.215-i*.018,-.16)));
}
function buildStation(scene){
  seed(42);
  const B=new Batch(),S=new T.Group();S.name='station';scene.add(S);
  const {x0,x1,z0,z1}=PLAT,PW=x1-x0,PL=z1-z0,PX=(x0+x1)/2,Y=PLAT_Y;
  /* ===== platform ===== */
  B.add(boxUV(PW-.1,2.5,PL-.1,2.4),M.stone,X(PX,Y-.12-1.25,0));
  B.add(boxUV(PW,.12,PL,2),M.paving,X(PX,Y-.06,0));
  B.add(rbox(.34,.16,PL+.06,.03),M.concrete,X(x0+.12,Y-.07,0));          // coping
  B.add(box(.1,.004,PL-.4),M.white,X(x0+.46,Y+.002,0));
  M.tactile=M.tactile||mat(0xf2c23a,.8);
  B.add(box(.3,.012,PL-.4),M.tactile,X(x0+.78,Y+.006,0));
  for(let z=z0+.4;z<z1-.3;z+=.3)B.add(box(.24,.01,.04),M.tactile,X(x0+.78,Y+.016,z));
  for(let z=z0+2.5;z<z1;z+=5){B.add(boxUV(.22,2.3,.6,2.4),M.stone,X(x0-.02,Y-1.35,z));B.add(rbox(.3,.1,.7,.03),M.concrete,X(x0-.02,Y-.22,z));}
  B.add(rbox(.12,.05,PL,.02),M.concrete,X(x0-.01,.14,0));
  // mooring piles at both ends
  for(const [px,pz] of[[x0+.3,z0-.9],[x0+2.2,z0-1.1],[x1-.6,z0-.8],[x0+.3,z1+.9],[x0+2.4,z1+1.2],[x1-.5,z1+.8],[-.0+x0-.75,z1-3],[x0-.75,z0+4]]){
    const h=rnd(1.5,2.3);B.add(cyl(.13,.15,h+1.3,10),M.woodDark,X(px,h/2-.65,pz,rnd(-.04,.04),0,rnd(-.04,.04)));B.add(cyl(.145,.145,.07,10),M.iron,X(px,h-.12,pz));}
  /* ===== canopy ===== */
  const CX=4.05,EY=3.86,RY=4.76,CZ=16.5,eL=x0-.02,eR=6.62;
  for(let z=-15;z<=15;z+=5){
    B.add(rbox(.4,.34,.4,.04),M.concrete,X(CX,Y+.17,z));
    B.add(rbox(.2,EY-Y-.3,.2,.03),M.white,X(CX,(EY+Y+.3)/2,z));
    B.add(rbox(.3,.08,.3,.02),M.white,X(CX,Y+1.25,z));B.add(rbox(.28,.1,.28,.02),M.white,X(CX,EY-.3,z));
    B.add(box(eR-eL-.3,.16,.12),M.white,X((eL+eR)/2,EY-.02,z));                               // tie beam
    for(const s of[-1,1]){
      const ex=s<0?eL+.1:eR-.1,len=Math.hypot(ex-CX,RY-EY),ang=Math.atan2(RY-EY,Math.abs(ex-CX));
      B.add(box(len,.13,.1),M.white,X((ex+CX)/2,(EY+RY)/2+.02,z,0,0,s<0?ang:-ang));          // rafter
      B.add(tube([[CX+s*.1,EY-1.0,z],[CX+s*.5,EY-.42,z],[CX+s*1.25,EY-.1,z]],.045,.045,6,4),M.white);
      B.add(rod([CX+s*1.25,EY+.04,z],[CX+s*.02,RY-.12,z],.035,6),M.white);
      B.add(rod([CX+s*1.25,EY+.04,z],[CX+s*1.25,EY+.46,z],.03,6),M.white);
    }
    for(const s of[-1,1])B.add(tube([[CX,EY-1.0,z+s*.1],[CX,EY-.42,z+s*.5],[CX,EY-.12,z+s*1.2]],.04,.04,6,4),M.white);
    B.add(box(.1,RY-EY,.1),M.white,X(CX,(RY+EY)/2,z));
  }
  for(const [px,py] of[[CX,RY-.02],[eL+.16,EY+.06],[eR-.16,EY+.06],[(CX+eL)/2+.08,(EY+RY)/2+.05],[(CX+eR)/2-.08,(EY+RY)/2+.05],[CX,EY-.12]])B.add(box(.1,.12,CZ*2-.3),M.white,X(px,py,0));
  for(const s of[-1,1]){
    const ex=s<0?eL:eR,len=Math.hypot(ex-CX,RY-EY)+.06,ang=Math.atan2(RY-EY,Math.abs(ex-CX)),R=X((ex+CX)/2,(EY+RY)/2+.12,0,0,0,s<0?ang:-ang);
    B.add(box(len,.045,CZ*2),M.patina,R);
    for(let z=-CZ+.02;z<=CZ;z+=.55)B.add(box(len,.04,.035),M.patinaDark,MX(R,X(0,.04,z)));
    B.add(box(.06,.07,CZ*2+.04),M.patinaDark,MX(R,X(s<0?-len/2:len/2,.0,0)));
    // scalloped valance
    const vs=new T.Shape();vs.moveTo(-CZ,0);vs.lineTo(CZ,0);vs.lineTo(CZ,-.2);
    for(let u=CZ;u>-CZ+1e-3;u-=.25){vs.absarc(u-.125,-.2,.125,0,PI,true)}
    vs.lineTo(-CZ,0);
    B.add(extrudeShape(vs,.03,0,5),M.white,MX(wx(ex-(s<0?-.005:.035)),X(0,EY+.07,0)));
    // gable barge boards
    for(const gz of[-CZ,CZ])B.add(box(len+.1,.2,.035),M.white,X((ex+CX)/2,(EY+RY)/2+.02,gz,0,0,s<0?ang:-ang));
  }
  B.add(cyl(.075,.075,CZ*2+.1,10).rotateX(PI/2),M.patinaDark,X(CX,RY+.14,0));
  for(const gz of[-CZ,CZ]){B.add(cyl(.02,.05,.5,8),M.patinaDark,X(CX,RY+.4,gz));B.add(sph(.06,10,8),M.gold,X(CX,RY+.66,gz));
    B.add(panel(-.5,0,.5,.5,[],.03,{bevel:0}),M.white,X(CX,RY-.62,gz-.015));}
  /* ===== pendant lamps ===== */
  M.bulb=glowMat(0xfff4d8,0xffd08a,.35,4.5);M.enamel=mat(0x2f6f62,.35,.3,{side:T.DoubleSide});
  const shade=new T.LatheGeometry([[.03,.0],[.05,-.03],[.26,-.14],[.27,-.155]].map(p=>new T.Vector2(p[0],p[1])),20);
  for(let z=-12.5;z<=12.5;z+=5){
    B.add(rod([CX,RY-.1,z],[CX,3.55,z],.01,5),M.iron);B.add(shade,M.enamel,X(CX,3.56,z));B.add(sph(.07,12,8),M.bulb,X(CX,3.46,z));
  }
  for(const z of[-10,0,10]){const l=new T.PointLight(0xffc98a,0,16,1.7);l.position.set(CX-.6,2.9,z);S.add(l);LAMPS.push({l,day:0,night:15})}
  /* ===== roof-edge station sign (faces the sea) ===== */
  const bigT=canvasTex(1024,180,(g,w,h)=>{g.fillStyle='#3b2a20';g.fillRect(0,0,w,h);g.strokeStyle='#d8b46a';g.lineWidth=5;g.strokeRect(12,12,w-24,h-24);
    txt(g,'海 之 终 站',w/2-150,h/2+4,'600 104px '+FONT_CN,'#f1d59a');g.fillStyle='#d8b46a';g.fillRect(w-318,44,3,92);
    txt(g,'OCEAN TERMINUS',w-166,h/2-18,'500 27px '+FONT_EN,'#f1d59a');txt(g,'S T A T I O N',w-170,h/2+26,'500 22px '+FONT_EN,'#d8b46a')});
  const bigS=new T.Mesh(new T.PlaneGeometry(5.6,.98),signMat(bigT,0,.55));bigS.rotation.y=-PI/2;bigS.position.set(1.62,4.62,0);S.add(bigS);
  B.add(rbox(.08,1.06,5.7,.02),M.woodDark,X(1.67,4.62,0));
  for(const z of[-2.3,0,2.3]){B.add(rod([1.7,4.1,z],[1.7,4.0,z],.03,6),M.iron);B.add(rod([1.72,4.9,z],[2.5,4.36,z],.02,6),M.iron);}
  /* ===== hanging signs + clock ===== */
  const hangT=canvasTex(512,150,(g,w,h)=>{g.fillStyle='#15335a';g.fillRect(0,0,w,h);g.fillStyle='#f6f1e4';g.fillRect(0,h-34,w,34);
    txt(g,'海之终站',142,58,'600 60px '+FONT_CN,'#fff');txt(g,'Ocean Terminus',386,44,'italic 500 29px '+FONT_EN,'#fff');txt(g,'1 站台 · 开往 天际',386,86,'500 22px '+FONT_CN,'#cfe1ff');
    txt(g,'← 听风 Tingfeng',16,h-16,'500 19px '+FONT_CN,'#15335a','left');txt(g,'天际 Tianji →',w-16,h-16,'500 19px '+FONT_CN,'#15335a','right')});
  const hangM=signMat(hangT,.25,1.6);
  for(const z of[-8.2,8.2]){
    for(const r of[-PI/2,PI/2]){const p=new T.Mesh(new T.PlaneGeometry(1.7,.5),hangM);p.rotation.y=r+PI/2;p.position.set(2.75,3.28,z+(r<0?.027:-.027));S.add(p)}
    B.add(rbox(1.76,.56,.05,.015),M.iron,X(2.75,3.28,z));
    for(const dx of[-.7,.7])B.add(rod([2.75+dx,3.56,z],[2.75+dx,EY-.05,z],.012,5),M.iron);
  }
  const clockT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#fbf8ee';g.beginPath();g.arc(128,128,126,0,TAU);g.fill();
    for(let i=0;i<60;i++){const a=i/60*TAU,r0=i%5?112:100;g.strokeStyle='#22303c';g.lineWidth=i%5?2:6;g.beginPath();g.moveTo(128+Math.sin(a)*r0,128-Math.cos(a)*r0);g.lineTo(128+Math.sin(a)*120,128-Math.cos(a)*120);g.stroke()}
    for(let i=1;i<=12;i++){const a=i/12*TAU;txt(g,''+i,128+Math.sin(a)*80,128-Math.cos(a)*80+2,'600 28px '+FONT_EN,'#22303c')}});
  const clockM=signMat(clockT,.2,1.8),clock=new T.Group();clock.position.set(2.75,3.18,2.5);S.add(clock);
  B.add(cyl(.36,.36,.16,28).rotateX(PI/2),M.ironGreen,X(2.75,3.18,2.5));B.add(new T.TorusGeometry(.35,.03,8,32),M.brass,X(2.75,3.18,2.58));B.add(new T.TorusGeometry(.35,.03,8,32),M.brass,X(2.75,3.18,2.42));
  B.add(rod([2.75,3.54,2.5],[2.75,EY-.05,2.5],.02,6),M.ironGreen);
  const hands=[];
  for(const s of[-1,1]){const f=new T.Mesh(new T.CircleGeometry(.33,32),clockM);f.position.z=s*.083;f.rotation.y=s<0?PI:0;clock.add(f);
    const hh=new T.Mesh(box(.028,.19,.008).translate(0,.075,0),M.black),mh=new T.Mesh(box(.02,.28,.008).translate(0,.12,0),M.black),sh=new T.Mesh(box(.008,.3,.008).translate(0,.11,0),M.red);
    for(const h of[hh,mh,sh]){h.position.z=s*.092;clock.add(h)}hands.push({hh,mh,sh,s});}
  onUpdate(()=>{const d=new Date(),sec=d.getSeconds()+d.getMilliseconds()/1000,min=d.getMinutes()+sec/60,hr=d.getHours()%12+min/60;
    for(const h of hands){h.hh.rotation.z=-h.s*hr/12*TAU;h.mh.rotation.z=-h.s*min/60*TAU;h.sh.rotation.z=-h.s*Math.floor(sec)/60*TAU}});
  /* ===== station house ===== */
  const BX0=6.9,BX1=12.9,BZ0=-8,BZ1=4,WT=.16,WY0=Y-.05,WY1=4.3,RX=(BX0+BX1)/2,RIDGE=6.1;
  M.winGlow=glowMat(0xa9c6cc,0xffc47a,.04,1.6,{roughness:.25});
  B.add(boxUV(BX1-BX0+.5,.8,BZ1-BZ0+.5,2.4),M.stone,X(RX,Y-.42,(BZ0+BZ1)/2));
  B.add(boxUV(BX1-BX0-.2,.04,BZ1-BZ0-.2,1.5),M.woodFloor,X(RX,Y+.01,(BZ0+BZ1)/2));
  const fHoles=[[2.3,2.0,3.5,3.3,.02],[.3,Y+.02,1.9,3.3,.02],[-3.9,1.95,-1.7,3.15,.02],[-7.3,2.0,-5.5,3.3,.02]];
  B.add(panel(BZ0,WY0,BZ1,WY1,fHoles,WT,{bevel:0}),M.plaster,wx(BX0));
  B.add(panel(BZ0,WY0,BZ1,WY1,[[-6.2,2.0,-4.6,3.3,.02],[.6,2.0,2.4,3.3,.02]],WT,{bevel:0}),M.plaster,wx(BX1,true));
  for(const [gz,f] of[[BZ1-WT,1],[BZ0,-1]]){
    const gs=new T.Shape();gs.moveTo(BX0,WY0);gs.lineTo(BX1,WY0);gs.lineTo(BX1,WY1);gs.lineTo(RX,RIDGE-.12);gs.lineTo(BX0,WY1);gs.lineTo(BX0,WY0);
    const h=new T.Path();rrPath(h,8.9,2.0,10.9,3.3,.02);gs.holes.push(h);const c=new T.Path();c.absarc(RX,4.75,.34,0,TAU,true);gs.holes.push(c);
    B.add(extrudeShape(gs,WT,0,16),M.plaster,X(0,0,gz));
    const oz=f>0?BZ1+.01:BZ0-.01;
    // timber frame on the gable
    for(const px of[BX0+.07,BX1-.07,8.75,11.05])B.add(box(.15,WY1-WY0,.06),M.woodDark,X(px,(WY0+WY1)/2,oz));
    for(const py of[WY1-.1,3.4,1.9,Y+.08])B.add(box(BX1-BX0,.14,.06),M.woodDark,X(RX,py,oz));
    B.add(box(.14,.78,.06),M.woodDark,X(RX,5.52,oz));
    B.add(new T.TorusGeometry(.36,.045,8,28),M.woodDark,X(RX,4.75,oz));
    for(let k=-2;k<=2;k++)B.add(box(.03,.66,.03),M.woodDark,X(RX+k*.12,4.75,oz-f*.04));
    B.add(boxUV(BX1-BX0-.3,.78,.03,1),M.woodDark,X(RX,Y+.5,oz));
    latticeWindow(B,[8.9,2.0,10.9,3.3],oz-f*.05,'z',f);
  }
  // front timber frame
  const fx=BX0-.015;
  for(const pz of[BZ1-.07,2.1,.1,-1.5,-4.1,-5.3,-7.5,BZ0+.07])B.add(box(.06,WY1-WY0,.15),M.woodDark,X(fx,(WY0+WY1)/2,pz));
  for(const py of[WY1-.1,3.4])B.add(box(.06,.14,BZ1-BZ0),M.woodDark,X(fx,py,(BZ0+BZ1)/2));
  for(const [a,b] of[[2.1,BZ1],[-1.5,.1],[-5.3,-4.1],[BZ0,-5.3],[-4.1,-1.5]]){B.add(box(.06,.12,b-a),M.woodDark,X(fx,1.9,(a+b)/2));B.add(boxUV(.03,.84,b-a-.1,1),M.woodDark,X(fx+.005,Y+.46,(a+b)/2));}
  latticeWindow(B,[2.3,2.0,3.5,3.3],BX0+.05,'x',-1);latticeWindow(B,[-7.3,2.0,-5.5,3.3],BX0+.05,'x',-1);
  latticeWindow(B,[-6.2,2.0,-4.6,3.3],BX1-.05,'x',1);latticeWindow(B,[.6,2.0,2.4,3.3],BX1-.05,'x',1);
  // entrance: one sliding leaf half open + noren
  B.add(box(.05,2.26,.82),M.winGlow,X(BX0+.1,Y+1.15,1.5));
  for(let k=0;k<4;k++)B.add(box(.06,.04,.84),M.woodDark,X(BX0+.1,Y+.04+k*.74,1.5));
  for(const dz of[1.09,1.36,1.63,1.9])B.add(box(.06,2.26,.035),M.woodDark,X(BX0+.1,Y+1.15,dz));
  B.add(box(.2,.05,1.7),M.woodDark,X(BX0+.08,Y+.03,1.1));
  const norenT=canvasTex(128,160,(g,w,h)=>{g.fillStyle='#23457e';g.fillRect(0,0,w,h);g.strokeStyle='#f3efe2';g.lineWidth=5;g.beginPath();g.arc(64,74,34,0,TAU);g.stroke();
    g.lineWidth=4;for(let k=0;k<3;k++){g.beginPath();g.arc(64,96+k*2,26-k*8,PI*1.08,PI*1.92);g.stroke()}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,w,10)});
  const norenM=new T.MeshStandardMaterial({map:norenT,side:T.DoubleSide,roughness:.95});
  B.add(rod([BX0-.06,3.24,.25],[BX0-.06,3.24,1.95],.018,6),M.woodDark);
  for(let k=0;k<4;k++){const n=new T.Mesh(new T.PlaneGeometry(.385,.72).translate(0,-.36,0),norenM);n.rotation.order='ZYX';n.rotation.y=-PI/2;n.position.set(BX0-.06,3.24,.5+k*.4);n.castShadow=true;S.add(n);
    onUpdate(t=>{n.rotation.z=(Math.sin(t*1.3+k*.9)*.10+Math.sin(t*2.9+k)*.04)*SH.uWind.value-.03})}
  // waiting room interior
  B.add(box(.04,2.9,3.8),M.woodWarm,X(9.4,Y+1.45,1.2));
  buildBench(B,X(8.6,Y,2.9,0,PI,0));
  { const l=new T.PointLight(0xffc98a,0,9,1.6);l.position.set(8.2,3.4,1.2);S.add(l);LAMPS.push({l,day:2,night:13}) }
  /* ===== café window ===== */
  const cz=-2.8;
  B.add(rbox(.62,.07,2.5,.02),M.woodWarm,X(BX0-.14,1.95,cz));
  for(const dz of[-1.0,1.0])B.add(tube([[BX0-.38,1.9,cz+dz],[BX0-.2,1.72,cz+dz],[BX0-.02,1.62,cz+dz]],.02,.02,5,3),M.iron);
  B.add(box(1.2,.05,2.2),M.woodWarm,X(BX0+.7,1.93,cz));B.add(box(.05,1.3,2.2),M.woodWarm,X(BX0+1.3,2.55,cz));
  B.add(box(1.2,1.3,.05),M.woodWarm,X(BX0+.7,2.55,cz-1.1));B.add(box(1.2,1.3,.05),M.woodWarm,X(BX0+.7,2.55,cz+1.1));B.add(box(1.2,.05,2.2),M.plaster,X(BX0+.7,3.2,cz));
  for(const sy of[2.42,2.82])B.add(box(.26,.03,2.0),M.woodDark,X(BX0+1.15,sy,cz));
  seed(7);
  for(let k=0;k<9;k++){B.add(cyl(.045,.036,.09,10),M.ceramic,X(BX0+1.14,2.48,cz-.85+k*.21));if(k%2)B.add(cyl(.05,.05,.16,10),pick([M.brass,M.patina,M.red]),X(BX0+1.14,2.92,cz-.8+k*.2));}
  B.add(rbox(.34,.4,.5,.04),M.steel,X(BX0+.62,2.16,cz+.55));B.add(cyl(.05,.05,.1,10),M.black,X(BX0+.5,2.0,cz+.55));
  B.add(rbox(.2,.26,.2,.04),M.brass,X(BX0+.5,2.09,cz-.6));B.add(cyl(.09,.11,.16,12),M.glass,X(BX0+.5,2.3,cz-.6));
  for(let k=0;k<3;k++)B.add(cyl(.045,.036,.09,10),M.ceramic,X(BX0+.02,2.03,cz-.3+k*.14));
  B.add(sph(.06,10,8),M.bulb,X(BX0+.5,2.98,cz));B.add(shade,M.enamel,X(BX0+.5,3.07,cz,0,0,0,.6));
  { const l=new T.PointLight(0xffc27a,0,6,1.6);l.position.set(BX0+.45,2.8,cz);S.add(l);LAMPS.push({l,day:1.5,night:9}) }
  const awT=canvasTex(256,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#f7f1e2':'#3f8f7f';g.fillRect(i*32,0,32,h)}},{repeat:true});
  const awM=new T.MeshStandardMaterial({map:awT,side:T.DoubleSide,roughness:.9});
  const aw=new T.Mesh(new T.PlaneGeometry(2.7,1.05),awM);
  aw.geometry.rotateX(-PI/2);aw.geometry.rotateY(PI/2);aw.rotation.z=.42;aw.position.set(BX0-.46,3.42,cz);aw.castShadow=true;S.add(aw);
  { const vs=new T.Shape();vs.moveTo(-1.35,0);vs.lineTo(1.35,0);vs.lineTo(1.35,-.12);for(let u=1.35;u>-1.35+1e-3;u-=.3375)vs.absarc(u-.16875,-.12,.16875,0,PI,true);vs.lineTo(-1.35,0);
    const vg=new T.ShapeGeometry(vs,6);const p=vg.attributes.position,uv=vg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+1.35)/2.7,.5);
    const v=new T.Mesh(vg,awM);v.rotation.y=-PI/2;v.position.set(BX0-.94,3.2,cz);S.add(v);
    for(const dz of[-1.3,1.3])B.add(rod([BX0,3.05,cz+dz],[BX0-.93,3.2,cz+dz],.012,5),M.iron); }
  const cafeT=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#3a2a20';g.fillRect(0,0,w,h);txt(g,'海 风 咖 啡',w/2,36,'600 34px '+FONT_CN,'#f4e2b8');txt(g,'SEA BREEZE COFFEE',w/2,74,'500 16px '+FONT_EN,'#d8b46a')});
  { const p=new T.Mesh(new T.PlaneGeometry(.9,.34),signMat(cafeT,.1,.9));p.rotation.y=-PI/2;p.position.set(BX0-.05,3.62,cz);S.add(p);B.add(rbox(.04,.38,.94,.01),M.woodDark,X(BX0-.02,3.62,cz)); }
  // A-frame chalk board
  const menuT=canvasTex(256,384,(g,w,h)=>{g.fillStyle='#23362f';g.fillRect(0,0,w,h);g.strokeStyle='#caa97a';g.lineWidth=14;g.strokeRect(0,0,w,h);
    txt(g,'今日咖啡',w/2,54,'600 34px '+FONT_CN,'#fdf6e3');g.strokeStyle='#fdf6e3';g.lineWidth=2;g.beginPath();g.moveTo(40,84);g.lineTo(216,84);g.stroke();
    const it=[['招牌咖啡','18'],['拿铁','22'],['奶油苏打','20'],['樱花红豆包','12']];it.forEach((r,i)=>{txt(g,r[0],36,128+i*52,'500 23px '+FONT_CN,'#fdf6e3','left');txt(g,'¥'+r[1],222,128+i*52,'500 22px '+FONT_EN,'#ffd9a0','right')});
    g.strokeStyle='#ffb7c9';g.lineWidth=3;for(let k=0;k<5;k++){const a=k/5*TAU;g.beginPath();g.ellipse(128+Math.sin(a)*13,340-Math.cos(a)*13,8,12,a,0,TAU);g.stroke()}});
  const menuM=signMat(menuT);
  for(const s of[-1,1]){const p=new T.Mesh(new T.PlaneGeometry(.5,.75),menuM);p.rotation.set(0,s*PI/2,0);p.rotation.order='YXZ';p.rotation.x=-.2;p.position.set(5.95+s*.085,Y+.44,-4.7);p.castShadow=true;S.add(p);
    B.add(box(.03,.82,.54),M.woodWarm,X(5.95+s*.066,Y+.43,-4.7,0,0,-s*.2));}
  /* ===== posters, timetable ===== */
  const poster1=canvasTex(256,384,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2b72d6');gr.addColorStop(.55,'#9fd6f4');gr.addColorStop(.56,'#35b9c7');gr.addColorStop(1,'#1766b0');g.fillStyle=gr;g.fillRect(0,0,w,h);
    g.fillStyle='#fff';for(const [x,y,r] of[[60,150,34],[96,140,44],[140,156,36],[190,170,24]]){g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.fillRect(30,160,190,36);
    g.fillStyle='#5d6f55';g.beginPath();g.ellipse(170,222,80,22,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(158,216);g.lineTo(164,120);g.lineTo(180,120);g.lineTo(186,216);g.fill();g.fillStyle='#e3463a';g.fillRect(162,150,20,16);g.fillRect(160,106,24,14);
    g.fillStyle='#ffe98a';g.fillRect(166,120-10,12,10);
    txt(g,'夏',52,60,'700 64px '+FONT_CN,'#fff');txt(g,'去灯塔岛看海',w/2,300,'600 33px '+FONT_CN,'#fff');txt(g,'SEASIDE LINE',w/2,344,'500 18px '+FONT_EN,'#e9f6ff');g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)});
  const poster2=canvasTex(256,384,(g,w,h)=>{g.fillStyle='#fde9ee';g.fillRect(0,0,w,h);const r=mulberry32(3);
    for(let i=0;i<70;i++){g.fillStyle=['#ffb7c9','#ff9db6','#ffd3de','#fff'][i%4];g.globalAlpha=.85;g.beginPath();g.arc(r()*w,r()*190,8+r()*22,0,TAU);g.fill()}g.globalAlpha=1;
    g.fillStyle='#6b4a3a';g.fillRect(118,130,12,120);g.fillStyle='#5ec2c2';g.fillRect(0,250,w,134);g.fillStyle='#16705c';g.fillRect(40,226,150,30);g.fillStyle='#f6edd8';g.fillRect(40,226,150,13);g.fillStyle='#9fe1ff';for(let k=0;k<5;k++)g.fillRect(48+k*28,229,20,8);
    txt(g,'春',204,60,'700 64px '+FONT_CN,'#d9486e');txt(g,'樱花与海的电车之旅',w/2,312,'600 25px '+FONT_CN,'#fff');txt(g,'OCEAN TERMINUS',w/2,350,'500 17px '+FONT_EN,'#eaffff');g.strokeStyle='#fff';g.lineWidth=6;g.strokeRect(3,3,w-6,h-6)});
  const ttT=canvasTex(256,320,(g,w,h)=>{g.fillStyle='#fbf8ee';g.fillRect(0,0,w,h);g.fillStyle='#15335a';g.fillRect(0,0,w,46);txt(g,'时 刻 表',w/2,25,'600 26px '+FONT_CN,'#fff');
    g.strokeStyle='#9aa6b4';g.lineWidth=1;for(let i=0;i<12;i++){const y=60+i*21;g.beginPath();g.moveTo(14,y+10);g.lineTo(242,y+10);g.stroke();txt(g,(6+i)+'',30,y,'600 15px '+FONT_EN,'#15335a');
      const r=mulberry32(i+2);let x=62;for(let k=0;k<2+Math.floor(r()*3);k++){txt(g,(''+Math.floor(r()*60)).padStart(2,'0'),x,y,'500 14px '+FONT_EN,k===1?'#d43a32':'#22303c');x+=38}}});
  for(const [tex,pz,py,pw,ph] of[[poster1,-.34,2.62,.58,.87],[poster2,-1.06,2.62,.58,.87],[ttT,-4.7,2.62,.7,.875]]){
    const p=new T.Mesh(new T.PlaneGeometry(pw,ph),signMat(tex));p.rotation.y=-PI/2;p.position.set(BX0-.035,py,pz);S.add(p);
    B.add(rbox(.03,ph+.07,pw+.07,.008),M.woodDark,X(BX0-.012,py,pz));}
  /* ===== tiled roof ===== */
  const RE=4.2,ROV=.68,RZ0=BZ0-.75,RZ1=BZ1+.75,RL=RZ1-RZ0,RZC=(RZ0+RZ1)/2;
  for(const s of[-1,1]){
    const ex=s<0?BX0-ROV:BX1+ROV,len=Math.hypot(ex-RX,RIDGE-RE),ang=Math.atan2(RIDGE-RE,Math.abs(ex-RX)),R=X((ex+RX)/2,(RE+RIDGE)/2+.1,RZC,0,0,s<0?ang:-ang);
    B.add(box(len,.09,RL),M.roofTile,R);
    B.add(box(len-.1,.05,RL-.2),M.woodDark,MX(R,X(0,-.07,0)));
    for(let z=-RL/2+.16;z<=RL/2-.1;z+=.3){B.add(cyl(.062,.062,len,8,true,0,PI).rotateZ(PI/2),M.roofTile,MX(R,X(0,.045,z)));
      B.add(cyl(.068,.068,.05,10).rotateZ(PI/2),M.roofTileEdge,MX(R,X(s<0?-len/2:len/2,.05,z)));}
    for(let u=-len/2+.3;u<len/2;u+=.34)B.add(box(.03,.035,RL),M.roofTileEdge,MX(R,X(u,.05,0)));
    for(const ez of[-RL/2,RL/2])B.add(box(len,.16,.14),M.roofTileEdge,MX(R,X(0,.03,ez)));
    for(const ez of[RZ0+.1,RZ1-.1])B.add(box(len+.05,.2,.05),M.woodDark,X((ex+RX)/2,(RE+RIDGE)/2-.02,ez,0,0,s<0?ang:-ang));   // barge boards
    // rafter tails under the eave
    for(let z=RZ0+.35;z<RZ1;z+=.6)B.add(box(.7,.07,.07),M.woodDark,X(ex+(s<0?.36:-.36),RE+.2,z,0,0,s<0?ang:-ang));
  }
  B.add(box(.36,.2,RL+.1),M.roofTile,X(RX,RIDGE+.14,RZC));B.add(box(.28,.1,RL+.16),M.roofTileEdge,X(RX,RIDGE+.28,RZC));
  B.add(cyl(.1,.1,RL+.2,10).rotateX(PI/2),M.roofTile,X(RX,RIDGE+.38,RZC));
  for(const ez of[RZ0-.06,RZ1+.06]){B.add(rbox(.5,.46,.12,.05),M.roofTileEdge,X(RX,RIDGE+.3,ez));B.add(cyl(.12,.12,.14,12).rotateX(PI/2),M.roofTile,X(RX,RIDGE+.34,ez));
    B.add(cyl(.02,.02,.5,6),M.woodDark,X(RX,RIDGE-.5,ez+ (ez<0?.2:-.2)));}
  B.add(box(BX1-BX0-.3,.05,BZ1-BZ0-.3),M.woodWarm,X(RX,WY1-.05,(BZ0+BZ1)/2));   // ceiling
  // chimney for the stove
  B.add(cyl(.1,.1,1.5,10),M.iron,X(11.6,5.6,-5.5));B.add(cyl(.16,.1,.14,10),M.iron,X(11.6,6.4,-5.5));
  /* ===== fence, planters ===== */
  for(const [a,b] of[[BZ1+.5,z1-.1],[z0+.1,BZ0-.5]]){
    for(const py of[Y+.32,Y+.78])B.add(box(.05,.07,b-a),M.white,X(x1-.12,py,(a+b)/2));
    for(let z=a;z<=b+.01;z+=(b-a)/Math.round((b-a)/2.2)){B.add(rbox(.11,1.08,.11,.02),M.white,X(x1-.12,Y+.54,z));B.add(sph(.07,8,6),M.white,X(x1-.12,Y+1.11,z));}
    for(let z=a+.14;z<b;z+=.17){const s=new T.Shape();s.moveTo(-.04,0);s.lineTo(.04,0);s.lineTo(.04,.82);s.lineTo(0,.9);s.lineTo(-.04,.82);s.lineTo(-.04,0);
      B.add(extrudeShape(s,.02),M.white,MX(wx(x1-.16),X(z,Y+.08,0)));}
    seed(Math.round(a*10)+50);
    for(let z=a+1.1;z<b-.6;z+=2.2){B.add(rbox(.42,.34,1.3,.03),M.woodWarm,X(x1-.48,Y+.17,z));B.add(box(.36,.04,1.24),M.leafDark,X(x1-.48,Y+.33,z));
      for(let k=0;k<4;k++)flowerBall(B,X(x1-.48+rnd(-.05,.05),Y+.42+rnd(0,.05),z-.48+k*.32),rnd(.17,.22),FLOWER_COLS,34);}
  }
  // life ring on the fence
  { const tg=new T.TorusGeometry(.26,.07,10,24);setVColor(tg,(c,x,y)=>{const a=Math.atan2(y,x);c.set(Math.floor((a+PI)/(PI/4))%2?0xf04a3a:0xffffff)});
    M.vc=M.vc||mat(0xffffff,.6,0,{vertexColors:true});B.add(tg,M.vc,X(x1-.2,Y+.62,6.6,0,PI/2,0)); }
  /* ===== platform furniture ===== */
  buildBench(B,X(6.25,Y,8.4,0,-PI/2,0));buildBench(B,X(6.25,Y,-10.8,0,-PI/2,0));buildBench(B,X(3.2,Y,-2.5,0,PI/2,0));
  // station name board
  const nbT=canvasTex(512,300,(g,w,h)=>{g.fillStyle='#fbf8ee';g.fillRect(0,0,w,h);txt(g,'海 之 终 站',w/2,84,'600 76px '+FONT_CN,'#1c2a3a');txt(g,'Hǎi zhī Zhōng Zhàn',w/2,153,'500 24px '+FONT_EN,'#1c2a3a');txt(g,'Ocean Terminus',w/2,193,'italic 500 26px '+FONT_EN,'#445');
    g.fillStyle='#2f8f7f';g.fillRect(0,222,w,26);g.beginPath();g.moveTo(w,235);g.lineTo(w-26,214);g.lineTo(w-26,256);g.fill();
    txt(g,'听 风',70,271,'500 23px '+FONT_CN,'#1c2a3a');txt(g,'天 际',w-80,271,'500 23px '+FONT_CN,'#1c2a3a');txt(g,'Tingfeng',70,292,'500 11px '+FONT_EN,'#556');txt(g,'Tianji',w-80,292,'500 11px '+FONT_EN,'#556')});
  { const m=signMat(nbT,.05,.5),z=13.6;const p=new T.Mesh(new T.PlaneGeometry(1.9,1.11),m);p.rotation.y=-PI/2;p.position.set(6.21,Y+1.5,z);S.add(p);
    B.add(rbox(.06,1.19,1.98,.02),M.white,X(6.25,Y+1.5,z));for(const dz of[-.86,.86])B.add(rbox(.09,2.15,.09,.02),M.white,X(6.25,Y+1.07,z+dz));B.add(box(.14,.05,2.1),M.patina,X(6.25,Y+2.16,z)); }
  // vending machine
  const vendT=canvasTex(256,480,(g,w,h)=>{g.fillStyle='#eaf4fa';g.fillRect(0,0,w,h);g.fillStyle='#2a88c9';g.fillRect(0,0,w,54);txt(g,'冰 爽 饮 品',w/2,29,'600 26px '+FONT_CN,'#fff');
    const cs=['#e9483a','#f3b53a','#3aa0e9','#4cbf7a','#f6f6f6','#a66be0','#ff8fb0','#2b3a55'];const r=mulberry32(11);
    for(let j=0;j<3;j++){g.fillStyle='#cfe3ef';g.fillRect(14,70+j*92,w-28,78);for(let i=0;i<7;i++){g.fillStyle=cs[Math.floor(r()*cs.length)];g.fillRect(24+i*31,78+j*92,20,48);g.fillStyle='#fff';g.fillRect(24+i*31,96+j*92,20,8);g.fillStyle='#2a88c9';g.fillRect(27+i*31,132+j*92,14,8)}}
    g.fillStyle='#1c2a3a';g.fillRect(30,370,196,70);g.fillStyle='#c9d3da';g.fillRect(170,330,56,26)});
  { const z=5.05;const p=new T.Mesh(new T.PlaneGeometry(.92,1.72),signMat(vendT,.35,2.2));p.rotation.y=-PI/2;p.position.set(5.94,Y+.95,z);S.add(p);
    B.add(rbox(.72,1.86,1.0,.04),M.vend=M.vend||mat(0xf2f6f8,.4,.1),X(6.31,Y+.93,z)); }
  // post box
  B.add(cyl(.2,.22,.95,18),M.red,X(6.3,Y+.52,10.6));B.add(sph(.215,18,10),M.red,X(6.3,Y+1.0,10.6,0,0,0,1,.45,1));B.add(cyl(.26,.26,.05,18),M.red,X(6.3,Y+1.0,10.6));B.add(cyl(.25,.27,.1,18),M.black,X(6.3,Y+.05,10.6));B.add(box(.04,.035,.2),M.black,X(6.09,Y+.82,10.6));
  // luggage
  M.leather=mat(0x9a5f38,.6);M.leather2=mat(0x3f5f73,.6);M.leather3=mat(0xcfa66a,.65);
  const suit=(m,w,h,d,M4)=>{B.add(rbox(w,h,d,.04),m,M4);for(const dz of[-d*.28,d*.28])B.add(box(w+.012,h+.012,.035),M.woodDark,MX(M4,X(0,0,dz)));B.add(new T.TorusGeometry(.06,.012,6,12,PI),M.woodDark,MX(M4,X(0,h/2+.005,0,0,PI/2,0)));
    for(const cx of[-1,1])for(const cz2 of[-1,1])B.add(sph(.03,6,5),M.brass,MX(M4,X(cx*(w/2-.02),h/2-.02,cz2*(d/2-.02))));};
  suit(M.leather,.24,.52,.74,X(6.2,Y+.26,7.0,0,.12,0));suit(M.leather2,.22,.4,.56,X(5.92,Y+.2,7.1,0,-.2,0));suit(M.leather3,.36,.18,.5,X(6.2,Y+.61,7.0,0,.3,0));
  B.add(cyl(.17,.17,.2,18),M.leather3,X(5.9,Y+.5,7.12));B.add(cyl(.175,.175,.03,18),M.leather,X(5.9,Y+.57,7.12));
  // potted plants by the entrance
  seed(77);
  for(const pz of[.05,2.12]){B.add(cyl(.2,.15,.34,12),M.patinaDark,X(6.55,Y+.17,pz));flowerBall(B,X(6.55,Y+.52,pz),.27,[0xff8fb0,0xffffff,0xffd24a],60);}
  // hanging baskets on the canopy posts
  for(let z=-15;z<=15;z+=5){const bx=CX-.95;
    B.add(rod([bx,EY-.2,z],[bx,3.05,z],.006,4),M.iron);B.add(cyl(.2,.1,.16,12),M.woodDark,X(bx,2.95,z));flowerBall(B,X(bx,3.08,z),.24,FLOWER_COLS,64);
    B.add(tube([[bx-.1,2.98,z],[bx-.22,2.8,z+.05],[bx-.2,2.55,z+.02]],.02,.008,5,3),M.leaf);B.add(tube([[bx+.1,2.98,z],[bx+.2,2.78,z-.06],[bx+.24,2.6,z]],.02,.008,5,3),M.leaf);}
  // retro lamp posts at both ends
  for(const lz of[z0+1.2,z1-1.2]){
    B.add(cyl(.09,.12,.5,10),M.ironGreen,X(5.9,Y+.25,lz));B.add(cyl(.045,.06,3.0,8),M.ironGreen,X(5.9,Y+1.9,lz));
    B.add(tube([[5.9,Y+3.4,lz],[5.75,Y+3.75,lz],[5.4,Y+3.82,lz],[5.2,Y+3.62,lz]],.03,.022,6,4),M.ironGreen);
    B.add(shade,M.enamel,X(5.2,Y+3.6,lz,0,0,0,.9));B.add(sph(.075,10,8),M.bulb,X(5.2,Y+3.5,lz));
  }
  // cat watching the sea
  M.cat=mat(0xffffff,.9,0,{vertexColors:true});const cg=new T.Group();
  { const CB=new Batch(),wh=new T.Color(0xf7f2ea),gi=new T.Color(0xe7a35c),dk=new T.Color(0x5b4638);
    const paint=g=>setVColor(g,(c,x,y,z)=>{const n=fbm3(x*7+3,y*7,z*7,2);c.copy(wh);if(n>.56)c.copy(gi);if(n>.66&&y>.3)c.copy(dk)});
    CB.add(paint(new T.LatheGeometry([[0,0],[.12,0],[.165,.04],[.17,.12],[.135,.24],[.095,.33],[.075,.38],[0,.39]].map(p=>new T.Vector2(p[0],p[1])),20).scale(.9,1,1.08)),M.cat);
    CB.add(paint(sph(.1,16,12).scale(1.05,.92,.95).translate(0,.45,.05)),M.cat);
    for(const s of[-1,1]){CB.add(paint(new T.ConeGeometry(.036,.085,8).translate(s*.058,.548,.045)),M.cat);CB.add(sph(.012,6,5),M.black,X(s*.04,.465,.14));CB.add(paint(sph(.032,8,6).scale(1,.7,1.4).translate(s*.06,.02,.14)),M.cat);}
    CB.add(sph(.011,6,5),mat(0xf2a5b0,.8),X(0,.44,.148));
    CB.build(cg);const tail=new T.Mesh(paint(tube([[0,0,0],[.1,.02,-.06],[.2,.05,-.02],[.27,.1,.06]],.028,.02,6,4)),M.cat);tail.position.set(.05,.04,-.14);tail.castShadow=true;cg.add(tail);
    onUpdate(t=>{tail.rotation.y=Math.sin(t*.9)*.35+Math.sin(t*2.3)*.1});
    cg.position.set(2.05,Y,-13.4);cg.rotation.y=-PI/2-.25;S.add(cg); }
  /* ===== wind chimes ===== */
  const bell=new T.LatheGeometry([[.0,.0],[.035,-.005],[.07,-.04],[.078,-.09],[.07,-.12]].map(p=>new T.Vector2(p[0],p[1])),16);
  M.chime=new T.MeshStandardMaterial({color:0xbfeaf2,roughness:.14,transparent:true,opacity:.55,side:T.DoubleSide,envMapIntensity:2});
  APP.chimes=[];
  [[1.72,-3.4,0xff9db6],[1.72,3.2,0x9fd8ff],[1.72,11.2,0xfff0a8],[1.72,-11.6,0xb8f0c8],[BX0-.5,-.72,0xffc6a0]].forEach(([cxp,czp,col],i)=>{
    const g=new T.Group();g.position.set(cxp,EY-.08,czp);
    g.add(new T.Mesh(rod([0,0,0],[0,-.16,0],.003,4),M.iron));const b=new T.Mesh(bell,M.chime);b.position.y=-.16;g.add(b);
    g.add(new T.Mesh(rod([0,-.16,0],[0,-.46,0],.002,4),M.iron));
    const paper=new T.Mesh(new T.PlaneGeometry(.06,.26).translate(0,-.13,0),new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.9}));paper.position.y=-.46;g.add(paper);
    S.add(g);APP.chimes.push(g);
    onUpdate(t=>{const w=SH.uWind.value;g.rotation.z=(Math.sin(t*1.7+i*2.1)*.12+Math.sin(t*.6+i)*.08)*w;g.rotation.x=Math.sin(t*1.3+i)*.08*w;paper.rotation.y=Math.sin(t*3.1+i)*1.1;paper.rotation.x=Math.sin(t*2.2+i*3)*.4*w});
  });
  B.build(S);
  // shadow‑free tiny things would be wasteful: keep defaults
}
function latticeWindow(B,[a,y0,b,y1],plane,axis,f){
  // axis 'x': window lies in a plane x=const spanning z∈[a,b];  axis 'z': plane z=const spanning x∈[a,b]
  const w=b-a,h=y1-y0,c=(a+b)/2,cy=(y0+y1)/2;
  const P=(du,dv,su,sv,d=.05,m=M.woodDark,off=0)=>axis==='x'?B.add(box(d,sv,su),m,X(plane+off,cy+dv,c+du)):B.add(box(su,sv,d),m,X(c+du,cy+dv,plane+off));
  P(0,0,w-.04,h-.04,.02,M.winGlow,f*-.03);
  P(0,h/2,w+.12,.09,.09);P(0,-h/2,w+.16,.1,.12);P(-w/2,0,.09,h,.09);P(w/2,0,.09,h,.09);
  const nv=Math.round(w/.3);for(let i=1;i<nv;i++)P(-w/2+i*w/nv,0,.03,h,.04);
  for(const k of[-.22,.22])P(0,k*h,w,.03,.04);
}
function updateStation(){ for(const o of LAMPS)o.l.intensity=lerp(o.day,o.night,ENV.lamp); }
