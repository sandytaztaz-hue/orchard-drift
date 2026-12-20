'use strict';
/* Biplane flight model: pitch/roll/throttle, stall, ground effect, spray
   deposition with drift compensation, poplar strikes and graded landings. */
OD.Flight = function(career, contract, plan){
  var p = OD.planeOf(career), fx = OD.refitFx(career);
  this.plane=p; this.fx=fx; this.contract=contract;
  this.x=0; this.z=0; this.alt=64; this.heading=0;      /* 0 = up-valley */
  this.speed=38; this.throttle=0.72; this.pitch=0; this.roll=0; this.vy=0;
  this.fuel=plan.fuel; this.chem=plan.chem; this.mix=plan.mix;
  this.spraying=false; this.sprayHeld=false; this.time=0;
  this.rows=contract.rows.map(function(r){ return {name:r[0],x:r[1],z0:r[2],z1:r[3],cover:0,painted:0}; });
  this.oversprayRiver=0; this.oversprayVillage=0; this.wasted=0; this.deposited=0;
  this.minAlt=999; this.maxAlt=0; this.lowRowTime=0; this.stallWarn=false;
  this.damage={wingL:0,wingR:0,tail:0,canopy:0,gear:0,hopper:0};
  this.landed=null; this.crashed=false; this.plumeX=0; this.aimX=0;
};
/* Nearest row still needing paint, for the HUD guidance arrow. */
OD.Flight.prototype.nextRow = function(){
  var best=null;
  this.rows.forEach(function(r){ if(r.cover<85&&(!best||r.z1<best.z1)) best=r; });
  return best;
};
OD.Flight.prototype.coverage = function(){
  var s=0; this.rows.forEach(function(r){ s+=r.cover; });
  return s/Math.max(this.rows.length,1);
};
OD.Flight.prototype.step = function(dt, inp, weather){
  if(this.landed||this.crashed) return;
  this.time+=dt;
  var p=this.plane, fx=this.fx;
  if(inp.throttleUp) this.throttle=OD.clamp(this.throttle+dt*0.55,0,1);
  if(inp.throttleDown) this.throttle=OD.clamp(this.throttle-dt*0.7,0,1);
  var pitchIn=(inp.pitchUp?1:0)-(inp.pitchDown?1:0);
  var rollIn=(inp.rollRight?1:0)-(inp.rollLeft?1:0);
  if(inp.mouseSteer){ pitchIn+=inp.mouseSteer.y; rollIn+=inp.mouseSteer.x; }
  this.pitch=OD.lerp(this.pitch, OD.clamp(pitchIn,-1,1)*0.42, dt*3.2);
  this.roll=OD.lerp(this.roll, OD.clamp(rollIn,-1,1)*0.8, dt*5.2);
  /* speed: thrust vs drag vs climb; stall drops the nose */
  var top=p.top+fx.top, stall=p.stall;
  var accel=(this.throttle*top-this.speed)*0.16 - Math.sin(this.pitch)*9.5;
  this.speed=OD.clamp(this.speed+accel*dt, 8, top+14);
  this.stallWarn=this.speed<stall+3;
  var lift=OD.clamp((this.speed-stall)/10,0,1.15);
  var climb=(p.climb+fx.climb)*Math.sin(this.pitch)*2.1*lift;
  if(this.speed<stall) climb-= (stall-this.speed)*0.55;      /* mush */
  if(this.alt<9) climb+= (9-this.alt)*0.22;                   /* ground effect */
  this.vy=OD.lerp(this.vy, climb, dt*2.4);
  this.alt+=this.vy*dt;
  this.heading+=Math.sin(this.roll)*(p.turn+fx.turn)*0.36*dt*(30/Math.max(this.speed,16));
  if(!rollIn) this.heading=OD.lerp(this.heading,0,dt*0.35);   /* weathercock */
  this.heading=OD.clamp(this.heading,-1.05,1.05);
  var vx=Math.sin(this.heading)*this.speed + weather.wind*0.16;
  var vz=Math.cos(this.heading)*this.speed;
  this.x+=vx*dt; this.z+=vz*dt;
  this.x=OD.clamp(this.x,-620,620);
  this.fuel=Math.max(0,this.fuel-dt*(0.16+this.throttle*0.5));
  if(this.fuel<=0){ this.throttle=0; }
  this.minAlt=Math.min(this.minAlt,this.alt); this.maxAlt=Math.max(this.maxAlt,this.alt);
  /* spray deposition: plume lands driftOffset downwind of the bar */
  this.spraying=this.sprayHeld && this.chem>0 && this.alt>2;
  this.aimX=this.x+OD.driftOffset(weather.wind,this.alt,this.mix,fx);
  this.plumeX=this.aimX;
  if(this.spraying){
    var use=dt*1.9; this.chem=Math.max(0,this.chem-use);
    var swath=23*(fx.swath||1), hit=false, self=this;
    var heightFactor=OD.clamp(1.25-this.alt/95,0.18,1.15);
    this.rows.forEach(function(r){
      if(self.z>=r.z0&&self.z<=r.z1&&Math.abs(self.aimX-r.x)<swath){
        var gain=dt*7.2*self.mix.potency*heightFactor*(1-r.cover/130);
        r.cover=Math.min(100,r.cover+gain); r.painted+=use; hit=true;
        if(self.alt<12) self.lowRowTime+=dt;
      }
    });
    this.deposited+=use;
    if(!hit){
      this.wasted+=use;
      if(Math.abs(this.aimX-OD.riverX(this.z))<52) this.oversprayRiver+=use;
      else if(Math.abs(this.aimX)>430) this.oversprayVillage+=use;
    }
  }
  /* poplar windbreaks flank the rows: low + close = strike */
  if(this.alt<15){
    var self2=this;
    this.rows.forEach(function(r){
      [-64,64].forEach(function(off){
        if(self2.z>r.z0&&self2.z<r.z1&&Math.abs(self2.x-(r.x+off))<7&&self2.alt<13){
          var side=off<0?'wingL':'wingR';
          if(self2.damage[side]<100){ self2.damage[side]=Math.min(100,self2.damage[side]+dt*46*(fx.tough||1));
            self2.poplarHit=side; }
        }
      });
    });
  }
  /* touchdown */
  if(this.alt<=0){
    this.alt=0;
    var onStrip=Math.abs(this.x)<OD.VALLEY.stripHalf &&
      (this.z>this.contract.dist-420&&this.z<this.contract.dist+260||this.z<320);
    var sink=-this.vy, grade, label;
    if(!onStrip){ this.crashed=true; grade='X'; label='Forced landing in the orchard'; }
    else if(this.speed>46||sink>7||Math.abs(this.roll)>0.55){ grade='D'; label='Thump & bounce — Petra winces'; }
    else if(this.speed>38||sink>4.5){ grade='C'; label='Firm arrival, chalk dust everywhere'; }
    else if(this.speed>31||sink>2.6){ grade='B'; label='Tidy grass landing'; }
    else { grade='A'; label='Butter. The schoolchildren applaud'; }
    if(grade==='D'&&!fx.gear) this.damage.gear=Math.min(100,this.damage.gear+34);
    if(this.crashed){ this.damage.wingL=Math.min(100,this.damage.wingL+55);
      this.damage.gear=100; this.damage.hopper=Math.min(100,this.damage.hopper+40); }
    this.landed={grade:grade,label:label,onStrip:onStrip,speed:this.speed,sink:sink};
  }
  if(this.z>this.contract.dist+900&&!this.landed){
    this.landed={grade:'C',label:'Flew past the strip — landed at the next farm',onStrip:false,speed:this.speed,sink:0};
  }
};
