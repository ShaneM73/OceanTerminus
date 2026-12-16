/* ---------- the sea train ---------- */
const CAR={W:2.7,L:12.4,r:.36,th:.07,FL:PLAT_Y-RAIL_Y};
CAR.hl=CAR.L/2;CAR.skirt=.74;CAR.sill=CAR.FL+.86;CAR.wy0=CAR.FL+.94;CAR.wy1=CAR.FL+1.80;CAR.eave=CAR.FL+2.14;CAR.crown=CAR.eave+.36;CAR.doorH=1.9;
const DOORS=[-3.35,2.65], DOOR_W=1.3;
const TRAIN={group:null,z:-300,v:17,dir:1,state:'arrive',timer:0,door:0,cars:[],wheels:[],events:[],halfLen:12.6,vmax:19};
function sideM(s){return s>0?new T.Matrix4().set(0,0,-1,CAR.W/2, 0,1,0,0, 1,0,0,0, 0,0,0,1):new T.Matrix4().set(0,0,1,-CAR.W/2, 0,1,0,0, 1,0,0,0, 0,0,0,1)}
function eavePath(y,off=0){   // outline of the body (sides + rounded cab end) at height y
  const {W,hl,r}=CAR,p=[];
  p.push(V3(-W/2-off,y,-hl));p.push(V3(-W/2-off,y,-hl*.3));p.push(V3(-W/2-off,y,hl-r-.4));
  for(let i=0;i<=6;i++){const a=i/6*PI/2;p.push(V3(-(W/2-r)-(r+off)*Math.cos(a),y,hl-r+(r+off)*Math.sin(a)))}
  p.push(V3(0,y,hl+off));
  for(let i=6;i>=0;i--){const a=i/6*PI/2;p.push(V3((W/2-r)+(r+off)*Math.cos(a),y,hl-r+(r+off)*Math.sin(a)))}
  p.push(V3(W/2+off,y,hl-r-.4));p.push(V3(W/2+off,y,-hl*.3));p.push(V3(W/2+off,y,-hl));
  return p;
}
function roofGeo(){
  const {W,hl,r,eave}=CAR,ov=.05,rise=.36,NA=18,st=[];
  for(let i=0;i<=10;i++)st.push({z:lerp(-hl,hl-r,i/10),w:W/2+ov,c:rise});
  for(let i=1;i<=9;i++){const a=i/9*PI/2;st.push({z:hl-r+(r+ov)*Math.sin(a),w:W/2-r+(r+ov)*Math.cos(a),c:rise*(.30+.70*Math.pow(Math.cos(a),.55))})}
  const pos=[],idx=[];
  for(const s of st)for(let j=0;j<=NA;j++){const a=PI-j/NA*PI,c=Math.cos(a),sn=Math.sin(a);
    pos.push(s.w*Math.sign(c)*Math.pow(Math.abs(c),.62),eave+s.c*Math.pow(sn,.9),s.z)}
  const R=NA+1;
  for(let i=0;i<st.length-1;i++)for(let j=0;j<NA;j++){const a=i*R+j,b=a+R;idx.push(a,b,a+1,b,b+1,a+1)}
  // end caps
  const capF=pos.length/3;pos.push(0,eave,st[st.length-1].z);const lf=(st.length-1)*R;for(let j=0;j<NA;j++)idx.push(capF,lf+j+1,lf+j);
  const capR=pos.length/3;pos.push(0,eave,-hl);for(let j=0;j<NA;j++)idx.push(capR,j,j+1);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
function buildCar(idx){
  const {W,L,hl,r,th,FL,skirt,sill,wy0,wy1,eave,crown,doorH}=CAR;
  const car=new T.Group(),B=new Batch(),G=M.trainGreen,C=M.trainCream;
  const segs=[[-hl,DOORS[0]-DOOR_W/2,[[-5.72,-4.42]]],[DOORS[0]+DOOR_W/2,DOORS[1]-DOOR_W/2,[[-2.46,-1.21],[-.975,.275],[.51,1.76]]],[DOORS[1]+DOOR_W/2,hl-r,[[3.56,4.56],[4.80,5.62]]]];
  for(const s of[-1,1]){
    const SM=sideM(s);
    for(const [z0,z1,wins] of segs){
      B.add(panel(z0,skirt,z1,sill,[],th,{bevel:.008}),G,SM);
      B.add(panel(z0,sill,z1,eave,wins.map(w=>[w[0],wy0,w[1],wy1,.09]),th,{bevel:.008}),C,SM);
      for(const w of wins){
        B.add(panel(w[0]-.045,wy0-.045,w[1]+.045,wy1+.045,[[w[0],wy0,w[1],wy1,.09]],.035,{bevel:.007,r:.13}),M.brass,MX(X(s*.016,0,0),SM));
        // sliding sash bar
        B.add(box(.012,.022,w[1]-w[0]),M.brass,X(s*(W/2-.03),lerp(wy0,wy1,.42),(w[0]+w[1])/2));
      }
      const gl=new T.PlaneGeometry(z1-z0-.06,wy1-wy0+.1);B.add(gl,M.trainGlass,X(s*(W/2-.034),(wy0+wy1)/2,(z0+z1)/2,0,s*PI/2,0));
    }
    for(const zd of DOORS){
      B.add(panel(zd-DOOR_W/2,skirt,zd+DOOR_W/2,FL,[],th,{bevel:.008}),G,SM);
      B.add(panel(zd-DOOR_W/2,FL+doorH,zd+DOOR_W/2,eave,[],th,{bevel:.008}),C,SM);
      B.add(box(.05,.03,DOOR_W+.1),M.brass,X(s*(W/2+.012),FL-.015,zd));          // step plate
      B.add(box(.03,.03,DOOR_W+.16),M.brass,X(s*(W/2+.008),FL+doorH+.02,zd));
      // door indicator lamp
      B.add(sph(.035,8,6),M.doorLamp,X(s*(W/2+.01),FL+doorH+.12,zd));
    }
    // belt lines
    B.add(box(.014,.022,L-r-.02),M.gold,X(s*(W/2+.006),skirt+.11,-r/2));
    // car number decal
    const dn=new T.PlaneGeometry(.62,.2);B.add(dn,M.trainDecal,X(s*(W/2+.004),1.48,4.15,0,s*PI/2,0));
  }
  // rounded cab corners
  for(const s of[-1,1]){
    const ts=s>0?0:PI*1.5;
    B.add(cyl(r,r,sill-skirt,10,true,ts,PI/2),M.trainGreen2,X(s*(W/2-r),(sill+skirt)/2,hl-r));
    B.add(cyl(r,r,eave-sill,10,true,ts,PI/2),M.trainCream2,X(s*(W/2-r),(eave+sill)/2,hl-r));
  }
  // cab front
  const fw=W/2-r;
  B.add(panel(-fw,skirt,fw,sill,[],th,{bevel:.006}),G,X(0,0,hl-th));
  const fwin=[[-fw+.10,wy0,-.07,wy1,.09],[.07,wy0,fw-.10,wy1,.09]];
  B.add(panel(-fw,sill,fw,eave,fwin,th,{bevel:.006}),C,X(0,0,hl-th));
  for(const w of fwin)B.add(panel(w[0]-.045,w[1]-.045,w[2]+.045,w[3]+.045,[w],.035,{bevel:.007,r:.13}),M.brass,X(0,0,hl-.02));
  B.add(new T.PlaneGeometry(fw*2-.1,wy1-wy0+.1),M.trainGlass,X(0,(wy0+wy1)/2,hl-.036));
  // belt mouldings wrapping around the body
  B.add(tube(eavePath(sill,.008),.024,.024,6,2),M.gold);
  B.add(tube(eavePath(eave-.012,.03),.03,.03,6,2),M.trainCream);
  // lamps, emblem, sign
  for(const s of[-1,1]){
    B.add(cyl(.135,.135,.07,20).rotateX(PI/2),M.gold,X(s*.68,1.5,hl+.02));
    B.add(cyl(.065,.065,.05,14).rotateX(PI/2),M.gold,X(s*.40,1.5,hl+.012));
    B.add(rod([s*.2,wy0+.03,hl+.03],[s*.52,wy0+.46,hl+.03],.009,5),M.black);
    B.add(box(.34,.02,.012),M.gold,X(s*.34,1.20,hl+.004));B.add(box(.22,.014,.012),M.gold,X(s*.29,1.14,hl+.004));
  }
  B.add(new T.TorusGeometry(.105,.016,8,24),M.gold,X(0,1.18,hl+.012));
  B.add(cyl(.07,.07,.012,16).rotateX(PI/2),M.gold,X(0,1.18,hl+.006));
  B.add(rbox(.92,.24,.05,.02),M.black,X(0,eave-.19,hl+.006));
  // front skirt, coupler, steps
  B.add(rbox(W-.5,.30,.34,.1),M.under,X(0,.60,hl-.12));
  B.add(box(W-.62,.03,.02),M.gold,X(0,.66,hl+.055));
  B.add(rbox(.26,.2,.62,.04),M.iron,X(0,.52,hl+.15));B.add(rbox(.34,.26,.16,.04),M.iron,X(0,.52,hl+.44));
  for(const s of[-1,1])B.add(rbox(.3,.04,.2,.015),M.iron,X(s*1.05,.5,hl-.5));
  // rear (gangway) end
  for(const s of[-1,1]){B.add(panel(.45,skirt,W/2,sill,[],th,{bevel:.006}),G,X(s>0?0:-(W/2+.45),0,-hl));B.add(panel(.45,sill,W/2,eave,[],th,{bevel:.006}),C,X(s>0?0:-(W/2+.45),0,-hl));}
  B.add(panel(-.45,FL+1.95,.45,eave,[],th,{bevel:.006}),C,X(0,0,-hl));
  B.add(rbox(1.25,2.15,.36,.08),M.bellows,X(0,FL+1.0,-hl-.14));
  for(let k=0;k<4;k++)B.add(rbox(1.31,2.21,.03,.01),M.black,X(0,FL+1.0,-hl-.02-k*.08));
  // roof
  B.add(roofGeo(),M.trainRoof);
  B.add(rbox(1.55,.24,2.7,.07),M.roofBox,X(0,crown+.10,-.5));
  for(let k=0;k<7;k++)B.add(box(1.2,.012,.05),M.under,X(0,crown+.225,-1.5+k*.33));
  B.add(rbox(1.2,.2,1.5,.06),M.roofBox,X(0,crown+.07,2.9));
  for(const z of[1.45,4.4,5.0])B.add(sph(.2,12,8),M.roofBox,X(0,crown-.06,z,0,0,0,1,.55,1.3));
  for(const s of[-1,1])B.add(box(.05,.04,L-2.2),M.under,X(s*.9,crown-.115,-.6));
  // underframe
  B.add(box(W-.16,.06,L-.16),M.woodFloor,X(0,FL-.03,0));
  B.add(rbox(W-.3,.36,L-.9,.05),M.under,X(0,.9,-.1));
  for(const s of[-1,1]){B.add(rbox(.8,.44,1.9,.06),M.under,X(s*.74,.52,.1));B.add(cyl(.15,.15,1.5,12).rotateX(PI/2),M.iron,X(s*.2,.5,-1.9));
    for(let k=0;k<3;k++)B.add(box(.02,.3,.02),M.gold,X(s*1.142,.52,-.5+k*.6));}
  // bogies
  for(const bz of[-3.85,3.85]){
    for(const s of[-1,1]){
      B.add(rbox(.13,.2,2.5,.04),M.iron,X(s*.78,.44,bz));
      B.add(rbox(.16,.3,.5,.05),M.iron,X(s*.78,.6,bz));
      for(const az of[-.95,.95]){B.add(rbox(.2,.26,.3,.05),M.under,X(s*.80,.42,bz+az));B.add(cyl(.085,.085,.05,12).rotateZ(PI/2),M.brass,X(s*.915,.40,bz+az));
        for(const q of[-.2,.2])B.add(cyl(.045,.045,.22,8),M.steel,X(s*.80,.66,bz+az+q*.0+q));}
    }
    B.add(rbox(1.5,.16,.3,.04),M.iron,X(0,.5,bz));
  }
  // ----- interior
  B.add(box(W-.24,.03,L-.8),M.trainCeil,X(0,eave-.04,-.2));
  for(const z of[-4.9,-2.6,-.3,2.0,4.0]){B.add(cyl(.13,.13,.035,16),M.cabinLamp,X(0,eave-.07,z));B.add(new T.TorusGeometry(.135,.012,6,18).rotateX(PI/2),M.brass,X(0,eave-.065,z));}
  const benches=[[-5.95,-4.15],[-2.55,1.85]];
  for(const s of[-1,1]){
    const bx=s*(W/2-th-.26);
    for(const [z0,z1] of benches){const len=z1-z0,zc=(z0+z1)/2;
      B.add(box(.44,.36,len),M.woodDark,X(bx,FL+.18,zc));
      B.add(rbox(.5,.14,len,.05),M.seat,X(bx-s*.02,FL+.43,zc));
      B.add(rbox(.12,.46,len,.05),M.seat,X(s*(W/2-th-.07),FL+.70,zc));
      B.add(rod([s*(W/2-th-.22),FL+1.9,z0],[s*(W/2-th-.22),FL+1.9,z1],.012,5),M.brass);
      B.add(rod([s*(W/2-th-.04),FL+1.86,z0],[s*(W/2-th-.04),FL+1.86,z1],.012,5),M.brass);
      for(let k=0;k<=Math.round(len/.9);k++){const z=lerp(z0,z1,k/Math.round(len/.9));B.add(rod([s*(W/2-th),FL+1.84,z],[s*(W/2-th-.24),FL+1.9,z],.008,4),M.brass)}
      for(const ze of[z0,z1])B.add(rbox(.5,.62,.04,.015),M.woodWarm,X(bx,FL+.42,ze));
    }
    // hand rails + straps
    B.add(rod([s*.52,FL+1.96,-5.9],[s*.52,FL+1.96,4.9],.014,6),M.brass);
    for(let z=-5.5;z<=4.6;z+=.72){if(Math.abs(z-DOORS[0])<.5||Math.abs(z-DOORS[1])<.5)continue;
      B.add(box(.022,.17,.006),M.white,X(s*.52,FL+1.87,z));B.add(new T.TorusGeometry(.05,.009,6,12).rotateY(PI/2),M.white,X(s*.52,FL+1.74,z));}
    for(const zd of DOORS)for(const e of[-1,1])B.add(rod([s*(W/2-.5),FL,zd+e*.74],[s*(W/2-.5),FL+1.96,zd+e*.74],.016,6),M.brass);
  }
  // cab partition + console
  B.add(panel(-W/2+.08,FL,W/2-.08,eave-.05,[[-1.12,FL+.95,-.5,FL+1.8,.06],[-.34,FL+.05,.34,FL+1.85,.04],[.5,FL+.95,1.12,FL+1.8,.06]],.04,{bevel:.006}),M.woodWarm,X(0,0,hl-1.22));
  B.add(rbox(W-.5,.5,.42,.06),M.under,X(0,FL+.72,hl-.4));
  B.add(rbox(.4,.1,.4,.04),M.seat,X(-.45,FL+.5,hl-.85));B.add(cyl(.03,.03,.5,8),M.steel,X(-.45,FL+.25,hl-.85));
  B.add(cyl(.02,.02,.2,6),M.brass,X(-.3,FL+1.05,hl-.42,.4));B.add(sph(.035,8,6),M.brass,X(-.3,FL+1.15,hl-.38));
  B.build(car);
  // destination sign + lamps (per-car materials so the two ends can differ)
  const sign=new T.Mesh(new T.PlaneGeometry(.84,.17),M.trainSign);sign.position.set(0,eave-.19,hl+.034);car.add(sign);
  const head=new T.MeshStandardMaterial({color:0xfff6e0,emissive:0xfff0c8,emissiveIntensity:1,roughness:.2});
  const tail=new T.MeshStandardMaterial({color:0x5a1512,emissive:0xff2a20,emissiveIntensity:0,roughness:.3});
  for(const s of[-1,1]){
    const h=new T.Mesh(cyl(.105,.105,.02,20).rotateX(PI/2),head);h.position.set(s*.68,1.5,hl+.06);car.add(h);
    const t=new T.Mesh(cyl(.048,.048,.02,14).rotateX(PI/2),tail);t.position.set(s*.40,1.5,hl+.042);car.add(t);
  }
  const flare=new T.Sprite(new T.SpriteMaterial({map:TEX.flare,color:0xfff0c8,blending:T.AdditiveBlending,depthWrite:false,transparent:true,opacity:0,fog:false}));
  flare.position.set(0,1.5,hl+.2);flare.scale.set(5,2.2,1);car.add(flare);APP.noRefract.push(flare);
  const lamp=new T.PointLight(0xffd6a0,0,11,1.6);lamp.position.set(0,FL+1.75,-.3);car.add(lamp);
  // sliding doors
  const doors=[];
  const lgLow=panel(0,0,DOOR_W/2,.86,[],.04,{bevel:.006}),lgUp=panel(0,.86,DOOR_W/2,doorH,[[.1,.96,DOOR_W/2-.1,1.76,.07]],.04,{bevel:.006});
  const lgGlass=new T.PlaneGeometry(DOOR_W/2-.16,.86);lgGlass.translate(DOOR_W/4,1.36,.02);
  const lgBar=box(.02,.5,.03);lgBar.translate(0,1.05,-.012);
  for(const s of[-1,1])for(const zd of DOORS)for(const e of[-1,1]){
    const leaf=new T.Group();
    const a=new T.Mesh(lgLow,G),b=new T.Mesh(lgUp,C),c=new T.Mesh(lgGlass,M.trainGlass),d=new T.Mesh(lgBar,M.brass);
    d.position.x=e<0?DOOR_W/2-.09:.09;a.castShadow=b.castShadow=true;leaf.add(a,b,c,d);
    leaf.rotation.y=-PI/2;leaf.position.set(s>0?W/2-.078:-W/2+.118,FL,e<0?zd-DOOR_W/2:zd);
    leaf.userData={z0:leaf.position.z,e,side:s};car.add(leaf);doors.push(leaf);
  }
  return {group:car,doors,head,tail,flare,lamp};
}
function buildPantograph(){
  const B=new Batch(),g=new T.Group(),by=CAR.crown+.02,top=WIRE_Y-RAIL_Y-.015;
  for(const sx of[-1,1])for(const sz of[-1,1]){B.add(cyl(.05,.06,.12,8),M.ceramic,X(sx*.42,by+.06,sz*.55));}
  for(const sx of[-1,1])B.add(rod([sx*.42,by+.13,-.6],[sx*.42,by+.13,.6],.02,5),M.iron);
  for(const sz of[-1,1])B.add(rod([-.42,by+.13,sz*.55],[.42,by+.13,sz*.55],.02,5),M.iron);
  const elbow=[0,by+.72,.62],foot=[0,by+.15,-.5],headP=[0,top-.06,-.1];
  B.add(rod(foot,elbow,.028,6),M.iron);B.add(rod([.12,by+.15,-.5],[.04,by+.7,.6],.012,5),M.iron);
  for(const sx of[-1,1])B.add(rod([sx*.2,elbow[1],elbow[2]],[sx*.12,headP[1],headP[2]],.02,5),M.iron);
  B.add(rod([-.22,elbow[1],elbow[2]],[.22,elbow[1],elbow[2]],.025,6),M.iron);
  for(const dz of[-.14,.14]){
    const pts=[];for(let i=0;i<=8;i++){const u=i/8*2-1;pts.push(V3(u*.78,top-Math.pow(Math.abs(u),4)*.16,headP[2]+dz))}
    B.add(tube(pts,.016,.016,5,2),M.steel);
  }
  for(const sx of[-1,1])B.add(rod([sx*.3,top-.02,headP[2]-.14],[sx*.3,top-.02,headP[2]+.14],.012,5),M.steel);
  B.add(rod([0,headP[1],headP[2]-.14],[0,headP[1],headP[2]+.14],.014,5),M.iron);
  B.build(g);return g;
}
let spray;
function initTrain(scene){
  const pp={clearcoat:1,clearcoatRoughness:.12};
  M.trainGreen=new T.MeshPhysicalMaterial({color:0x0f6350,roughness:.34,metalness:.15,...pp});
  M.trainCream=new T.MeshPhysicalMaterial({color:0xf6edd8,roughness:.38,metalness:.0,...pp});
  M.trainGreen2=M.trainGreen.clone();M.trainGreen2.side=T.DoubleSide;M.trainCream2=M.trainCream.clone();M.trainCream2.side=T.DoubleSide;
  M.trainRoof=mat(0x46535c,.55,.2,{side:T.DoubleSide});M.roofBox=mat(0xd4d8da,.45,.4);
  M.under=mat(0x2e3338,.7,.3);M.bellows=mat(0x26282c,.9,0);
  M.trainGlass=new T.MeshStandardMaterial({color:0xcdeee8,roughness:.13,metalness:0,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide,envMapIntensity:1.8});
  M.trainCeil=glowMat(0xf8f0dc,0xffe6b8,.0,.35,{roughness:.8});
  M.cabinLamp=glowMat(0xfff4dc,0xffdca0,1.2,3.4);
  M.doorLamp=new T.MeshStandardMaterial({color:0x402010,emissive:0xff8a30,emissiveIntensity:0});
  M.seat=mat(0x8a3540,.95,0);
  TEX.flare=canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.12,'rgba(255,245,220,.75)');r.addColorStop(.4,'rgba(255,230,190,.16)');r.addColorStop(1,'rgba(255,220,180,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
  const signT=canvasTex(512,104,(g,w,h)=>{g.fillStyle='#0c1a33';g.fillRect(0,0,w,h);g.fillStyle='#ffe9b8';g.textAlign='center';g.textBaseline='middle';
    g.font='600 52px '+FONT_CN;g.fillText('海 之 终 站',w/2-76,h/2+3);g.font='500 19px '+FONT_EN;g.fillText('OCEAN',w-100,h/2-10);g.fillText('TERMINUS',w-100,h/2+16);
    g.fillStyle='#ffe9b8';g.fillRect(w-196,22,2,60)});
  M.trainSign=new T.MeshStandardMaterial({map:signT,emissiveMap:signT,emissive:0xffffff,emissiveIntensity:.9,roughness:.4});GLOW.push({m:M.trainSign,day:.9,night:2.6});
  const decT=canvasTex(256,84,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#e9c77a';g.textAlign='center';g.textBaseline='middle';g.font='600 50px '+FONT_EN;g.fillText('UK · 307',w/2,h/2+3)});
  M.trainDecal=new T.MeshStandardMaterial({map:decT,transparent:true,alphaTest:.35,roughness:.3,metalness:.9,color:0xffe6a8});

  const g=new T.Group();TRAIN.group=g;
  const a=buildCar(0),b=buildCar(1);
  a.group.position.z=CAR.hl+.16;b.group.position.z=-(CAR.hl+.16);b.group.rotation.y=PI;
  g.add(a.group,b.group);TRAIN.cars=[a,b];
  const pg=buildPantograph();pg.position.z=-3.0;a.group.add(pg);
  // wheelsets
  const WB=new Batch();
  for(const s of[-1,1]){
    WB.add(cyl(.40,.40,.12,28).rotateZ(PI/2),M.wheel=M.wheel||mat(0x3a3f45,.5,.8),X(s*(GAUGE/2+.02),0,0));
    WB.add(cyl(.44,.44,.028,28).rotateZ(PI/2),M.wheel,X(s*(GAUGE/2-.05),0,0));
    WB.add(cyl(.33,.33,.125,24).rotateZ(PI/2),M.steel,X(s*(GAUGE/2+.022),0,0));
    WB.add(cyl(.13,.13,.16,14).rotateZ(PI/2),M.iron,X(s*(GAUGE/2+.03),0,0));
    for(let k=0;k<5;k++){const an=k/5*TAU;WB.add(cyl(.045,.045,.135,8).rotateZ(PI/2),M.under,X(s*(GAUGE/2+.022),Math.cos(an)*.23,Math.sin(an)*.23))}
  }
  WB.add(cyl(.065,.065,GAUGE+.5,10).rotateZ(PI/2),M.iron);
  const tmp=new T.Group(),wparts=WB.build(tmp);
  for(const car of[a,b])for(const bz of[-3.85,3.85])for(const az of[-.95,.95]){
    const ws=new T.Group();for(const p of wparts){const m=new T.Mesh(p.geometry,p.material);m.castShadow=true;ws.add(m)}
    ws.position.set(0,.40,bz+az);car.group.add(ws);TRAIN.wheels.push(ws);
  }
  g.position.set(0,RAIL_Y,TRAIN.z);scene.add(g);APP.noRefract.push(g);
  // which leaves face the platform (+X in world)
  TRAIN.platDoors=[...a.doors.filter(d=>d.userData.side>0),...b.doors.filter(d=>d.userData.side<0)];

  // spray particles
  const N=900,geo=new T.BufferGeometry();
  spray={N,pos:new Float32Array(N*3),vel:new Float32Array(N*3),life:new Float32Array(N),a:new Float32Array(N*2),next:0};
  geo.setAttribute('position',new T.BufferAttribute(spray.pos,3));geo.setAttribute('aLS',new T.BufferAttribute(spray.a,2));
  spray.u={uCol:{value:new T.Color(1,1,1)},uScale:{value:600}};
  const pm=new T.ShaderMaterial({uniforms:spray.u,transparent:true,depthWrite:false,fog:false,
    vertexShader:`attribute vec2 aLS; uniform float uScale; varying float vA; void main(){ vA=aLS.x; vec4 mv=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mv; gl_PointSize=aLS.y*uScale/max(-mv.z,.1)*step(.001,aLS.x); }`,
    fragmentShader:`uniform vec3 uCol; varying float vA; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=dot(p,p); if(d>1.) discard; gl_FragColor=vec4(uCol,(1.-d)*(1.-d)*vA*.75); }`});
  spray.mesh=new T.Points(geo,pm);spray.mesh.frustumCulled=false;spray.mesh.renderOrder=5;scene.add(spray.mesh);
  APP.noRefract.push(spray.mesh);APP.noReflect.push(spray.mesh);
  for(let i=0;i<N;i++)spray.pos[i*3+1]=-50;
}
const AXLES=[];for(const c of[1,-1])for(const bz of[-3.85,3.85])for(const az of[-.95,.95])AXLES.push(c*(CAR.hl+.16)+bz+az);
function emitSpray(n,speed){
  const s=spray,dir=Math.sign(TRAIN.v)||1,k=clamp(speed/14,0,1);
  for(let q=0;q<n;q++){
    const i=s.next;s.next=(s.next+1)%s.N;
    const lead=Math.random()<.35, ax=lead?(dir>0?Math.max(...AXLES):Math.min(...AXLES)):AXLES[Math.floor(Math.random()*AXLES.length)], side=Math.random()<.5?-1:1;
    s.pos[i*3]=side*(GAUGE/2+.05+Math.random()*.25);s.pos[i*3+1]=.02;s.pos[i*3+2]=TRAIN.z+ax+(Math.random()-.5)*.5;
    s.vel[i*3]=side*(.5+Math.random()*2.6)*k*(lead?1.5:1);s.vel[i*3+1]=(1.0+Math.random()*2.6)*(.35+k*.75)*(lead?1.3:1);s.vel[i*3+2]=TRAIN.v*(.18+Math.random()*.2);
    s.life[i]=1;s.a[i*2+1]=.2+Math.random()*.42;
  }
}
function trainEvent(e){for(const f of TRAIN.events)f(e)}
function updateTrain(dt,t){
  const R=TRAIN;
  // --- state machine
  if(R.state==='arrive'){
    const dist=Math.abs(R.z),tgt=Math.min(R.vmax,Math.sqrt(2*.62*Math.max(dist-.02,0))+.12),sp=Math.abs(R.v);
    const ns=sp+clamp(tgt-sp,-1.6*dt,.8*dt);R.v=R.dir*ns;
    if(dist<.04||Math.sign(-R.z)!==R.dir&&dist<1){R.z=0;R.v=0;R.state='open';R.timer=0;trainEvent('stop')}
    if(!R.chimed&&dist<210){R.chimed=true;trainEvent('approach')}
  }else if(R.state==='open'){R.timer+=dt;R.door=ease(clamp((R.timer-.9)/2.2,0,1));if(R.timer>3.4){R.state='dwell';R.timer=0}
    if(!R.dsnd&&R.timer>.9){R.dsnd=true;trainEvent('door')}}
  else if(R.state==='dwell'){R.timer+=dt;if(R.timer>15){R.state='close';R.timer=0;R.dsnd=false;trainEvent('bell')}}
  else if(R.state==='close'){R.timer+=dt;R.door=1-ease(clamp((R.timer-2.2)/2.2,0,1));if(!R.dsnd&&R.timer>2.2){R.dsnd=true;trainEvent('door')}
    if(R.timer>5.4){R.state='depart';R.timer=0;R.dsnd=false;trainEvent('depart')}}
  else if(R.state==='depart'){R.timer+=dt;const sp=Math.min(R.vmax,Math.abs(R.v)+(.2+.62*sstep(0,2.5,R.timer))*dt);R.v=R.dir*sp;
    if(Math.abs(R.z)>780){R.state='away';R.timer=0;R.v=0}}
  else if(R.state==='away'){R.timer+=dt;if(R.timer>7){R.dir=-R.dir;R.z=-R.dir*760;R.v=R.dir*R.vmax;R.state='arrive';R.chimed=false}}
  R.z+=R.v*dt;
  const sp=Math.abs(R.v),g=R.group;
  g.visible=R.state!=='away';
  g.position.set(0,RAIL_Y+Math.sin(t*5.1)*.004*Math.min(sp/10,1),R.z);
  g.rotation.z=Math.sin(t*1.9)*.0035*Math.min(sp/10,1);
  for(const w of R.wheels)w.rotation.x+= (w.parent.rotation.y?-1:1)*R.v*dt/.40;
  // doors
  for(const d of R.platDoors){d.position.z=d.userData.z0+d.userData.e*R.door*(DOOR_W/2-.03)}
  M.doorLamp.emissiveIntensity=(R.state==='open'||R.state==='dwell'||R.state==='close')?(R.state==='close'&&R.timer<2.2?(Math.sin(t*14)>0?4:0):3):0;
  // lamps: white at the leading end, red at the trailing end
  const lf=ENV.lamp;
  R.cars.forEach((c,i)=>{const leading=(i===0)===(R.dir>0);
    c.head.emissiveIntensity=leading?2.5+lf*5:.05;c.tail.emissiveIntensity=leading?0:2.2+lf*3;
    c.flare.material.opacity=leading?(.10+lf*.75):0;c.flare.material.color.set(0xfff0c8);
    c.lamp.intensity=5+lf*7;});
  if(signalMats){const go=R.state==='depart'||R.state==='close'&&R.timer>3;signalMats.g.emissiveIntensity=go?3.5:0;signalMats.r.emissiveIntensity=go?0:3.2}
  // wake + spray
  updateWake(dt,R.z,R.halfLen,g.visible?R.v:0);
  if(g.visible&&sp>.6){R.emit=(R.emit||0)+sp*dt*14;const n=Math.floor(R.emit);R.emit-=n;emitSpray(Math.min(n,60),sp)}
  const s=spray;
  for(let i=0;i<s.N;i++){if(s.life[i]<=0)continue;
    s.life[i]-=dt*1.25;s.vel[i*3+1]-=7.5*dt;s.vel[i*3+2]*=1-1.5*dt;
    s.pos[i*3]+=s.vel[i*3]*dt;s.pos[i*3+1]+=s.vel[i*3+1]*dt;s.pos[i*3+2]+=s.vel[i*3+2]*dt;
    if(s.pos[i*3+1]<0||s.life[i]<=0){s.life[i]=0;s.pos[i*3+1]=-50}
    s.a[i*2]=Math.max(0,s.life[i]);}
  s.mesh.geometry.attributes.position.needsUpdate=true;s.mesh.geometry.attributes.aLS.needsUpdate=true;
  s.u.uCol.value.copy(waterU.uFoamCol.value);
  // status line
  const st={arrive:R.chimed?'t_arriving':'t_approach',open:'t_open',dwell:'t_dwell',close:'t_close',depart:R.dir<0?'t_departA':'t_departB',away:'t_away'}[R.state];
  if(R._st!==st){R._st=st;const el=$('#stTrain');if(el)el.textContent=tr(st)}
}
