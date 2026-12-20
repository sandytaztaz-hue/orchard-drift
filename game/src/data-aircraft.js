'use strict';
/* 4 biplanes with distinct stall / turn / hopper behaviour, 20 hangar refits
   bought with harvest credits, and 10 spray mixes for the planner. */
OD.BIPLANES = [
 {id:'wren', name:'Wren Mk II "Schoolbird"', paint:'#c94f38', trim:'#f2d492', price:0,
  stall:19, turn:0.85, climb:6.5, top:52, hopper:100, tank:90, desc:'Forgiving trainer-duster. Stalls late, turns honest, small hopper.'},
 {id:'kestrel', name:'Kestrel Ag-Cat "Sickle"', paint:'#2e6b8a', trim:'#e8e2d4', price:900,
  stall:24, turn:1.25, climb:8.5, top:64, hopper:130, tank:110, desc:'Saskia\u2019s favourite. Quick roll, touchy stall, big appetite.'},
 {id:'heron', name:'Heron Heavy "Cider Barge"', paint:'#5a7a3a', trim:'#d9a441', price:1600,
  stall:21, turn:0.62, climb:5.2, top:48, hopper:220, tank:150, desc:'A flying tank. Carries the whole yard, turns like a church.'},
 {id:'swift', name:'Swift Special "Dawn Dart"', paint:'#7a2e4a', trim:'#f2d492', price:2600,
  stall:27, turn:1.45, climb:11, top:78, hopper:90, tank:100, desc:'Ridge-racer with a spray bar. Fast, fragile, glorious.'}
];
/* Refits: stat nudges applied while owned. cat groups the hangar grid. */
OD.REFITS = [
 {id:'nozzle-fine', name:'Fine-mist nozzles', cat:'Spray', price:120, fx:{drift:0.85}, desc:'Tighter plume, 15% less drift.'},
 {id:'nozzle-wide', name:'Wide-swath bar', cat:'Spray', price:180, fx:{swath:1.35}, desc:'35% wider painted swath.'},
 {id:'hopper-xl', name:'Hopper extension', cat:'Spray', price:220, fx:{hopper:40}, desc:'+40 L chemical capacity.'},
 {id:'flow-meter', name:'Flow meter & lamp', cat:'Spray', price:90, fx:{flow:1}, desc:'Coverage lamp reads true in gusts.'},
 {id:'drift-comp', name:'Drift-comp sight', cat:'Spray', price:300, fx:{sight:1}, desc:'Paints the predicted plume footprint.'},
 {id:'radial-tune', name:'Radial engine tune', cat:'Engine', price:200, fx:{climb:1.2}, desc:'+1.2 m/s climb.'},
 {id:'prop-carve', name:'Carved climb prop', cat:'Engine', price:260, fx:{climb:1.8,top:-3}, desc:'Climb hard, cruise slower.'},
 {id:'tank-aux', name:'Aux fuel tank', cat:'Engine', price:170, fx:{tank:40}, desc:'+40 L fuel.'},
 {id:'magneto', name:'Twin magnetos', cat:'Engine', price:150, fx:{reliable:1}, desc:'No rough-engine power sag.'},
 {id:'exhaust', name:'Augmenter exhaust', cat:'Engine', price:320, fx:{top:6}, desc:'+6 m/s top speed.'},
 {id:'wing-spar', name:'Reinforced spars', cat:'Airframe', price:240, fx:{tough:0.7}, desc:'30% less wing damage.'},
 {id:'gear-spring', name:'Long-stroke gear', cat:'Airframe', price:160, fx:{gear:1}, desc:'Forgives firm arrivals.'},
 {id:'canopy', name:'Bubble canopy', cat:'Airframe', price:190, fx:{view:1}, desc:'Wider cockpit view, less glare.'},
 {id:'tailwheel', name:'Steerable tailwheel', cat:'Airframe', price:80, fx:{taxi:1}, desc:'Ground handling like a pram.'},
 {id:'fabric', name:'Doped linen re-cover', cat:'Airframe', price:210, fx:{turn:0.1}, desc:'+0.1 roll authority.'},
 {id:'radio', name:'Crystal radio set', cat:'Cockpit', price:110, fx:{radio:1}, desc:'Crew lines arrive before events.'},
 {id:'gyro', name:'Gyro horizon', cat:'Cockpit', price:230, fx:{gyro:1}, desc:'Attitude ball never tumbles.'},
 {id:'windsock', name:'Valley windsock net', cat:'Cockpit', price:140, fx:{windRead:1}, desc:'Exact wind ribbon, no guessing.'},
 {id:'recorder', name:'Flight recorder Mk2', cat:'Cockpit', price:280, fx:{recorder:1}, desc:'Full replay strip + inspector bonus.'},
 {id:'seat', name:'Sheepskin seat & flask', cat:'Cockpit', price:60, fx:{calm:1}, desc:'Crew mood decays half as fast.'}
];
/* 10 spray mixes: potency vs drift vs cost per litre. */
OD.MIXES = [
 {id:'copper', name:'Copper Bordeaux', colour:'#3fa7c9', potency:1.0, drift:1.0, cost:2, desc:'The valley standard. Blue as a kingfisher.'},
 {id:'sulphur', name:'Sulphur Dust', colour:'#e8c93c', potency:0.9, drift:1.25, cost:1, desc:'Cheap, drifty, smells of struck matches.'},
 {id:'lime', name:'Lime Wash', colour:'#e8e6da', potency:0.85, drift:0.8, cost:1, desc:'Heavy droplets fall straight. Weak bite.'},
 {id:'neem', name:'Neem & Soap', colour:'#7ac74f', potency:1.1, drift:0.95, cost:3, desc:'Kind to bees, rude to blight.'},
 {id:'bordeaux-x', name:'Bordeaux Extra', colour:'#2e7ab8', potency:1.25, drift:1.1, cost:4, desc:'Double copper. Inspector raises an eyebrow.'},
 {id:'ash', name:'Wood-Ash Slurry', colour:'#9a958c', potency:0.8, drift:0.7, cost:1, desc:'Grandfather\u2019s recipe. Falls like gravel.'},
 {id:'mint', name:'Mint Oil Emulsion', colour:'#4fd8a8', potency:1.05, drift:1.15, cost:3, desc:'The whole valley smells of toothpaste.'},
 {id:'iron', name:'Iron Tonic', colour:'#c96a3f', potency:1.15, drift:0.9, cost:3, desc:'Rust-red, feeds the trees it saves.'},
 {id:'spore', name:'Counter-Spore Culture', colour:'#b84fd8', potency:1.4, drift:1.2, cost:6, desc:'Fenwick\u2019s living weapon. Handle gently.'},
 {id:'dawn', name:'Harvest Dawn Gold', colour:'#f2b13c', potency:1.3, drift:0.85, cost:5, desc:'Reserved for the finale. Paints like sunrise.'}
];
OD.mixById = function(id){ return OD.MIXES.filter(function(m){ return m.id===id; })[0]||OD.MIXES[0]; };
OD.refitById = function(id){ return OD.REFITS.filter(function(r){ return r.id===id; })[0]||null; };
OD.refitsByCat = function(cat){ return OD.REFITS.filter(function(r){ return r.cat===cat; }); };
OD.DAMAGE_PARTS = [
 {id:'wingL',name:'Left wing'},{id:'wingR',name:'Right wing'},{id:'tail',name:'Tail feathers'},
 {id:'canopy',name:'Canopy'},{id:'gear',name:'Landing gear'},{id:'hopper',name:'Hopper & bar'}
];
