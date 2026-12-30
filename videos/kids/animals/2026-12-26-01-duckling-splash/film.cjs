const {acting}=require('../../../../engines/canvas/performance.cjs');
const {animal,burst,butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
const {tree}=require('../../../../engines/canvas/kids-art.cjs');
function lotus(k,x,y,s,t){
 k.group(x,y,s,Math.sin(t*1.4+x)*.04,()=>{
  k.ellipse(0,3,110,42,'#4fbc7b','#21795d',5);
  k.path('M0 0 L-68 -30 Q-15 -60 38 -23Z','#81d098',null);
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3;
   k.ellipse(Math.cos(a)*32-10,Math.sin(a)*22-18,26,41,'#ee82b5','#9c3e79',4,a*.65);
  }
  k.circle(-10,-23,16,'#ffe561','#b28c2a',4);
 });
}
function pond(k,t){
 k.bg('#64c9ec','#edeab8');
 k.circle(845,650,170,k.radial(845,650,170,'#fff4b1','#ffe09d','#ffff0000'),null);
 for(let j=0;j<4;j++)k.cloud(((j*395+t*13)%1640)-190,665+(j%2)*110,.84,'#fff8dc');
 k.path('M-70 1150 Q170 885 438 1050 Q730 825 1150 1060 L1150 1430 L-70 1430Z','#9fdbb1',null);
 k.path('M-70 1320 Q230 1040 470 1230 Q800 1050 1150 1210 L1150 1920 L-70 1920Z','#72c58d',null);
 tree(k,105,1210,.82);tree(k,1010,1210,.7);
 k.path('M-80 1440 Q230 1245 602 1265 Q980 1270 1160 1510 L1160 1920 L-80 1920Z',k.linear(0,1340,0,1920,'#76d7eb','#53c4d9','#268ab9'),null);
 k.path('M-30 1400 Q280 1240 660 1280 Q950 1285 1140 1450',null,'#fff4c8',32);
 for(let j=0;j<12;j++){
  const x=(j*223+t*13)%1280-100,y=1400+(j*133)%480;
  k.path(`M${x} ${y} Q${x+58} ${y-15} ${x+116} ${y}`,null,'#d3f6f586',6);
 }
 for(let j=0;j<3;j++)lotus(k,125+j*400,1780+(j%2)*85,.62,t);
}
function reeds(k,x,y,s,t){
 k.group(x,y,s,0,()=>{
  for(let j=0;j<4;j++){
   const dx=j*22-33,h=145+(j%2)*70;
   k.path(`M${dx} 0 Q${dx-44+Math.sin(t+j)*15} ${-h*.75} ${dx-15} ${-h}`,null,'#216e59',12);
   if(j%2)k.ellipse(dx-15,-h,14,28,'#b9784f',null);
   k.path(`M${dx} -20 Q${dx+80} -115 ${dx+60} -145 Q${dx+6} -90 ${dx} -20Z`,'#35a66c',null);
  }
 });
}
function ripple(k,x,y,t,s){
 for(let j=0;j<3;j++){
  const q=(t*.47+j/3)%1;
  k.ellipse(x,y,Math.max(6,(100+q*145)*s),Math.max(4,(14+q*35)*s),null,`rgba(224,255,250,${.63*(1-q)})`,6*(1-q)+1);
 }
}
function duck(k,x,y,s,t,o={}){
 const mood=o.mood||'happy',talk=o.talk||0,flap=o.flap||0;
 const a=acting(k,mood,.4);const bob=Math.sin(t*5)*8, tilt=(o.rot||0)+a.tilt;
 ripple(k,x,y+25,t,s);
 k.group(x,y-bob-(o.lift||0)-a.lift,s*(1+a.squash),tilt,()=>{
  const wing=Math.sin(t*14)*flap*.52;
  k.ellipse(3,8,147,26,'#145d8754',null);
  k.path('M-135 -15 Q-180 -76 -189 -117 Q-122 -94 -82 -61Z','#f9bf55');
  k.ellipse(1,-57,155,95,k.radial(-45,-95,230,'#fff5ac','#ffd866','#f5ae47'));
  k.group(-35,-71,1,wing,()=>{
   k.path('M-82 -10 Q-15 -100 85 -45 Q100 38 -12 40 Q-75 40 -82 -10Z','#efb54c',k.INK,5);
   k.path('M-50 -4 Q10 -50 54 -35',null,'#fff0a2',8);
  });
  k.group(65,-154,1,Math.sin(t*2)*.035+a.head,()=>{
   k.ellipse(0,0,100,99,k.radial(-38,-45,140,'#fff7b5','#ffdc64','#f5ba4e'));
   k.path('M-30 -87 Q-55 -138 -5 -112 Q8 -141 39 -86Z','#ffd96d',k.INK,5);
   for(const side of [-1,1]){
    let ex=side*30;
    if(mood==='joy'||t%3.4<.12)k.path(`M${ex-15} -15 Q${ex} -33 ${ex+15} -15`,null,k.INK,7);
    else{
     k.ellipse(ex,-14,(mood==='shock'?25:20)*a.eye,(mood==='shock'?35:28)*a.eye,'#fffbee',k.INK,4);
     k.circle(ex+5,-10,11,k.INK,null);
     k.circle(ex+1,-16,4,'#fff',null);
    }
    k.ellipse(side*58,27,17,11,'#f793998c',null);
    k.path(`M${ex-18} ${-57+(mood==='sad'?side*7:0)} Q${ex} -66 ${ex+18} ${-57-(mood==='sad'?side*7:0)}`,null,k.INK,5);
   }
   k.path('M-42 31 Q0 4 42 31 Q0 57 -42 31Z','#ff9448',k.INK,5);
   if(talk>.08||mood==='shock')k.ellipse(0,41,21,6+Math.max(.25,talk)*15,'#7e4228',null);
   else k.path('M-24 32 Q0 42 24 32',null,'#b06436',4);
  });
 });
}
function droplets(k,x,y,p){
 for(let j=0;j<15;j++){
  const q=(p+j*.065)%1, angle=-Math.PI*.94+j*.125;
  const xx=x+Math.cos(angle)*(q*320),yy=y+Math.sin(angle)*q*360+q*q*105;
  k.ellipse(xx,yy,10+q*9,17+q*12,'#b9f7ff','#4eacd1',3,angle+Math.PI/2);
 }
}
module.exports=function(k,i,u,t,level){
 const {sin,PI,smooth,lerp}=k;
 pond(k,t);
 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;
 let dx=310,dy=1530,bx=800,by=1430,lift=0,flap=0,rot=0;
 let dm='happy',bm='happy';
 if(i===0){lift=Math.abs(sin(u*PI*2))*200;flap=1;rot=sin(u*PI*2)*.15;dm='joy';bm='shock';}
 if(i===1){flap=.45;bm='shock';dx=305;by=1430-Math.abs(sin(u*PI*2))*32;dm='shock';}
 if(i===2){dm='sad';bm='sad';dx=350;rot=-.07;}
 if(i===3){dm='sad';bm='happy';}
 if(i===4){dx=lerp(285,565,smooth(u));dy=lerp(1570,1510,smooth(u));dm='joy';}
 if(i===5){dx=lerp(260,680,smooth(u));dy=1560;bx=lerp(650,890,smooth(u));by=1430;bm='joy';dm='joy';}
 if(i===6){dm='joy';bm='joy';dx=390;dy=1510;bx=755;by=1450;}
 duck(k,dx,dy,1.26,t,{mood:dm,talk:talk('chotu'),flap,lift,rot});
 if(i===0||i===1){droplets(k,dx+15,dy-25,(u*2.4)%1);droplets(k,650,1410,(u*1.4+.24)%1);}
 animal(k,'bunny',bx,by,1.02,{t,mood:bm,talk:talk('bunny'),up:i===1?.72:i===3?.5:i>4?.75:0,look:-1,lift:i===5?Math.abs(sin(t*6))*16:0});
 if(i===0)k.badge('छपाक!',540,810,'#ffdf6b',61);
 if(i===1){for(let j=0;j<4;j++)k.ellipse(bx-85+j*56,by-150-j*36+sin(t*5+j)*18,9,17,'#b9f7ff','#4eacd1',3);}
 if(i===2)k.badge('ओह!',510,812,'#ffe4a4',54);
 if(i===3)k.heart(540,900,.65,'#ff93a9');
 if(i===4)k.sparkle(dx+90,dy-155,32,'#fff5b7');
 if(i===5)lotus(k,dx+145,dy+110,.87,t);
 if(i===6){k.heart(540,850,.9+sin(t*5)*.06);k.confetti(t,30);}
 reeds(k,-10,1920,1.2,t);reeds(k,1085,1920,1.1,t+.8);
 butterfly(k,190+sin(t*1.2)*70,1040+sin(t*2)*30,.63,t,'#ffb4ca');
 k.badge('बतख की मस्ती',540,525,k.YELLOW,45);
};
