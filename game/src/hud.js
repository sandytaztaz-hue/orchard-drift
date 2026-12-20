'use strict';
/* Dense flight HUD: altitude / speed / heading tape, wind ribbon, hopper and
   fuel bars, coverage meter with per-row chips, 6-part damage diagram,
   contract timer, rival gap, aim marker and the radio line. */
OD.bar = function(ctx,x,y,w,h,frac,colour,label,value){
  ctx.fillStyle='rgba(20,22,18,0.88)';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,6); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.4; ctx.stroke();
  ctx.fillStyle=colour;
  ctx.beginPath(); ctx.roundRect(x+2,y+2,Math.max(0,(w-4)*OD.clamp(frac,0,1)),h-4,4); ctx.fill();
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 12px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(label,x+9,y+h/2+4.5);
  ctx.textAlign='right'; ctx.fillText(value,x+w-9,y+h/2+4.5);
};
OD.drawDamageDiagram = function(ctx,x,y,damage,plane){
  ctx.fillStyle='rgba(24,28,22,0.90)';
  ctx.beginPath(); ctx.roundRect(x,y,168,118,8); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('AIRFRAME — 6 PARTS',x+10,y+17);
  function part(id,px,py,w,h){
    var d=damage[id]||0;
    ctx.fillStyle=d>66?'#e83a2e':d>33?'#e8a13c':d>4?'#e8d44d':'#5e9a4e';
    ctx.strokeStyle='rgba(20,20,16,0.7)'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.roundRect(px,py,w,h,3); ctx.fill(); ctx.stroke();
  }
  part('wingL',x+12,y+44,58,15); part('wingR',x+98,y+44,58,15);
  part('canopy',x+72,y+34,24,20); part('hopper',x+72,y+58,24,17);
  part('tail',x+68,y+84,32,13); part('gear',x+72,y+100,24,10);
  ctx.fillStyle='#1e2418'; ctx.font='bold 9.5px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('WING L',x+41,y+55); ctx.fillText('WING R',x+127,y+55);
  ctx.fillStyle='#e8e2d4'; ctx.font='9px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('canopy',x+100,y+47); ctx.fillText('hopper',x+100,y+70);
  ctx.fillText('tail · gear',x+104,y+94);
  var worst=0; Object.keys(damage).forEach(function(k){ worst=Math.max(worst,damage[k]); });
  ctx.fillStyle=worst>66?'#ff9a8a':'#b8d88a'; ctx.font='bold 10.5px Georgia,serif';
  ctx.textAlign='left';
  ctx.fillText(worst>66?'CRITICAL — LAND NOW':worst>33?'DAMAGED':'SOUND',x+10,y+112);
};
OD.drawHUD = function(ctx, G){
  var f=G.flight, c=G.contract, w=G.weather;
  /* top-left: contract + timer + rival gap */
  OD.panel(ctx,14,12,342,86);
  ctx.textAlign='left'; ctx.fillStyle='#f2d492'; ctx.font='bold 16px Georgia,serif';
  ctx.fillText('Contract '+c.id+'/12 — '+c.place,28,38);
  ctx.fillStyle='#e8e2d4'; ctx.font='13px Georgia,serif';
  var remain=Math.max(0,240-f.time);
  ctx.fillText('Time '+Math.floor(remain/60)+':'+OD.pad2(Math.floor(remain%60))+
    '  ·  '+OD.PEST_FRONTS[c.front].name+'  ·  blight '+Math.round(G.career.blight)+'%',28,59);
  var gap=G.rivalScore-f.coverage();
  ctx.fillStyle=gap>0?'#ff9a8a':'#9ae88a'; ctx.font='bold 13px Georgia,serif';
  ctx.fillText('Rival board: Sickle '+G.rivalScore.toFixed(0)+'%  ·  '+
    (gap>0?'you trail by '+gap.toFixed(0):'you lead by '+(-gap).toFixed(0)),28,80);
  /* heading tape top-centre */
  OD.drawHeadingTape(ctx,470,12,340,f.heading*57.2958);
  /* wind ribbon top-right */
  OD.drawWindRibbon(ctx,1070,12,w.wind,G.t);
  /* left column: speed / altitude readouts */
  OD.panel(ctx,14,108,196,104);
  ctx.textAlign='left';
  ctx.fillStyle='#b8d88a'; ctx.font='bold 12px Georgia,serif';
  ctx.fillText('AIRSPEED',28,132); ctx.fillText('ALTITUDE',28,172);
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 27px Georgia,serif';
  ctx.fillText(Math.round(f.speed*1.94)+' kt',28,160);
  ctx.fillText(Math.round(f.alt*3.28)+' ft',28,200);
  ctx.font='bold 12px Georgia,serif'; ctx.fillStyle=f.stallWarn?'#ff9a8a':'#cbb98f';
  ctx.textAlign='right';
  ctx.fillText(f.stallWarn?'STALL!':'stall '+Math.round(f.plane.stall*1.94)+' kt',198,160);
  ctx.fillStyle='#cbb98f';
  ctx.fillText(f.vy>=0?'▲ climbing':'▼ sinking',198,200);
  ctx.textAlign='left';
  /* right column: hopper / fuel / coverage */
  OD.bar(ctx,1018,80,248,27,f.chem/Math.max(G.plan.chem,1),G.plan.mix.colour,
    'HOPPER '+G.plan.mix.name.split(' ')[0],Math.round(f.chem)+' L');
  OD.bar(ctx,1018,113,248,27,f.fuel/Math.max(G.plan.fuel,1),'#e8a13c',
    'FUEL',Math.round(f.fuel)+' L');
  OD.bar(ctx,1018,146,248,31,f.coverage()/100,'#7ac74f',
    'COVERAGE',f.coverage().toFixed(0)+'%');
  /* per-row chips */
  f.rows.forEach(function(r,i){
    var y=186+i*30;
    ctx.fillStyle='rgba(20,26,20,0.88)';
    ctx.beginPath(); ctx.roundRect(1018,y,248,25,6); ctx.fill();
    ctx.strokeStyle=r.cover>80?'#7ac74f':'#c9a86a'; ctx.lineWidth=1.3; ctx.stroke();
    ctx.fillStyle='#e8e2d4'; ctx.font='12px Georgia,serif'; ctx.textAlign='left';
    ctx.fillText((i+1)+'. '+r.name,1028,y+17);
    ctx.textAlign='right'; ctx.fillStyle=r.cover>80?'#9ae88a':'#f2d492';
    ctx.font='bold 12.5px Georgia,serif';
    ctx.fillText(Math.round(r.cover)+'%',1256,y+17);
  });
  /* damage diagram bottom-left (chase), minimap bottom-right */
  if(G.camera==='chase') OD.drawDamageDiagram(ctx,14,486,f.damage,f.plane);
  if(G.camera==='chase') OD.drawMinimap(ctx,1052,404,214,196,f,c);
  /* centre aim / drift marker */
  if(G.camera==='chase'){
    var project=G.project;
    var aim=project(f.aimX,f.z+150,0), nose=project(f.x,f.z+150,0);
    if(aim&&nose){
      ctx.strokeStyle='rgba(255,214,90,0.9)'; ctx.lineWidth=2;
      ctx.setLineDash([5,5]); ctx.beginPath();
      ctx.moveTo(nose.x,nose.y); ctx.lineTo(aim.x,aim.y); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle=G.plan.mix.colour; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(aim.x,aim.y,30,10,0,0,6.283); ctx.stroke();
      ctx.fillStyle='#fdf3d8'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='center';
      ctx.fillText('PLUME LANDS HERE',aim.x,aim.y+24);
    }
  }
  /* event banner */
  if(w.event){ ctx.fillStyle='rgba(90,46,20,0.92)';
    ctx.beginPath(); ctx.roundRect(430,86,420,44,9); ctx.fill();
    ctx.strokeStyle='#f2b13c'; ctx.lineWidth=2; ctx.stroke();
    ctx.fillStyle='#fdf3d8'; ctx.font='bold 15px Georgia,serif'; ctx.textAlign='center';
    ctx.fillText(w.event.name+' — '+w.event.desc,640,113); }
  /* spray state + controls reminder */
  ctx.fillStyle=f.spraying?'#9ae88a':'rgba(232,226,212,0.75)';
  ctx.font='bold 13px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(f.spraying?'● SPRAYING — plume bending '+(w.wind>=0?'east':'west'):
    '○ spray off (Space) · C camera · Shift/Ctrl throttle',14,706);
  /* radio line: bottom strip in chase, left glass in cockpit (panel is busy) */
  if(G.camera==='cockpit') OD.drawRadio(ctx,G.radio,G.career,118,428,470);
  else OD.drawRadio(ctx,G.radio,G.career,250,642,560);
};
