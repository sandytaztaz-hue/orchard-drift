'use strict';
/* Title + 3 save slots, and the briefing / chemical-fuel planner screen:
   contract card, forecast, crew row, mix picker, load sliders, route map. */
OD.drawTitle = function(ctx, G){
  /* valley backdrop: sky, ridges, terraced floor, river */
  OD.drawSky(ctx,G.t,OD.PEST_FRONTS[1]);
  var g=ctx.createLinearGradient(0,330,0,720);
  g.addColorStop(0,'#8aa854'); g.addColorStop(1,'#46662e');
  ctx.fillStyle=g; ctx.fillRect(0,330,1280,390);
  var rand=OD.mulberry(42);
  for(var i=0;i<60;i++){ var bx=rand()*1280, by=345+rand()*360, bw=60+rand()*220;
    ctx.fillStyle=['#7fae3f','#a9bd4a','#5e8f4e','#c9a83c','#94b84e'][(rand()*5)|0];
    ctx.globalAlpha=0.55; ctx.fillRect(bx,by,bw,10+rand()*26); }
  ctx.globalAlpha=1;
  ctx.strokeStyle='#4a86b8'; ctx.lineWidth=26; ctx.beginPath();
  ctx.moveTo(240,720); ctx.bezierCurveTo(430,560,300,470,560,340); ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=4; ctx.beginPath();
  ctx.moveTo(252,720); ctx.bezierCurveTo(440,562,312,472,566,344); ctx.stroke();
  /* poplar lines */
  for(var p=0;p<26;p++){ var px=60+p*48, py=470+Math.sin(p*1.7)*36;
    ctx.fillStyle='#33582e'; ctx.beginPath();
    ctx.ellipse(px,py-34,9,38,0,0,6.283); ctx.fill(); }
  /* hero biplane laying a bent plume */
  var bobY=252+Math.sin(G.t*1.6)*7;
  OD.drawBiplane(ctx,880,bobY,1.06,Math.sin(G.t*0.9)*0.14,0,OD.BIPLANES[0],G.t,true,5.5,OD.MIXES[0]);
  /* title block */
  ctx.textAlign='left';
  ctx.fillStyle='rgba(24,18,10,0.72)';
  ctx.beginPath(); ctx.roundRect(36,36,640,196,14); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 64px Georgia,serif';
  ctx.fillText('ORCHARD DRIFT',58,108);
  ctx.fillStyle='#fdf3d8'; ctx.font='italic 19px Georgia,serif';
  ctx.fillText('Aim upwind. Bend the plume. Save the harvest.',60,140);
  ctx.font='15.5px Georgia,serif'; ctx.fillStyle='#e8dcc0';
  OD.wrapText(ctx,'12 contracts · 36 spray rows · 4 biplanes · 20 refits · 26 feats · '+
    '3 pest fronts · 6-part airframe damage · a flight recorder — dust the terraced '+
    'orchards of the Wren Valley before the blight takes the harvest.',60,168,596,21,3);
  /* save slots */
  OD.panel(ctx,36,252,560,300,'CAREER — CHOOSE A SAVE SLOT');
  G.slots.forEach(function(slot,i){
    var y=292+i*74;
    ctx.fillStyle=i===G.selSlot?'rgba(122,90,42,0.55)':'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(54,y,524,64,9); ctx.fill();
    ctx.strokeStyle=i===G.selSlot?'#f2d492':'#6b5a42'; ctx.lineWidth=i===G.selSlot?2.4:1.4; ctx.stroke();
    ctx.fillStyle='#f2d492'; ctx.font='bold 17px Georgia,serif'; ctx.textAlign='left';
    ctx.fillText('Slot '+(i+1),72,y+27);
    ctx.fillStyle='#f4efdc'; ctx.font='14.5px Georgia,serif';
    ctx.fillText(OD.slotSummary(slot),72,y+50);
    if(slot){ ctx.fillStyle='#b8d88a'; ctx.font='12.5px Georgia,serif';
      ctx.fillText(slot.feats.length+' feats · '+slot.refits.length+' refits · '+
        slot.ownedPlanes.length+' biplanes',400,y+27); }
    var b=OD.Input.button(54,y,524,64);
    if(b.clicked){ G.selSlot=i; OD.Audio.squelch(); }
  });
  if(OD.button(ctx,54,522,250,40,G.slots[G.selSlot]?'▶ Continue career':'▶ Start new career'))
    G.act('startCareer');
  if(OD.button(ctx,322,522,250,40,'Erase slot',{disabled:!G.slots[G.selSlot]}))
    G.act('eraseSlot');
  /* crew row + how to play */
  OD.panel(ctx,624,470,620,232,'THE VALLEY CREW — ON YOUR RADIO');
  OD.CREW.forEach(function(c,i){
    var x=690+i*118;
    OD.drawPortrait(ctx,c,x,540,1.02,2+(i%3)-1);
    ctx.fillStyle='#fdf3d8'; ctx.font='bold 12.5px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(c.name.split(' ')[0]+' '+c.name.split(' ').slice(-1)[0],x,592);
    ctx.fillStyle='#cbb98f'; ctx.font='10.5px Georgia,serif';
    OD.wrapText(ctx,c.role,x-54,608,108,12,2);
  });
  ctx.fillStyle='#e8dcc0'; ctx.font='13px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('Fly: WASD/arrows · throttle Shift/Ctrl · Space spray · C chase/cockpit · P pause · M mute. '+
    'Spray low for coverage — but mind the poplars.',648,682);
  ctx.fillStyle='rgba(24,18,10,0.8)'; ctx.font='italic 12.5px Georgia,serif';
  ctx.fillText('Someone with a clipboard is touring the valley this season. Nobody knows which contract she watches…',40,700);
};
OD.drawBriefing = function(ctx, G){
  var c=G.contract, career=G.career, plan=G.plan;
  OD.drawSky(ctx,G.t,OD.PEST_FRONTS[c.front]);
  var g=ctx.createLinearGradient(0,340,0,720);
  g.addColorStop(0,'#7d9c4e'); g.addColorStop(1,'#3e5c2a');
  ctx.fillStyle=g; ctx.fillRect(0,340,1280,380);
  OD.drawBiplaneSide(ctx,330,612,0.92,OD.planeOf(career),G.t);
  /* contract card */
  OD.panel(ctx,24,20,600,300,'CONTRACT '+c.id+' OF 12');
  ctx.textAlign='left'; ctx.fillStyle='#fdf3d8'; ctx.font='bold 25px Georgia,serif';
  OD.wrapText(ctx,c.name,44,86,560,30,2);
  ctx.fillStyle='#e8dcc0'; ctx.font='15px Georgia,serif';
  OD.wrapText(ctx,c.brief,44,150,560,20,3);
  ctx.fillStyle='#f2d492'; ctx.font='bold 14.5px Georgia,serif';
  ctx.fillText('Pay '+OD.fmt(c.pay)+' cr · '+(c.dist/1000).toFixed(1)+' km · cruise '+c.alt+
    ' m · credits '+OD.fmt(career.credits),44,222);
  ctx.fillStyle='#b8d88a'; ctx.font='13.5px Georgia,serif';
  OD.wrapText(ctx,'Forecast: '+OD.forecast(c),44,246,560,18,2);
  ctx.fillStyle='#e8dcc0'; ctx.font='bold 13.5px Georgia,serif';
  ctx.fillText('Spray rows:',44,292);
  c.rows.forEach(function(r,i){ ctx.fillStyle='#f4efdc'; ctx.font='13px Georgia,serif';
    ctx.fillText((i+1)+'. '+r[0]+'  ('+((r[3]-r[2])/1000).toFixed(1)+' km row)',150+i*168,292); });
  /* route map right */
  OD.drawRouteMap(ctx,660,20,596,430,career);
  /* planner */
  OD.panel(ctx,24,336,600,252,'CHEMICAL & FUEL PLANNER');
  var mix=OD.MIXES[plan.mixIdx];
  ctx.fillStyle=mix.colour; ctx.beginPath(); ctx.roundRect(44,382,44,44,8); ctx.fill();
  ctx.strokeStyle='#fdf3d8'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 18px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(mix.name+'  ('+(plan.mixIdx+1)+'/10)',100,402);
  ctx.fillStyle='#e8dcc0'; ctx.font='13px Georgia,serif';
  ctx.fillText(mix.desc,100,422);
  ctx.fillText('Potency ×'+mix.potency.toFixed(2)+' · drift ×'+mix.drift.toFixed(2)+
    ' · '+mix.cost+' cr/L',100,442);
  if(OD.button(ctx,44,456,130,36,'◀ Prev mix',{small:true})) G.act('mix',-1);
  if(OD.button(ctx,186,456,130,36,'Next mix ▶',{small:true})) G.act('mix',1);
  /* load steppers */
  var fx=OD.refitFx(career), plane=OD.planeOf(career);
  var maxChem=plane.hopper+fx.hopper, maxFuel=plane.tank+fx.tank;
  function stepper(y,label,val,max,unit,act){
    ctx.fillStyle='#f2d492'; ctx.font='bold 14px Georgia,serif'; ctx.textAlign='left';
    ctx.fillText(label,340,y+22);
    OD.bar(ctx,340,y+28,190,22,val/max,act==='chem'?mix.colour:'#e8a13c','',Math.round(val)+' '+unit);
    if(OD.button(ctx,540,y+26,36,26,'−',{small:true})) G.act(act,-10);
    if(OD.button(ctx,582,y+26,36,26,'+',{small:true})) G.act(act,10);
  }
  stepper(378,'Chemical load (max '+maxChem+' L)',plan.chem,maxChem,'L','chem');
  stepper(446,'Fuel load (max '+maxFuel+' L)',plan.fuel,maxFuel,'L','fuel');
  var cost=Math.round(plan.chem*mix.cost+plan.fuel*0.6);
  ctx.fillStyle=cost>career.credits?'#ff9a8a':'#b8d88a';
  ctx.font='bold 14.5px Georgia,serif';
  ctx.fillText('Load cost '+OD.fmt(cost)+' cr · heavier = slower climb, more rows painted',44,540);
  ctx.fillStyle='#cbb98f'; ctx.font='italic 12.5px Georgia,serif';
  ctx.fillText('Drift rule: plume lands downwind — offset upwind by wind × fall time. Low = tight, high = scattered.',44,566);
  /* crew + launch */
  OD.drawRadio(ctx,G.radio,career,660,466,596);
  if(OD.button(ctx,660,546,286,52,'TAKE OFF — contract '+c.id))
    G.act('takeoff');
  if(OD.button(ctx,962,546,294,52,'Hangar & refits')) G.act('hangar');
  ctx.fillStyle='#e8dcc0'; ctx.font='12.5px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(plane.name+' · stall '+Math.round(plane.stall*1.94)+' kt · hopper '+
    maxChem+' L · tank '+maxFuel+' L · damage carries over until Petra repairs it',660,626);
  if(OD.button(ctx,24,606,190,40,'← Save & title',{small:true})) G.act('title');
  if(OD.button(ctx,228,606,190,40,'Career log',{small:true})) G.act('log');
  ctx.fillStyle='#cbb98f'; ctx.font='12px Georgia,serif';
  ctx.fillText('Blight '+Math.round(career.blight)+'% — finish all 12 before it reaches 100%.',440,632);
};
OD.drawLog = function(ctx, G){
  OD.drawSky(ctx,G.t,null);
  ctx.fillStyle='rgba(30,24,14,0.55)'; ctx.fillRect(0,0,1280,720);
  OD.panel(ctx,240,60,800,600,'CAREER LOG — '+G.career.name.toUpperCase());
  ctx.textAlign='left'; ctx.fillStyle='#e8dcc0'; ctx.font='15px Georgia,serif';
  var lines=G.career.log.slice(-16);
  if(!lines.length) ctx.fillText('No flights yet. The valley is waiting, and so is the blight.',280,130);
  lines.forEach(function(l,i){ ctx.fillText('· '+l,280,126+i*27); });
  ctx.fillStyle='#f2d492'; ctx.font='bold 15px Georgia,serif';
  ctx.fillText('Feats '+G.career.feats.length+'/26 · board tops '+G.career.boardTops+
    ' · flights '+G.career.flown+' · best coverage '+Math.round(G.career.bestCover)+'%',280,590);
  if(OD.button(ctx,520,606,240,42,'← Back')) G.act('back');
};
