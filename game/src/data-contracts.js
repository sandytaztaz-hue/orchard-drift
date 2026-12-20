'use strict';
/* ORCHARD DRIFT — the Wren Valley campaign: 12 named contracts, 3 spray rows
   each (36 rows total), laid along one river valley from the school strip to
   the harvest-dawn ridge. Coordinates are metres: x across the valley
   (-560..560), z up-valley. Each contract flies its own stretch. */
window.OD = window.OD || {};
OD.CONTRACTS = [
 {id:1,name:'Apple Terraces of Lower Wren',place:'Lower Wren',crop:'apple',hue:'#7fae3f',pay:420,dist:5200,alt:120,wind:3,front:0,
  brief:'Blight freckles on the lowest terraces. Easy air, kind poplars — learn the drift here.',
  rows:[['Tallow Row',-300,900,2400],['Cider Steps',-180,1500,3300],['Widow Hart\u2019s Block',-60,2200,4200]]},
 {id:2,name:'Pear Blocks at Miller\u2019s Bend',place:'Miller\u2019s Bend',crop:'pear',hue:'#a9bd4a',pay:480,dist:5600,alt:150,wind:-4,front:0,
  brief:'The river bends hard at the mill and the crosswind bends harder. Aim upwind of every row.',
  rows:[['Millrace Pears',140,1000,2600],['Sluice Row',260,1700,3500],['Bend Cottage Block',80,2400,4400]]},
 {id:3,name:'Vineyard Benches of Saint Cwyll',place:'Saint Cwyll',crop:'vine',hue:'#5e8f4e',pay:540,dist:5800,alt:210,wind:5,front:1,
  brief:'Stepped benches above the chapel. The first pest front is sniffing the ridge — do not dawdle.',
  rows:[['Chapel Bench',-340,1100,2800],['Vespers Vines',-220,1900,3800],['Bell-Tower Row',-110,2600,4700]]},
 {id:4,name:'Sunflower Flats by the Toll Bridge',place:'Toll Bridge',crop:'sunflower',hue:'#c9a83c',pay:560,dist:5400,alt:90,wind:-6,front:1,
  brief:'Flat, fast and exposed. Toll-keeper counts your passes and charges the village for misses.',
  rows:[['Tollhouse Gold',60,800,2200],['Ferryman\u2019s Acre',190,1500,3200],['Bridge Shadow Row',320,2300,4300]]},
 {id:5,name:'Glasshouse Rows of the Cooperage',place:'Cooperage',crop:'glasshouse',hue:'#8fc7b8',pay:640,dist:5000,alt:80,wind:4,front:1,
  brief:'Glass glints below and barrels everywhere. Spray the vents, never the roofs — Marta is watching.',
  rows:[['Cucumber Glass',-260,900,2300],['Tomato Lean-To',-140,1600,3300],['Cooper\u2019s Nursery',-30,2300,4100]]},
 {id:6,name:'Riverside Willows & the Ferry Reach',place:'Ferry Reach',crop:'willow',hue:'#6fa06a',pay:680,dist:6200,alt:110,wind:-7,front:2,
  brief:'Willow shade hides the blight and the ferry cable hides in the willows. Mind your wingtips.',
  rows:[['Ferry Landing Willows',180,1200,3000],['Otter Bank Row',300,2000,4000],['Cable Crossing Block',90,2800,5000]]},
 {id:7,name:'Hilltop Plums above Bramble Ford',place:'Bramble Ford',crop:'plum',hue:'#7d6aa8',pay:720,dist:6000,alt:300,wind:8,front:2,
  brief:'High, thin air and a plum orchard on a knob. Your hopper feels every metre of the climb.',
  rows:[['Ford Climb Plums',-320,1300,3100],['Bramble Crown',-200,2200,4200],['Summit Row',-90,3100,5100]]},
 {id:8,name:'Market Gardens of Nether Poke',place:'Nether Poke',crop:'garden',hue:'#94b84e',pay:760,dist:5600,alt:100,wind:-5,front:2,
  brief:'Forty allotments, forty opinions. Paint the rows, spare the washing lines and the prize marrows.',
  rows:[['Allotment East',40,1000,2600],['Marrow Patch',170,1800,3600],['Poke Lane Gardens',300,2600,4600]]},
 {id:9,name:'Orchard School Strip & Trial Rows',place:'School Strip',crop:'apple',hue:'#86b04a',pay:800,dist:5200,alt:130,wind:6,front:2,
  brief:'The school strip is your home grass. The children grade your landing with chalk — and no mercy.',
  rows:[['Trial Row Alpha',-280,900,2400],['Trial Row Bravo',-160,1700,3400],['Headteacher\u2019s Apples',-50,2500,4400]]},
 {id:10,name:'Cider Press Yard & the Old Pressings',place:'Press Yard',crop:'apple',hue:'#b07a3a',pay:860,dist:5800,alt:140,wind:-8,front:2,
  brief:'Wasps, pomace heaps and a press crew that bets on your coverage. The inspector drinks here.',
  rows:[['Pomace Row',120,1100,2800],['Press Shed Block',240,1900,3900],['Old Pressing Apples',30,2700,4800]]},
 {id:11,name:'Blight Front Ridge — Hold the Line',place:'Blight Ridge',crop:'pine',hue:'#4e7a52',pay:980,dist:6600,alt:340,wind:10,front:2,
  brief:'The pest front itself, boiling over the ridge in a spore haze. Hold the line or lose the valley.',
  rows:[['Ridge Pines West',-360,1400,3400],['Spore Gate Row',-230,2400,4600],['Last Stand Block',-120,3400,5600]]},
 {id:12,name:'Harvest Dawn Finale over Wrenmouth',place:'Wrenmouth',crop:'apple',hue:'#d9a441',pay:1200,dist:6400,alt:160,wind:-6,front:1,
  brief:'Dawn, harvest crews in the rows, the whole valley watching. One golden pass to finish it.',
  rows:[['Dawn Chorus Row',-200,1200,3200],['Harvest Crew Block',-70,2200,4400],['Wrenmouth Gold',60,3200,5400]]}
];
/* Flat list of all 36 spray rows with their contract back-reference. */
OD.ALL_ROWS = [];
OD.CONTRACTS.forEach(function(c){ c.rows.forEach(function(r,i){
  OD.ALL_ROWS.push({contract:c.id, idx:i, name:r[0], x:r[1], z0:r[2], z1:r[3], crop:c.crop});
});});
OD.PLACES = [
 {name:'Lower Wren',x:-380,z:600},{name:'Miller\u2019s Bend',x:330,z:1500},{name:'Saint Cwyll',x:-420,z:2400},
 {name:'Toll Bridge',x:60,z:3000},{name:'Cooperage',x:-300,z:3600},{name:'Ferry Reach',x:360,z:4200},
 {name:'Bramble Ford',x:-140,z:4700},{name:'Nether Poke',x:280,z:5100},{name:'School Strip',x:-60,z:5500},
 {name:'Press Yard',x:200,z:5900},{name:'Blight Ridge',x:-400,z:6300},{name:'Wrenmouth',x:40,z:6800}
];
OD.VALLEY = {halfWidth:560, riverAmp:210, riverFreq:0.00055, stripHalf:26};
OD.riverX = function(z){ return Math.sin(z*OD.VALLEY.riverFreq)*OD.VALLEY.riverAmp + Math.sin(z*0.00021+1.7)*70; };
OD.contractById = function(id){ return OD.CONTRACTS[OD.clamp(id,1,12)-1]; };
OD.rowsForContract = function(id){ return OD.ALL_ROWS.filter(function(r){ return r.contract===id; }); };
