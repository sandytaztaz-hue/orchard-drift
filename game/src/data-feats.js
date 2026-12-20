'use strict';
/* 26 feats, 3 pest fronts (weather states that bend the flying), the rival
   board, and bird-flock / gust event flavour. */
OD.FEATS = [
 {id:'first-row',name:'First Row Painted',desc:'Cover any spray row past 50%.'},
 {id:'upwind',name:'Upwind Apostle',desc:'Paint a row in 6+ m/s crosswind.'},
 {id:'ribbon',name:'Ribbon Reader',desc:'Three clean rows in one contract.'},
 {id:'low',name:'Poplar Kisser',desc:'Spray below 12 m for a full row.'},
 {id:'climb',name:'Safe & Sorry',desc:'Finish a contract never below 40 m.'},
 {id:'river-clean',name:'River Keeper',desc:'Zero overspray on water in a contract.'},
 {id:'village-clean',name:'Washing-Line Saint',desc:'Zero overspray on rooftops.'},
 {id:'golden',name:'Golden Coverage',desc:'95% coverage on any contract.'},
 {id:'thrifty',name:'Thrifty Hopper',desc:'Finish with half your chemical left.'},
 {id:'dry',name:'Running on Fumes',desc:'Land with under 5 L of fuel.'},
 {id:'butter',name:'Butter Landing',desc:'Earn an A-grade grass landing.'},
 {id:'thump',name:'Thump & Grin',desc:'Survive a D-grade arrival.'},
 {id:'birds',name:'Starling Slalom',desc:'Thread a bird flock without damage.'},
 {id:'gust',name:'Gust Wrestler',desc:'Hold a row through a gust front.'},
 {id:'front1',name:'Front Runner',desc:'Beat the first pest front contract.'},
 {id:'front2',name:'Spore Gate',desc:'Clear the Blight Front Ridge.'},
 {id:'rival1',name:'Sickle Silencer',desc:'Top the rival board once.'},
 {id:'rival3',name:'Board Regular',desc:'Top the rival board three times.'},
 {id:'inspector',name:'Clipboard Approved',desc:'Earn a clean inspector verdict.'},
 {id:'golden-insp',name:'Noted Twice',desc:'Earn the golden inspector verdict.'},
 {id:'fleet',name:'Fleet of Four',desc:'Own every biplane in the valley.'},
 {id:'refit10',name:'Hangar Regular',desc:'Fit ten refits.'},
 {id:'refit20',name:'Petra\u2019s Masterpiece',desc:'Fit all twenty refits.'},
 {id:'mixes',name:'Alchemist',desc:'Fly five different spray mixes.'},
 {id:'career',name:'Valley Veteran',desc:'Complete all twelve contracts.'},
 {id:'dawn',name:'Harvest Dawn',desc:'Win the campaign with 80%+ average.'}
];
OD.PEST_FRONTS = [
 {id:0,name:'Still Air',desc:'Spores asleep. Wind is honest and light.',gust:0.4,haze:0.05,spore:0},
 {id:1,name:'Sniffing Front',desc:'A spore haze leans over the ridge; gusts probe the rows.',gust:1.0,haze:0.16,spore:1},
 {id:2,name:'Blight Front',desc:'The front boils up-valley: hard gusts, spore murk, birds fleeing.',gust:1.8,haze:0.3,spore:2}
];
OD.RIVALS = [
 {name:'Saskia "Sickle" Rook',plane:'Kestrel Ag-Cat',skill:0.93,colour:'#5a2e4a'},
 {name:'Bram Tolliver',plane:'Wren Mk II',skill:0.81,colour:'#33526b'},
 {name:'Yuki Amamiya',plane:'Swift Special',skill:0.88,colour:'#2e6b5a'},
 {name:'Old Tam Wren (ret.)',plane:'Heron Heavy',skill:0.76,colour:'#6b5a33'},
 {name:'The Cooperage Twins',plane:'Wren Mk II',skill:0.84,colour:'#7a4a2a'}
];
OD.featById = function(id){ return OD.FEATS.filter(function(f){ return f.id===id; })[0]||null; };
OD.EVENTS = [
 {id:'birds',name:'Starling murmuration',desc:'A living ribbon crosses your line — climb or thread it.'},
 {id:'gust',name:'Valley gust',desc:'Cold air spills off the ridge and shoves the plume sideways.'},
 {id:'thermal',name:'Orchard thermal',desc:'Warm air off the terraces lifts you like a hand.'},
 {id:'wasp',name:'Wasp escort',desc:'Press-yard wasps inspect the canopy. Ignore them.'}
];
