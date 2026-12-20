'use strict';
/* Five named crew on the radio, each with a drawn portrait, a mood that
   tracks your flying, and contract-aware dialog. Plus the hidden inspector:
   nobody admits she is aboard the valley bus with a clipboard, but her
   verdict moves your pay. */
OD.CREW = [
 {id:'dispatch',name:'Mabel Quinn',role:'Dispatcher, School Strip tower',skin:'#e8b48c',hair:'#5a3a22',hat:'#7a2e2e',coat:'#33526b',
  lines:{start:'Wren Tower: wind {wind} across the rows, {name}. Aim upwind, paint low, come home for tea.',
         good:'Tower: that plume bent like a ribbon and still found the row. Lovely work.',
         bad:'Tower: half that load is feeding the river, love. Upwind. UP. WIND.',
         land:'Tower: strip is clear, windsock honest. Bring her down gentle.'}},
 {id:'agro',name:'Dr. Ivo Fenwick',role:'Agronomist, blight survey',skin:'#c98d64',hair:'#222222',hat:'#3f5a36',coat:'#6b5a33',
  lines:{start:'Fenwick: spore counts climbing on {place}. Coverage above eighty or the front wins.',
         good:'Fenwick: textbook drift compensation. The rows are drinking it in.',
         bad:'Fenwick: chemical on water is a fine, not a treatment. Correct your offset.',
         land:'Fenwick: samples after landing, please. And mind the trial rows.'}},
 {id:'mech',name:'Petra Vale',role:'Mechanic, hangar & refits',skin:'#f0c8a0',hair:'#a33b2e',hat:'#2e4a5a',coat:'#7a4a2a',
  lines:{start:'Petra: hopper sealed, radial warm. She stalls if you haul her nose up — remember.',
         good:'Petra: engine note is sweet. Whatever you are doing, keep doing it.',
         bad:'Petra: I heard that poplar kiss from the hangar. Wings are not pruning tools.',
         land:'Petra: gear down, flare late, and I will not have to straighten anything.'}},
 {id:'elder',name:'Old Tam Wren',role:'Orchard elder, 81 harvests',skin:'#d9a878',hair:'#e8e2d4',hat:'#4a3a26',coat:'#54432e',
  lines:{start:'Tam: my grandfather dusted these rows with a hand bellows, {name}. You have it easy.',
         good:'Tam: aye. That is how the valley stays ours. Paint the next one just so.',
         bad:'Tam: the blight thanks you for the bath you gave the river, child.',
         land:'Tam: grass remembers every landing. Make yours a kind one.'}},
 {id:'rival',name:'Saskia "Sickle" Rook',role:'Rival duster, Rook & Daughter',skin:'#eac39e',hair:'#1c1c22',hat:'#22222e',coat:'#5a2e4a',
  lines:{start:'Sickle: I dusted {place} at dawn for fun. Beat my board score or buy the cider.',
         good:'Sickle: ...fine. That pass was almost as clean as mine. Almost.',
         bad:'Sickle: ha! The river is blight-free now. Shame about the orchard.',
         land:'Sickle: land it like you mean it. The board is watching, darling.'}}
];
OD.INSPECTOR = {id:'inspector',name:'Mrs. Honoria Plumb',role:'Regional spray inspector (unannounced)',
 skin:'#e5bfa4',hair:'#8a8a92',hat:'#3a3a44',coat:'#2e3a4a',
 lines:{clean:'Inspector Plumb: drift contained, records tidy. The valley keeps its licence.',
        dirty:'Inspector Plumb: overspray on water and rooftops. Fines will follow, pilot.',
        golden:'Inspector Plumb: exemplary compensation in a crosswind. I shall note it. Twice.'}};
OD.CREW_BY_ID = {}; OD.CREW.forEach(function(c){ OD.CREW_BY_ID[c.id]=c; });
OD.CREW_BY_ID.inspector = OD.INSPECTOR;
/* Mood 0..4 per crew member, nudged by events; shown as a face + word. */
OD.MOODS = ['furious','sour','steady','pleased','delighted'];
/* Rotate who greets you at briefing so the valley feels lived-in. */
OD.briefingGreeter = function(contractId){
  return ['dispatch','agro','elder','rival','mech'][(contractId-1)%5];
};
OD.radioLine = function(crewId, kind, vars){
  var c = OD.CREW_BY_ID[crewId]; if(!c) return '';
  var s = (c.lines[kind]||c.lines.start||'');
  Object.keys(vars||{}).forEach(function(k){ s = s.split('{'+k+'}').join(vars[k]); });
  return s;
};
