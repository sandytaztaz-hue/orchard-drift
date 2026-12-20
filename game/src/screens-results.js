'use strict';
/* Results: per-leg score graph, coverage map of painted rows, feats earned,
   flight-recorder strip, rival board, inspector verdict, next weather —
   plus the campaign-end screen (win or blight). */
OD.gradeColour = function(grade){
  return grade==='A'?'#7ac74f':grade==='B'?'#a9bd4a':
         grade==='C'?'#e8c93c':'#e86a2e';
};
OD.drawRecorderStrip = function(ctx,x,y,w,h,recorder){
  ctx.fillStyle='#171410'; ctx.beginPath(); ctx.roundRect(x,y,w,h,7); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('FLIGHT RECORDER',x+10,y+16);
  var s=recorder.samples; if(s.length<2){ ctx.fillStyle='#cbb98f';
    ctx.font='12px Georgia,serif'; ctx.fillText('no trace',x+10,y+36); return; }
  var tMax=s[s.length-1].t||1;
  function trace(get,max,colour){
    ctx.strokeStyle=colour; ctx.lineWidth=2; ctx.beginPath();
    s.forEach(function(p,i){ var px=x+10+(w-20)*p.t/tMax,
        py=y+h-8-(h-34)*OD.clamp(get(p)/max,0,1);
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); });
    ctx.stroke();
  }
  /* spray blocks */
  ctx.fillStyle='rgba(63,167,201,0.35)';
  s.forEach(function(p){ if(p.spray) ctx.fillRect(x+10+(w-20)*p.t/tMax,y+22,3,h-30); });
  trace(function(p){ return p.alt; },180,'#f2b13c');
  trace(function(p){ return p.cover; },100,'#7ac74f');
  trace(function(p){ return p.spd; },80,'#8fb4c9');
  ctx.font='10px Georgia,serif';
  ctx.fillStyle='#f2b13c'; ctx.fillText('alt',x+w-96,y+16);
  ctx.fillStyle='#7ac74f'; ctx.fillText('cover',x+w-66,y+16);
  ctx.fillStyle='#8fb4c9'; ctx.fillText('speed',x+w-30,y+16);
  recorder.events.slice(0,4).forEach(function(e,i){
    ctx.fillStyle='#e8dcc0'; ctx.font='10px Georgia,serif';
    ctx.fillText('▸ '+e.label,x+10+(w-20)*e.t/tMax,y+h-2); });
};
OD.drawLegGraph = function(ctx,x,y,w,h,legs,current){
  ctx.fillStyle='rgba(24,28,22,0.92)';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 12px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('PER-LEG COVERAGE — 12 CONTRACTS',x+12,y+20);
  var base=y+h-26, top=y+34;
  ctx.strokeStyle='rgba(244,239,220,0.35)'; ctx.setLineDash([4,4]);
  [50,80].forEach(function(v){ var gy=base-(base-top)*v/100;
    ctx.beginPath(); ctx.moveTo(x+12,gy); ctx.lineTo(x+w-12,gy); ctx.stroke();
    ctx.fillStyle='#cbb98f'; ctx.font='10px Georgia,serif'; ctx.fillText(v+'%',x+w-38,gy-3); });
  ctx.setLineDash([]);
  var bw=(w-36)/12;
  for(var i=0;i<12;i++){
    var leg=legs[i], bx=x+16+i*bw;
    ctx.fillStyle='rgba(255,255,255,0.07)';
    ctx.fillRect(bx,top,bw-6,base-top);
    if(leg!==undefined&&leg!==null){
      ctx.fillStyle=leg>=80?'#7ac74f':leg>=50?'#e8c93c':'#e86a2e';
      ctx.fillRect(bx,base-(base-top)*leg/100,bw-6,(base-top)*leg/100);
      ctx.fillStyle='#fdf3d8'; ctx.font='bold 10px Georgia,serif'; ctx.textAlign='center';
      ctx.fillText(Math.round(leg),bx+(bw-6)/2,base-(base-top)*leg/100-4);
    }
    ctx.fillStyle=i===current-1?'#f2d492':'#cbb98f';
    ctx.font='10px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(String(i+1),bx+(bw-6)/2,y+h-10);
  }
  /* trend line */
  ctx.strokeStyle='#f2d492'; ctx.lineWidth=2.2; ctx.beginPath();
  var started=false;
  legs.forEach(function(leg,i){ if(leg===undefined||leg===null) return;
    var px=x+16+i*bw+(bw-6)/2, py=base-(base-top)*leg/100;
    if(!started){ ctx.moveTo(px,py); started=true; } else ctx.lineTo(px,py); });
  ctx.stroke();
};
OD.drawResults = function(ctx, G){
  var R=G.result, c=G.contract, career=G.career;
  OD.drawSky(ctx,G.t,OD.PEST_FRONTS[c.front]);
  ctx.fillStyle='rgba(30,24,14,0.45)'; ctx.fillRect(0,0,1280,720);
  OD.panel(ctx,20,16,1240,104);
  ctx.textAlign='left'; ctx.fillStyle='#f2d492'; ctx.font='bold 30px Georgia,serif';
  ctx.fillText(R.headline,40,58);
  ctx.fillStyle='#fdf3d8'; ctx.font='16px Georgia,serif';
  ctx.fillText('Coverage '+R.coverage.toFixed(1)+'% · landing grade '+R.grade+' — '+R.gradeLabel+
    ' · pay '+OD.fmt(R.pay)+' cr'+(R.fine?' · overspray fine −'+OD.fmt(R.fine)+' cr':'')+
    ' · credits '+OD.fmt(career.credits),40,88);
  ctx.fillStyle='#b8d88a'; ctx.font='13.5px Georgia,serif';
  ctx.fillText('Chemical wasted '+R.wasted.toFixed(0)+' L (river '+R.river.toFixed(0)+
    ' L · village '+R.village.toFixed(0)+' L) · time '+Math.floor(R.time/60)+':'+
    OD.pad2(Math.floor(R.time%60))+' · blight now '+Math.round(career.blight)+'%',40,110);
  /* coverage map of the three rows */
  OD.panel(ctx,20,132,400,300,'COVERAGE MAP — PAINTED ROWS');
  ctx.strokeStyle='#4a86b8'; ctx.lineWidth=13; ctx.beginPath();
  ctx.moveTo(90,420); ctx.bezierCurveTo(160,330,120,240,210,150); ctx.stroke();
  G.flight.rows.forEach(function(r,i){
    var x=120+i*104;
    ctx.fillStyle='rgba(255,255,255,0.10)';
    ctx.beginPath(); ctx.roundRect(x,168,64,224,8); ctx.fill();
    ctx.fillStyle=G.plan.mix.colour;
    var hh=224*Math.min(r.cover/100,1);
    ctx.beginPath(); ctx.roundRect(x,168+224-hh,64,hh,8); ctx.fill();
    /* tree dots */
    ctx.fillStyle='rgba(38,66,28,0.8)';
    for(var d=0;d<16;d++){ ctx.beginPath();
      ctx.arc(x+10+((d*37)%44),180+((d*53)%200),4.4,0,6.283); ctx.fill(); }
    ctx.fillStyle='#12303e'; ctx.font='bold 16px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(Math.round(r.cover)+'%',x+32,192);
    ctx.font='10.5px Georgia,serif'; ctx.fillStyle='#e8dcc0';
    OD.wrapText(ctx,r.name,x-14,412,92,12,2);
  });
  /* leg graph + recorder */
  OD.drawLegGraph(ctx,436,132,500,196,career.legs,c.id);
  OD.drawRecorderStrip(ctx,436,340,500,92,G.recorder);
  /* rival board */
  OD.panel(ctx,952,132,308,300,'RIVAL BOARD');
  R.board.forEach(function(row,i){
    var y=176+i*42;
    ctx.fillStyle=row.you?'rgba(122,199,79,0.35)':'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect(966,y-24,280,36,7); ctx.fill();
    ctx.fillStyle=row.you?'#fdf3d8':'#e8dcc0';
    ctx.font='bold 13.5px Georgia,serif'; ctx.textAlign='left';
    ctx.fillText((i+1)+'. '+row.name,976,y);
    ctx.textAlign='right'; ctx.fillStyle='#f2d492';
    ctx.fillText(row.score.toFixed(0)+'%',1236,y);
  });
  ctx.fillStyle='#cbb98f'; ctx.font='italic 12px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(R.board[0].you?'Sickle owes you a cider.':'Sickle keeps the board — for now.',966,420);
  /* feats + inspector + next weather */
  OD.panel(ctx,20,446,560,150,'FEATS EARNED THIS FLIGHT');
  ctx.textAlign='left';
  if(R.newFeats.length) R.newFeats.slice(0,6).forEach(function(fid,i){
    var feat=OD.FEATS.filter(function(f){ return f.id===fid; })[0];
    ctx.fillStyle='#f2b13c'; ctx.font='bold 14px Georgia,serif';
    ctx.fillText('★ '+(feat?feat.name:fid),40,486+i*18);
    ctx.fillStyle='#e8dcc0'; ctx.font='12px Georgia,serif';
    ctx.fillText(feat?feat.desc:'',240,486+i*18);
  });
  else { ctx.fillStyle='#e8dcc0'; ctx.font='14px Georgia,serif';
    ctx.fillText('None this time — the board remembers, though. ('+
      career.feats.length+'/26 feats total)',40,492); }
  OD.drawRadio(ctx,{who:'inspector',text:R.inspector},career,596,446,664);
  var next=OD.CONTRACTS[Math.min(c.id,11)];
  OD.panel(ctx,596,522,664,74);
  ctx.fillStyle='#b8d88a'; ctx.font='bold 13.5px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(c.id>=12?'The valley is painted. Harvest crews are already in the rows.':
    'Next: '+next.name,616,550);
  ctx.fillStyle='#e8dcc0'; ctx.font='13px Georgia,serif';
  if(c.id<12) OD.wrapText(ctx,'Weather: '+OD.forecast(next),616,572,624,17,1);
  if(OD.button(ctx,20,614,300,54,c.id>=12?'★ Harvest verdict':'▶ Next contract briefing'))
    G.act('next');
  if(OD.button(ctx,336,614,260,54,'Hangar & refits')) G.act('hangar');
  if(OD.button(ctx,612,614,260,54,'Save & title')) G.act('title');
  ctx.fillStyle='#e8dcc0'; ctx.font='12.5px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('Damage carried: '+OD.DAMAGE_PARTS.map(function(p){
    return p.name.split(' ')[0]+' '+Math.round(career.damage[p.id])+'%'; }).join(' · '),892,646);
};
OD.drawCampaignEnd = function(ctx, G){
  var career=G.career, won=G.won;
  OD.drawSky(ctx,G.t,won?OD.PEST_FRONTS[0]:OD.PEST_FRONTS[2]);
  var g=ctx.createLinearGradient(0,330,0,720);
  g.addColorStop(0,won?'#a9bd4a':'#6b6a52'); g.addColorStop(1,won?'#527a38':'#3a3a2e');
  ctx.fillStyle=g; ctx.fillRect(0,330,1280,390);
  if(won) OD.drawBiplane(ctx,920,240+Math.sin(G.t*1.4)*8,1.1,0.12,0,
    OD.planeOf(career),G.t,true,-4,OD.MIXES[9]);
  else OD.drawBiplaneSide(ctx,920,520,1.15,OD.planeOf(career),0);
  OD.panel(ctx,60,70,720,470,won?'★ HARVEST SAVED':'THE BLIGHT TOOK THE VALLEY');
  ctx.textAlign='left'; ctx.fillStyle='#fdf3d8'; ctx.font='bold 34px Georgia,serif';
  ctx.fillText(won?'Wren Valley eats this winter.':'Spores over every terrace…',90,150);
  ctx.fillStyle='#e8dcc0'; ctx.font='16px Georgia,serif';
  OD.wrapText(ctx,won?
    'Twelve contracts painted, the front broken, and Mrs. Plumb herself signed the licence renewal. '+
    'Saskia Rook bought the cider. Old Tam cried into his. The schoolchildren chalked a biplane on the strip.':
    'The blight meter filled before the rows were painted. The valley will replant, Petra will rebuild, '+
    'and Sickle — insufferably — offers you her spare hopper for next season.',90,186,660,23,4);
  var avg=career.legs.filter(function(v){ return v!=null; })
    .reduce(function(a,b){ return a+b; },0)/Math.max(1,career.legs.filter(function(v){ return v!=null; }).length);
  ctx.fillStyle='#f2d492'; ctx.font='bold 16px Georgia,serif';
  ctx.fillText('Average coverage '+avg.toFixed(1)+'% · feats '+career.feats.length+
    '/26 · refits '+career.refits.length+'/20 · board tops '+career.boardTops+
    ' · credits '+OD.fmt(career.credits),90,300);
  OD.drawLegGraph(ctx,90,322,660,150,career.legs,12);
  if(OD.button(ctx,90,492,300,48,'▶ New career (same slot)')) G.act('newCareer');
  if(OD.button(ctx,410,492,300,48,'Title screen')) G.act('title');
  /* crew farewell row */
  OD.CREW.forEach(function(c,i){
    OD.drawPortrait(ctx,c,150+i*130,632,0.95,won?4:1);
    ctx.fillStyle='#fdf3d8'; ctx.font='bold 11.5px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(c.name.split(' ')[0],150+i*130,682);
  });
};
