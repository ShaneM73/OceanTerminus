/* ---------- boot ---------- */
function boot(){
  const canvas=$('#gl');
  const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:MANUAL,stencil:false});
  renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.autoClear=true;renderer.localClippingEnabled=false;
  const coarse=matchMedia('(pointer:coarse)').matches;
  APP.quality={pr:Math.min(devicePixelRatio||1,coarse?1.25:1.5),refr:.8,refl:.5,msaa:coarse?2:4};
  let lowq=false;try{lowq=sessionStorage.getItem('ot_lowq')==='1'}catch(e){}
  if(lowq){APP.quality.pr=Math.min(APP.quality.pr,1);APP.quality.msaa=2;APP.quality.refl=.4;APP.quality.refr=.6}
  // a lost graphics context (GPU reset / out of memory) is recovered by reloading at a lighter quality
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();APP.lost=true;try{sessionStorage.setItem('ot_lowq','1')}catch(_){}
    const d=$('#err');d.style.display='block';d.textContent=tr('errLost');setTimeout(()=>location.reload(),1500)});
  if(MANUAL){const m=/pr=([\d.]+)/.exec(location.hash);APP.quality.pr=m?+m[1]:1}
  const scene=new T.Scene();
  camera=new T.PerspectiveCamera(40,innerWidth/innerHeight,.3,16000);camera.position.set(-3.3,2.5,41);
  controls=new T.OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.07;controls.minDistance=1.5;controls.maxDistance=520;controls.maxPolarAngle=PI/2+.12;controls.zoomSpeed=.8;controls.rotateSpeed=.55;controls.target.set(1,2,0);

  initTextures();initMaterials();initNatureMaterials();
  initEnv(scene,renderer);
  buildTerrain(scene);
  initWater(scene,renderer,camera);
  buildTrack(scene);buildCatenary(scene);buildTorii(scene);buildSignal(scene);
  initTrain(scene);
  buildStation(scene);
  buildSakura(scene,9.8,15.2,1.22,[-.30,.10],101);
  buildSakura(scene,14.8,-13.6,1.12,[-.12,-.16],202);
  buildSakura(scene,22.5,3.5,1.5,[-.08,.06],303);
  buildSakura(scene,12.5,22.5,1.0,[-.32,.2],404);
  buildSakura(scene,9.3,-12.2,.98,[-.26,-.12],505);
  buildSakura(scene,24.5,-17,1.05,[.1,-.2],606);
  buildPetals(scene);buildGrass(scene);buildRocks(scene);buildDistant(scene);buildBoats(scene);buildGulls(scene);
  buildRain(scene);
  initPost(renderer,scene,camera);
  initUI(canvas);

  function resize(){
    const w=innerWidth,h=innerHeight,pr=MANUAL?APP.quality.pr:Math.min(APP.quality.pr,Math.sqrt(3.3e6/Math.max(1,w*h)));   // cap the main buffer at ~3.3 MP
    renderer.setPixelRatio(pr);renderer.setSize(w,h,false);composer.setPixelRatio(pr);composer.setSize(w,h);
    camera.aspect=w/h;camera.updateProjectionMatrix();
    const bw=Math.round(w*pr),bh=Math.round(h*pr);sizeWater(bw,bh,APP.quality);
    spray.u.uScale.value=bh*.5/Math.tan(camera.fov*PI/360);
  }
  addEventListener('resize',resize);resize();
  startShot(0);

  const focus=V3();let perfAcc=0,perfN=0,warm=0;
  function tick(dt){
    APP.dt=dt;APP.time+=dt;const t=APP.time;SH.uTime.value=t;
    SH.uWind.value=clamp(.75+.3*Math.sin(t*.21)+.2*Math.sin(t*.57+1.3)+ENV.rain*.35,.3,1.6);
    updateTrain(dt,t);
    for(const f of APP.updaters)f(t,dt);
    updateCamera(dt);
    // shadows follow the point of interest (station by default, train when far away)
    if(CAM.mode==='follow'||CAM.mode==='cabin'||(CAM.mode==='cine'&&SHOTS[CAM.shot].ok))focus.set(0,0,TRAIN.z);
    else{focus.set(camera.position.x,0,camera.position.z);if(focus.length()>60||camera.position.y>20)focus.set(6,0,0);else focus.multiplyScalar(.45).add(V3(3,0,0))}
    updateEnv(dt,scene,renderer,focus);updateStation();updateNature();updatePost(camera);
    spray.u.uScale.value=renderer.domElement.height*.5/Math.tan(camera.fov*PI/360);
    updateAudio(dt,t);
  }
  function draw(){
    renderer.shadowMap.needsUpdate=true;
    renderWaterPasses(renderer,scene,camera,APP.quality);
    composer.render();
    if(APP.wantShot){APP.wantShot=false;savePhoto(canvas)}
  }
  let last=performance.now();
  function loop(now){
    requestAnimationFrame(loop);
    const raw=Math.max(0,(now-last)/1000);last=now;const dt=Math.min(raw,.066);
    if(APP.lost)return;
    try{tick(dt);draw()}catch(e){if(!APP.errShown){APP.errShown=true;console.error(e);const d=$('#err');d.style.display='block';d.textContent=tr('errRun')+(e&&e.stack||e)}}
    // adaptive resolution keeps the film smooth on slower GPUs
    if(++warm>90){perfAcc+=raw;perfN++;if(perfN>=75){const avg=perfAcc/perfN;perfAcc=0;perfN=0;const q=APP.quality;
      if(avg>.030&&q.pr>.7){q.pr=Math.max(.7,q.pr-.15);if(q.pr<1)q.refl=.4;resize()}
      else if(avg<.0125&&q.pr<Math.min(devicePixelRatio||1,1.5)-.01){q.pr=Math.min(Math.min(devicePixelRatio||1,1.5),q.pr+.1);resize()}}}
  }
  // expose a small API (used for frame-by-frame checks and for tinkering in the console)
  window.OCEAN={APP,ENV,TRAIN,CAM,scene,camera,renderer,tick,draw,setMood,setCamMode,
    step(n=1,dt=1/30){for(let i=0;i<n;i++)tick(dt)},
    view(p,t,fov){CAM.mode='free';if(fov){camera.fov=fov;camera.updateProjectionMatrix()}camera.position.set(...p);camera.lookAt(...t)},
    shot(i,u=.5){CAM.mode='cine';startShot(i);CAM.shotT=SHOTS[i].dur*u;applyShot()}};
  tick(1/60);draw();
  $('#load').classList.add('done');
  if(!MANUAL)requestAnimationFrame(t=>{last=t;loop(t)});
}
// let the loading card paint first, then build the world
requestAnimationFrame(()=>setTimeout(()=>{try{boot()}catch(e){console.error(e);const d=$('#err');d.style.display='block';d.textContent=tr('errInit')+(e&&e.stack||e)}},30));
