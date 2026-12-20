'use strict';
/* Career state + 3 save slots (localStorage), the flight recorder log, and
   small shared helpers every module leans on. */
OD.clamp = function(v,a,b){ return v<a?a:(v>b?b:v); };
OD.lerp = function(a,b,t){ return a+(b-a)*t; };
OD.fmt = function(n){ return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,','); };
OD.pad2 = function(n){ return (n<10?'0':'')+n; };
OD.mulberry = function(seed){ var a=seed>>>0; return function(){ a|=0; a=a+0x6D2B79F5|0;
  var t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296; }; };
OD.newCareer = function(name){
  return { name:name||'Pilot', contract:1, credits:650, plane:'wren', ownedPlanes:['wren'],
    refits:[], feats:[], mixesUsed:[], boardTops:0, log:[], legs:[], mood:{dispatch:2,agro:2,mech:3,elder:2,rival:1},
    damage:{wingL:0,wingR:0,tail:0,canopy:0,gear:0,hopper:0}, blight:18, wins:0, flown:0, bestCover:0 };
};
OD.SAVE_KEY = 'orchard-drift-saves-v1';
OD.loadSlots = function(){
  try{ var raw = localStorage.getItem(OD.SAVE_KEY); if(raw){ var s=JSON.parse(raw);
    if(Array.isArray(s)&&s.length===3) return s; } }catch(e){}
  return [null,null,null];
};
OD.saveSlots = function(slots){ try{ localStorage.setItem(OD.SAVE_KEY, JSON.stringify(slots)); }catch(e){} };
OD.slotSummary = function(c){
  if(!c) return 'Empty slot — new career';
  return c.name+' · contract '+Math.min(c.contract,12)+'/12 · '+OD.fmt(c.credits)+' cr · blight '+Math.round(c.blight)+'%';
};
/* Flight recorder: a ring of samples (t, alt, speed, cover, spray) drawn as
   the replay strip on the results screen and graded by the inspector. */
OD.Recorder = function(){ this.samples=[]; this.events=[]; };
OD.Recorder.prototype.sample = function(t,alt,spd,cover,spraying){
  if(this.samples.length && t-this.samples[this.samples.length-1].t<0.4) return;
  this.samples.push({t:t,alt:alt,spd:spd,cover:cover,spray:!!spraying});
  if(this.samples.length>900) this.samples.shift();
};
OD.Recorder.prototype.note = function(t,label){ this.events.push({t:t,label:label}); };
OD.planeOf = function(career){ for(var i=0;i<OD.BIPLANES.length;i++)
  if(OD.BIPLANES[i].id===career.plane) return OD.BIPLANES[i]; return OD.BIPLANES[0]; };
OD.refitFx = function(career){
  var fx={drift:1,swath:1,hopper:0,tank:0,climb:0,top:0,turn:0,tough:1};
  career.refits.forEach(function(id){ OD.REFITS.forEach(function(r){
    if(r.id!==id) return; Object.keys(r.fx).forEach(function(k){
      if(k==='drift'||k==='swath'||k==='tough') fx[k]*=r.fx[k];
      else if(typeof r.fx[k]==='number') fx[k]=(fx[k]||0)+r.fx[k]; else fx[k]=r.fx[k]; }); }); });
  return fx;
};
OD.hasRefit = function(career,id){ return career.refits.indexOf(id)>=0; };
OD.careerAverage = function(career){
  var done=career.legs.filter(function(v){ return v!=null; });
  return done.length?done.reduce(function(a,b){ return a+b; },0)/done.length:0;
};
OD.totalDamage = function(damage){
  return Object.keys(damage).reduce(function(a,k){ return a+damage[k]; },0);
};
