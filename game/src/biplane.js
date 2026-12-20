'use strict';
/* The crop-duster biplane, drawn large from chase view: two staggered wings
   with struts and rigging, radial cowl, spinning prop disc, hopper, spray
   bar, and the coloured plume bending downwind behind it. */
OD.drawBiplane = function(ctx, cx, cy, scale, roll, pitch, plane, t, spraying, wind, mix){
  ctx.save(); ctx.translate(cx,cy); ctx.rotate(roll*0.72);
  ctx.scale(scale,scale*(1-Math.abs(pitch)*0.12));
  var paint=plane.paint, trim=plane.trim;
  /* spray plume first (behind airframe), sheared by the wind */
  if(spraying){
    var bend=wind*9;
    for(var i=0;i<26;i++){ var u=i/25;
      var px=bend*u*u*2.4, py=34+u*150, w=120+u*230;
      ctx.globalAlpha=0.20*(1-u)+0.05; ctx.fillStyle=mix?mix.colour:'#3fa7c9';
      ctx.beginPath(); ctx.ellipse(px,py,w*0.5,13+u*20,wind*0.012,0,6.283); ctx.fill();
    }
    ctx.globalAlpha=1;
    /* nozzle jets */
    ctx.strokeStyle=mix?mix.colour:'#3fa7c9'; ctx.lineWidth=2.4; ctx.globalAlpha=0.75;
    for(var n=-5;n<=5;n++){ ctx.beginPath(); ctx.moveTo(n*17,30);
      ctx.quadraticCurveTo(n*19+bend*0.4,86,n*24+bend*1.7,168); ctx.stroke(); }
    ctx.globalAlpha=1;
  }
  function wing(y,w,chord,colour){
    ctx.fillStyle=colour; ctx.strokeStyle='rgba(40,26,16,0.55)'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(-w/2,y); ctx.quadraticCurveTo(-w/2-6,y+chord*0.5,-w/2+16,y+chord);
    ctx.lineTo(w/2-16,y+chord); ctx.quadraticCurveTo(w/2+6,y+chord*0.5,w/2,y);
    ctx.quadraticCurveTo(0,y-chord*0.42,-w/2,y); ctx.closePath(); ctx.fill(); ctx.stroke();
    /* rib shading */
    ctx.strokeStyle='rgba(0,0,0,0.16)'; ctx.lineWidth=1.4;
    for(var x=-w/2+26;x<w/2-14;x+=26){ ctx.beginPath();
      ctx.moveTo(x,y+2); ctx.lineTo(x,y+chord-2); ctx.stroke(); }
    /* roundels */
    [-w*0.36,w*0.36].forEach(function(rx){
      ctx.fillStyle=trim; ctx.beginPath(); ctx.arc(rx,y+chord*0.48,13,0,6.283); ctx.fill();
      ctx.fillStyle=paint; ctx.beginPath(); ctx.arc(rx,y+chord*0.48,7.5,0,6.283); ctx.fill(); });
  }
  /* tail feathers closest to the chase camera: wide tailplane + fin */
  ctx.fillStyle=paint; ctx.strokeStyle='rgba(40,26,16,0.55)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(-96,84); ctx.quadraticCurveTo(0,70,96,84);
  ctx.quadraticCurveTo(88,104,60,106); ctx.lineTo(-60,106);
  ctx.quadraticCurveTo(-88,104,-96,84); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle=trim; ctx.fillRect(-96,88,192,5);
  ctx.fillStyle=paint; ctx.beginPath();
  ctx.moveTo(-7,106); ctx.quadraticCurveTo(-9,58,0,40);
  ctx.quadraticCurveTo(11,58,9,106); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle=trim; ctx.fillRect(-3,52,6,48);
  /* lower wing, fuselage, upper wing */
  wing(26,330,30,paint);
  var fg=ctx.createLinearGradient(-34,0,34,0);
  fg.addColorStop(0,'#00000033'); fg.addColorStop(0.28,paint);
  fg.addColorStop(0.52,trim); fg.addColorStop(0.75,paint); fg.addColorStop(1,'#00000040');
  ctx.fillStyle=fg; ctx.beginPath();
  ctx.moveTo(-30,64); ctx.quadraticCurveTo(-36,-6,-20,-44);
  ctx.quadraticCurveTo(0,-58,20,-44); ctx.quadraticCurveTo(36,-6,30,64);
  ctx.quadraticCurveTo(0,76,-30,64); ctx.closePath(); ctx.fill();
  /* hopper + canopy + pilot head */
  ctx.fillStyle='#8a6a42'; ctx.beginPath(); ctx.ellipse(0,34,21,17,0,0,6.283); ctx.fill();
  ctx.fillStyle='rgba(180,220,235,0.9)'; ctx.beginPath();
  ctx.ellipse(0,-6,17,23,0,0,6.283); ctx.fill();
  ctx.fillStyle='#e8b48c'; ctx.beginPath(); ctx.arc(0,-12,9.5,0,6.283); ctx.fill();
  ctx.fillStyle='#5a3a22'; ctx.beginPath(); ctx.arc(0,-16,10,3.4,6.0); ctx.fill();
  ctx.fillStyle='#2e2a26'; ctx.fillRect(-10,-15,20,4.5);        /* goggles strap */
  ctx.fillStyle='#cfe8f2'; ctx.fillRect(-8,-14.4,6.5,3.4); ctx.fillRect(1.5,-14.4,6.5,3.4);
  ctx.strokeStyle='rgba(255,255,255,0.75)'; ctx.lineWidth=2.4;
  ctx.beginPath(); ctx.arc(-6,-10,10,3.6,4.6); ctx.stroke();
  /* struts + rigging */
  ctx.strokeStyle='#3a2c1c'; ctx.lineWidth=3.4;
  [-118,-52,52,118].forEach(function(x){ ctx.beginPath();
    ctx.moveTo(x*0.92,28); ctx.lineTo(x,-38); ctx.stroke(); });
  ctx.lineWidth=1.1; ctx.strokeStyle='rgba(30,24,18,0.65)';
  [-118,118].forEach(function(x){ ctx.beginPath();
    ctx.moveTo(x*0.92,28); ctx.lineTo(x*0.44,-38); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x,-38); ctx.lineTo(x*0.44,28); ctx.stroke(); });
  wing(-52,372,34,paint);
  /* radial cowl + prop disc (nose toward viewer-top in chase) */
  ctx.fillStyle='#2e2a26'; ctx.beginPath(); ctx.ellipse(0,-50,24,13,0,0,6.283); ctx.fill();
  ctx.fillStyle='#4a443c';
  for(var c=0;c<7;c++){ var a=c/7*6.283;
    ctx.beginPath(); ctx.arc(Math.cos(a)*15,-50+Math.sin(a)*7.5,4.6,0,6.283); ctx.fill(); }
  ctx.save(); ctx.translate(0,-56); ctx.rotate(t*38);
  ctx.fillStyle='rgba(46,36,26,0.30)';
  ctx.beginPath(); ctx.ellipse(0,0,86,10,0,0,6.283); ctx.fill();
  ctx.fillStyle='rgba(46,36,26,0.55)';
  ctx.beginPath(); ctx.ellipse(-52,0,34,5.5,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(52,0,34,5.5,0,0,6.283); ctx.fill();
  ctx.restore();
  ctx.fillStyle=trim; ctx.beginPath(); ctx.arc(0,-56,7,0,6.283); ctx.fill();
  /* landing gear + spray bar */
  ctx.strokeStyle='#2e2a26'; ctx.lineWidth=4.4;
  [-30,30].forEach(function(x){ ctx.beginPath(); ctx.moveTo(x*0.5,52);
    ctx.lineTo(x,86); ctx.stroke();
    ctx.fillStyle='#1e1c1a'; ctx.beginPath(); ctx.ellipse(x,92,11,15,0,0,6.283); ctx.fill();
    ctx.fillStyle=trim; ctx.beginPath(); ctx.arc(x,92,4.6,0,6.283); ctx.fill(); });
  ctx.strokeStyle='#6b5a42'; ctx.lineWidth=3.6;
  ctx.beginPath(); ctx.moveTo(-104,40); ctx.lineTo(104,40); ctx.stroke();
  ctx.fillStyle='#3a3428';
  for(var nz=-5;nz<=5;nz++) ctx.fillRect(nz*19-2,40,4,7);
  /* registration on the tail */
  ctx.fillStyle=trim; ctx.font='bold 13px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText('WREN-72',0,101);
  ctx.restore();
};
/* Exhaust puffs trailing the radial, drawn under the chase airframe. */
OD.drawExhaust = function(ctx, cx, cy, t, throttle){
  for(var i=0;i<7;i++){ var u=((t*1.7+i/7)%1);
    ctx.globalAlpha=0.16*(1-u); ctx.fillStyle='#e8e2d4';
    ctx.beginPath();
    ctx.ellipse(cx+Math.sin(i*2.4+t)*14,cy+40+u*110,10+u*30,7+u*15,0,0,6.283);
    ctx.fill(); }
  ctx.globalAlpha=1;
};
/* Side-profile biplane for hangar / title art. */
OD.drawBiplaneSide = function(ctx, x, y, s, plane, t){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  var paint=plane.paint, trim=plane.trim;
  ctx.fillStyle='rgba(0,0,0,0.25)'; ctx.beginPath();
  ctx.ellipse(0,74,190,15,0,0,6.283); ctx.fill();
  /* tail */
  ctx.fillStyle=paint; ctx.beginPath();
  ctx.moveTo(-168,-6); ctx.quadraticCurveTo(-196,-58,-172,-66);
  ctx.quadraticCurveTo(-142,-40,-138,-4); ctx.closePath(); ctx.fill();
  ctx.fillStyle=trim; ctx.fillRect(-176,-64,9,54);
  ctx.beginPath(); ctx.moveTo(-186,4); ctx.lineTo(-120,4); ctx.lineTo(-128,18); ctx.lineTo(-178,18);
  ctx.closePath(); ctx.fill();
  /* fuselage */
  var fg=ctx.createLinearGradient(0,-44,0,34);
  fg.addColorStop(0,trim); fg.addColorStop(0.35,paint); fg.addColorStop(1,'#00000038');
  ctx.fillStyle=fg; ctx.beginPath();
  ctx.moveTo(-172,2); ctx.quadraticCurveTo(-60,-30,60,-34);
  ctx.quadraticCurveTo(150,-32,168,-8); ctx.quadraticCurveTo(172,16,140,26);
  ctx.quadraticCurveTo(0,40,-120,26); ctx.quadraticCurveTo(-166,18,-172,2);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle=trim; ctx.fillRect(-120,-2,250,7);
  /* wings (staggered pair, side view) */
  ctx.fillStyle=paint; ctx.strokeStyle='rgba(40,26,16,0.5)'; ctx.lineWidth=2;
  [[58,-78,120,15],[44,16,112,14]].forEach(function(w){
    ctx.beginPath(); ctx.moveTo(w[0]-w[2]/2,w[1]);
    ctx.quadraticCurveTo(w[0],w[1]-w[3],w[0]+w[2]/2,w[1]);
    ctx.quadraticCurveTo(w[0],w[1]+w[3]*0.7,w[0]-w[2]/2,w[1]);
    ctx.closePath(); ctx.fill(); ctx.stroke(); });
  ctx.strokeStyle='#3a2c1c'; ctx.lineWidth=4;
  [[18,-70,8,12],[96,-70,86,12],[58,-66,52,14]].forEach(function(st){
    ctx.beginPath(); ctx.moveTo(st[0],st[1]); ctx.lineTo(st[2],st[3]); ctx.stroke(); });
  /* canopy + pilot */
  ctx.fillStyle='rgba(180,220,235,0.92)'; ctx.beginPath();
  ctx.ellipse(-6,-38,30,17,0,3.14,0); ctx.fill();
  ctx.fillStyle='#e8b48c'; ctx.beginPath(); ctx.arc(-8,-44,10,0,6.283); ctx.fill();
  ctx.fillStyle='#5a3a22'; ctx.beginPath(); ctx.arc(-8,-48,10.5,3.3,6.1); ctx.fill();
  /* hopper + spray bar */
  ctx.fillStyle='#8a6a42'; ctx.beginPath(); ctx.ellipse(66,4,26,19,0,0,6.283); ctx.fill();
  ctx.strokeStyle='#6b5a42'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(-30,34); ctx.lineTo(96,34); ctx.stroke();
  ctx.fillStyle='#3a3428'; for(var i=0;i<8;i++) ctx.fillRect(-24+i*16,34,4,8);
  /* radial cowl + prop */
  ctx.fillStyle='#2e2a26'; ctx.beginPath(); ctx.ellipse(162,-8,17,27,0,0,6.283); ctx.fill();
  ctx.save(); ctx.translate(182,-8); ctx.rotate((t||0)*30);
  ctx.fillStyle='rgba(46,36,26,0.35)'; ctx.beginPath();
  ctx.ellipse(0,0,7,74,0,0,6.283); ctx.fill(); ctx.restore();
  ctx.fillStyle=trim; ctx.beginPath(); ctx.arc(182,-8,7,0,6.283); ctx.fill();
  /* gear */
  ctx.strokeStyle='#2e2a26'; ctx.lineWidth=5;
  [[70,58],[118,58]].forEach(function(g){ ctx.beginPath();
    ctx.moveTo(g[0]-16,24); ctx.lineTo(g[0],g[1]); ctx.stroke();
    ctx.fillStyle='#1e1c1a'; ctx.beginPath(); ctx.arc(g[0],g[1]+8,16,0,6.283); ctx.fill();
    ctx.fillStyle=trim; ctx.beginPath(); ctx.arc(g[0],g[1]+8,6,0,6.283); ctx.fill(); });
  ctx.fillStyle=trim; ctx.font='bold 17px Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(plane.name.split(' ')[0].toUpperCase(),-58,-8);
  ctx.restore();
};
