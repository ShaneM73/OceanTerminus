/* ---------- railway: rails, sleepers, ballast, catenary, torii, signal ---------- */
const GAUGE=1.067, POLE_SPAN=42, WIRE_Y=5.05;
const M={};   // shared materials
function initMaterials(){
  M.steel=mat(0x4a4f57,.55,.85);
  M.railTop=mat(0xcfd6dc,.22,1);
  M.sleeper=mat(0x5b4333,.9,0,{map:TEX.woodDark});
  M.ballast=mat(0xb9b2a4,1,0,{map:TEX.gravel});
  M.iron=mat(0x2f3a3c,.6,.5);
  M.ironGreen=mat(0x35554f,.55,.45);
  M.concrete=mat(0xbdb8ad,.95,0);
  M.wire=mat(0x2a2d30,.5,.6);
  M.ceramic=mat(0xf3efe6,.25,0);
  M.gold=mat(0xd8b46a,.28,1);
  M.brass=mat(0xc49a4a,.35,1);
  M.vermilion=mat(0xd9452b,.55,0);
  M.black=mat(0x1b1c1f,.6,.1);
  M.white=mat(0xe9e5da,.88,0);
  M.plaster=mat(0xfbf7ee,.92,0,{map:TEX.plaster});
  M.woodDark=mat(0x8a6a55,.82,0,{map:TEX.woodDark});
  M.woodWarm=mat(0xffffff,.75,0,{map:TEX.woodWarm});
  M.woodFloor=mat(0xffffff,.6,0,{map:TEX.woodFloor});
  M.stone=mat(0xffffff,.92,0,{map:TEX.stone});
  M.paving=mat(0xffffff,.88,0,{map:TEX.paving});
  M.roofTile=mat(0x3d4d66,.42,.15);
  M.roofTileEdge=mat(0x55657c,.4,.2);
  M.patina=mat(0x6fb7a6,.55,.35);
  M.patinaDark=mat(0x4f9486,.6,.35);
  M.red=mat(0xd43a32,.45,0);
  M.leaf=mat(0x5fa84e,.85,0);
  M.leafDark=mat(0x3f8246,.85,0);
  M.rope=mat(0xc9b58a,.9,0);
  M.glass=new T.MeshStandardMaterial({color:0xbfe6ee,roughness:.14,metalness:0,transparent:true,opacity:.26,depthWrite:false,envMapIntensity:1.6});
}
function buildTrack(scene){
  const B=new Batch(),L=2400;
  // rail profile (x across, y up); extruded along z
  const rail=new T.Shape();const hw=.036,fw=.065;
  rail.moveTo(-fw,-.15);rail.lineTo(fw,-.15);rail.lineTo(fw,-.135);rail.lineTo(.012,-.118);rail.lineTo(.012,-.04);rail.lineTo(hw,-.032);rail.lineTo(hw,-.004);rail.lineTo(hw-.006,0);
  rail.lineTo(-hw+.006,0);rail.lineTo(-hw,-.004);rail.lineTo(-hw,-.032);rail.lineTo(-.012,-.04);rail.lineTo(-.012,-.118);rail.lineTo(-fw,-.135);rail.lineTo(-fw,-.15);
  for(const sx of[-1,1]){
    const g=new T.ExtrudeGeometry(rail,{depth:L,bevelEnabled:false});
    B.add(g,M.steel,X(sx*GAUGE/2,RAIL_Y,-L/2));
    B.add(box(.052,.004,L),M.railTop,X(sx*GAUGE/2,RAIL_Y+.001,0));
  }
  // ballast shoulder
  const bs=new T.Shape();const ty=RAIL_Y-.20;
  bs.moveTo(-3.0,-1.25);bs.lineTo(-1.62,ty-.03);bs.lineTo(-1.45,ty);bs.lineTo(1.45,ty);bs.lineTo(1.62,ty-.03);bs.lineTo(3.0,-1.25);bs.lineTo(-3.0,-1.25);
  const bg=new T.ExtrudeGeometry(bs,{depth:1300,bevelEnabled:false});
  { const p=bg.attributes.position,uv=bg.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+p.getY(i)*.7)/2.2,p.getZ(i)/2.2) }
  B.add(bg,M.ballast,X(0,0,-650));
  B.build(scene,{cast:false,receive:true}).forEach(m=>{m.name='track'});
  // sleepers
  const sg=rbox(2.05,.17,.24,.02,1),n=Math.floor(900/.62);
  const sl=new T.InstancedMesh(sg,M.sleeper,n),m4=new T.Matrix4();
  for(let i=0;i<n;i++){m4.copy(X((h2(i,3)-.5)*.03,RAIL_Y-.15-.085+.012,-450+i*.62,0,(h2(i,7)-.5)*.02,0));sl.setMatrixAt(i,m4)}
  sl.receiveShadow=true;scene.add(sl);APP.noReflect.push(sl);
  // fastening plates
  const fg=box(.2,.03,.14),nf=Math.floor(160/.62),fi=new T.InstancedMesh(fg,M.sleeper,nf*2);
  for(let i=0;i<nf;i++)for(let s=0;s<2;s++){m4.copy(X((s?1:-1)*GAUGE/2,RAIL_Y-.142,-80+i*.62));fi.setMatrixAt(i*2+s,m4)}
  scene.add(fi);APP.noReflect.push(fi);
}
function catY(t){return WIRE_Y+.95-Math.sin(t*PI)*.62}     // messenger wire sag over one span
function buildCatenary(scene){
  const B=new Batch(),px=-2.75;
  // footing rising from the sea
  B.add(cyl(.34,.42,1.9,12),M.concrete,X(px,-.55,0));
  B.add(cyl(.38,.38,.08,12),M.concrete,X(px,.42,0));
  // pole: slender tapered tube with collars
  B.add(cyl(.085,.13,6.6,10),M.ironGreen,X(px,.4+3.3,0));
  B.add(cyl(.15,.16,.22,10),M.iron,X(px,.55,0));
  B.add(sph(.1,10,8),M.ironGreen,X(px,7.02,0));
  for(const y of[2.2,5.0])B.add(cyl(.115,.12,.06,10),M.iron,X(px,y,0));
  // cantilever
  const top=WIRE_Y+.95,ax=.25;
  B.add(rod([px,top+.15,0],[ax,top+.15,0],.035),M.ironGreen);
  B.add(rod([px,top-1.25,0],[ax-.3,top+.13,0],.028),M.ironGreen);
  B.add(rod([px,WIRE_Y+.12,0],[-.35,WIRE_Y+.12,0],.022),M.ironGreen);
  B.add(rod([-.35,WIRE_Y+.12,0],[0,WIRE_Y,0],.014),M.iron);
  B.add(rod([px+1.3,top+.15,0],[px+1.3,WIRE_Y+.12,0],.014),M.iron);
  // insulators
  for(const [x,y] of[[px+.32,top+.15],[px+.34,top-.98],[px+.3,WIRE_Y+.12]])for(let k=0;k<4;k++)B.add(cyl(.075,.075,.028,10),M.ceramic,X(x+k*.055,y+(y<top-.5&&y>WIRE_Y+.5?k*.047:0),0,0,0,PI/2));
  B.add(cyl(.05,.05,.12,8),M.ceramic,X(ax,top+.07,0));
  // wires over one span (towards -z)
  const mp=[];for(let i=0;i<=12;i++){const t=i/12;mp.push(V3(ax,catY(t)+.0,-t*POLE_SPAN))}
  B.add(tube(mp,.013,.013,5,1),M.wire);
  B.add(box(.016,.016,POLE_SPAN),M.wire,X(0,WIRE_Y,-POLE_SPAN/2));
  for(let i=1;i<7;i++){const t=i/7;B.add(rod([0,WIRE_Y,-t*POLE_SPAN],[ax*.0,catY(t),-t*POLE_SPAN],.006,4),M.wire)}
  // feeder line on the pole top
  const fp=[];for(let i=0;i<=8;i++){const t=i/8;fp.push(V3(px,6.85-Math.sin(t*PI)*.5,-t*POLE_SPAN))}
  B.add(tube(fp,.011,.011,4,1),M.wire);
  B.add(cyl(.04,.04,.14,8),M.ceramic,X(px,6.9,0));
  // merge the span into instanced meshes
  const tmp=new T.Group();const parts=B.build(tmp);
  const N=40,m4=new T.Matrix4();
  for(const p of parts){
    const im=new T.InstancedMesh(p.geometry,p.material,N);
    for(let i=0;i<N;i++){m4.makeTranslation(0,0,(i-N/2)*POLE_SPAN+12);im.setMatrixAt(i,m4)}
    im.castShadow=true;im.frustumCulled=false;scene.add(im);
  }
}
function buildTorii(scene){
  const B=new Batch(),g=new T.Group(),W=7.4,Hh=10.2;
  for(const s of[-1,1]){
    B.add(cyl(.46,.58,Hh,20),M.vermilion,X(s*W,Hh/2-1.2,0,0,0,-s*.035));
    B.add(cyl(.66,.72,1.5,20),M.black,X(s*(W+.045),-.5,0));
    B.add(cyl(.6,.6,.16,20),M.black,X(s*(W-.2),Hh-1.3,0));
    // small supporting posts front and back
    for(const zz of[-2.1,2.1]){B.add(cyl(.2,.25,4.6,12),M.vermilion,X(s*W,1.1,zz));B.add(cyl(.3,.33,.9,12),M.black,X(s*W,-.75,zz));
      B.add(box(.2,.3,4.5),M.vermilion,X(s*W,2.4,0));B.add(box(.2,.3,4.5),M.vermilion,X(s*W,1.1,0));
      B.add(box(.5,.08,.62),M.black,X(s*W,3.44,zz));}
  }
  // tie beam and centre strut
  B.add(box(W*2+3.2,.62,.42),M.vermilion,X(0,6.6,0));
  for(const s of[-1,1])B.add(box(.2,.74,.5),M.black,X(s*(W+1.6),6.6,0));
  B.add(box(.9,1.25,.3),M.vermilion,X(0,7.55,0));
  B.add(box(.74,1.0,.06),M.black,X(0,7.55,.17));B.add(box(.74,1.0,.06),M.black,X(0,7.55,-.17));
  B.add(box(.5,.72,.02),M.gold,X(0,7.55,.205));B.add(box(.5,.72,.02),M.gold,X(0,7.55,-.205));
  // double lintel with upswept ends
  const bend=(geo,k)=>{const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setY(i,p.getY(i)+k*Math.pow(Math.abs(x)/(W+2.6),2.4))}geo.computeVertexNormals();return geo};
  B.add(bend(new T.BoxGeometry(W*2+4.4,.6,.62,40,1,1),.75),M.vermilion,X(0,8.5,0));
  const ks=new T.Shape();ks.moveTo(-.52,0);ks.lineTo(.52,0);ks.lineTo(.62,.34);ks.lineTo(0,.52);ks.lineTo(-.62,.34);ks.lineTo(-.52,0);
  const kg=new T.ExtrudeGeometry(ks,{depth:W*2+5.6,bevelEnabled:false,steps:40});kg.translate(0,0,-(W+2.8));kg.rotateY(PI/2);
  B.add(bend(kg,.95),M.black,X(0,8.82,0));
  B.build(g);g.position.set(0,0,-147);g.name='torii';scene.add(g);
  // shimenawa rope between the pillars
  const rp=[];for(let i=0;i<=14;i++){const t=i/14;rp.push(V3(lerp(-W+.4,W-.4,t),6.15-Math.sin(t*PI)*.4,.0))}
  const rope=new T.Mesh(tube(rp,t=>.08+Math.sin(t*PI)*.06,0,8,2),M.rope);rope.castShadow=true;g.add(rope);
  for(let i=1;i<6;i++){if(i===3)continue;const t=i/6,x=lerp(-W+.4,W-.4,t),y=6.15-Math.sin(t*PI)*.4;
    const s=new T.Shape();s.moveTo(0,0);s.lineTo(.22,-.3);s.lineTo(.02,-.3);s.lineTo(.24,-.62);s.lineTo(-.02,-.62);s.lineTo(.18,-.95);s.lineTo(-.14,-.52);s.lineTo(.04,-.52);s.lineTo(-.14,-.22);s.lineTo(.04,-.22);s.lineTo(-.08,0);
    const sm=new T.Mesh(new T.ShapeGeometry(s),new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.9}));sm.position.set(x,y-.12,0);sm.userData.sway=i;g.add(sm);
    onUpdate(t2=>{sm.rotation.x=Math.sin(t2*1.6+i)*.25*SH.uWind.value;sm.rotation.y=Math.sin(t2*1.1+i*2)*.35});}
}
let signalMats;
function buildSignal(scene){
  const B=new Batch(),g=new T.Group();
  B.add(cyl(.2,.26,1.6,10),M.concrete,X(0,-.5,0));
  B.add(cyl(.055,.07,4.4,8),M.ironGreen,X(0,2.5,0));
  B.add(rbox(.34,.86,.2,.08),M.black,X(0,4.6,0));
  B.add(rbox(.5,1.0,.03,.1),M.black,X(0,4.6,-.1));
  for(const y of[4.82,4.38]){B.add(cyl(.13,.13,.16,14,true),M.black,X(0,y+.02,.16,PI/2+.25));}
  // ladder
  for(const s of[-1,1])B.add(rod([s*.14,.4,-.14],[s*.14,4.1,-.14],.012,5),M.iron);
  for(let i=0;i<11;i++)B.add(rod([-.14,.6+i*.33,-.14],[.14,.6+i*.33,-.14],.01,5),M.iron);
  B.build(g);
  signalMats={g:new T.MeshStandardMaterial({color:0x103a20,emissive:0x3dff9a,emissiveIntensity:0}),r:new T.MeshStandardMaterial({color:0x3a1010,emissive:0xff3a30,emissiveIntensity:3})};
  const lg=new T.Mesh(cyl(.1,.1,.03,14).rotateX(PI/2),signalMats.g);lg.position.set(0,4.82,.11);
  const lr=new T.Mesh(cyl(.1,.1,.03,14).rotateX(PI/2),signalMats.r);lr.position.set(0,4.38,.11);g.add(lg,lr);
  g.position.set(2.55,0,-25.5);g.rotation.y=PI;scene.add(g);
  const g2=g.clone();g2.position.set(-2.4,0,47);g2.rotation.y=0;scene.add(g2);
}
