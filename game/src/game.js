'use strict';
/* ORCHARD DRIFT — main loop and campaign state machine.
   title → briefing/planner → flight (chase/cockpit) → results → hangar →
   next contract … → campaign end. Win: paint all 12 before blight hits
   100%. Lose: blight fills, or the airframe comes home in pieces. */
(function(){
var canvas=document.getElementById('cv'), ctx=canvas.getContext('2d');
OD.Input.init(canvas);
var G={ screen:'title', t:0, slots:OD.loadSlots(), selSlot:0,
  career:OD.newCareer('Pilot'), contract:OD.CONTRACTS[0],
  plan:{mixIdx:0,chem:80,fuel:70}, flight:null, weather:null, terrain:null,
  particles:new OD.Particles(), recorder:new OD.Recorder(),
  radio:null, camera:'chase', paused:false, rivalScore:70, result:null,
  won:false, project:null, hangarLine:null, prevScreen:'briefing',
  radioQueue:[], milestones:{}, endTimer:0 };
window.__OD=G;
function say(who,text){ G.radio={who:who,text:text};
  OD.Audio.squelch(); }
function saveCareer(){ if(G.selSlot>=0){ G.slots[G.selSlot]=G.career; OD.saveSlots(G.slots); } }
function setContract(){ G.contract=OD.CONTRACTS[OD.clamp(G.career.contract,1,12)-1];
  var plane=OD.planeOf(G.career), fx=OD.refitFx(G.career);
  G.plan.chem=Math.min(G.plan.chem||80,plane.hopper+fx.hopper);
  G.plan.fuel=Math.min(G.plan.fuel||70,plane.tank+fx.tank);
  if(G.plan.chem<30) G.plan.chem=Math.min(80,plane.hopper+fx.hopper);
  if(G.plan.fuel<30) G.plan.fuel=Math.min(70,plane.tank+fx.tank);
}
G.startFlight=function(free){
  var mix=OD.MIXES[G.plan.mixIdx];
  var cost=Math.round(G.plan.chem*mix.cost+G.plan.fuel*0.6);
  if(!free){ if(cost>G.career.credits){ say('dispatch',
      'Tower: the yard will not load on tick, love. Trim the planner.'); return; }
    G.career.credits-=cost; }
  G.plan.mix=mix;
  if(G.career.mixesUsed.indexOf(mix.id)<0) G.career.mixesUsed.push(mix.id);
  G.flight=new OD.Flight(G.career,G.contract,
    {chem:G.plan.chem,fuel:G.plan.fuel,mix:mix});
  /* carry existing damage into the sortie */
  Object.keys(G.career.damage).forEach(function(k){
    G.flight.damage[k]=G.career.damage[k]; });
  G.weather=new OD.Weather(G.contract,G.contract.id*104729+G.career.flown*131);
  G.terrain=new OD.Terrain(G.contract);
  G.particles=new OD.Particles(); G.recorder=new OD.Recorder();
  G.milestones={}; G.endTimer=0; G.camera='chase'; G.paused=false;
  var rand=OD.mulberry(G.contract.id*31+G.career.flown*7+5);
  G.rivalScore=58+rand()*26+G.contract.id*0.7;
  G.screen='flight';
  say('dispatch',OD.radioLine('dispatch','start',
    {wind:OD.windLabel(G.contract.wind),name:G.career.name,place:G.contract.place}));
  G.recorder.note(0,'takeoff '+G.contract.place);
};
function awardFeats(f,R){
  var got=[];
  function give(id,cond){ if(cond&&G.career.feats.indexOf(id)<0){
    G.career.feats.push(id); got.push(id); } }
  give('first-row',f.rows.some(function(r){ return r.cover>50; }));
  give('upwind',Math.abs(G.contract.wind)>=6&&R.coverage>55);
  give('ribbon',f.rows.every(function(r){ return r.cover>70; }));
  give('low',f.lowRowTime>6);
  give('climb',f.minAlt>40&&R.coverage>40);
  give('river-clean',f.oversprayRiver<0.5&&R.coverage>40);
  give('village-clean',f.oversprayVillage<0.5&&R.coverage>40);
  give('golden',R.coverage>=95);
  give('thrifty',f.chem>G.plan.chem*0.5&&R.coverage>60);
  give('dry',f.fuel<5&&!f.crashed);
  give('butter',R.grade==='A');
  give('thump',R.grade==='D');
  give('birds',!!G.milestones.birdsThreaded);
  give('gust',G.contract.front===2&&R.coverage>60);
  give('front1',G.contract.id>=3&&R.coverage>50);
  give('front2',G.contract.id===11&&R.coverage>50);
  give('rival1',G.career.boardTops>=1);
  give('rival3',G.career.boardTops>=3);
  give('inspector',R.inspector===OD.INSPECTOR.lines.clean);
  give('golden-insp',R.inspector===OD.INSPECTOR.lines.golden);
  give('fleet',G.career.ownedPlanes.length>=4);
  give('refit10',G.career.refits.length>=10);
  give('refit20',G.career.refits.length>=20);
  give('mixes',G.career.mixesUsed.length>=5);
  give('career',G.career.contract>12);
  return got;
}
function finishFlight(){
  var f=G.flight, c=G.contract, career=G.career;
  var coverage=f.coverage();
  var grade=f.landed?f.landed.grade:'C', label=f.landed?f.landed.label:'';
  var pay=Math.round(c.pay*(0.25+0.95*coverage/100)*(grade==='A'?1.12:grade==='D'?0.85:1));
  if(f.crashed) pay=Math.round(pay*0.35);
  var fine=Math.round(f.oversprayRiver*9+f.oversprayVillage*7);
  var inspector=(f.oversprayRiver<1&&f.oversprayVillage<1&&coverage>82)?
      OD.INSPECTOR.lines.golden:
    (f.oversprayRiver>7||f.oversprayVillage>7)?OD.INSPECTOR.lines.dirty:
      OD.INSPECTOR.lines.clean;
  if(inspector===OD.INSPECTOR.lines.golden&&OD.hasRefit(career,'recorder')) pay+=90;
  career.credits=Math.max(0,career.credits+pay-fine);
  career.flown++; career.bestCover=Math.max(career.bestCover,coverage);
  career.legs[c.id-1]=Math.round(coverage);
  Object.keys(f.damage).forEach(function(k){ career.damage[k]=f.damage[k]; });
  /* blight: good painting pushes it back, misses feed it */
  career.blight=OD.clamp(career.blight+(coverage>=70?-7:coverage>=45?2:9)+
    (c.front===2?3:0),0,100);
  /* rival board */
  var rand=OD.mulberry(c.id*977+career.flown*37);
  var board=OD.RIVALS.map(function(r){ return {name:r.name,
    score:OD.clamp(r.skill*100+(rand()*10-5)+c.id*0.4,30,99),you:false}; });
  board.push({name:'You — '+career.name,score:coverage,you:true});
  board.sort(function(a,b){ return b.score-a.score; });
  if(board[0].you){ career.boardTops++; OD.moodNudge(career,'rival',-1); }
  else OD.moodNudge(career,'rival',1);
  OD.moodNudge(career,'agro',coverage>=75?1:-1);
  OD.moodNudge(career,'elder',coverage>=75?1:-1);
  OD.moodNudge(career,'dispatch',grade==='A'?1:grade==='D'||f.crashed?-1:0);
  OD.moodNudge(career,'mech',f.crashed?-2:grade==='A'?1:0);
  var R={ headline:(f.crashed?'Forced down — ':'Contract '+c.id+' complete — ')+c.name,
    coverage:coverage,grade:grade,gradeLabel:label,pay:pay,fine:fine,
    wasted:f.wasted,river:f.oversprayRiver,village:f.oversprayVillage,
    time:f.time,inspector:inspector,board:board,newFeats:[] };
  var passed=coverage>=35&&!f.crashed;
  if(passed) career.contract=c.id+1;
  R.newFeats=awardFeats(f,R);
  if(career.contract>12){ var avg=career.legs.reduce(function(a,b){ return a+(b||0); },0)/12;
    if(avg>=80&&career.feats.indexOf('dawn')<0){ career.feats.push('dawn');
      R.newFeats.push('dawn'); } }
  career.log.push('Contract '+c.id+' '+c.place+' — '+coverage.toFixed(0)+
    '% coverage, grade '+grade+', +'+OD.fmt(pay-fine)+' cr'+
    (passed?'':' (retry — blight rising)'));
  G.result=R; G.screen='results'; saveCareer();
  OD.Audio.thump(grade==='D'||f.crashed);
  if(R.newFeats.length) OD.Audio.chime();
}
G.act=function(name,arg){
  OD.Audio.init();
  if(name==='startCareer'){
    if(!G.slots[G.selSlot]){ G.career=OD.newCareer('Wren Valley Pilot');
      G.slots[G.selSlot]=G.career; }
    else G.career=G.slots[G.selSlot];
    setContract(); G.screen='briefing';
    say('elder',OD.radioLine('elder','start',{name:G.career.name,place:G.contract.place}));
    saveCareer();
  }
  else if(name==='eraseSlot'){ G.slots[G.selSlot]=null; OD.saveSlots(G.slots); }
  else if(name==='title'){ saveCareer(); G.slots=OD.loadSlots(); G.screen='title'; }
  else if(name==='log'){ G.prevScreen=G.screen; G.screen='log'; }
  else if(name==='back'){ G.screen=G.prevScreen||'briefing'; }
  else if(name==='briefing'){ setContract(); G.screen='briefing'; }
  else if(name==='hangar'){ G.screen='hangar'; }
  else if(name==='mix'){ G.plan.mixIdx=(G.plan.mixIdx+arg+OD.MIXES.length)%OD.MIXES.length;
    OD.Audio.blip(720,0.07,'triangle',0.06); }
  else if(name==='chem'||name==='fuel'){
    var plane=OD.planeOf(G.career), fx=OD.refitFx(G.career);
    var max=name==='chem'?plane.hopper+fx.hopper:plane.tank+fx.tank;
    G.plan[name]=OD.clamp(G.plan[name]+arg,10,max); }
  else if(name==='takeoff'){ G.startFlight(false); }
  else if(name==='plane'){
    var p=OD.BIPLANES.filter(function(b){ return b.id===arg; })[0];
    if(G.career.ownedPlanes.indexOf(arg)>=0){ G.career.plane=arg; setContract(); }
    else if(p&&G.career.credits>=p.price){ G.career.credits-=p.price;
      G.career.ownedPlanes.push(arg); G.career.plane=arg; setContract();
      G.hangarLine='Petra: '+p.name+' is yours. '+p.desc;
      if(G.career.ownedPlanes.length>=4&&G.career.feats.indexOf('fleet')<0)
        G.career.feats.push('fleet'); }
    saveCareer();
  }
  else if(name==='refit'){
    var r=OD.REFITS.filter(function(x){ return x.id===arg; })[0];
    if(r&&G.career.credits>=r.price&&!OD.hasRefit(G.career,arg)){
      G.career.credits-=r.price; G.career.refits.push(arg);
      G.hangarLine='Petra: '+r.name+' fitted. '+r.desc;
      OD.Audio.chime(); setContract(); saveCareer(); }
  }
  else if(name==='repair'){ var cost=OD.repairCost(G.career);
    if(G.career.credits>=cost){ G.career.credits-=cost;
      Object.keys(G.career.damage).forEach(function(k){ G.career.damage[k]=0; });
      G.hangarLine='Petra: spars straight, fabric doped, gear true. She is sound again.';
      saveCareer(); } }
  else if(name==='next'){
    if(G.career.contract>12||G.career.blight>=100){
      G.won=G.career.contract>12&&G.career.blight<100; G.screen='end'; saveCareer(); }
    else { setContract(); G.screen='briefing';
      say('rival',OD.radioLine('rival','start',{place:G.contract.place,name:G.career.name})); }
  }
  else if(name==='newCareer'){ G.career=OD.newCareer('Wren Valley Pilot');
    G.slots[G.selSlot]=G.career; setContract(); G.screen='briefing'; saveCareer(); }
};
function updateFlight(dt){
  var f=G.flight, w=G.weather;
  if(OD.Input.take('c')){ G.camera=G.camera==='chase'?'cockpit':'chase';
    OD.Audio.blip(540,0.06,'square',0.05); }
  if(OD.Input.take('p')) G.paused=!G.paused;
  if(OD.Input.take('m')) OD.Audio.muted=!OD.Audio.muted;
  if(OD.Input.take(' ')){ f.sprayHeld=!f.sprayHeld;
    OD.Audio.sprayClick(f.sprayHeld);
    if(f.sprayHeld) G.recorder.note(f.time,'spray on'); }
  if(G.paused) return;
  var inp={ pitchUp:OD.Input.down('w','arrowup'), pitchDown:OD.Input.down('s','arrowdown'),
    rollLeft:OD.Input.down('a','arrowleft'), rollRight:OD.Input.down('d','arrowright'),
    throttleUp:OD.Input.down('shift'), throttleDown:OD.Input.down('control') };
  if(OD.Input.mouse.down) inp.mouseSteer={
    x:OD.clamp((OD.Input.mouse.x-640)/420,-1,1),
    y:OD.clamp((430-OD.Input.mouse.y)/320,-1,1) };
  w.update(dt,f);
  f.windDir=w.wind>=0?1:-1;
  var wasSpraying=f.spraying;
  f.step(dt,inp,w);
  if(f.spraying) G.particles.spray(f,w.wind,G.plan.mix,dt);
  G.particles.update(dt,w.wind);
  G.recorder.sample(f.time,f.alt,f.speed,f.coverage(),f.spraying);
  OD.Audio.setFlight(f.throttle,f.speed,f.spraying);
  /* radio milestones + crew reactions */
  var cov=f.coverage();
  [[35,'agro','good'],[65,'elder','good'],[85,'rival','good']].forEach(function(m){
    if(cov>=m[0]&&!G.milestones['c'+m[0]]){ G.milestones['c'+m[0]]=true;
      say(m[1],OD.radioLine(m[1],m[2],{place:G.contract.place,name:G.career.name})); } });
  if(f.oversprayRiver>6&&!G.milestones.river){ G.milestones.river=true;
    say('agro',OD.radioLine('agro','bad',{})); OD.moodNudge(G.career,'agro',-1); }
  if(f.poplarHit&&!G.milestones.poplar){ G.milestones.poplar=true;
    say('mech',OD.radioLine('mech','bad',{})); G.recorder.note(f.time,'poplar strike');
    OD.Audio.thump(true); }
  if(w.birds&&!w.birds.threaded&&Math.abs(w.birds.z-f.z)<26&&
     Math.abs(w.birds.alt-f.alt)<15){
    if(Math.abs(w.birds.x-f.x)<30){ f.damage.canopy=Math.min(100,f.damage.canopy+22);
      f.damage.tail=Math.min(100,f.damage.tail+12);
      say('dispatch','Tower: starlings through the rigging! Check the canopy, love.');
      G.recorder.note(f.time,'bird strike'); }
    else { G.milestones.birdsThreaded=true;
      say('rival','Sickle: threaded the murmuration. Show-off.'); }
    w.birds.threaded=true;
  }
  if(f.z>G.contract.dist-900&&!G.milestones.land){ G.milestones.land=true;
    say('dispatch',OD.radioLine('dispatch','land',{})); }
  if((f.landed||f.crashed)&&!G.endTimer){ G.endTimer=1.4;
    G.recorder.note(f.time,f.crashed?'forced landing':'touchdown grade '+
      (f.landed?f.landed.grade:'?')); OD.Audio.thump(f.crashed); }
  if(G.endTimer){ G.endTimer-=dt; if(G.endTimer<=0){ G.endTimer=0; finishFlight(); } }
  if(f.time>300&&!f.landed){ f.landed={grade:'C',
    label:'Out of light — landed by lantern at the school strip',
    onStrip:true,speed:f.speed,sink:2}; }
}
function drawFlight(){
  var f=G.flight, w=G.weather;
  OD.drawSky(ctx,G.t,w.front);
  var camX=f.x, horizon=G.camera==='cockpit'?330:318;
  G.project=OD.makeProjector(camX,f.z-30,f.alt+ (G.camera==='cockpit'?4:16),horizon);
  G.terrain.draw(ctx,f,G.project,G.plan.mix);
  OD.drawBirds(ctx,w.birds,G.project,G.t);
  G.particles.draw(ctx,G.project);
  OD.drawSpores(ctx,G.t,w.front.spore);
  if(G.camera==='chase'){
    /* ground shadow */
    var sh=G.project(f.x,f.z+40,0);
    if(sh){ ctx.fillStyle='rgba(20,30,16,0.35)'; ctx.beginPath();
      ctx.ellipse(sh.x,sh.y,120,17,0,0,6.283); ctx.fill(); }
    var bobY=438+Math.sin(G.t*2.2)*4-f.pitch*36;
    OD.drawExhaust(ctx,640,bobY,G.t,f.throttle);
    OD.drawBiplane(ctx,640,bobY,1.08,f.roll,f.pitch,
      f.plane,G.t,f.spraying,w.wind,G.plan.mix);
  } else {
    /* nose + prop arc over the panel */
    ctx.save(); ctx.translate(640,512); ctx.rotate(f.roll*0.35);
    ctx.fillStyle=f.plane.paint; ctx.beginPath();
    ctx.ellipse(0,26,120,44,0,3.14,0); ctx.fill();
    ctx.fillStyle='#2e2a26'; ctx.beginPath(); ctx.ellipse(0,-6,34,17,0,0,6.283); ctx.fill();
    ctx.save(); ctx.translate(0,-12); ctx.rotate(G.t*38);
    ctx.fillStyle='rgba(46,36,26,0.28)'; ctx.beginPath();
    ctx.ellipse(0,0,150,11,0,0,6.283); ctx.fill(); ctx.restore();
    ctx.restore();
    OD.drawCockpit(ctx,G);
  }
  OD.drawHUD(ctx,G);
  if(G.paused){ ctx.fillStyle='rgba(16,14,10,0.62)'; ctx.fillRect(0,0,1280,720);
    OD.panel(ctx,440,290,400,150,'PAUSED');
    ctx.fillStyle='#fdf3d8'; ctx.font='16px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText('P resume · C camera · Space spray',640,356);
    ctx.fillText('Aim upwind of the row — watch the ribbon.',640,384); }
}
var last=performance.now();
function frame(now){
  var dt=Math.min(0.05,(now-last)/1000); last=now; G.t+=dt;
  if(OD.Input.take('m')&&G.screen!=='flight') OD.Audio.muted=!OD.Audio.muted;
  if(G.screen==='flight'&&G.flight) updateFlight(dt);
  else OD.Audio.music(dt,true);
  if(G.screen==='title') OD.drawTitle(ctx,G);
  else if(G.screen==='briefing') OD.drawBriefing(ctx,G);
  else if(G.screen==='hangar') OD.drawHangar(ctx,G);
  else if(G.screen==='flight') drawFlight();
  else if(G.screen==='results') OD.drawResults(ctx,G);
  else if(G.screen==='end') OD.drawCampaignEnd(ctx,G);
  else if(G.screen==='log') OD.drawLog(ctx,G);
  OD.Input.endFrame();
  requestAnimationFrame(frame);
}
/* boot: shot hook or title */
var q=new URLSearchParams(location.search);
if(q.get('shot')){ var hint=document.getElementById('hint');
  if(hint) hint.style.display='none'; }
setContract();
if(!OD.applyShot(G,q.get('shot'))){ G.screen='title'; }
requestAnimationFrame(frame);
})();
