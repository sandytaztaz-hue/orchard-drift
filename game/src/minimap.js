'use strict';
/* Minimap with named places + the full 12-contract route map with leg line,
   distance and altitude profile. */
OD.drawMinimap = function(ctx, x, y, w, h, f, contract){
  ctx.fillStyle='rgba(24,32,22,0.90)';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.6; ctx.stroke();
  var mx=function(wx){ return x+10+(wx+620)/1240*(w-20); };
  var mz=function(wz){ return y+h-12-(wz/(contract.dist+700))*(h-30); };
  /* river */
  ctx.strokeStyle='#4a86b8'; ctx.lineWidth=5; ctx.beginPath();
  for(var z=0;z<=contract.dist+600;z+=220){ var px=mx(OD.riverX(z)),py=mz(z);
    if(z===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
  ctx.stroke();
  /* rows */
  f.rows.forEach(function(r){
    ctx.strokeStyle=r.cover>80?'#7ac74f':r.cover>35?'#e8c93c':'#e86a2e';
    ctx.lineWidth=4; ctx.beginPath();
    ctx.moveTo(mx(r.x),mz(r.z0)); ctx.lineTo(mx(r.x),mz(r.z1)); ctx.stroke(); });
  /* strip */
  ctx.fillStyle='#f2d492'; ctx.fillRect(mx(0)-3,mz(contract.dist)-9,6,18);
  ctx.fillStyle='#f4efdc'; ctx.font='10px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('STRIP',mx(0)+6,mz(contract.dist)+3);
  OD.PLACES.forEach(function(pl){ if(pl.z>contract.dist+500) return;
    ctx.fillStyle='rgba(244,239,220,0.85)';
    ctx.beginPath(); ctx.arc(mx(pl.x),mz(pl.z),2.2,0,6.283); ctx.fill();
    ctx.font='9px Georgia,serif'; ctx.fillText(pl.name,mx(pl.x)+4,mz(pl.z)+3); });
  /* plane arrow */
  ctx.save(); ctx.translate(mx(f.x),mz(f.z)); ctx.rotate(f.heading);
  ctx.fillStyle='#fff3d0'; ctx.strokeStyle='#7a2e2e'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(0,-9); ctx.lineTo(6,7); ctx.lineTo(0,3.4); ctx.lineTo(-6,7);
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle='#f2d492'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(contract.place.toUpperCase(),x+10,y+16);
  ctx.fillStyle='#b8d88a'; ctx.font='10px Georgia,serif';
  ctx.fillText('N ↑  rows: orange→green as painted',x+10,y+h-3);
};
OD.routeTotals = function(){
  var dist=0; OD.CONTRACTS.forEach(function(c){ dist+=c.dist; });
  return {contracts:OD.CONTRACTS.length, rows:OD.ALL_ROWS.length,
          totalKm:(dist/1000).toFixed(1)};
};
OD.drawRouteMap = function(ctx, x, y, w, h, career){
  ctx.fillStyle='rgba(243,231,198,0.96)';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,9); ctx.fill();
  ctx.strokeStyle='#8a6a42'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='#4a3820'; ctx.font='bold 15px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('WREN VALLEY ROUTE — 12 CONTRACTS',x+14,y+24);
  var top=y+40, bot=y+h-64;
  var px=function(i){ return x+34+Math.sin(i*1.25)*w*0.20+w*0.24; };
  var py=function(i){ return bot-(bot-top)*i/11; };
  /* river under the route */
  ctx.strokeStyle='rgba(74,134,184,0.65)'; ctx.lineWidth=7; ctx.beginPath();
  for(var i=0;i<=40;i++){ var zz=i/40, rx=x+w*0.48+Math.sin(zz*9)*w*0.13,
      ry=bot-(bot-top)*zz; if(i===0) ctx.moveTo(rx,ry); else ctx.lineTo(rx,ry); }
  ctx.stroke();
  /* leg line */
  ctx.strokeStyle='#7a2e2e'; ctx.lineWidth=2.4; ctx.setLineDash([6,4]); ctx.beginPath();
  OD.CONTRACTS.forEach(function(c,i){ if(i===0) ctx.moveTo(px(i),py(i));
    else ctx.lineTo(px(i),py(i)); });
  ctx.stroke(); ctx.setLineDash([]);
  OD.CONTRACTS.forEach(function(c,i){
    var done=i<career.contract-1, cur=i===career.contract-1;
    ctx.fillStyle=done?'#5e8f4e':cur?'#e86a2e':'#f4efdc';
    ctx.strokeStyle='#4a3820'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(px(i),py(i),cur?11:8.5,0,6.283); ctx.fill(); ctx.stroke();
    ctx.fillStyle=cur?'#fff':'#4a3820'; ctx.font='bold 11px Georgia,serif';
    ctx.textAlign='center'; ctx.fillText(String(c.id),px(i),py(i)+4);
    ctx.fillStyle='#4a3820'; ctx.font=(cur?'bold ':'')+'11.5px Georgia,serif';
    ctx.textAlign='left';
    ctx.fillText(c.place+' · '+(c.dist/1000).toFixed(1)+' km · '+c.alt+' m',
      px(i)+15,py(i)+4);
    if(done){ ctx.fillStyle='#5e8f4e'; ctx.fillText('✓',px(i)-24,py(i)+4); }
  });
  /* altitude profile strip */
  var ay=y+h-46; ctx.strokeStyle='#8a6a42'; ctx.lineWidth=1.4;
  ctx.strokeRect(x+14,ay,w-28,32);
  ctx.fillStyle='#7a6a4a'; ctx.font='10px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('ALTITUDE PROFILE',x+18,ay+12);
  ctx.strokeStyle='#33526b'; ctx.lineWidth=2.2; ctx.beginPath();
  OD.CONTRACTS.forEach(function(c,i){ var ax=x+24+(w-48)*i/11,
      ayy=ay+29-(c.alt/360)*24; if(i===0) ctx.moveTo(ax,ayy); else ctx.lineTo(ax,ayy); });
  ctx.stroke();
  OD.CONTRACTS.forEach(function(c,i){ ctx.fillStyle='#33526b';
    ctx.beginPath(); ctx.arc(x+24+(w-48)*i/11,ay+29-(c.alt/360)*24,2.6,0,6.283); ctx.fill(); });
};
