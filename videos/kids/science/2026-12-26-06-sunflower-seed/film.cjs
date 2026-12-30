// Original sunflower growth animation. Time-lapse is illustrative, not real-time.
const {butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
function seed(k,x,y,s,t,face=true){
 k.group(x,y+4*Math.sin(t*3),s,.15+Math.sin(t*3)*.04,()=>{
  k.path('M0 -117 C83 -76 100 -12 65 64 Q18 139 -62 79 C-118 31 -92 -57 0 -117Z',k.linear(-85,-80,70,80,'#f0cc89','#b77c49','#715140'),k.INK,7);
  for(let j=0;j<4;j++)k.path(`M${-52+j*26} -62 Q${-75+j*40} -9 ${-41+j*29} 67`,null,'#f0c890b9',8);
  if(face){k.ellipse(-18,-5,13,20,'#fff');k.ellipse(25,-5,13,20,'#fff'); k.circle(-15,-1,8,k.INK,null);k.circle(28,-1,8,k.INK,null); k.path('M-17 29 Q4 55 25 29',null,k.INK,5);k.ellipse(-45,14,12,8,'#f7a892',null);k.ellipse(53,15,12,8,'#f7a892',null);}
 });
}
function sun(k,x,y,s,t){
 k.group(x,y,s,0,()=>{
  k.circle(0,0,162,k.radial(0,0,162,'#fff2a7d9','#ffdf6f00'),null);
  for(let j=0;j<12;j++){let a=j*Math.PI/6+t*.12; k.line([Math.cos(a)*72,Math.sin(a)*72,Math.cos(a)*103,Math.sin(a)*103],'#f9c55d',14);}
  k.circle(0,0,63,k.radial(-22,-24,104,'#fff5b3','#ffcb65','#ffad50'),k.INK,5);
  for(let j of [-1,1])k.circle(j*19,-8,6,k.INK,null);
  k.path('M-17 15 Q0 35 17 15',null,k.INK,4);
 });
}
function leaf(k,x,y,s,r,t){
 k.group(x,y,s,r+.03*Math.sin(t*3),()=>{
  k.path('M0 0 C-68 -70 -65 -162 0 -187 C86 -146 82 -58 0 0Z',k.linear(-68,-90,65,-90,'#3d9e64','#83d980','#37ac62'),k.INK,5);
  k.path('M0 -11 Q14 -80 0 -168',null,'#d1f0a7a5',5);
  for(let j=1;j<=3;j++){let yy=-j*42;k.line([0,yy,-35,yy-24],'#c6e899aa',3);k.line([0,yy,36,yy-29],'#c6e899aa',3);}
 });
}
function flower(k,x,y,s,t,bloom=1,face=true){
 k.group(x,y,s,.035*Math.sin(t*2),()=>{
  let b=k.clamp(bloom);
  for(let j=0;j<14;j++){
   let a=j*Math.PI*2/14+Math.sin(t)*.025; 
   k.group(Math.cos(a)*105*b,Math.sin(a)*105*b,Math.max(.01,.25+.75*b),a+Math.PI/2,()=>{
    k.path('M0 -145 C70 -160 72 -42 0 28 C-68 -45 -65 -154 0 -145Z',k.radial(-15,-104,146,'#fff5a0','#ffd35e','#f2a042'),k.INK,5);
   });
  }
  k.circle(0,0,120,k.radial(-34,-40,175,'#d89b59','#a66742','#7f4c38'),k.INK,6);
  for(let j=0;j<55;j++){let a=j*2.399963;let r=9.6*Math.sqrt(j);k.ellipse(Math.cos(a)*r,Math.sin(a)*r,5.5,7.5,'#f0bf80b9',null,0,a);}
  if(face){for(let j of [-1,1]){k.ellipse(j*42,-8,21,27,'#fff',k.INK,4);k.ellipse(j*42+3,-3,12,18,k.INK,null);k.circle(j*42, -13,5,'#fff',null);k.ellipse(j*70,43,19,11,'#fbb1a0',null);}k.path('M-29 34 Q0 77 29 34 Q0 48 -29 34Z',k.INK,null);k.ellipse(0,55,13,6,'#f7a8a7',null);}
 });
}
function landscape(k,t,ground=1500){
 k.bg('#72cbec','#f7efbf');
 for(let j=0;j<4;j++)k.cloud(((70+j*420+t*10)%1550)-200,650+(j%2)*125,.58);
 sun(k,880,720,.98,t);
 k.path('M-90 1230 Q190 1035 420 1230 Q720 1000 1160 1210 L1160 1930 L-90 1930Z','#b7dca8',null);
 k.path('M-90 1370 Q200 1170 525 1350 Q730 1140 1160 1335 L1160 1930 L-90 1930Z','#85c99a',null);
 k.rect(-100,ground,1280,600,0,k.linear(0,ground,0,1920,'#aadb8c','#52a779'),null);
 for(let j=0;j<20;j++){let x=(j*177+35)%1100,y=ground+80+(j*83)%250;k.path(`M${x} ${y} Q${x-8} ${y-23} ${x+Math.sin(t+j)*18} ${y-40}`,null,'#438966',5);if(j%5===0)k.circle(x,y-43,9,'#fff3b5',null);}
}
function soil(k,t,ground=1180){
 landscape(k,t,ground);
 k.path(`M-80 ${ground} Q100 ${ground-32} 280 ${ground} Q490 ${ground+17} 630 ${ground-8} Q900 ${ground-34} 1160 ${ground} L1160 1980 L-80 1980Z`,k.linear(0,ground,0,1920,'#d0a267','#a77655','#80553f'),k.INK,5);
 for(let j=0;j<44;j++){let x=(j*193+47)%1090,y=ground+48+(j*97)%730; k.ellipse(x,y,8+j%4*5,5+j%3*4,j%2?'#efd1a17b':'#6f473844',null,0,j*.41);}
 for(let j=0;j<13;j++)k.path(`M${j*91-25} ${ground} Q${j*91-15} ${ground-30} ${j*91-3} ${ground-51}`,null,'#528a61',7);
}
function water(k,x,y,s){
 k.group(x,y,s,0,()=>{
  k.path('M0 -52 C-17 -22 -39 0 -39 25 C-39 47 -21 63 0 63 C21 63 39 47 39 25 C39 0 17 -22 0 -52Z',k.linear(0,-80,0,75,'#d8fbff','#69d4f2','#3599df'),k.INK,4);
  k.ellipse(-14,16,8,17,'#ffffffa0',null,0,.4);
 });
}
function can(k,x,y,s,t){
 k.group(x,y,s,-.33+.03*Math.sin(t*3),()=>{
  k.path('M20 -44 L96 -69 L157 -141 L183 -121 L130 -13 L47 24Z','#99d6e9',k.INK,5);
  k.path('M-92 -52 Q-185 -91 -179 30 Q-175 89 -93 64',null,k.INK,23);
  k.path('M-92 -52 Q-185 -91 -179 30 Q-175 89 -93 64',null,'#9fe0ef',13);
  k.rect(-100,-80,180,180,24,k.linear(-90,-60,60,120,'#c2f0ed','#5bb5c7'),k.INK,6);
  k.ellipse(-10,-78,57,16,'#426e84',k.INK,4);
  k.heart(-9,12,.48,'#ffe0a3');
 });
}
function plant(k,x,y,h,t,bloom=0,foliage=.7){
 const sway=Math.sin(t*2)*h*.018;
 let top=y-h;
 k.path(`M${x} ${y} Q${x-34+sway} ${y-h*.52} ${x+sway} ${top}`,null,k.INK,22);
 k.path(`M${x} ${y} Q${x-34+sway} ${y-h*.52} ${x+sway} ${top}`,null,'#469e59',15);
 if(h>120){let s=Math.min(1.4,h/360)*foliage;
 leaf(k,x-13,y-h*.28,s,-1.03,t);
 leaf(k,x-14+sway*.6,y-h*.53,s,1.04,t+1);
 if(h>400){leaf(k,x+sway*.6,y-h*.71,.82*s,-.95,t+2);}
 }
 if(bloom>0)flower(k,x+sway,top,Math.max(.25,Math.min(1.05,h/660)),t,bloom,true);
 else leaf(k,x+sway,top+5,Math.max(.16,Math.min(.62,h/310)),.15,t);
}
function roots(k,x,y,t,p){
 let h=225*k.clamp(p);
 if(h<3)return;
 k.path(`M${x} ${y} C${x+30} ${y+h*.3} ${x-35} ${y+h*.52} ${x+18} ${y+h}`,null,'#f7d8a1',15);
 for(let j=0;j<5;j++){let yp=y+(j+1)*h/6;let dx=(j%2?1:-1)*Math.min(104,h*.5);k.path(`M${x} ${yp} Q${x+dx*.7} ${yp+25} ${x+dx} ${yp+58}`,null,'#efdaa5',8);}
}
function bee(k,x,y,s,t){
 k.group(x,y,s,Math.sin(t*3)*.16,()=>{
  k.ellipse(-26,-32,37,23,'#ddf9ffda',k.INK,3,Math.sin(t*30)*.7);k.ellipse(27,-31,37,23,'#ddf9ffda',k.INK,3,-Math.sin(t*30)*.7);
  k.ellipse(0,0,56,32,'#ffdc67',k.INK,5);k.path('M-27 -28 Q-15 2 -27 27 M0 -29 Q12 0 0 29',null,k.INK,12);
  k.circle(36,-3,27,'#ffe289',k.INK,4);k.circle(42,-9,5,k.INK,null);k.path('M44 7 Q51 14 56 6',null,k.INK,3);k.line([40,-28,53,-44],k.INK,4);k.circle(54,-44,5,k.INK,null);
 });
}
module.exports=function film(k,i,u,t,v){
 const p=k.smooth(u), gr=1180;
 if(i===0){
  landscape(k,t,1550);
  plant(k,743,1560,650,t,1);
  k.ellipse(270,1570,150,32,'#1a492d40',null);
  seed(k,286,1410,1.1,t);
  k.badge('छोटा बीज, बड़ा फूल!',540,1760,'#ffe399',54);
  for(let j=0;j<7;j++)k.sparkle(670+j%3*90,1050+(j*67)%300,14+Math.sin(t+j)*5,'#fff4b3');
 }else if(i===1){
  soil(k,t,gr);
  let y=k.lerp(1040,1370,k.smooth(u*1.35));
  seed(k,540,y,1.04,t);
  k.badge('नरम मिट्टी',540,1650,'#ffc990',55);
 }else if(i===2){
  soil(k,t,gr);
  can(k,250,850,1.25,t);
  for(let j=0;j<14;j++){let a=(t*.85+j*.091)%1;water(k,450+j%3*28+a*82,900+a*550,.22+(j%3)*.09);}
  seed(k,540,1370,1.01+.18*p,t);
  k.ellipse(542,1555,155,32,'#c1e5d070',null);
  k.badge('पानी',540,1740,'#b6eafb',54);
 }else if(i===3){
  soil(k,t,gr);
  seed(k,540,1370,.82,t,false);
  roots(k,540,1400,t,p);
  k.path(`M540 1330 Q530 ${k.lerp(1330,1150,p)} 540 ${k.lerp(1330,960,p)}`,null,k.INK,18);
  k.path(`M540 1330 Q530 ${k.lerp(1330,1150,p)} 540 ${k.lerp(1330,960,p)}`,null,'#5eb86d',12);
  if(u>.25){leaf(k,540,k.lerp(1330,960,p),Math.max(.1,.55*p),-.6,t);}
  if(u>.6)k.badge('जड़ नीचे, अंकुर ऊपर',540,1755,'#e3eeb1',45);
 }else if(i===4){
  landscape(k,t,1550);
  plant(k,505,1550,430,t,0,1.1);
  for(let j=0;j<6;j++){
   let q=(u*1.9+j*.17)%1;
   let x=k.lerp(825,520+Math.sin(j)*95,q),y=k.lerp(795,1190+Math.cos(j)*50,q);
   k.group(x,y,.45+q*.28,.5,()=>k.sparkle(0,0,26,'#ffe57c'));
  }
  k.badge('धूप से भोजन',540,1760,'#ffde78',54);
 }else if(i===5){
  landscape(k,t,1550);
  let h=k.lerp(430,670,p),b=k.smooth((u-.53)*2.4);
  plant(k,540,1550,h,t,b,.95);
  // A tiny moving day-night clock hints at time passing.
  k.group(200,900,1,0,()=>{
   k.circle(0,0,92,'#fff6dc',k.INK,5);
   k.circle(0,0,68,'#ffce68',null);
   let a=u*Math.PI*5;k.line([0,0,Math.sin(a)*54,-Math.cos(a)*54],k.INK,8);
   k.line([0,0,Math.sin(a/3)*36,-Math.cos(a/3)*36],k.INK,10);k.circle(0,0,9,k.INK,null);
  });
  k.badge('कई दिन बाद...',540,1760,'#ffe49b',48);
 }else{
  landscape(k,t,1600);
  plant(k,540,1600,660,t,1);
  bee(k,760+Math.sin(t*2.1)*135,995+Math.cos(t*2.3)*95,1.08,t);
  butterfly(k,220+Math.sin(t*1.8)*110,1320+Math.cos(t*2)*50,.72,t,'#f69ec0');
  for(let j=0;j<8;j++)k.sparkle(350+j*53,920+Math.sin(t*2+j)*82,15+Math.sin(t+j)*5,'#fff8b2');
  if(i===7){k.badge('पानी + धूप + समय',540,1760,'#ffe18a',49);}
 }
};
