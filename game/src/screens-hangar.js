'use strict';
/* Hangar: biplane on stands, the 20-refit grid, mechanic dialog, damage
   diagram with repairs, credits, fleet picker and the route map. */
OD.drawHangar = function(ctx, G){
  var career=G.career, plane=OD.planeOf(career);
  /* hangar interior: arched roof, warm lamps, tool wall */
  var g=ctx.createLinearGradient(0,0,0,720);
  g.addColorStop(0,'#2e2418'); g.addColorStop(0.55,'#4a3826'); g.addColorStop(1,'#241a10');
  ctx.fillStyle=g; ctx.fillRect(0,0,1280,720);
  ctx.strokeStyle='rgba(201,168,106,0.30)'; ctx.lineWidth=5;
  for(var i=0;i<7;i++){ ctx.beginPath();
    ctx.arc(640,760,760-i*64,Math.PI*1.08,Math.PI*1.92); ctx.stroke(); }
  for(var l=0;l<5;l++){ var lx=170+l*235;
    var lg=ctx.createRadialGradient(lx,86,4,lx,86,150);
    lg.addColorStop(0,'rgba(255,220,150,0.85)'); lg.addColorStop(1,'rgba(255,220,150,0)');
    ctx.fillStyle=lg; ctx.fillRect(lx-150,0,300,240);
    ctx.fillStyle='#ffe9b8'; ctx.beginPath(); ctx.arc(lx,86,9,0,6.283); ctx.fill();
    ctx.strokeStyle='#1e1812'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(lx,0); ctx.lineTo(lx,78); ctx.stroke(); }
  /* floor boards + oil stains */
  ctx.fillStyle='#3a2c1c'; ctx.fillRect(0,560,1280,160);
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=2;
  for(var b=0;b<16;b++){ ctx.beginPath(); ctx.moveTo(b*86,560); ctx.lineTo(b*86-60,720); ctx.stroke(); }
  ctx.fillStyle='rgba(16,14,12,0.5)';
  [[300,640,90],[880,676,120],[560,700,70]].forEach(function(o){
    ctx.beginPath(); ctx.ellipse(o[0],o[1],o[2],16,0,0,6.283); ctx.fill(); });
  /* crates, barrels, ladder, spare prop */
  [[52,486],[104,486],[78,442]].forEach(function(c){
    ctx.fillStyle='#7a5c38'; ctx.fillRect(c[0],c[1],48,44);
    ctx.strokeStyle='#4a3820'; ctx.lineWidth=2.4; ctx.strokeRect(c[0],c[1],48,44);
    ctx.beginPath(); ctx.moveTo(c[0],c[1]); ctx.lineTo(c[0]+48,c[1]+44);
    ctx.moveTo(c[0]+48,c[1]); ctx.lineTo(c[0],c[1]+44); ctx.stroke(); });
  [1130,1186].forEach(function(bx){ ctx.fillStyle='#33526b';
    ctx.beginPath(); ctx.roundRect(bx,478,46,82,7); ctx.fill();
    ctx.strokeStyle='#1e2e3e'; ctx.lineWidth=2.4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx,502); ctx.lineTo(bx+46,502);
    ctx.moveTo(bx,534); ctx.lineTo(bx+46,534); ctx.stroke(); });
  /* the biplane on stands, centre-left */
  ctx.strokeStyle='#8a7a5a'; ctx.lineWidth=6;
  [[250,556],[470,556]].forEach(function(st){ ctx.beginPath();
    ctx.moveTo(st[0]-30,st[1]); ctx.lineTo(st[0],st[1]-64); ctx.lineTo(st[0]+30,st[1]); ctx.stroke(); });
  OD.drawBiplaneSide(ctx,368,468,1.18,plane,0);
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 21px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(plane.name,368,606);
  ctx.fillStyle='#cbb98f'; ctx.font='13px Georgia,serif';
  ctx.fillText('stall '+Math.round(plane.stall*1.94)+' kt · turn ×'+plane.turn.toFixed(2)+
    ' · hopper '+plane.hopper+' L · tank '+plane.tank+' L',368,628);
  /* fleet picker */
  OD.BIPLANES.forEach(function(p,i){
    var x=44+i*168, y=646, owned=career.ownedPlanes.indexOf(p.id)>=0;
    var label=owned?(career.plane===p.id?'✓ ':'')+p.name.split(' ')[0]:
      p.name.split(' ')[0]+' '+OD.fmt(p.price)+'cr';
    if(OD.button(ctx,x,y,158,42,label,{small:true,disabled:!owned&&career.credits<p.price}))
      G.act('plane',p.id);
    ctx.fillStyle=p.paint; ctx.beginPath(); ctx.arc(x+14,y-8,6,0,6.283); ctx.fill();
  });
  /* mechanic dialog + damage + credits (top-left stack) */
  OD.drawRadio(ctx,{who:'mech',text:G.hangarLine||'Petra: twenty refits on the board, love. '+
    'Pick what keeps you alive and painting.'},career,24,20,520);
  OD.drawDamageDiagram(ctx,24,96,career.damage,plane);
  var repairCost=OD.repairCost(career);
  if(OD.button(ctx,204,96,190,40,'Repair all — '+OD.fmt(repairCost)+' cr',
      {small:true,disabled:repairCost===0||career.credits<repairCost}))
    G.act('repair');
  OD.panel(ctx,204,146,340,68);
  ctx.textAlign='left'; ctx.fillStyle='#f2d492'; ctx.font='bold 19px Georgia,serif';
  ctx.fillText('Harvest credits: '+OD.fmt(career.credits)+' cr',222,176);
  ctx.fillStyle='#e8dcc0'; ctx.font='13px Georgia,serif';
  ctx.fillText('Refits fitted '+career.refits.length+'/20 · feats '+career.feats.length+
    '/26 · contract '+Math.min(career.contract,12)+'/12',222,198);
  /* 20-refit grid right */
  OD.panel(ctx,724,20,532,560,'REFIT BOARD — 20 UPGRADES');
  OD.REFITS.forEach(function(r,i){
    var col=i%2, row=Math.floor(i/2);
    var x=740+col*258, y=58+row*51;
    var owned=OD.hasRefit(career,r.id);
    ctx.fillStyle=owned?'rgba(94,143,78,0.4)':'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(x,y,246,45,7); ctx.fill();
    ctx.strokeStyle=owned?'#7ac74f':'#6b5a42'; ctx.lineWidth=1.4; ctx.stroke();
    ctx.textAlign='left'; ctx.fillStyle='#fdf3d8'; ctx.font='bold 12.5px Georgia,serif';
    ctx.fillText((owned?'✓ ':'')+r.name,x+9,y+17);
    ctx.fillStyle='#cbb98f'; ctx.font='10.5px Georgia,serif';
    ctx.fillText(r.cat+' · '+r.desc,x+9,y+33);
    if(!owned){ if(OD.button(ctx,x+178,y+8,60,30,r.price+'cr',
        {small:true,disabled:career.credits<r.price})) G.act('refit',r.id); }
  });
  /* route summary + back (full route map lives on the briefing screen) */
  OD.panel(ctx,724,592,360,116,'ROUTE — 12 CONTRACTS · 36 ROWS');
  ctx.textAlign='left'; ctx.fillStyle='#e8dcc0'; ctx.font='13px Georgia,serif';
  var totals=OD.routeTotals();
  ctx.fillText('Valley route '+totals.totalKm+' km · next: '+
    OD.CONTRACTS[Math.min(career.contract,12)-1].place,742,644);
  ctx.fillStyle='#b8d88a';
  ctx.fillText('Legs painted: '+career.legs.filter(function(v){ return v!=null; }).length+
    '/12 · average '+OD.careerAverage(career).toFixed(0)+'% · blight '+
    Math.round(career.blight)+'%',742,668);
  ctx.fillStyle='#cbb98f'; ctx.font='italic 12px Georgia,serif';
  ctx.fillText('Full route map with altitude profile: briefing screen.',742,692);
  if(OD.button(ctx,1100,618,156,52,'← Briefing')) G.act('briefing');
};
OD.hangarSummary = function(career){
  return {fitted:career.refits.length, of:OD.REFITS.length,
    spent:career.refits.reduce(function(a,id){
      var r=OD.refitById(id); return a+(r?r.price:0); },0)};
};
OD.repairCost = function(career){
  var s=0; Object.keys(career.damage).forEach(function(k){ s+=career.damage[k]; });
  return Math.round(s*1.6);
};
