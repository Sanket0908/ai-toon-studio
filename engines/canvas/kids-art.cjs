const {acting}=require('./performance.cjs');
// Shared drawing helpers for colorful children's cartoons.
function face(k,x,y,s,mood,talk,t){
  const a=acting(k,mood,x*.02);
  k.group(x,y,s,a.head,()=>{
    const blink=(t%3.4)<.12;
    for(const side of [-1,1]){
      if(mood==='joy'||mood==='sleep'||blink){
        k.path(`M${side*32-15} 0 Q${side*32} ${mood==='joy'?-17:13} ${side*32+15} 0`,null,k.INK,7);
      }else{
        k.ellipse(side*32,0,(mood==='shock'?23:18)*a.eye,(mood==='shock'?29:24)*a.eye,k.CREAM,k.INK,4);
        k.circle(side*32+3,3,10,k.INK,null);
        k.circle(side*32, -1,4,'#ffffff',null);
      }
      if(k.silentPerformance){const bx=side*32,by=-35+a.brow;k.path(`M${bx-14} ${by+(mood==='sad'?side*4:0)} Q${bx} ${by-7} ${bx+14} ${by-(mood==='sad'?side*4:0)}`,null,k.INK,5);}
      k.ellipse(side*57,30,17,10,'#ff8f9a88',null);
    }
    if(talk>.12||mood==='shock'){
      k.ellipse(0,39,18,10+Math.max(talk,mood==='shock'?.6:0)*22,k.INK,null);
    }else if(mood==='sad'){
      k.path('M-18 45 Q0 28 18 45',null,k.INK,6);
    }else{
      k.path('M-25 29 Q0 65 25 29Z',k.INK,k.INK,5);
    }
  });
}

function cat(k,x,y,s,o={}){
  const t=o.t||0, up=o.up||0;
  k.group(x,y,s,o.rot||0,()=>{
    k.ellipse(0,0,120,20,'#211b3d30',null);
    k.path(`M80 -70 Q210 -80 ${175+Math.sin(t*5)*20} -220`,null,k.INK,48);
    k.path(`M80 -70 Q210 -80 ${175+Math.sin(t*5)*20} -220`,null,'#f5a94f',32);
    k.ellipse(0,-125,105,135,'#f5a94f');
    k.ellipse(0,-105,60,85,'#ffe5b5',null);
    for(const side of [-1,1]){
      k.ellipse(side*58,-15,48,25,'#f5a94f');
      const hy=-150-up*130;
      k.line([side*80,-190,side*(135+up*15),hy],k.INK,48);
      k.line([side*80,-190,side*(135+up*15),hy],'#f5a94f',32);
    }
    k.group(0,-320,1,Math.sin(t*2)*.035,()=>{
      k.poly([-115,-25,-105,-145,-20,-90],'#f5a94f');
      k.poly([115,-25,105,-145,20,-90],'#f5a94f');
      k.poly([-96,-55,-91,-112,-48,-85],'#ffb4b4',null);
      k.poly([96,-55,91,-112,48,-85],'#ffb4b4',null);
      k.ellipse(0,0,130,110,'#f5a94f');
      for(const dx of [-30,0,30])k.line([dx,-103,dx*.8,-72],'#d98236',10);
      face(k,0,0,1,o.mood||'happy',o.talk||0,t);
      k.ellipse(0,20,13,9,'#8b4c52',null);
      for(const side of [-1,1]){
        k.line([side*85,20,side*165,8],k.INK,5);
        k.line([side*85,40,side*160,48],k.INK,5);
      }
    });
  });
}

function bunny(k,x,y,s,o={}){
  const t=o.t||0,up=o.up||0;
  k.group(x,y,s,o.rot||0,()=>{
    k.ellipse(0,0,110,20,'#211b3d30',null);
    k.ellipse(0,-120,100,125,'#fff8ef');
    k.ellipse(0,-105,55,75,'#f5dce8',null);
    for(const side of [-1,1]){
      k.ellipse(side*60,-15,52,25,'#fff8ef');
      k.ellipse(side*(120+up*15),-155-up*125,32,65,'#fff8ef',k.INK,7,side*(up>.4?2.5:.65));
    }
    k.group(0,-300,1,Math.sin(t*2.3)*.04,()=>{
      for(const side of [-1,1]){
        k.ellipse(side*52,-165,38,125,'#fff8ef',k.INK,7,side*.16+Math.sin(t*4+side)*.06);
        k.ellipse(side*52,-165,18,90,'#ffb6cb',null,7,side*.16+Math.sin(t*4+side)*.06);
      }
      k.ellipse(0,0,125,110,'#fff8ef');
      face(k,0,0,1,o.mood||'happy',o.talk||0,t);
      k.ellipse(0,19,12,8,'#ef8fa8',null);
    });
  });
}

function carrot(k,x,y,s=1,rot=0){
  k.group(x,y,s,rot,()=>{
    k.path('M0 -65 Q-65 -150 -15 -140 Q0 -180 15 -135 Q70 -160 0 -65Z','#62b96e');
    k.path('M-48 -65 Q0 -90 48 -65 L5 110 Q0 120 -5 110Z','#ff9b3d');
    k.line([-25,-25,0,-20],'#d96f2b',6);
    k.line([0,15,23,10],'#d96f2b',6);
  });
}

function meadow(k,t){
  k.bg('#65c9ef','#d9f6d5');
  k.circle(865,700,95,'#ffe47a',null);
  for(let j=0;j<3;j++)k.cloud(((j*430+t*18)%1500)-180,650+(j%2)*130,.8);
  k.path('M-50 1250 Q250 950 550 1200 Q850 980 1130 1190 L1130 1950 L-50 1950Z','#8bd58b',null);
  k.rect(-50,1430,1180,540,0,'#62bd78',null);
  for(let j=0;j<12;j++){
    const x=(j*173+40)%1080,y=1500+(j*83)%350;
    for(let p=0;p<5;p++){
      const a=p*Math.PI*2/5;
      k.circle(x+Math.cos(a)*12,y+Math.sin(a)*12,9,j%2?'#fff4d6':'#ff9eb5',null);
    }
    k.circle(x,y,7,'#ffe066',null);
  }
}

function tree(k,x,y,s=1){
  k.group(x,y,s,0,()=>{
    k.rect(-45,-430,90,430,20,'#a96f49');
    k.line([0,-220,170,-340],'#a96f49',45);
    k.circle(-130,-430,140,'#3fa66b');
    k.circle(130,-440,145,'#3fa66b');
    k.circle(0,-550,180,'#50b878');
  });
}

module.exports={face,cat,bunny,carrot,meadow,tree};
