'use strict';
/* Spray plume particles (the bending ribbon), spore motes, dust on landing,
   and starling flocks. Particles live in world space and project with the
   terrain, so the plume visibly shears sideways in a crosswind. */
OD.Particles = function(){ this.list=[]; this.motes=[]; };
OD.Particles.prototype.spray = function(f, wind, mix, dt){
  /* Droplets are born at the bar and shear downwind as they fall, so the
     visible cloud lands on the aim point — drift made visible. */
  var n=Math.round(90*dt)+1;
  for(var i=0;i<n;i++){
    var side=(Math.random()*2-1)*13, ahead=26+Math.random()*130;
    var u=ahead/170;
    this.list.push({x:f.x+side+(f.aimX-f.x)*u, z:f.z+ahead,
      alt:Math.max(f.alt*(1-u*0.85),1),
      vx:wind*0.4+(Math.random()*2-1)*1.4, vz:f.speed*0.25, vy:-2.5-Math.random()*2.5,
      life:0, max:1.4+Math.random()*1.0, size:2.2+Math.random()*3.6, colour:mix.colour});
  }
  if(this.list.length>1400) this.list.splice(0,this.list.length-1400);
};
OD.Particles.prototype.burst = function(x,z,alt,colour,n,spread){
  for(var i=0;i<(n||40);i++) this.list.push({x:x+(Math.random()*2-1)*spread,
    z:z+(Math.random()*2-1)*spread, alt:alt+Math.random()*4,
    vx:(Math.random()*2-1)*7, vz:(Math.random()*2-1)*7, vy:Math.random()*5,
    life:0,max:1+Math.random(),size:2+Math.random()*4,colour:colour});
};
OD.Particles.prototype.clear = function(){ this.list.length=0; };
OD.Particles.prototype.update = function(dt, wind){
  for(var i=this.list.length-1;i>=0;i--){ var p=this.list[i];
    p.life+=dt; p.x+=(p.vx+wind*0.35)*dt; p.z+=p.vz*dt;
    p.alt=Math.max(0.4,p.alt+p.vy*dt); p.vy-=dt*1.2;
    if(p.life>p.max) this.list.splice(i,1);
  }
};
OD.Particles.prototype.draw = function(ctx, project){
  for(var i=0;i<this.list.length;i++){ var p=this.list[i];
    var s=project(p.x,p.z,p.alt); if(!s) continue;
    var a=0.5*(1-p.life/p.max);
    ctx.globalAlpha=a; ctx.fillStyle=p.colour;
    ctx.beginPath(); ctx.arc(s.x,s.y,Math.max(1,p.size*s.k),0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
};
/* Ambient spore motes drifting across the frame on pest-front days. */
OD.drawSpores = function(ctx, t, strength){
  if(strength<=0) return;
  ctx.fillStyle='rgba(190,170,90,0.5)';
  for(var i=0;i<70*strength;i++){
    var x=((i*173+t*(14+i%9))%1340)-30, y=90+((i*97)%430)+Math.sin(t+i)*9;
    ctx.globalAlpha=0.12+0.2*((i%5)/5);
    ctx.beginPath(); ctx.arc(x,y,1.6+(i%3),0,6.283); ctx.fill();
  }
  ctx.globalAlpha=1;
};
OD.drawBirds = function(ctx, birds, project, t){
  if(!birds) return;
  ctx.strokeStyle='rgba(30,28,36,0.9)'; ctx.lineWidth=2; ctx.lineCap='round';
  for(var i=0;i<birds.n;i++){
    var off=((i*37)%120)-60, back=((i*53)%90);
    var s=project(birds.x+off, birds.z-back, birds.alt+Math.sin(i*2.1)*5);
    if(!s) continue;
    var w=Math.max(3,10*s.k), flap=Math.sin(t*11+i*1.7)*w*0.55;
    ctx.beginPath();
    ctx.moveTo(s.x-w,s.y-flap); ctx.quadraticCurveTo(s.x-w*0.4,s.y+2,s.x,s.y);
    ctx.quadraticCurveTo(s.x+w*0.4,s.y+2,s.x+w,s.y-flap); ctx.stroke();
  }
};
