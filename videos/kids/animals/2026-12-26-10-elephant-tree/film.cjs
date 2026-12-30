// Original illustrated elephant, articulated ears, walking feet and curved trunk.
const SKIN='#92b4dd', EDGE='#466b91', PINK='#f0b6c7', INK='#26314c';
function forest(k,t,wet=false){
  k.bg('#77cce8',wet?'#dcf1b7':'#fff1c5');
  const sx=830, sy=610; k.circle(sx,sy,125,k.radial(sx,sy,126,'#fff8bd','#ffe080','#ffe98900'),null);
  k.circle(sx,sy,82,'#ffe48b',null);
  for(let j=0;j<4;j++)k.cloud(((j*405+t*9)%1500)-200,640+(j%2)*165,.8,'#fff9ef');
  k.path('M-100 1350 Q180 1000 440 1250 Q740 950 1200 1270 L1200 1600 L-100 1600Z','#9ccdb7',null);
  k.path('M-100 1440 Q150 1240 360 1390 Q690 1100 1200 1300 L1200 1660 L-100 1660Z','#74b79c',null);
  k.rect(-100,1430,1280,620,0,k.linear(0,1430,0,1920,wet?'#d8e7a4':'#e5dda2','#99c58e','#84b87b'),null);
  for(let j=0;j<13;j++){const x=(j*174+38)%1080,y=1490+(j*83)%420;k.line([x,y,x-15,y-21,x,y,x+11,y-29],'#468b65',5);if(j%5===0)k.circle(x+11,y-29,6,'#ffdc8d',null)}
  k.path('M-100 1880 Q210 1735 480 1900 L-100 1980Z','#729a73',null);
  k.path('M850 1920 Q1000 1730 1150 1870 L1150 1980Z','#719d70',null);
}
function tree(k,x,y,s,green,t,wet=0){
  k.group(x,y,s,0,()=>{
    k.ellipse(0,6,183,24,'#355f552b',null);
    k.ellipse(0,4,128,34,wet?'#9f9370':'#b7a274','#826d55',4);
    if(!wet){for(let j=0;j<5;j++){const a=j*Math.PI/5;k.line([Math.cos(a)*35,Math.sin(a)*16,Math.cos(a+.2)*72,Math.sin(a+.2)*28,Math.cos(a)*105,Math.sin(a)*38],'#997c58',4)}}
    const sway=Math.sin(t*1.8)*4;
    k.path('M-35 5 C-15 -100 -32 -190 -12 -288 L37 -287 C17 -145 39 -80 51 5Z',k.linear(-45,-200,50,0,'#c1976e','#9a704e'),INK,6);
    k.path('M-6 -140 Q-72 -208 -114 -226 M18 -190 Q80 -255 120 -265 M13 -280 Q-35 -358 -57 -400',null,'#976d50',24);
    k.path('M-6 -140 Q-72 -208 -114 -226 M18 -190 Q80 -255 120 -265 M13 -280 Q-35 -358 -57 -400',null,'#c2966e',12);
    if(green>0){
      const p=Math.max(.01,green);
      const leaves=[[-111,-272,92],[-54,-370,104],[36,-346,102],[117,-283,88],[18,-244,109]];
      for(let j=0;j<leaves.length;j++){const [lx,ly,r]=leaves[j];const q=Math.max(.01,Math.min(1,p*1.8-j*.14));k.circle(lx+sway,ly,r*q,k.radial(lx-24,ly-30,r*1.5,'#b6e99c','#72c68b','#429b71'),null)}
      for(let j=0;j<6;j++){const a=j*2.4;k.ellipse(Math.sin(a)*120+sway,-290+Math.cos(a)*90,25*p,12*p,'#d5ef95',null,a)}
    }else{
      for(let j=0;j<4;j++)k.group(-105+j*69,-225-j%2*50,.7,0,()=>{
        const a=Math.sin(t*2+j)*.2;k.ellipse(0,15,16,27,'#c4b064',INK,4,a);k.line([0,0,0,32],'#b19857',4)
      });
    }
    if(wet)k.ellipse(30,14,87,22,'#6b8f8f60',null);
  });
}
function elephant(k,x,y,s,t,opts={}){
 const {walk=0,trunk='idle',talk=0,mood='happy',face=1}=opts;
 const step=Math.sin(t*8)*walk, sway=Math.sin(t*3)*3;
 k.ellipse(x,y+5,156*s,30*s,'#2a53563a',null);
 k.group(x,y-Math.abs(step)*10*s,s*face,0,()=>{
  // Back legs, tail, body and front feet, carefully layered.
  const leg=(lx,ly,st,near)=>{k.group(lx,ly,1,st*.13,()=>{
   k.path('M-29 -100 Q-39 -51 -35 -4 Q0 16 35 0 L35 -90Z',near?'#8eb5dc':'#7599c4',INK,5);
   k.rect(-35,-8,75,21,10,near?'#7fa8d1':'#6f96c0',INK,4);
   for(let j=0;j<3;j++)k.ellipse(-20+j*20,3,6,5,'#dde4f2',null);
  })};
  leg(-76,0,step,false);leg(82,0,-step,false);
  k.path('M-145 -136 Q-207 -130 -194 -61 Q-180 -42 -176 -70',null,INK,10);
  k.path('M-145 -136 Q-207 -130 -194 -61 Q-180 -42 -176 -70',null,SKIN,6);
  k.ellipse(-179,-60,14,20,EDGE,INK,3,.5);
  k.ellipse(-50,-151,143,128,k.radial(-107,-211,220,'#b5cfeb',SKIN,'#608ab8'),INK,6);
  leg(-91,0,-step,true);leg(32,0,step,true);
  k.ellipse(-45,-156,82,77,'#c8dbe540',null);
  // Ear flaps are attached to the head and flutter with emotion.
  k.group(30,-212,1,.12+Math.sin(t*4)*.04,()=>{
    k.path('M12 -79 C-75 -135 -138 -83 -122 -8 C-115 62 -36 96 25 39Z',k.linear(-130,-80,30,50,'#6c9bc9','#b0cce8'),INK,6);
    k.path('M-6 -61 C-72 -100 -104 -58 -88 -9 C-78 40 -29 59 8 23Z',PINK,null);
  });
  k.group(87,-220+sway,1,.04*Math.sin(t*2),()=>{
    k.ellipse(0,-9,95,99,k.radial(-29,-54,150,'#bfd9ef',SKIN,'#78a2d2'),INK,6);
    // A tiny forehead tuft and moving brows.
    k.path('M-19 -98 Q-3 -115 12 -97 M4 -103 Q26 -119 32 -95',null,EDGE,7);
    const blink=(t%3.8)<.1;
    if(!blink){k.ellipse(34,-21,21,mood==='sad'?22:28,'#fff9e9',INK,4);k.ellipse(41,-15,11,16,INK,null);k.circle(45,-22,5,'#ffffff',null)}
    else k.path('M14 -15 Q34 6 55 -15',null,INK,5);
    k.path(mood==='sad'?'M9 -60 Q31 -43 51 -64':'M9 -53 Q34 -70 55 -53',null,INK,5);
    k.ellipse(46,17,18,10,'#f4b8c6',null);
    if(talk>.12)k.ellipse(20,45,17,8+talk*15,INK,null);else k.path(mood==='sad'?'M5 49 Q23 27 43 49':'M5 34 Q23 58 42 35',null,INK,5);
    // Curved trunk, with activity-specific control points.
    let path;
    if(trunk==='down')path='M69 18 C129 59 105 107 145 165 Q170 189 202 191';
    else if(trunk==='spray')path='M69 18 C131 51 131 101 173 101 Q207 94 210 58';
    else if(trunk==='up')path='M69 18 C130 46 148 9 148 -43 Q148 -58 168 -63';
    else path='M69 18 C127 65 151 100 189 '+(79+Math.sin(t*3)*14)+' Q217 42 198 24';
    k.path(path,null,INK,47);k.path(path,null,SKIN,37);
    k.path(trunk==='down'?'M94 56 Q115 68 126 65':trunk==='up'?'M100 30 Q117 39 130 30':'M109 44 Q130 56 144 51',null,EDGE,5);
    k.path(trunk==='down'?'M166 178 Q177 178 183 171':'M169 82 Q185 84 190 73',null,EDGE,4);
    // Small ivory tusk points outward, not threatening.
    k.path('M68 37 Q94 59 99 41 Q88 39 77 31Z','#fff6d7',INK,4);
  });
 });
}
function pond(k,t){
 k.ellipse(745,1650,290,155,'#b3b08a',null);
 k.ellipse(747,1640,274,139,k.radial(640,1605,330,'#93dbed','#58b5d6','#4388b8'),INK,6);
 for(let i=0;i<7;i++){const x=575+(i%3)*126,y=1600+i*12;k.ellipse(x,y,40+Math.sin(t*2+i)*6,10,null,'#ecfbf9a0',5)}
 for(let j=0;j<3;j++){const a=j*.9;k.ellipse(950-j*50,1650+j*35,27,14,'#73c59b',INK,3,a)}
}
function drops(k,sx,sy,ex,ey,t,down=false){
 for(let j=0;j<13;j++){const p=(t*1.35+j/13)%1,q=down?1-p:p;
   const x=k.lerp(sx,ex,q),y=k.lerp(sy,ey,q)-Math.sin(q*Math.PI)*(down?38:160);
   const r=9+(j%3)*3;k.ellipse(x,y,r,r*1.5,'#65cdf0', '#348bb8',3,-.5);
   k.ellipse(x-2,y-4,r*.25,r*.42,'#e4fbff',null);
 }
}
function ripple(k,x,y,t){for(let j=0;j<3;j++){const p=(t*1.5+j/3)%1;k.c.globalAlpha=1-p;k.ellipse(x,y,16+p*110,5+p*32,null,'#dcf8fb',5);k.c.globalAlpha=1}}
function firefly(k,t){for(let j=0;j<5;j++){const x=130+j*188+Math.sin(t*2+j)*22,y=1000+Math.cos(t*1.2+j)*140;k.sparkle(x,y,10+Math.sin(t*3+j)*4,'#fff0a0')}}
module.exports=function(k,i,u,t,level){
 const p=k.smooth(u);
 forest(k,t,i>=4);
 if(i===0){
   tree(k,610,1640,1.5,0,t);
   k.group(610,810,Math.max(.01,k.pop(u*2.2)),0,()=>{k.circle(0,0,70,'#ffe1a4',INK,6);k.text('?',0,4,97,INK,120)});
   for(let j=0;j<6;j++){const x=300+j*110;k.line([x,1020+Math.sin(j+t)*14,x-13,1070+Math.sin(j+t)*14],'#f2bb6b',8)}
 }else if(i===1){
   tree(k,800,1630,1.32,0,t);
   elephant(k,k.lerp(175,355,p),1630,1.32,t,{walk:.5*(1-p),talk:level,mood:'sad'});
   k.heart(660,1060,.6+Math.sin(t*4)*.06);
 }else if(i===2){
   pond(k,t);
   elephant(k,360,1550,1.45,t,{trunk:'down',mood:'happy'});
   drops(k,770,1650,779,1510,t,true);ripple(k,745,1650,t);
   k.badge('तालाब',730,1250,'#b9e7ef',44);
 }else if(i===3){
   tree(k,810,1640,1.3,0,t);
   elephant(k,k.lerp(180,380,p),1640,1.35,t,{walk:1,trunk:'up',talk:level});
   k.circle(k.lerp(430,650,p),1110,34,'#c7edff','#338fb6',5);k.ellipse(k.lerp(430,650,p)-5,1101,7,12,'#fff',null);
 }else if(i===4){
   tree(k,830,1630,1.3,0,t,p);
   elephant(k,330,1630,1.4,t,{trunk:'spray',mood:'happy'});
   drops(k,745,1390,820,1644,t);ripple(k,823,1640,t);
   for(let j=0;j<5;j++)k.sparkle(730+j*50,1550+Math.sin(t*4+j)*20,13,'#f1fdff');
 }else if(i===5){
   elephant(k,285,1650,1.1,t,{trunk:'idle'});
   tree(k,760,1640,1.4,p,t,1);
   const ang=p*Math.PI;
   k.circle(540+Math.cos(ang)*240,950-Math.sin(ang)*120,43,'#ffdd71',INK,4);
   k.badge('कुछ दिन बाद',540,790,'#fff3a5',47);
   firefly(k,t);
 }else{
   tree(k,790,1640,1.55,1,t,1);
   k.ellipse(510,1650,290,55,'#578a7950',null);
   elephant(k,325,1650,1.4,t,{trunk:'up',talk:level});
   k.heart(510,1000,1.1+Math.sin(t*4)*.1);
   firefly(k,t);k.confetti(t,24);
 }
};
