'use strict';
/* WebAudio, all generated in code: radial engine putter, spray hiss, wind
   rush, radio squelch, landing thump, and a lazy valley waltz on plucked
   strings. Starts on first user gesture; M mutes. */
OD.Audio = { ctx:null, muted:false, master:null, engineOsc:null, engineGain:null,
             sprayGain:null, windGain:null, musicTimer:0, chord:0 };
OD.Audio.init = function(){
  if(OD.Audio.ctx) { if(OD.Audio.ctx.resume) OD.Audio.ctx.resume(); return; }
  var AC = window.AudioContext||window.webkitAudioContext; if(!AC) return;
  var ctx = OD.Audio.ctx = new AC();
  OD.Audio.master = ctx.createGain(); OD.Audio.master.gain.value = 0.5;
  OD.Audio.master.connect(ctx.destination);
  /* radial engine: low saw through a puttering amplitude LFO */
  var osc = ctx.createOscillator(); osc.type='sawtooth'; osc.frequency.value=55;
  var lp = ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=420;
  var g = ctx.createGain(); g.gain.value=0;
  var lfo = ctx.createOscillator(); lfo.frequency.value=13;
  var lfoG = ctx.createGain(); lfoG.gain.value=0.35;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  osc.connect(lp); lp.connect(g); g.connect(OD.Audio.master);
  osc.start(); lfo.start();
  OD.Audio.engineOsc=osc; OD.Audio.engineGain=g; OD.Audio.engineLfo=lfo;
  /* noise beds for spray hiss + wind */
  var buf = ctx.createBuffer(1, ctx.sampleRate*2, ctx.sampleRate);
  var d = buf.getChannelData(0);
  for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1;
  function bed(freq,type){ var src=ctx.createBufferSource(); src.buffer=buf; src.loop=true;
    var f=ctx.createBiquadFilter(); f.type=type; f.frequency.value=freq;
    var gn=ctx.createGain(); gn.gain.value=0;
    src.connect(f); f.connect(gn); gn.connect(OD.Audio.master); src.start(); return gn; }
  OD.Audio.sprayGain = bed(5200,'highpass');
  OD.Audio.windGain = bed(700,'bandpass');
};
OD.Audio.setFlight = function(throttle, speed, spraying){
  if(!OD.Audio.ctx) return; var t=OD.Audio.ctx.currentTime;
  OD.Audio.engineOsc.frequency.setTargetAtTime(42+throttle*58, t, 0.08);
  OD.Audio.engineLfo.frequency.setTargetAtTime(9+throttle*15, t, 0.08);
  OD.Audio.engineGain.gain.setTargetAtTime(OD.Audio.muted?0:0.05+throttle*0.11, t, 0.1);
  OD.Audio.sprayGain.gain.setTargetAtTime(spraying&&!OD.Audio.muted?0.055:0, t, 0.06);
  OD.Audio.windGain.gain.setTargetAtTime(OD.Audio.muted?0:OD.clamp(speed/900,0,0.07), t, 0.15);
};
OD.Audio.blip = function(freq,dur,type,vol){
  if(!OD.Audio.ctx||OD.Audio.muted) return; var ctx=OD.Audio.ctx;
  var o=ctx.createOscillator(), g=ctx.createGain();
  o.type=type||'sine'; o.frequency.value=freq;
  g.gain.setValueAtTime(vol||0.12,ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+(dur||0.15));
  o.connect(g); g.connect(OD.Audio.master); o.start(); o.stop(ctx.currentTime+(dur||0.15)+0.02);
};
OD.Audio.squelch = function(){ OD.Audio.blip(1450,0.05,'square',0.03);
  setTimeout(function(){ OD.Audio.blip(950,0.04,'square',0.025); },55); };
OD.Audio.thump = function(hard){ OD.Audio.blip(hard?58:74, hard?0.4:0.25,'sine',hard?0.4:0.22); };
OD.Audio.sprayClick = function(on){ OD.Audio.blip(on?980:620,0.06,'square',0.05); };
OD.Audio.gearClunk = function(){ OD.Audio.blip(120,0.18,'sine',0.2);
  setTimeout(function(){ OD.Audio.blip(90,0.22,'sine',0.16); },90); };
OD.Audio.chime = function(){ [660,880,990].forEach(function(f,i){
  setTimeout(function(){ OD.Audio.blip(f,0.35,'triangle',0.1); },i*110); }); };
/* Waltz: I–vi–IV–V plucks in G, one chord bar every 1.8 s on menus. */
OD.Audio.music = function(dt, active){
  if(!OD.Audio.ctx||OD.Audio.muted||!active) return;
  OD.Audio.musicTimer-=dt; if(OD.Audio.musicTimer>0) return;
  OD.Audio.musicTimer=0.6;
  var chords=[[196,247,294],[165,196,247],[131,165,196],[147,185,220]];
  var bar=Math.floor(OD.Audio.chord/3)%4, beat=OD.Audio.chord%3; OD.Audio.chord++;
  OD.Audio.blip(chords[bar][beat],0.55,'triangle',beat===0?0.09:0.055);
  if(beat===0) OD.Audio.blip(chords[bar][0]/2,1.4,'sine',0.07);
};
