'use strict';
/* The Wren Valley, drawn with 3D depth: terraced contour rows, a bending
   river with bridges, village roofs, poplar windbreaks, glasshouse glints,
   sunflower flats and the grass strip — all in late-afternoon light. */
OD.Terrain = function(contract){
  this.contract=contract;
  var rand=OD.mulberry(contract.id*7919+13), i;
  this.blocks=[];
  var crops=['#7fae3f','#a9bd4a','#5e8f4e','#c9a83c','#8fc7b8','#94b84e','#b07a3a','#6fa06a'];
  for(i=0;i<46;i++){
    var side=i%2?1:-1;
    this.blocks.push({x:side*(120+rand()*360), z:rand()*(contract.dist+900),
      w:130+rand()*190, d:260+rand()*420, c:crops[(rand()*crops.length)|0],
      terrace:rand()<0.55, rows:5+((rand()*6)|0)});
  }
  this.houses=[];
  for(i=0;i<54;i++){ var hs=i%3?1:-1;
    this.houses.push({x:hs*(430+rand()*120), z:rand()*(contract.dist+700),
      w:26+rand()*30, h:16+rand()*20, roof:['#8a4a34','#6b3a2e','#a85f3a','#54432e'][(rand()*4)|0]}); }
  this.glass=[];
  for(i=0;i<14;i++) this.glass.push({x:(i%2?1:-1)*(200+rand()*260),
    z:600+rand()*(contract.dist), w:70+rand()*70, d:150+rand()*160});
  this.poplars=[];
  contract.rows.forEach(function(r){ [-64,64].forEach(function(off){
    for(var z=r[2];z<r[3];z+=95) this.poplars.push({x:r[1]+off,z:z,h:15+((z*7)%5)});
  },this); },this);
  for(i=0;i<70;i++) this.poplars.push({x:(i%2?1:-1)*(90+rand()*440),
    z:rand()*(contract.dist+600), h:12+rand()*8});
  this.bridges=[1400,3000,4700].map(function(z){ return {z:z}; });
  this.trees=[];
  for(i=0;i<160;i++) this.trees.push({x:(rand()*2-1)*560, z:rand()*(contract.dist+800),
    r:7+rand()*10, c:['#4e7a3a','#5e8f4e','#7fae3f','#c9863c'][(rand()*4)|0]});
};
/* Camera projection shared by terrain, plume, birds and markers. */
OD.makeProjector = function(camX, camZ, camAlt, horizon){
  return function(wx,wz,alt){
    var dz=wz-camZ; if(dz<14||dz>3400) return null;
    var k=780/(dz+95);
    return {x:640+(wx-camX)*k, y:horizon+(camAlt-(alt||0))*k, k:k, dz:dz};
  };
};
OD.drawSky = function(ctx, t, front){
  var g=ctx.createLinearGradient(0,0,0,430);
  g.addColorStop(0,'#5d8fc0'); g.addColorStop(0.45,'#93b8d4');
  g.addColorStop(0.78,'#e8c98f'); g.addColorStop(1,'#f2d492');
  ctx.fillStyle=g; ctx.fillRect(0,0,1280,430);
  /* low sun, west */
  var sg=ctx.createRadialGradient(1060,238,8,1060,238,190);
  sg.addColorStop(0,'rgba(255,240,200,0.95)'); sg.addColorStop(0.25,'rgba(255,214,140,0.55)');
  sg.addColorStop(1,'rgba(255,214,140,0)');
  ctx.fillStyle=sg; ctx.fillRect(830,0,450,430);
  ctx.fillStyle='#fff3d0'; ctx.beginPath(); ctx.arc(1060,238,30,0,6.283); ctx.fill();
  /* clouds: stacked ellipses drifting */
  ctx.fillStyle='rgba(255,250,238,0.85)';
  for(var i=0;i<9;i++){ var cx=((i*211+t*(3+i))%1500)-110, cy=44+(i*37)%150, s=0.7+(i%4)*0.28;
    [[0,0,58,17],[-42,6,40,13],[44,7,44,14],[8,-13,36,14]].forEach(function(e){
      ctx.beginPath(); ctx.ellipse(cx+e[0]*s,cy+e[1]*s,e[2]*s,e[3]*s,0,0,6.283); ctx.fill(); }); }
  /* ridge silhouettes, two parallax layers */
  [[322,'#6d87a0',26,0.004],[352,'#55705c',34,0.007]].forEach(function(L){
    ctx.fillStyle=L[1]; ctx.beginPath(); ctx.moveTo(0,430);
    for(var x=0;x<=1280;x+=32){ var y=L[0]-Math.abs(Math.sin(x*L[3]+t*0.004))*L[2]
      -Math.sin(x*0.013+L[2])*9; ctx.lineTo(x,y); }
    ctx.lineTo(1280,430); ctx.closePath(); ctx.fill(); });
  if(front&&front.haze>0){ ctx.fillStyle='rgba(196,170,96,'+(front.haze*0.55)+')';
    ctx.fillRect(0,240,1280,190); }
};
/* Contour shading helper: darker on the lee side of each terrace step. */
OD.terraceShade = function(hex, step){
  var n=parseInt(hex.slice(1),16), f=1-step*0.045;
  var r=Math.min(255,((n>>16)&255)*f), g=Math.min(255,((n>>8)&255)*f),
      b=Math.min(255,(n&255)*f);
  return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';
};
function quad(ctx,a,b,c,d,fill){ if(!a||!b||!c||!d) return;
  ctx.fillStyle=fill; ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y);
  ctx.lineTo(c.x,c.y); ctx.lineTo(d.x,d.y); ctx.closePath(); ctx.fill(); }
OD.Terrain.prototype.draw = function(ctx, f, project, mix){
  var horizon=318;
  /* valley floor base */
  var g=ctx.createLinearGradient(0,horizon,0,720);
  g.addColorStop(0,'#8aa854'); g.addColorStop(0.5,'#6f9448'); g.addColorStop(1,'#527a38');
  ctx.fillStyle=g; ctx.fillRect(0,horizon,1280,720-horizon);
  var items=[], self=this;
  this.blocks.forEach(function(b){ items.push({z:b.z+b.d,fn:function(){
    var a=project(b.x-b.w/2,b.z+b.d,0),bb=project(b.x+b.w/2,b.z+b.d,0),
        c=project(b.x+b.w/2,b.z,0),d=project(b.x-b.w/2,b.z,0);
    quad(ctx,a,bb,c,d,b.c);
    if(a&&c){ ctx.strokeStyle='rgba(46,66,30,0.4)'; ctx.lineWidth=Math.max(1,2.2*c.k);
      for(var i=1;i<b.rows;i++){ var zz=b.z+b.d*i/b.rows;
        var p1=project(b.x-b.w/2,zz,b.terrace?i*1.1:0),p2=project(b.x+b.w/2,zz,b.terrace?i*1.1:0);
        if(p1&&p2){ ctx.beginPath(); ctx.moveTo(p1.x,p1.y); ctx.lineTo(p2.x,p2.y); ctx.stroke(); } }
      /* tree dots in rows */
      ctx.fillStyle='rgba(38,66,28,0.75)';
      for(var j=0;j<14;j++){ var tx=b.x-b.w/2+((j*67)%Math.max(b.w-8,9)),
          tz=b.z+((j*131)%Math.max(b.d-8,9)), tp=project(tx,tz,3);
        if(tp){ ctx.beginPath(); ctx.arc(tp.x,tp.y,Math.max(1.2,5*tp.k),0,6.283); ctx.fill(); } }
    } }}); });
  /* river ribbon */
  items.push({z:f.z+3000,fn:function(){
    for(var dz=2900;dz>40;dz-=130){ var z1=f.z+dz,z2=f.z+dz-130;
      quad(ctx,project(OD.riverX(z1)-46,z1,0),project(OD.riverX(z1)+46,z1,0),
           project(OD.riverX(z2)+46,z2,0),project(OD.riverX(z2)-46,z2,0),
           dz%260<130?'#4a86b8':'#558fc0'); }
    ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2;
    for(var dz2=2600;dz2>120;dz2-=260){ var zz=f.z+dz2;
      var p=project(OD.riverX(zz)-14,zz,0.4),q=project(OD.riverX(zz-150)+10,zz-150,0.4);
      if(p&&q){ ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } }
  }});
  this.bridges.forEach(function(br){ items.push({z:br.z,fn:function(){
    var cx=OD.riverX(br.z);
    quad(ctx,project(cx-95,br.z+16,7),project(cx+95,br.z+16,7),
         project(cx+95,br.z-16,7),project(cx-95,br.z-16,7),'#8a7a62');
    var a=project(cx-95,br.z,7),b=project(cx+95,br.z,7);
    if(a&&b){ ctx.strokeStyle='#5d4c36'; ctx.lineWidth=Math.max(1.5,4*a.k);
      ctx.beginPath(); ctx.moveTo(a.x,a.y-8*a.k); ctx.lineTo(b.x,b.y-8*b.k); ctx.stroke(); }
  }}); });
  this.glass.forEach(function(gl){ items.push({z:gl.z+gl.d,fn:function(){
    quad(ctx,project(gl.x-gl.w/2,gl.z+gl.d,9),project(gl.x+gl.w/2,gl.z+gl.d,9),
         project(gl.x+gl.w/2,gl.z,9),project(gl.x-gl.w/2,gl.z,9),'rgba(168,216,224,0.92)');
    var p=project(gl.x-gl.w/4,gl.z+gl.d*0.6,10);
    if(p){ ctx.fillStyle='rgba(255,255,255,0.85)';
      ctx.beginPath(); ctx.ellipse(p.x,p.y,16*p.k,4*p.k,-0.4,0,6.283); ctx.fill(); }
  }}); });
  /* spray rows: target outline + painted coverage wash */
  f.rows.forEach(function(r,ri){ items.push({z:r.z1,fn:function(){
    quad(ctx,project(r.x-19,r.z1,0.3),project(r.x+19,r.z1,0.3),
         project(r.x+19,r.z0,0.3),project(r.x-19,r.z0,0.3),'rgba(255,244,200,0.30)');
    var paintedZ=r.z0+(r.z1-r.z0)*Math.min(r.cover/100,1);
    quad(ctx,project(r.x-17,paintedZ,0.6),project(r.x+17,paintedZ,0.6),
         project(r.x+17,r.z0,0.6),project(r.x-17,r.z0,0.6),
         mix?mix.colour:'rgba(63,167,201,0.55)');
    ctx.globalAlpha=1;
    var mid=project(r.x,Math.max(r.z0+120,f.z+420),2);
    if(mid&&mid.dz>380&&mid.dz<1600){ ctx.fillStyle='rgba(30,36,22,0.82)';
      ctx.font='bold '+Math.min(17,Math.max(11,13*mid.k))+'px Georgia,serif';
      ctx.textAlign='center'; ctx.fillText(r.name+'  '+Math.round(r.cover)+'%',mid.x,mid.y-8-ri*19); }
  }}); });
  /* grass strip + threshold markers + windsock at contract end */
  var stripZ=self.contract.dist;
  items.push({z:stripZ+260,fn:function(){
    quad(ctx,project(-26,stripZ+260,0.2),project(26,stripZ+260,0.2),
         project(26,stripZ-420,0.2),project(-26,stripZ-420,0.2),'#c9bd8a');
    for(var i=0;i<9;i++){ var zz=stripZ-380+i*78;
      quad(ctx,project(-3,zz+34,0.4),project(3,zz+34,0.4),
           project(3,zz,0.4),project(-3,zz,0.4),'#f4efdc'); }
    var ws=project(44,stripZ-300,0);
    if(ws){ var h=64*ws.k; ctx.strokeStyle='#3a3428'; ctx.lineWidth=Math.max(1.5,3*ws.k);
      ctx.beginPath(); ctx.moveTo(ws.x,ws.y); ctx.lineTo(ws.x,ws.y-h); ctx.stroke();
      var dir=f.windDir||1;
      ctx.fillStyle='#e86a2e'; ctx.beginPath();
      ctx.moveTo(ws.x,ws.y-h); ctx.lineTo(ws.x+dir*46*ws.k,ws.y-h+7*ws.k);
      ctx.lineTo(ws.x,ws.y-h+15*ws.k); ctx.closePath(); ctx.fill();
      ctx.fillStyle='#f4efdc'; ctx.beginPath();
      ctx.moveTo(ws.x+dir*15*ws.k,ws.y-h+2.4*ws.k); ctx.lineTo(ws.x+dir*28*ws.k,ws.y-h+4.6*ws.k);
      ctx.lineTo(ws.x+dir*28*ws.k,ws.y-h+11*ws.k); ctx.lineTo(ws.x+dir*15*ws.k,ws.y-h+12.4*ws.k);
      ctx.closePath(); ctx.fill(); }
    /* target ring over the strip threshold */
    var ring=project(0,stripZ-360,26);
    if(ring){ ctx.strokeStyle='rgba(255,214,90,0.95)'; ctx.lineWidth=Math.max(2,5*ring.k);
      ctx.beginPath(); ctx.ellipse(ring.x,ring.y,86*ring.k,30*ring.k,0,0,6.283); ctx.stroke(); }
  }});
  this.houses.forEach(function(h){ items.push({z:h.z,fn:function(){
    var b=project(h.x,h.z,0), t=project(h.x,h.z,h.h); if(!b||!t) return;
    var w=h.w*b.k;
    ctx.fillStyle='#e4d8bc'; ctx.fillRect(b.x-w/2,t.y,w,b.y-t.y);
    ctx.fillStyle=h.roof; ctx.beginPath();
    ctx.moveTo(b.x-w*0.62,t.y); ctx.lineTo(b.x,t.y-h.h*0.55*b.k);
    ctx.lineTo(b.x+w*0.62,t.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(255,214,120,0.9)';
    ctx.fillRect(b.x-w*0.28,t.y+(b.y-t.y)*0.4,Math.max(1.5,w*0.16),Math.max(1.5,w*0.2));
  }}); });
  this.trees.forEach(function(tr){ items.push({z:tr.z,fn:function(){
    var b=project(tr.x,tr.z,0),t=project(tr.x,tr.z,tr.r*1.5); if(!b||!t) return;
    ctx.strokeStyle='#4a3a26'; ctx.lineWidth=Math.max(1,2.4*b.k);
    ctx.beginPath(); ctx.moveTo(b.x,b.y); ctx.lineTo(t.x,t.y); ctx.stroke();
    var rr=Math.min(30,Math.max(1.6,tr.r*b.k));
    ctx.fillStyle=tr.c; ctx.beginPath();
    ctx.arc(t.x,t.y,rr,0,6.283); ctx.fill();
    ctx.fillStyle='rgba(255,230,160,0.35)'; ctx.beginPath();
    ctx.arc(t.x-rr*0.35,t.y-rr*0.35,Math.max(1,rr*0.55),0,6.283); ctx.fill();
  }}); });
  this.poplars.forEach(function(po){ items.push({z:po.z,fn:function(){
    var b=project(po.x,po.z,0),t=project(po.x,po.z,po.h); if(!b||!t) return;
    var w=Math.max(2,7*b.k);
    ctx.fillStyle='#33582e'; ctx.beginPath();
    ctx.moveTo(b.x-w/2,b.y); ctx.quadraticCurveTo(b.x-w,t.y+(b.y-t.y)*0.4,t.x,t.y);
    ctx.quadraticCurveTo(b.x+w,t.y+(b.y-t.y)*0.4,b.x+w/2,b.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle='rgba(190,220,140,0.4)'; ctx.beginPath();
    ctx.ellipse(t.x-w*0.18,t.y+(b.y-t.y)*0.35,w*0.22,(b.y-t.y)*0.3,0,0,6.283); ctx.fill();
  }}); });
  items.sort(function(a,b){ return b.z-a.z; });
  items.forEach(function(it){ it.fn(); });
  /* place name labels on the horizon line */
  ctx.font='italic 13px Georgia,serif'; ctx.textAlign='center';
  OD.PLACES.forEach(function(pl){ var p=project(pl.x,pl.z,6);
    if(p&&p.dz>500&&p.dz<2600){ ctx.fillStyle='rgba(40,44,30,0.75)';
      ctx.fillText(pl.name,p.x,p.y-14); } });
};
