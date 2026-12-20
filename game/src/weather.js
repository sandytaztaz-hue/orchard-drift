'use strict';
/* Crosswind, gusts, pest-front haze and bird flocks. The wind is the game:
   it bends the spray plume, so it is modelled, ribboned and forecast. */
OD.Weather = function(contract, seed){
  this.base = contract.wind;                 /* m/s across valley, + = toward +x */
  this.front = OD.PEST_FRONTS[contract.front];
  this.rand = OD.mulberry(seed||1234);
  this.t = 0; this.gust = 0; this.gustT = 4+this.rand()*5;
  this.birds = null; this.birdT = 14+this.rand()*16;
  this.event = null; this.eventT = 0;
};
OD.Weather.prototype.update = function(dt, plane){
  this.t += dt;
  /* slow wander + gust pulses scaled by the pest front */
  this.wander = Math.sin(this.t*0.11)*1.4 + Math.sin(this.t*0.031+2)*1.1;
  this.gustT -= dt;
  if(this.gustT<=0){ this.gust = (this.rand()*2-1)*3.4*this.front.gust;
    this.gustT = 5+this.rand()*7;
    if(Math.abs(this.gust)>2.2) this.raise('gust'); }
  this.gust *= Math.pow(0.45, dt);
  this.wind = this.base + this.wander + this.gust;
  /* bird flock crosses the valley ahead of the plane */
  this.birdT -= dt;
  if(this.birdT<=0 && !this.birds){
    this.birds = {x:-560, z:plane.z+520+this.rand()*300, alt:26+this.rand()*40,
                  vx:26+this.rand()*10, n:26, hit:false, threaded:false};
    this.raise('birds'); this.birdT = 26+this.rand()*24;
  }
  if(this.birds){ this.birds.x += this.birds.vx*dt;
    if(this.birds.x>620) this.birds=null; }
  if(this.eventT>0) this.eventT-=dt; else this.event=null;
};
OD.Weather.prototype.raise = function(id){
  for(var i=0;i<OD.EVENTS.length;i++) if(OD.EVENTS[i].id===id){
    this.event=OD.EVENTS[i]; this.eventT=4.5; }
};
/* How far sideways a droplet lands from the spray bar: fall time grows with
   altitude, so low passes drift less — the push-or-climb tradeoff. */
OD.driftOffset = function(wind, alt, mix, fx){
  var fall = Math.sqrt(Math.max(alt,1)/4.9);          /* seconds to ground */
  return wind * fall * 0.82 * (mix?mix.drift:1) * (fx?fx.drift:1);
};
OD.windLabel = function(w){
  var a=Math.abs(w), dir=w>=0?'→ east':'← west';
  var word=a<2?'calm':a<4.5?'light':a<7?'fresh':a<9.5?'strong':'howling';
  return word+' '+a.toFixed(1)+' m/s '+dir;
};
/* Upwind offset the pilot should hold, in metres, for the HUD hint. */
OD.aimOffset = function(wind, alt, mix, fx){
  return -OD.driftOffset(wind, alt, mix, fx);
};
OD.forecast = function(contract){
  var f=OD.PEST_FRONTS[contract.front];
  return f.name+' · wind '+OD.windLabel(contract.wind)+' · '+f.desc;
};
