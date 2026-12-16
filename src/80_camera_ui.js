/* ---------- cameras ---------- */
const CAM={mode:'cine',shot:-1,shotT:0,shotDur:12,fading:false,yaw:0,pitch:0,walk:V3(4.6,PLAT_Y+1.62,13),keys:{},tween:null,lastTrainZ:0,fovT:40};
let camera,controls;
const LH=[-108,15,-392];
const v3l=(a,b,u,o)=>o.set(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u));
const trainMoving=()=>TRAIN.group.visible&&Math.abs(TRAIN.v)>3&&Math.abs(TRAIN.z)<430;
const SHOTS=[
  {n:'hero',dur:15,fov:40,f:(u,p,t)=>{v3l([-3.3,2.5,41],[-2.5,2.95,33.5],u,p);t.set(.9,1.5,-26)}},
  {n:'trainSide',dur:10,fov:36,ok:trainMoving,f:(u,p,t)=>{const z=TRAIN.z,d=TRAIN.dir;p.set(-11.5+u*1.5,1.15+u*.5,z+d*(12-u*9));t.set(0,1.9,z+d*1.5)}},
  {n:'platform',dur:13,fov:37,f:(u,p,t)=>{v3l([5.5,2.58,18.6],[5.25,2.5,12.6],u,p);t.set(2.7,2.25,-30)}},
  {n:'sakura',dur:12,fov:44,f:(u,p,t)=>{v3l([2.9,2.0,23.5],[4.2,2.5,20.2],u,p);v3l([9,5.6,13.5],[9.6,5.9,13],u,t)}},
  {n:'rails',dur:12,fov:27,f:(u,p,t)=>{v3l([-2.0,1.25,34],[-1.55,1.45,26],u,p);t.set(.15,.5,-60)}},
  {n:'cabin',dur:11,fov:58,ok:trainMoving,f:(u,p,t)=>{const z=TRAIN.z,d=TRAIN.dir;p.set(.5,RAIL_Y+2.42,z+6.2);t.set(-12,1.4+u*.5,z+6.2+d*(10-u*5))}},
  {n:'aerial',dur:14,fov:38,f:(u,p,t)=>{v3l([-46,33,60],[-34,29,68],u,p);t.set(6,0,-8)}},
  {n:'facade',dur:12,fov:33,f:(u,p,t)=>{v3l([-25,3.3,9],[-21,3.0,-4],u,p);t.set(5,2.9,-1.5+u*-1)}},
  {n:'trainLow',dur:9,fov:42,ok:trainMoving,f:(u,p,t)=>{const z=TRAIN.z,d=TRAIN.dir;p.set(-4.6,.55,CAM.anchorZ);t.set(0,1.3,z+d*3)},init:()=>{CAM.anchorZ=TRAIN.z+TRAIN.dir*42}},
  {n:'cat',dur:9,fov:30,f:(u,p,t)=>{v3l([4.4,1.62,-11.2],[4.1,1.55,-11.9],u,p);t.set(1.9,1.33,-13.5)}},
  {n:'lighthouse',dur:12,fov:15,f:(u,p,t)=>{v3l([-8.5,2.7,31],[-10.5,2.4,25],u,p);t.set(LH[0],LH[1]-3,LH[2])}},
  {n:'chimes',dur:10,fov:34,f:(u,p,t)=>{v3l([3.9,3.1,.6],[3.75,3.12,1.5],u,p);t.set(1.5,3.42,3.6)}},
];
const _p=V3(),_t=V3();
function startShot(i){
  CAM.shot=i;CAM.shotT=0;const s=SHOTS[i];CAM.shotDur=s.dur;if(s.init)s.init();
  camera.fov=s.fov;camera.updateProjectionMatrix();
}
function nextShot(){let i=CAM.shot;for(let k=0;k<SHOTS.length;k++){i=(i+1)%SHOTS.length;if(!SHOTS[i].ok||SHOTS[i].ok())break}startShot(i)}
function applyShot(){
  const s=SHOTS[CAM.shot],u=clamp(CAM.shotT/s.dur,0,1);s.f(u*.5+ease(u)*.5,_p,_t);
  camera.position.copy(_p);camera.lookAt(_t);
}
const PRESETS={hero:{p:[-2.9,2.75,37],t:[-.4,1.8,6],fov:40},platform:{p:[5.3,2.6,17.5],t:[3.2,2.3,4],fov:40},aerial:{p:[-40,34,60],t:[4,0,-4],fov:38}};
function setCamMode(m,quiet){
  const prev=CAM.mode;CAM.mode=m==='hero'||m==='platform'||m==='aerial'?'orbit':m;
  document.body.classList.toggle('cine',CAM.mode==='cine');
  document.querySelectorAll('#segCam button').forEach(b=>b.classList.toggle('on',b.dataset.cam===m));
  controls.enabled=CAM.mode==='orbit'||CAM.mode==='follow'||CAM.mode==='cine';
  CAM.tween=null;CAM.fading=false;$('#fade').style.opacity=0;
  if(m==='cine'){nextShot();hint(tr('h_cine'))}
  else if(PRESETS[m]){const P=PRESETS[m];CAM.tween={t:0,p0:camera.position.clone(),t0:controls.target.clone(),p1:V3(...P.p),t1:V3(...P.t),f0:camera.fov,f1:P.fov};
    if(prev!=='orbit'&&prev!=='follow')CAM.tween.t0.copy(camera.position).add(camera.getWorldDirection(V3()).multiplyScalar(25));
    if(!quiet)hint(tr('h_orbit'))}
  else if(m==='follow'){const z=TRAIN.z;controls.target.set(0,2.0,z);camera.position.set(-13,3.4,z+TRAIN.dir*10);camera.fov=40;camera.updateProjectionMatrix();CAM.lastTrainZ=z;hint(tr('h_follow'))}
  else if(m==='walk'){CAM.yaw=.22;CAM.pitch=-.04;camera.fov=52;camera.updateProjectionMatrix();hint(tr('h_walk'))}
  else if(m==='cabin'){CAM.yaw=PI/2+.25*TRAIN.dir;CAM.pitch=-.06;camera.fov=58;camera.updateProjectionMatrix();hint(tr('h_cabin'))}
}
function takeOver(){   // user grabbed the camera during the cinematic
  if(CAM.mode!=='cine')return;
  controls.target.copy(camera.position).add(camera.getWorldDirection(V3()).multiplyScalar(26));
  CAM.mode='orbit';document.body.classList.remove('cine');$('#fade').style.opacity=0;CAM.fading=false;
  document.querySelectorAll('#segCam button').forEach(b=>b.classList.remove('on'));
  hint(tr('h_free'));
}
function updateCamera(dt){
  const m=CAM.mode;
  if(m==='cine'){
    CAM.shotT+=dt;const s=SHOTS[CAM.shot];
    if(!CAM.fading&&CAM.shotT>CAM.shotDur-.6){CAM.fading=true;const f=$('#fade');f.style.background='#'+ENV.fog.getHexString();f.style.opacity=1}
    if(CAM.shotT>=CAM.shotDur||(s.ok&&!s.ok()&&CAM.shotT>2&&!CAM.fading&&(CAM.shotT=CAM.shotDur-.6,0))){nextShot();CAM.fading=false;$('#fade').style.opacity=0}
    applyShot();
  }else if(m==='orbit'||m==='follow'){
    if(m==='follow'){const dz=TRAIN.z-CAM.lastTrainZ;CAM.lastTrainZ=TRAIN.z;if(Math.abs(dz)<60){camera.position.z+=dz;controls.target.z+=dz}else{controls.target.set(0,2,TRAIN.z);camera.position.set(-13,3.4,TRAIN.z+TRAIN.dir*10)}}
    if(CAM.tween){const w=CAM.tween;w.t=Math.min(1,w.t+dt/1.8);const e=ease(w.t);camera.position.lerpVectors(w.p0,w.p1,e);controls.target.lerpVectors(w.t0,w.t1,e);camera.fov=lerp(w.f0,w.f1,e);camera.updateProjectionMatrix();if(w.t>=1)CAM.tween=null}
    controls.update();
    if(camera.position.y<.32)camera.position.y=.32;
    if(!(isFinite(camera.position.x+camera.position.y+camera.position.z)&&isFinite(controls.target.x+controls.target.y+controls.target.z))){camera.position.set(...PRESETS.hero.p);controls.target.set(...PRESETS.hero.t);camera.lookAt(controls.target)}
  }else if(m==='walk'){
    const k=CAM.keys,f=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0),s=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),sp=(k.ShiftLeft?3.6:1.9)*dt;
    const sy=Math.sin(CAM.yaw),cy=Math.cos(CAM.yaw);
    CAM.walk.x+=(-sy*f+cy*s)*sp;CAM.walk.z+=(-cy*f-sy*s)*sp;
    CAM.walk.x=clamp(CAM.walk.x,1.95,6.45);CAM.walk.z=clamp(CAM.walk.z,-19.4,19.4);
    CAM.bob=(CAM.bob||0)+(f||s?dt*7:0);
    camera.position.set(CAM.walk.x,CAM.walk.y+Math.sin(CAM.bob)*.025,CAM.walk.z);camera.rotation.set(CAM.pitch,CAM.yaw,0,'YXZ');
  }else if(m==='cabin'){
    camera.position.set(.42,TRAIN.group.position.y+2.42,TRAIN.z+6.0);camera.rotation.set(CAM.pitch,CAM.yaw,0,'YXZ');
  }
}
let hintTimer;
function hint(s){const h=$('#hint');h.textContent=s;h.classList.add('show');clearTimeout(hintTimer);hintTimer=setTimeout(()=>h.classList.remove('show'),4200)}

/* ---------- procedural ambience (WebAudio) ---------- */
const AUDIO={on:false,ctx:null};
function initAudio(){
  const C=new (window.AudioContext||window.webkitAudioContext)();AUDIO.ctx=C;
  const master=C.createGain();master.gain.value=0;master.connect(C.destination);AUDIO.master=master;
  const nb=C.createBuffer(1,C.sampleRate*3,C.sampleRate),d=nb.getChannelData(0);let b0=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;b0=.985*b0+.015*w;d[i]=w*.35+b0*4}
  const noise=(type,freq,q,gain)=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;const f=C.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=C.createGain();g.gain.value=gain;s.connect(f);f.connect(g);g.connect(master);s.start();return {f,g}};
  AUDIO.sea1=noise('lowpass',520,.4,0);AUDIO.sea2=noise('bandpass',1400,.5,0);AUDIO.wind=noise('bandpass',420,1.2,0);AUDIO.rain=noise('highpass',2600,.3,0);AUDIO.train=noise('lowpass',160,.8,0);AUDIO.hiss=noise('bandpass',2400,.6,0);
  AUDIO.tone=(freq,t0,dur,vol,type='sine')=>{const o=C.createOscillator(),g=C.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.012);g.gain.exponentialRampToValueAtTime(1e-4,t0+dur);o.connect(g);g.connect(master);o.start(t0);o.stop(t0+dur+.05)};
  AUDIO.clickT=0;AUDIO.chimeT=2;
  TRAIN.events.push(e=>{
    if(!AUDIO.on)return;const t=C.currentTime+.05,near=AUDIO.near||0;
    if(e==='approach'){[659.3,523.3,587.3,392].forEach((f,i)=>{AUDIO.tone(f,t+i*.42,1.6,.10*near);AUDIO.tone(f*2,t+i*.42,.9,.03*near)})}
    if(e==='bell'){[523.3,659.3,784,1046.5,784,659.3,784].forEach((f,i)=>AUDIO.tone(f,t+i*.26,.7,.07*near,'triangle'))}
    if(e==='door'){AUDIO.hiss.g.gain.cancelScheduledValues(t);AUDIO.hiss.g.gain.setValueAtTime(0,t);AUDIO.hiss.g.gain.linearRampToValueAtTime(.05*near,t+.08);AUDIO.hiss.g.gain.exponentialRampToValueAtTime(1e-4,t+1.6)}
    if(e==='depart'){AUDIO.tone(440,t,.9,.05*near,'triangle');AUDIO.tone(554,t,.9,.04*near,'triangle')}
  });
}
function updateAudio(dt,t){
  if(!AUDIO.ctx)return;const A=AUDIO,C=A.ctx,now=C.currentTime,cp=camera.position;
  A.master.gain.setTargetAtTime(A.on?.9:0,now,.4);if(!A.on)return;
  const swell=.5+.5*Math.sin(t*.42)+.25*Math.sin(t*.17+1),low=clamp(1.4-cp.y/60,.3,1);
  A.sea1.g.gain.setTargetAtTime((.05+.05*swell)*low,now,.3);A.sea2.g.gain.setTargetAtTime(.012+.02*Math.max(0,Math.sin(t*.42-.9))*low,now,.3);
  A.wind.g.gain.setTargetAtTime(.012+.02*SH.uWind.value*(.5+cp.y/50),now,.5);A.wind.f.frequency.setTargetAtTime(360+SH.uWind.value*240,now,.8);
  A.rain.g.gain.setTargetAtTime(ENV.rain*.06,now,.5);
  const dtr=Math.hypot(cp.x,cp.y-1.5,cp.z-TRAIN.z),inCab=CAM.mode==='cabin'?1:0,prox=TRAIN.group.visible?clamp(1.6/(1+dtr*.06),0,1):0,sp=Math.abs(TRAIN.v)/TRAIN.vmax;
  A.train.g.gain.setTargetAtTime(sp*(.16*prox+.1*inCab),now,.2);A.train.f.frequency.setTargetAtTime(110+sp*160,now,.3);
  A.near=clamp(1.5/(1+Math.hypot(cp.x-4,cp.z)*.03),0,1);
  // rail joints
  if(sp>.03){A.clickT-=Math.abs(TRAIN.v)*dt;if(A.clickT<=0){A.clickT=12.4;const v=.10*prox+.06*inCab;if(v>.004){for(const o of[0,.085]){A.tone(92,now+o,.09,v);A.tone(180,now+o,.05,v*.5,'triangle')}}}}
  // glass wind chimes
  A.chimeT-=dt*(.4+SH.uWind.value);if(A.chimeT<=0){A.chimeT=1.2+Math.random()*4.5;const sc=[1568,1760,2093,2349,2637,3136],n=1+Math.floor(Math.random()*3),near=clamp(1.6/(1+Math.hypot(cp.x-2,cp.z)*.09),0,1);
    for(let i=0;i<n;i++){const f=sc[Math.floor(Math.random()*sc.length)],tt=now+i*(.09+Math.random()*.2);A.tone(f,tt,1.9,.03*near);A.tone(f*2.76,tt,.5,.008*near)}}
  // gulls
  A.gullT=(A.gullT||6)-dt;if(A.gullT<=0&&ENV.lamp<.6&&ENV.rain<.5){A.gullT=7+Math.random()*14;for(let i=0;i<2+Math.floor(Math.random()*3);i++){const t0=now+i*.34,o=C.createOscillator(),g=C.createGain();o.type='sawtooth';const f=C.createBiquadFilter();f.type='bandpass';f.frequency.value=2300;f.Q.value=5;
      o.frequency.setValueAtTime(1300,t0);o.frequency.linearRampToValueAtTime(1900,t0+.07);o.frequency.linearRampToValueAtTime(1150,t0+.28);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(.022,t0+.04);g.gain.exponentialRampToValueAtTime(1e-4,t0+.3);o.connect(f);f.connect(g);g.connect(A.master);o.start(t0);o.stop(t0+.35)}}
}

/* ---------- UI wiring ---------- */
function initUI(canvas){
  document.querySelectorAll('#segCam button').forEach(b=>b.onclick=()=>setCamMode(b.dataset.cam));
  const moodBtns=document.querySelectorAll('#segMood button');
  const markMood=k=>moodBtns.forEach(b=>b.classList.toggle('on',b.dataset.mood===k));
  moodBtns.forEach(b=>b.onclick=()=>{const k=b.dataset.mood;if(k==='auto'){moodState.auto=true;moodState.hold=30;markMood('auto')}else{moodState.auto=false;setMood(k,5);markMood(k)}});
  $('#bSound').onclick=()=>{if(!AUDIO.ctx)initAudio();AUDIO.on=!AUDIO.on;if(AUDIO.on)AUDIO.ctx.resume();$('#bSound').classList.toggle('on',AUDIO.on);$('#sw').setAttribute('opacity',AUDIO.on?1:.25);hint(tr(AUDIO.on?'h_soundOn':'h_soundOff'))};
  const hideUI=v=>{document.body.classList.toggle('hide',v===undefined?!document.body.classList.contains('hide'):v)};
  $('#bHide').onclick=()=>hideUI();
  $('#bShot').onclick=()=>{APP.wantShot=true};
  $('#bLang').onclick=()=>{applyLang(LANG==='en'?'zh':'en',true);hint(tr('h_lang'))};
  $('#bFull').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{})};
  addEventListener('keydown',e=>{CAM.keys[e.code]=true;
    const k=e.key.toLowerCase(),cams=['cine','hero','platform','walk','follow','cabin','aerial'];
    if(k>='1'&&k<='7')setCamMode(cams[+k-1]);else if(k==='h')hideUI();else if(k==='p')APP.wantShot=true;else if(k==='m')$('#bSound').click();else if(k==='f')$('#bFull').click();
    else if(k==='c')setCamMode('cine');else if(k==='l')$('#bLang').click();else if(k==='t'){const i=MOOD_ORDER.indexOf(moodState.cur),n=MOOD_ORDER[(i+1)%MOOD_ORDER.length];moodState.auto=false;setMood(n,5);markMood(n)}
    else if(k==='escape')hideUI(false);
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()});
  addEventListener('keyup',e=>{CAM.keys[e.code]=false});
  // look-around for walk / cabin modes
  let drag=null;
  canvas.addEventListener('pointerdown',e=>{if(CAM.mode==='walk'||CAM.mode==='cabin'){drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}if(document.body.classList.contains('hide')&&e.detail===2)hideUI(false)});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;CAM.yaw-=(e.clientX-drag.x)*.0032;CAM.pitch=clamp(CAM.pitch-(e.clientY-drag.y)*.0032,-1.25,1.25);drag.x=e.clientX;drag.y=e.clientY});
  const end=()=>{drag=null};canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  canvas.addEventListener('wheel',e=>{if(CAM.mode==='walk'||CAM.mode==='cabin'){camera.fov=clamp(camera.fov+e.deltaY*.02,24,75);camera.updateProjectionMatrix();e.preventDefault()}},{passive:false});
  canvas.addEventListener('dblclick',()=>{if(document.body.classList.contains('hide'))hideUI(false)});
  controls.addEventListener('start',takeOver);
}
function savePhoto(canvas){
  canvas.toBlob(b=>{if(!b)return;const a=document.createElement('a'),d=new Date(),p=n=>(''+n).padStart(2,'0');
    a.download=`ocean-terminus-${d.getFullYear()}${p(d.getMonth()+1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}.png`;
    a.href=URL.createObjectURL(b);document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)},'image/png');
  const f=$('#flash');f.classList.remove('go');void f.offsetWidth;f.classList.add('go');hint(tr('h_saved'));
}
