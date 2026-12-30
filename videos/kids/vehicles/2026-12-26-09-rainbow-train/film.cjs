const RED='#ed6566', BLUE='#52a9d9', GOLD='#ffcf59', GREEN='#54a776', COL=[RED,BLUE,GOLD];
function sun(k,x,y,r,t){
 for(let j=0;j<12;j++){const a=j*Math.PI/6+t*.08;k.line([x+Math.cos(a)*(r+12),y+Math.sin(a)*(r+12),x+Math.cos(a)*(r+28),y+Math.sin(a)*(r+28)],'#f8c865',8)}
 k.circle(x,y,r,k.radial(x-r*.28,y-r*.26,r*1.5,'#fff2aa','#ffd56c'),null);
}
function landscape(k,t,p){
 k.bg('#66c2e6','#fcf1bc');
 sun(k,840,610,90,t);
 for(let j=0;j<5;j++)k.cloud(((j*360+t*13)%1500)-200,675+(j%2)*120,.72+(j%3)*.14,'#fffaf2');
 k.path('M-100 1290 Q170 870 435 1180 Q700 820 1240 1130 L1240 1600 L-100 1600Z','#99b9b9',null);
 k.path('M-100 1390 Q200 1110 520 1280 Q800 1060 1240 1240 L1240 1650 L-100 1650Z','#91bd98',null);
 k.rect(-100,1380,1280,700,0,k.linear(0,1380,0,1950,'#d5e5a3','#90c791','#66ac82'),null);
 for(let j=0;j<13;j++){
   const x=(1080+j*157+35)%1080;
   k.line([x,1690+(j%3)*70,x-8,1660+(j%3)*70,x+9,1687+(j%3)*70],'#428561',7);
 }
}
function house(k,x,y,s,roof,wall,window,t){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,8,120,21,'#395d5530',null);
  k.rect(-96,-198,192,198,16,wall,k.INK,6);
  k.poly([-125,-188,0,-324,125,-188],roof,k.INK,6);
  k.line([-112,-200,0,-318,112,-200],'#ffffff65',9);
  k.rect(18,-120,48,120,8,'#b7a188',k.INK,5);
  k.rect(-69,-153,59,75,8,window,k.INK,5);
  k.line([-39,-148,-39,-82],k.INK,4);k.line([-65,-115,-15,-115],k.INK,4);
  k.circle(56,-60,5,'#806a60',null);
  k.rect(-114,0,228,14,7,'#769990',k.INK,4);
 });
}
function flower(k,x,y,s,c,t){
 k.group(x,y,s,Math.sin(t*2+x)*.1,()=>{
   k.line([0,0,0,-65],'#479478',8);k.ellipse(-14,-24,20,9,'#61ac72',null,-.45);k.ellipse(15,-40,20,9,'#61ac72',null,.45);
   for(let j=0;j<5;j++){const a=j*2*Math.PI/5;k.ellipse(Math.cos(a)*22,-68+Math.sin(a)*22,17,12,c,k.INK,2,a)}
   k.circle(0,-68,10,'#f6ba67',k.INK,3);
 });
}
function track(k,t,moving){
 k.path('M-100 1525 Q450 1480 1180 1525 L1180 1670 Q450 1650 -100 1670Z','#ceb395',null);
 for(let j=-1;j<13;j++){const x=j*110-(moving?t*145%110:0);k.line([x,1520,x-15,1660],'#977d68',29);k.line([x,1520,x-15,1660],'#ceb38a',11)}
 k.path('M-100 1540 Q450 1498 1180 1540',null,'#536779',16);k.path('M-100 1635 Q450 1614 1180 1635',null,'#536779',16);
 k.path('M-100 1535 Q450 1493 1180 1535',null,'#e9f2f2',4);k.path('M-100 1630 Q450 1609 1180 1630',null,'#e9f2f2',4);
}
function wheel(k,x,y,r,t,speed){
 k.circle(x,y,r,'#303949',k.INK,6);k.circle(x,y,r*.70,'#557384','#26384c',5);k.group(x,y,1,t*speed,()=>{
   for(let j=0;j<6;j++){const a=j*Math.PI/3;k.line([0,0,Math.cos(a)*r*.62,Math.sin(a)*r*.62],'#c6e2dc',8)}
 });k.circle(x,y,r*.24,GOLD,k.INK,4);
}
function engine(k,x,y,s,t,move,level,happy){
 k.group(x,y,s,0,()=>{
  const lift=move?Math.sin(t*9)*4:0;
  k.ellipse(0,10,165,20,'#233b4a3b',null);
  k.group(0,lift,1,0,()=>{
   k.path('M-154 -77 L-171 -45 L-130 -20 L143 -20 L143 -81Z','#446d8b',k.INK,6);
   k.rect(-100,-190,119,139,16,k.linear(-100,-190,15,-51,'#88c3dc','#327baf'),k.INK,6);
   k.rect(-105,-204,135,31,13,'#315e87',k.INK,5);k.rect(-85,-173,69,65,12,'#cdf1f4',k.INK,5);
   k.rect(2,-136,141,86,35,k.linear(2,-136,142,-65,'#f98e7f','#cc515a'),k.INK,6);
   k.rect(91,-186,24,57,8,'#4b6380',k.INK,5);k.rect(80,-194,45,16,8,'#384b6c',k.INK,5);
   k.rect(14,-155,24,19,8,GOLD,k.INK,4);k.poly([141,-71,175,-24,132,-24],'#fa9968',k.INK,4);
   k.circle(111,-105,17,'#fff6e2',k.INK,3);k.circle(116,-105,8,k.INK,null);k.circle(118,-109,3,'#fff',null);
   k.circle(81,-105,15,'#fff6e2',k.INK,3);k.circle(86,-105,7,k.INK,null);
   k.ellipse(125,-85,10,6,'#ffc1b1',null);
   if(level>.12)k.ellipse(100,-77,19,7+level*15,k.INK,null);else k.path(happy?'M82 -81 Q102 -60 121 -81':'M82 -74 Q102 -88 121 -74',null,k.INK,5);
   k.circle(147,-98,13,GOLD,k.INK,4);k.ellipse(147,-101,6,5,'#fff0b7',null);
  });
  wheel(k,-100,-25,39,t,move?8:0);wheel(k,70,-25,44,t,move?8:0);
  if(move){for(let j=0;j<4;j++){const p=(t*.85+j*.25)%1;k.c.globalAlpha=(1-p)*.7;k.ellipse(104-p*130,-220-p*105,17+p*28,14+p*24,'#fffdf4',null);k.c.globalAlpha=1}}
 });
}
function cart(k,x,y,s,t,move,c,empty=false){
 k.group(x,y,s,0,()=>{
   k.ellipse(0,10,92,12,'#26445433',null);
   k.rect(-106,-42,212,17,5,'#465f77',k.INK,5);
   k.rect(-92,-125,184,85,15,c,k.INK,5);
   k.rect(-82,-117,164,19,7,'#ffffff88',null);
   if(!empty){for(let j=0;j<3;j++)k.circle(-53+j*53,-147,26,c,k.INK,5)}
   wheel(k,-53,-19,26,t,move?8:0);wheel(k,53,-19,26,t,move?8:0);
 });
}
function train(k,x,y,s,t,move,level,empties){
 // Carriages trail a cheerful right-facing locomotive.
 for(let j=2;j>=0;j--){const a=x-(230+j*210)*s;k.line([a+95*s,y-42*s,a+139*s,y-42*s],'#405267',8);cart(k,a,y,s,t,move,COL[j],j<empties)}
 engine(k,x,y,s,t,move,level,true);
}
function stars(k,x,y,t,u,c){
 for(let j=0;j<13;j++){const a=j*2.4,q=(u*1.8+j*.08)%1;k.sparkle(x+Math.cos(a)*(40+210*q),y+Math.sin(a)*(40+180*q),13+16*(1-q),c)}
}
function splash(k,x,y,u,c){let p=k.smooth(u);for(let j=0;j<9;j++){const q=Math.min(1,p+j*.035),a=j*2.399;k.circle(x+Math.cos(a)*q*170,y+Math.sin(a)*q*110,Math.max(2,20*(1-q)),c,null)}}
module.exports=function(k,i,u,t,level){
 const p=k.smooth(u), lerp=k.lerp;
 landscape(k,t,p);
 const r=i>=3, b=i>=4, yellow=i>=5;
 if(i===0){
  house(k,290,1350,1.55,'#938e8b','#d9d3c4','#b8bac3',t);
  house(k,765,1370,1.40,'#938e8b','#c3beb4','#b8bac3',t);
  for(let j=0;j<7;j++) flower(k,180+j*122,1445,.9,'#bfc4b8',t);
  track(k,t,false);
  k.badge('रंग कहाँ गए?',540,850,'#fff0b6',54);stars(k,540,920,t,u,'#f8f2db');
 }else{
  const roofs=r?RED:'#938e8b',win=b?BLUE:'#b8bac3';
  house(k,270,1375,1.22,roofs,'#f4dec0',win,t);house(k,780,1400,1.2,roofs,'#f5ddb5',win,t);
  for(let j=0;j<7;j++)flower(k,155+j*126,1460,.85,yellow?GOLD:'#bfc4b8',t);
  track(k,t,i===1||i===5);
  if(i===1){train(k,lerp(250,823,p),1600,.92,t,true,level,0)}
  if(i===2){train(k,786,1622,.75,t,false,0,0);const q=k.smooth(u*.9);k.poly([149,1150,270,985,391,1150],q>.35?RED:'#938e8b',k.INK,6);splash(k,270,1100,u,RED);k.badge('लाल',540,840,'#ef827e',54)}
  if(i===3){train(k,772,1618,.76,t,false,0,1);k.rect(186,1191,71,90,9,u>.25?BLUE:'#b8bac3',k.INK,5);splash(k,223,1240,u,BLUE);k.badge('नीला',540,840,'#7bd8f1',54)}
  if(i===4){train(k,770,1621,.76,t,false,level,2);for(let j=0;j<5;j++)flower(k,280+j*130,1475,Math.max(.2,Math.min(1.2,k.pop((u-j*.08)*2.7))),GOLD,t);stars(k,534,1350,t,u,GOLD);k.badge('पीला',540,840,'#ffdc73',54)}
  if(i>=5){
   train(k,lerp(650,820*(i===5?1:0.94),p),1625,.77,t,i===5, i===6?level:0,3);
   for(let j=0;j<3;j++){const color=COL[j];k.circle(400+j*140,840,54,color,k.INK,6);k.sparkle(400+j*140,740,14+Math.sin(t*4+j)*5,'#fff9dc')}
   if(i===6){k.heart(540,1010,1.25+Math.sin(t*5)*.12);k.confetti(t,34)}
  }
 }
};
