'use strict';
/* Keyboard + mouse. Held keys feed the flight model; clicks hit the button
   regions each screen registers while drawing. */
OD.Input = { keys:{}, mouse:{x:640,y:360,down:false}, buttons:[], pressed:{} };
OD.Input.init = function(canvas){
  window.addEventListener('keydown',function(e){
    var k=e.key.toLowerCase(); OD.Input.keys[k]=true; OD.Input.pressed[k]=true;
    if([' ','arrowup','arrowdown','arrowleft','arrowright'].indexOf(k)>=0) e.preventDefault();
  });
  window.addEventListener('keyup',function(e){ OD.Input.keys[e.key.toLowerCase()]=false; });
  function pos(e){ var r=canvas.getBoundingClientRect();
    OD.Input.mouse.x=(e.clientX-r.left)*1280/r.width;
    OD.Input.mouse.y=(e.clientY-r.top)*720/r.height; }
  canvas.addEventListener('mousemove',pos);
  canvas.addEventListener('mousedown',function(e){ pos(e); OD.Input.mouse.down=true; OD.Input.click=true; });
  window.addEventListener('mouseup',function(){ OD.Input.mouse.down=false; });
};
OD.Input.down = function(){ for(var i=0;i<arguments.length;i++)
  if(OD.Input.keys[arguments[i]]) return true; return false; };
OD.Input.take = function(k){ if(OD.Input.pressed[k]){ OD.Input.pressed[k]=false; return true; } return false; };
OD.Input.endFrame = function(){ OD.Input.pressed={}; OD.Input.click=false; OD.Input.buttons=[]; };
OD.Input.anyFlightKey = function(){
  return OD.Input.down('w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','shift','control');
};
/* Register a clickable region during draw; returns true on the click frame. */
OD.Input.button = function(x,y,w,h){
  var m=OD.Input.mouse, hot=m.x>=x&&m.x<=x+w&&m.y>=y&&m.y<=y+h;
  OD.Input.buttons.push({x:x,y:y,w:w,h:h,hot:hot});
  return {hot:hot, clicked:hot&&!!OD.Input.click};
};
