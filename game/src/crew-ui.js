'use strict';
/* Drawn portraits (never flat rectangles), parchment panels, brass buttons,
   and the radio strip that carries crew dialog + mood through every screen. */
OD.panel = function(ctx,x,y,w,h,title){
  ctx.fillStyle='rgba(28,22,14,0.88)';
  ctx.beginPath(); ctx.roundRect(x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=2; ctx.stroke();
  ctx.strokeStyle='rgba(201,168,106,0.35)'; ctx.lineWidth=1;
  ctx.beginPath(); ctx.roundRect(x+5,y+5,w-10,h-10,7); ctx.stroke();
  if(title){ ctx.fillStyle='#f2d492'; ctx.font='bold 17px Georgia,serif';
    ctx.textAlign='left'; ctx.fillText(title,x+16,y+26); }
};
OD.button = function(ctx,x,y,w,h,label,opts){
  opts=opts||{};
  var b=OD.Input.button(x,y,w,h);
  var grad=ctx.createLinearGradient(x,y,x,y+h);
  if(opts.disabled){ grad.addColorStop(0,'#4a4238'); grad.addColorStop(1,'#38312a'); }
  else if(b.hot){ grad.addColorStop(0,'#a87c3f'); grad.addColorStop(1,'#7d5a2a'); }
  else { grad.addColorStop(0,'#6e542f'); grad.addColorStop(1,'#4e3c20'); }
  ctx.fillStyle=grad; ctx.beginPath(); ctx.roundRect(x,y,w,h,7); ctx.fill();
  ctx.strokeStyle=b.hot&&!opts.disabled?'#f2d492':'#c9a86a'; ctx.lineWidth=b.hot?2.4:1.6; ctx.stroke();
  ctx.fillStyle=opts.disabled?'#9a8f7c':'#fdf3d8';
  ctx.font=(opts.small?'bold 13px':'bold 15px')+' Georgia,serif'; ctx.textAlign='center';
  ctx.fillText(label,x+w/2,y+h/2+5);
  return b.clicked&&!opts.disabled;
};
OD.wrapText = function(ctx,text,x,y,maxW,lh,maxLines){
  var words=text.split(' '), line='', lines=[];
  words.forEach(function(w){ var test=line?line+' '+w:w;
    if(ctx.measureText(test).width>maxW&&line){ lines.push(line); line=w; } else line=test; });
  if(line) lines.push(line);
  if(maxLines) lines=lines.slice(0,maxLines);
  lines.forEach(function(l,i){ ctx.fillText(l,x,y+i*lh); });
  return lines.length*lh;
};
/* Portrait: shoulders, coat, face, hair, hat, mood mouth/brows. */
OD.drawPortrait = function(ctx, person, x, y, s, mood){
  ctx.save(); ctx.translate(x,y); ctx.scale(s,s);
  ctx.fillStyle='#2e3a2e'; ctx.beginPath(); ctx.arc(0,0,34,0,6.283); ctx.fill();
  ctx.strokeStyle='#c9a86a'; ctx.lineWidth=2.4; ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.arc(0,0,32,0,6.283); ctx.clip();
  var bg=ctx.createLinearGradient(0,-34,0,34);
  bg.addColorStop(0,'#8fb4c9'); bg.addColorStop(1,'#e8c98f');
  ctx.fillStyle=bg; ctx.fillRect(-34,-34,68,68);
  /* shoulders / coat */
  ctx.fillStyle=person.coat; ctx.beginPath();
  ctx.moveTo(-30,36); ctx.quadraticCurveTo(-26,10,-9,7); ctx.lineTo(9,7);
  ctx.quadraticCurveTo(26,10,30,36); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#f4efdc'; ctx.beginPath();
  ctx.moveTo(-8,8); ctx.lineTo(0,24); ctx.lineTo(8,8); ctx.closePath(); ctx.fill();
  /* neck + face */
  ctx.fillStyle=person.skin; ctx.fillRect(-5,-4,10,13);
  ctx.beginPath(); ctx.ellipse(0,-13,14.5,17,0,0,6.283); ctx.fill();
  ctx.fillStyle='rgba(0,0,0,0.10)'; ctx.beginPath();
  ctx.ellipse(6,-11,8,14,0,0,6.283); ctx.fill();
  /* ears, nose, cheeks */
  ctx.fillStyle=person.skin;
  ctx.beginPath(); ctx.arc(-14.5,-12,3.4,0,6.283); ctx.arc(14.5,-12,3.4,0,6.283); ctx.fill();
  ctx.strokeStyle='rgba(120,70,40,0.7)'; ctx.lineWidth=1.6;
  ctx.beginPath(); ctx.moveTo(0,-13); ctx.lineTo(-1.8,-6); ctx.lineTo(1.6,-5.4); ctx.stroke();
  ctx.fillStyle='rgba(220,120,90,0.35)';
  ctx.beginPath(); ctx.arc(-9,-5,4,0,6.283); ctx.arc(9,-5,4,0,6.283); ctx.fill();
  /* eyes + mood brows/mouth */
  var m=(mood===undefined?2:mood);
  ctx.fillStyle='#26221e';
  ctx.beginPath(); ctx.arc(-5.6,-14,1.9,0,6.283); ctx.arc(5.6,-14,1.9,0,6.283); ctx.fill();
  ctx.strokeStyle=person.hair; ctx.lineWidth=2.2; ctx.lineCap='round';
  var browY=-19.5, tilt=(2-m)*1.5;
  ctx.beginPath(); ctx.moveTo(-9.5,browY+tilt); ctx.lineTo(-2,browY-tilt*0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(9.5,browY+tilt); ctx.lineTo(2,browY-tilt*0.4); ctx.stroke();
  ctx.strokeStyle='#8a4a3a'; ctx.lineWidth=2;
  ctx.beginPath();
  if(m>=3) ctx.arc(0,-3.5,5.4,0.25,2.9);
  else if(m===2){ ctx.moveTo(-4,0.6); ctx.lineTo(4,0.6); }
  else ctx.arc(0,5.4,5.2,3.5,5.9);
  ctx.stroke();
  /* hair sides + hat */
  ctx.fillStyle=person.hair;
  ctx.beginPath(); ctx.ellipse(-14,-16,4.4,11,0.12,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(14,-16,4.4,11,-0.12,0,6.283); ctx.fill();
  ctx.fillStyle=person.hat; ctx.beginPath();
  ctx.ellipse(0,-27,21,6,0,0,6.283); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0,-30,13.5,8.5,0,3.14,0); ctx.fill();
  ctx.fillStyle='#c9a86a'; ctx.fillRect(-13.5,-29.5,27,3);
  ctx.restore(); ctx.restore();
};
/* Radio strip: portrait, name, mood, line. Returns nothing; purely drawn. */
OD.drawRadio = function(ctx, radio, career, x, y, w){
  if(!radio) return;
  var person=OD.CREW_BY_ID[radio.who]; if(!person) return;
  var mood=career&&career.mood[radio.who]!==undefined?career.mood[radio.who]:2;
  ctx.fillStyle='rgba(20,26,20,0.90)';
  ctx.beginPath(); ctx.roundRect(x,y,w,64,9); ctx.fill();
  ctx.strokeStyle='#7fae3f'; ctx.lineWidth=1.8; ctx.stroke();
  OD.drawPortrait(ctx,person,x+34,y+32,0.86,mood);
  ctx.textAlign='left';
  ctx.fillStyle='#b8d88a'; ctx.font='bold 13px Georgia,serif';
  ctx.fillText(person.name+' · '+OD.MOODS[mood],x+72,y+19);
  ctx.fillStyle='#f4efdc'; ctx.font='14px Georgia,serif';
  OD.wrapText(ctx,radio.text,x+72,y+39,w-86,16,2);
  /* signal bars */
  for(var i=0;i<4;i++){ ctx.fillStyle=i<3?'#7fae3f':'#4a5a3a';
    ctx.fillRect(x+w-34+i*7,y+44-i*5,4.6,6+i*5); }
};
OD.divider = function(ctx,x,y,w){
  ctx.strokeStyle='rgba(201,168,106,0.55)'; ctx.lineWidth=1.4;
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+w/2-14,y);
  ctx.moveTo(x+w/2+14,y); ctx.lineTo(x+w,y); ctx.stroke();
  ctx.fillStyle='#c9a86a'; ctx.beginPath();
  ctx.moveTo(x+w/2,y-5); ctx.lineTo(x+w/2+7,y); ctx.lineTo(x+w/2,y+5);
  ctx.lineTo(x+w/2-7,y); ctx.closePath(); ctx.fill();
};
OD.moodNudge = function(career, who, delta){
  if(career.mood[who]===undefined) return;
  var d=delta; if(delta<0&&OD.hasRefit(career,'seat')) d=delta*0.5;
  career.mood[who]=OD.clamp(career.mood[who]+d,0,4);
};
