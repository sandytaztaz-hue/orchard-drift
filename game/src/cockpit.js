'use strict';
/* Cockpit view: lit seven-gauge panel, heading tape, wind ribbon, canopy
   frame with struts, and the grass strip + windsock ahead through the glass. */
OD.gauge = function(ctx, x, y, r, label, value, min, max, unit, danger){
  ctx.fillStyle='#1c1a16'; ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=2.6; ctx.stroke();
  ctx.fillStyle='#f6efdb'; ctx.beginPath(); ctx.arc(x,y,r-4.5,0,6.283); ctx.fill();
  var a0=Math.PI*0.78, a1=Math.PI*2.22;
  for(var i=0;i<=10;i++){ var a=a0+(a1-a0)*i/10;
    var r1=r-9, r2=r-(i%5===0?19:14);
    ctx.strokeStyle=danger&&i>=8?'#b83a2e':'#3a3428'; ctx.lineWidth=i%5===0?2.4:1.3;
    ctx.beginPath(); ctx.moveTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);
    ctx.lineTo(x+Math.cos(a)*r2,y+Math.sin(a)*r2); ctx.stroke();
    if(i%5===0){ ctx.fillStyle='#3a3428'; ctx.font='bold '+Math.round(r*0.26)+'px Georgia,serif';
      ctx.textAlign='center';
      ctx.fillText(String(Math.round(min+(max-min)*i/10)),
        x+Math.cos(a)*(r-28),y+Math.sin(a)*(r-28)+4); } }
  var t=OD.clamp((value-min)/(max-min),0,1), na=a0+(a1-a0)*t;
  ctx.strokeStyle='#b83a2e'; ctx.lineWidth=3.2; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(x-Math.cos(na)*9,y-Math.sin(na)*9);
  ctx.lineTo(x+Math.cos(na)*(r-13),y+Math.sin(na)*(r-13)); ctx.stroke();
  ctx.fillStyle='#2e2a26'; ctx.beginPath(); ctx.arc(x,y,5,0,6.283); ctx.fill();
  ctx.fillStyle='#5d4c36'; ctx.font='bold '+Math.round(r*0.24)+'px Georgia,serif';
  ctx.textAlign='center'; ctx.fillText(label,x,y+r*0.52);
  ctx.font=Math.round(r*0.22)+'px Georgia,serif'; ctx.fillText(unit,x,y+r*0.52+13);
  /* lamp glow */
  var g=ctx.createRadialGradient(x,y-r*0.4,2,x,y,r);
  g.addColorStop(0,'rgba(255,220,150,0.30)'); g.addColorStop(1,'rgba(255,220,150,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,6.283); ctx.fill();
};
OD.drawHeadingTape = function(ctx, x, y, w, headingDeg){
  ctx.fillStyle='rgba(20,22,18,0.92)';
  ctx.beginPath(); ctx.roundRect(x,y,w,34,7); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=1.6; ctx.stroke();
  var names={0:'N',45:'NE',90:'E',135:'SE',180:'S',225:'SW',270:'W',315:'NW'};
  ctx.textAlign='center';
  var start=Math.floor((headingDeg-60)/5)*5;
  for(var ad=start;ad<=headingDeg+60;ad+=5){
    var hd=((ad%360)+360)%360, d=ad-headingDeg;
    var px=x+w/2+d*(w/130);
    if(hd%45===0){ ctx.fillStyle='#f2d492'; ctx.font='bold 15px Georgia,serif';
      ctx.fillText(names[hd],px,y+21); }
    else if(hd%15===0){ ctx.fillStyle='#cbb98f'; ctx.font='11px Georgia,serif';
      ctx.fillText(String(hd/10),px,y+20); }
    ctx.strokeStyle='#8a7a5a'; ctx.lineWidth=1.2;
    ctx.beginPath(); ctx.moveTo(px,y+26); ctx.lineTo(px,y+(hd%15===0?31:29)); ctx.stroke(); }
  ctx.fillStyle='#e86a2e'; ctx.beginPath();
  ctx.moveTo(x+w/2-7,y+2); ctx.lineTo(x+w/2+7,y+2); ctx.lineTo(x+w/2,y+11);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 13px Georgia,serif';
  ctx.fillText(OD.pad2(Math.round(((headingDeg%360)+360)%360))+'°',x+w/2,y+48);
};
/* Wind ribbon: a streaming banner whose bend + colour read the crosswind. */
OD.drawWindRibbon = function(ctx, x, y, wind, t){
  ctx.fillStyle='rgba(20,26,20,0.90)';
  ctx.beginPath(); ctx.roundRect(x,y,196,58,8); ctx.fill();
  ctx.strokeStyle='#7fae3f'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#b8d88a'; ctx.font='bold 11px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText('WIND RIBBON — AIM UPWIND',x+10,y+16);
  var bend=OD.clamp(wind*7,-64,64);
  for(var s=0;s<3;s++){ ctx.strokeStyle=['#e86a2e','#f2d492','#7ac74f'][s];
    ctx.lineWidth=3.4-s*0.7; ctx.beginPath();
    for(var i=0;i<=20;i++){ var u=i/20;
      var px=x+98+bend*u, py=y+24+u*26+Math.sin(t*6+u*7+s)*2.4*u;
      if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py); }
    ctx.stroke(); }
  ctx.fillStyle='#fdf3d8'; ctx.font='bold 12.5px Georgia,serif';
  ctx.fillText(Math.abs(wind).toFixed(1)+' m/s '+(wind>=0?'→ E':'← W'),x+10,y+52);
  ctx.textAlign='right'; ctx.fillStyle='#f2d492';
  ctx.fillText(wind>=0?'◀ aim left':'aim right ▶',x+186,y+52);
};
OD.drawCockpit = function(ctx, G){
  var f=G.flight, w=G.weather;
  /* canopy frame */
  ctx.fillStyle='#2c241a';
  ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(150,0); ctx.lineTo(60,720); ctx.lineTo(0,720);
  ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1280,0); ctx.lineTo(1130,0); ctx.lineTo(1220,720); ctx.lineTo(1280,720);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(0,0,1280,44);
  ctx.strokeStyle='#4a3a26'; ctx.lineWidth=7;
  ctx.beginPath(); ctx.moveTo(150,44); ctx.lineTo(86,560); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1130,44); ctx.lineTo(1194,560); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640,44); ctx.lineTo(640,120); ctx.stroke();
  /* glass sheen + spray specks */
  ctx.fillStyle='rgba(255,255,255,0.07)';
  ctx.beginPath(); ctx.moveTo(220,44); ctx.lineTo(470,44); ctx.lineTo(300,520); ctx.lineTo(150,520);
  ctx.closePath(); ctx.fill();
  if(f.spraying){ ctx.fillStyle=G.plan.mix.colour; ctx.globalAlpha=0.5;
    for(var i=0;i<26;i++){ var sx=180+((i*149)%920), sy=90+((i*83)%380);
      ctx.beginPath(); ctx.arc(sx,sy,2+(i%3),0,6.283); ctx.fill(); }
    ctx.globalAlpha=1; }
  /* glareshield + panel */
  var pg=ctx.createLinearGradient(0,508,0,720);
  pg.addColorStop(0,'#4a3826'); pg.addColorStop(0.16,'#33281c'); pg.addColorStop(1,'#1e1812');
  ctx.fillStyle=pg; ctx.beginPath();
  ctx.moveTo(40,720); ctx.lineTo(90,540); ctx.quadraticCurveTo(640,492,1190,540);
  ctx.lineTo(1240,720); ctx.closePath(); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(90,540); ctx.quadraticCurveTo(640,492,1190,540); ctx.stroke();
  /* seven lit gauges */
  var gy=622;
  OD.gauge(ctx,196,gy,57,'SPEED',f.speed*1.94,0,160,'knots',true);
  OD.gauge(ctx,330,gy,57,'ALT',f.alt*3.28,0,1200,'feet');
  OD.gauge(ctx,464,gy,57,'CLIMB',f.vy*197,-1000,1000,'ft/min');
  /* attitude ball centre */
  ctx.fillStyle='#1c1a16'; ctx.beginPath(); ctx.arc(640,gy,66,0,6.283); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=3; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(640,gy,60,0,6.283); ctx.clip();
  ctx.translate(640,gy); ctx.rotate(-f.roll*0.9); ctx.translate(0,f.pitch*90);
  ctx.fillStyle='#5d8fc0'; ctx.fillRect(-90,-130,180,130);
  ctx.fillStyle='#7a5a38'; ctx.fillRect(-90,0,180,130);
  ctx.strokeStyle='#fdf3d8'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.moveTo(-90,0); ctx.lineTo(90,0); ctx.stroke();
  [-30,-15,15,30].forEach(function(o){ ctx.beginPath();
    ctx.moveTo(-20,o); ctx.lineTo(20,o); ctx.stroke(); });
  ctx.restore();
  ctx.strokeStyle='#f2b13c'; ctx.lineWidth=4; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(596,gy); ctx.lineTo(628,gy); ctx.lineTo(640,gy+9);
  ctx.lineTo(652,gy); ctx.lineTo(684,gy); ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 12px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('ATTITUDE',640,gy+52);
  OD.gauge(ctx,816,gy,57,'RPM',f.throttle*24,0,26,'×100',true);
  OD.gauge(ctx,950,gy,57,'HOPPER',f.chem,0,Math.max(G.plan.chem,1),'litres');
  OD.gauge(ctx,1084,gy,57,'FUEL',f.fuel,0,Math.max(G.plan.fuel,1),'litres',true);
  /* spray lamp + stall lamp + throttle quadrant */
  ctx.fillStyle=f.spraying?'#7ac74f':'#33402c';
  ctx.beginPath(); ctx.arc(640,548,10,0,6.283); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.font='bold 11px Georgia,serif';
  ctx.fillText('SPRAY',640,574);
  ctx.fillStyle=f.stallWarn?(Math.sin(G.t*10)>0?'#e83a2e':'#7a2018'):'#3a2a28';
  ctx.beginPath(); ctx.arc(586,548,10,0,6.283); ctx.fill(); ctx.stroke();
  ctx.fillStyle='#f2d492'; ctx.fillText('STALL',586,574);
  ctx.fillStyle='#241c14'; ctx.beginPath(); ctx.roundRect(694,528,74,66,7); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.stroke();
  ctx.strokeStyle='#8a7a5a'; ctx.lineWidth=5;
  ctx.beginPath(); ctx.moveTo(731,586); ctx.lineTo(731,540); ctx.stroke();
  ctx.fillStyle='#b83a2e'; ctx.beginPath();
  ctx.arc(731,586-f.throttle*44,10,0,6.283); ctx.fill();
  ctx.fillStyle='#f2d492'; ctx.font='bold 10px Georgia,serif';
  ctx.fillText('THROTTLE',731,606);
  /* compass card on the glareshield */
  ctx.fillStyle='#f6efdb'; ctx.beginPath(); ctx.arc(512,548,17,0,6.283); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.stroke();
  ctx.save(); ctx.translate(512,548); ctx.rotate(-f.heading);
  ctx.fillStyle='#b83a2e'; ctx.beginPath();
  ctx.moveTo(0,-14); ctx.lineTo(4,0); ctx.lineTo(-4,0); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle='#3a3428'; ctx.font='bold 10px Georgia,serif'; ctx.fillText('N',512,536);
  /* brass placard: the drift rule, riveted where the pilot can see it */
  ctx.fillStyle='#8a6a42'; ctx.beginPath(); ctx.roundRect(972,352,252,48,6); ctx.fill();
  ctx.strokeStyle='#5d4c36'; ctx.lineWidth=1.6; ctx.stroke();
  ctx.fillStyle='#2e2416'; ctx.font='bold 11.5px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('AIM UPWIND — PLUME BENDS DOWNWIND',1098,372);
  ctx.font='10.5px Georgia,serif';
  ctx.fillText('low = tight paint · high = scattered',1098,389);
  ctx.fillStyle='#f2d492'; ctx.font='italic 11px Georgia,serif'; ctx.textAlign='left';
  ctx.fillText(f.plane.name,392,586);
};
