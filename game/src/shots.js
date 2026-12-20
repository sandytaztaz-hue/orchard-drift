'use strict';
/* Harmless debug hooks: ?shot=cover|cockpit|hangar|results|title|briefing
   jumps to a representative mid-game state (used for the entry screenshots
   and smoke tests). No effect without the query parameter. */
OD.applyShot = function(G, shot){
  if(!shot) return false;
  var career=OD.newCareer('Wren Valley Pilot');
  career.contract=5; career.credits=1840; career.plane='kestrel';
  career.ownedPlanes=['wren','kestrel'];
  career.refits=['nozzle-fine','nozzle-wide','flow-meter','radial-tune','wing-spar','radio','windsock'];
  career.feats=['first-row','upwind','ribbon','river-clean','butter'];
  career.legs=[88,76,91,83];
  career.damage={wingL:18,wingR:6,tail:0,canopy:0,gear:22,hopper:0};
  career.blight=24; career.boardTops=1; career.flown=4; career.bestCover=91;
  career.log=['Contract 4 Toll Bridge — 83% coverage, grade B'];
  G.career=career; G.contract=OD.CONTRACTS[4];
  G.plan={mixIdx:0,chem:110,fuel:96};
  if(shot==='title'){ G.screen='title'; G.slots=[career,null,null]; return true; }
  if(shot==='briefing'){ G.screen='briefing';
    G.radio={who:'agro',text:OD.radioLine('agro','start',{place:G.contract.place,name:'Pilot'})};
    return true; }
  if(shot==='hangar'){ G.screen='hangar';
    G.hangarLine='Petra: seven refits fitted, gear leg straightened. '+
      'The drift-comp sight is worth every credit in a crosswind, love.';
    return true; }
  /* flight-based shots share a live sortie over the glasshouse rows */
  G.startFlight(true);
  var f=G.flight;
  f.rows[0].cover=92; f.rows[1].cover=64; f.rows[2].cover=18;
  f.chem=74; f.fuel=71; f.time=96;
  G.rivalScore=71;
  if(shot==='cover'){
    f.x=-196; f.z=2050; f.alt=34; f.speed=41; f.heading=0.06; f.roll=0.18;
    f.sprayHeld=true; f.spraying=true; G.camera='chase';
    G.weather.wind=6.4; G.weather.base=6.4;
    f.aimX=f.x+OD.driftOffset(6.4,f.alt,G.plan.mix,G.flight.fx);
    for(var i=0;i<90;i++){ G.particles.spray(f,6.4,G.plan.mix,0.5);
      G.particles.update(0.04,6.4); }
    G.radio={who:'dispatch',text:'Tower: plume bending east, rows drinking it in — '+
      'hold that upwind offset, Pilot!'};
    G.screen='flight'; return true;
  }
  if(shot==='cockpit'){
    f.x=18; f.z=G.contract.dist-760; f.alt=46; f.speed=34; f.heading=-0.03;
    f.roll=-0.08; f.pitch=-0.06; f.vy=-2.2; f.throttle=0.42;
    f.rows[0].cover=96; f.rows[1].cover=88; f.rows[2].cover=81;
    G.camera='cockpit'; G.weather.wind=-5.2; G.weather.base=-5.2;
    G.radio={who:'mech',text:'Petra: strip ahead, windsock honest, gear down — '+
      'flare late and the chalk grade is yours.'};
    G.screen='flight'; return true;
  }
  if(shot==='results'){
    f.rows[0].cover=96; f.rows[1].cover=88; f.rows[2].cover=81;
    f.time=187; f.oversprayRiver=2; f.oversprayVillage=0; f.wasted=6;
    f.landed={grade:'A',label:'Butter. The schoolchildren applaud',onStrip:true,speed:29,sink:1.8};
    for(var s=0;s<160;s++) G.recorder.sample(s*1.15,40+Math.sin(s*0.16)*26,
      38+Math.sin(s*0.1)*7,Math.min(88,s*0.62),s%3!==0);
    G.recorder.note(42,'gust front'); G.recorder.note(118,'starlings threaded');
    career.legs[4]=88;
    G.result={headline:'Contract 5 complete — Glasshouse Rows of the Cooperage',
      coverage:88.3,grade:'A',gradeLabel:'Butter. The schoolchildren applaud',
      pay:566,fine:0,wasted:6,river:2,village:0,time:187,
      inspector:OD.INSPECTOR.lines.clean,
      newFeats:['golden','inspector'],
      board:[{name:'You — Wren Valley Pilot',score:88.3,you:true},
             {name:'Saskia "Sickle" Rook',score:84,you:false},
             {name:'Yuki Amamiya',score:79,you:false},
             {name:'The Cooperage Twins',score:75,you:false},
             {name:'Bram Tolliver',score:72,you:false},
             {name:'Old Tam Wren (ret.)',score:68,you:false}]};
    G.screen='results'; return true;
  }
  return false;
};
OD.SHOT_NAMES = ['cover','cockpit','hangar','results','title','briefing'];
OD.debugCounts = function(){
  return {contracts:OD.CONTRACTS.length, rows:OD.ALL_ROWS.length,
    biplanes:OD.BIPLANES.length, refits:OD.REFITS.length, feats:OD.FEATS.length,
    fronts:OD.PEST_FRONTS.length, crew:OD.CREW.length, mixes:OD.MIXES.length,
    damageParts:OD.DAMAGE_PARTS.length};
};
