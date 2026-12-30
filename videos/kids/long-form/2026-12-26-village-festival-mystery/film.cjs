// Native 1920x1080 vector staging for a colorful village mystery.
const {vehicle}=require('../../../../engines/canvas/kids-themes.cjs');
const {butterfly,burst}=require('../../../../engines/canvas/enhanced-art.cjs');
const script=require('./script.json');
const W=1920,H=1080, colors=['#eb6159','#ffd65b','#55a9e8','#68bf68'];
function sky(k,t){
 const c=k.c;c.fillStyle=k.linear(0,0,0,H,'#72c9ec','#f8eec1');c.fillRect(-200,-200,2320,1480);
 k.circle(1550,260,185,k.radial(1550,260,185,'#fff5b6','#ffefb466','#ffff0000'),null);
 for(let j=0;j<5;j++) k.cloud((j*470+t*13)%2350-170,195+(j%2)*98,1.0);
 k.path('M-80 610 Q225 340 590 560 Q820 370 1120 540 Q1490 350 2000 600 L2020 1100 L-80 1100Z','#aedaaf',null);
 k.path('M-80 695 Q420 475 770 650 Q1270 460 2020 670 L2020 1100 L-80 1100Z','#8bc991',null);
}
function tree(k,x,y,s,t){
 k.group(x,y,s,Math.sin(t*1.4+x)*.012,()=>{
  k.ellipse(0,0,117,18,'#204b3728',null);
  k.path('M-26 0 L-21 -260 Q4 -290 33 -260 L40 0Z',k.linear(-40,0,42,0,'#916849','#c6935d','#6c543c'),k.INK,5);
  for(let j=0;j<4;j++){let a=(j%2?52:-55),b=-260-Math.floor(j/2)*92,r=92+j%2*14;k.circle(a,b,r,k.radial(a-28,b-33,r*1.6,'#c3eaa1','#75bb79','#468965'),null);}
 });
}
function ground(k,area,t){
 k.rect(-160,685,2240,475,0,k.linear(0,685,0,H,'#a6d98a','#69b979','#438963'),null);
 if(area==='field'||area==='orchard'||area==='hill')return;
 k.path('M-100 805 Q820 660 2020 790 L2020 1100 L-100 1100Z',k.linear(0,725,0,1100,'#85939d','#596772'),null);
 k.path('M-100 805 Q820 660 2020 790',null,'#fff3d1',13);
 for(let j=0;j<9;j++)k.line([j*249-100,960+(j%2)*10,j*249+20,960+(j%2)*10],'#eee2c6',13);
}
function house(k,x,y,s,col='#edb174'){
 k.group(x,y,s,0,()=>{
  k.rect(-138,-240,276,245,15,col,k.INK,6);
  k.poly([-168,-234,0,-378,168,-234], '#b95d59',k.INK,7);
  k.rect(-39,-116,78,120,6,'#805f5c',k.INK,4);
  k.rect(-110,-185,53,64,6,'#bce5e5',k.INK,4);k.rect(57,-185,53,64,6,'#bce5e5',k.INK,4);
  k.line([-83,-183,-83,-123],'#86665b',4);k.line([83,-183,83,-123],'#86665b',4);
 });
}
function flower(k,x,y,s,t){
 k.group(x,y,s,.06*Math.sin(t*2+x),()=>{
  k.line([0,0,0,-110],'#5b9b66',8);
  k.ellipse(-15,-58,25,13,'#78c07b',null,0,.35);k.ellipse(22,-75,24,12,'#78c07b',null,0,-.55);
  for(let j=0;j<10;j++){const a=j*Math.PI*2/10;k.ellipse(Math.cos(a)*34,-117+Math.sin(a)*34,22,13,'#ffd65b',k.INK,3,a);}
  k.circle(0,-117,25,'#986247',k.INK,4);
  for(let j=0;j<6;j++)k.circle(Math.cos(j)*12,-117+Math.sin(j)*12,3,'#f1ca8c',null);
 });
}
function flag(k,x,y,s,c,t,rot=0){
 k.group(x,y,s,rot,()=>{
  const f=Math.sin(t*6+x*.01)*12;
  k.path(`M-75 -20 Q-27 ${-25+f} 75 -15 L49 102 Q0 68 -75 85Z`,c,k.INK,5);
  k.path('M-58 -6 Q5 -12 58 0',null,'#ffffff91',6);
  k.line([-82,-28,-62,-25],'#6e9bc9',8);
 });
}
function bunting(k,t,present){
 k.line([380,510,380,890],'#9b7249',17);k.line([1540,510,1540,890],'#9b7249',17);
 k.path('M380 510 Q960 745 1540 510',null,'#684f52',9);
 for(let j=0;j<4;j++){let x=520+j*295,y=570+66*Math.sin((j+1)*Math.PI/5);if(j<present)flag(k,x,y,.85,colors[j],t,.04*Math.sin(t+j));else{k.circle(x-58,y-11,8,'#f5dfb1',k.INK,3);}}
}
function basket(k,x,y,s,colCount,t){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,0,170,22,'#314b352f',null);
  for(let j=0;j<colCount;j++){k.group(-110+j*65,-110,1,.15*(j-1),()=>{k.rect(-35,-80,70,95,8,colors[j],k.INK,5);k.line([-22,-44,20,-44],'#ffffff88',5);});}
  k.path('M-168 -115 L168 -115 L130 9 Q0 25 -130 9Z',k.linear(0,-115,0,10,'#f7d191','#b37c52'),k.INK,6);
  for(let j=0;j<3;j++)k.line([-140+j*7,-91+j*37,140-j*7,-91+j*37],'#a1734d',7);
  for(let j=0;j<8;j++)k.line([-136+j*38,-112,-115+j*32,8],'#e4b57e',8);
  k.rect(-180,-130,360,25,10,'#f7ce99',k.INK,5);
 });
}
function market(k,t){
 for(let j=0;j<3;j++){
  let x=330+j*630;
  k.rect(x-210,410,420,305,18,['#f4b381','#f3cb91','#9ccfbb'][j],k.INK,5);
  k.rect(x-180,565,360,100,7,'#9b694c',k.INK,5);
  for(let z=0;z<6;z++)k.rect(x-215+z*72,400,72,72,7,z%2?'#fff2d9':colors[j],k.INK,2);
  for(let z=0;z<5;z++){let xx=x-125+z*62,yy=603+Math.sin(z)*10;k.circle(xx,yy,28,j===0?'#e85756':j===1?'#ffce65':'#79b66a',k.INK,4);k.line([xx,yy-28,xx+4,yy-40],'#589b6a',6);}
 }
}
function stage(k,area,t){
 sky(k,t);ground(k,area,t);
 if(area==='square'){
  for(let j=0;j<4;j++)house(k,200+j*500,718,.78,['#e8b47c','#f1c5a1','#c8b4d7','#b9d5ae'][j]);
  k.rect(330,800,1260,190,28,'#d6a6a5',k.INK,6);
  for(let j=0;j<10;j++){let x=420+j*120;k.circle(x,944,18,colors[j%4],null);}
 }else if(area==='market')market(k,t);
 else if(area==='lane'){
  house(k,230,760,.9);house(k,1630,730,.79,'#98cdbb');tree(k,620,730,.75,t);tree(k,1430,750,.7,t);
 }else if(area==='field'){
  k.path('M-100 960 Q650 650 2020 850 L2020 1130 L-100 1130Z','#c7a27b',null);
  for(let j=0;j<12;j++)flower(k,70+j*169,790+(j%3)*38,.8+(j%2)*.22,t);
  k.line([0,745,1920,745],'#b68d65',10);
  for(let j=0;j<11;j++)k.line([j*195,690,j*195,812],'#a67f5b',13);
 }else if(area==='bridge'){
  k.rect(-120,755,2160,390,0,k.linear(0,755,0,1100,'#8bccde','#4796bd'),null);
  for(let j=0;j<10;j++)k.ellipse(j*218,820+(j%3)*76,67,5,null,'#e0f9ff88',4);
  k.path('M-150 895 Q960 500 2000 875 L2000 968 Q960 690 -150 1010Z','#c4a177',k.INK,6);
  k.path('M-150 780 Q960 380 2000 760',null,'#ad865d',13);
  for(let j=0;j<10;j++){let x=j*220,y=870-185*Math.sin(j*Math.PI/9);k.line([x,y,x,y-135],'#937256',10);}
 }else if(area==='pond'){
  tree(k,250,720,.76,t);tree(k,1700,720,.7,t);
  k.ellipse(1060,835,790,170,k.linear(0,675,0,1080,'#87d6eb','#459dc1'),null);
  for(let j=0;j<9;j++)k.ellipse(350+j*166,780+(j%3)*51,65+10*Math.sin(t+j),5,null,'#d9f7f7a0',3);
  k.path('M1300 810 Q1460 840 1610 810 L1560 880 L1350 880Z','#c18561',k.INK,6);
  k.line([1440,820,1440,640],'#926f55',10);
 }else if(area==='orchard'){
  for(let j=0;j<7;j++)tree(k,j*340-50,780,.95+(j%2)*.2,t);
  for(let j=0;j<12;j++)k.ellipse(j*170,835,83,42,'#66a96e',null);
  k.path('M-100 1080 Q630 820 1980 925 L1980 1120Z','#d3b38a',null);
 }else if(area==='mill'){
  tree(k,220,755,.82,t);
  k.path('M1160 750 L1230 310 L1410 310 L1500 750Z','#e1b48b',k.INK,6);
  k.poly([1200,315,1320,190,1440,315],'#b95d59',k.INK,5);
  k.group(1320,440,1,t*.9,()=>{
    for(let j=0;j<4;j++){k.group(0,0,1,j*Math.PI/2,()=>{k.rect(0,-17,262,34,8,'#8c6953',k.INK,5);k.rect(95,-62,167,124,8,'#fff4d5',k.INK,5);k.line([150,-61,150,61],'#c0a27c',4);});}
    k.circle(0,0,28,'#d48759',k.INK,5);
  });
 }else{
  k.path('M-100 1040 Q600 550 1060 650 Q1500 640 2030 430 L2030 1180Z','#8cc890',null);
  k.path('M-120 1070 Q740 750 1230 885 Q1750 890 2010 650',null,'#c8a481',75);
  tree(k,1780,650,.84,t);
  for(let j=0;j<7;j++)flower(k,j*290+120,940-(j%3)*80,.65,t);
 }
}
function hero(k,type,x,y,s,t,opt={}){
 const walk=opt.moving??0;
 if(walk>0)for(let j=0;j<6;j++){let p=(t*1.6+j/6)%1;k.ellipse(x-180*s-p*155,y-p*30,12+32*p,10+8*p,'#ead4b36f',null);}
 k.group(x,y,1,0,()=>vehicle(k,type,0,0,s,{...opt,t,expressive:true,moving:walk,rot:(opt.rot||0)+(walk>0?Math.sin(t*8)*.022:0)}),1+(.018*(walk?Math.sin(t*8):0)));
}
function colorBadge(k,col,x,y,t){
 k.circle(x,y,47,col,k.INK,5);k.circle(x-15,y-16,9,'#ffffff88',null);
}
function draw(k,i,u,t,level){
 const sh=script.shots[i],{area,beat}=sh.visual;
 const p=k.smooth(u),talk=x=>sh.speaker===x?level:0;
 stage(k,area,t);
 let x=530,y=950, bx=1250,by=925, cx=960,cy=990;
 let moving=['depart','travel','bridge','orchard','chase','return'].includes(beat)?1:0;
 if(moving){x=k.lerp(290,730,p);bx=k.lerp(1100,1530,p);cx=k.lerp(690,1110,p);}
 let count=i<6?0:i<9?1:i<12?2:i<20?3:4;
 if(area==='square'){bunting(k,t,(beat==='assemble')?Math.floor(p*4):['finale','moral'].includes(beat)?4:0);}
 if(beat==='hook'||beat==='empty'){
  k.circle(960,545,90,'#fdf1ca',k.INK,5); k.text('?',960,550,122,k.INK,140);
 }
 if(beat==='clue')flag(k,1500,630,.5,colors[0],t,.22);
 if(beat==='wrong'){
  k.circle(1400,675,68,colors[0],k.INK,6);k.path('M1360 620 L1400 635 L1430 615 L1420 650Z','#6eac70',k.INK,4);
  cx=1070;cy=890;
 }
 if(beat==='redClue')flag(k,1620,390,.95,colors[0],t,.15);
 if(beat==='red')flag(k,980,570,1.25,colors[0],t,.08);
 if(beat==='yellowPuzzle')flag(k,1615,740,.7,colors[1],t,.2);
 if(beat==='yellow')flag(k,1010,550,1.2,colors[1],t,.07);
 if(beat==='bridge'){x=480;y=840;bx=1300;by=810;cx=940;cy=790;flag(k,1500,630,.42,colors[2],t,.35);}
 if(area==='pond'){x=350;bx=1650;y=990;by=975;cx=850;cy=990;}
 if(beat==='blueFalse')k.ellipse(1200,817,155,32,colors[2]+'44',null);
 if(beat==='blue'){flag(k,1450,625,.8,colors[2],t,.12);}
 if(beat==='count3')for(let j=0;j<3;j++)colorBadge(k,colors[j],790+j*178,490,t);
 if(beat==='greenPuzzle')flag(k,1550,685,.48,colors[3],t,-.2);
 if(beat==='greenClue')k.path('M1250 858 Q1300 810 1350 842 T1500 830',null,'#72afe6',10);
 if(beat==='wind'||beat==='chase'){
  const fx=k.lerp(1080,1700,p);flag(k,fx,480+Math.sin(t*3)*58,.9,colors[3],t,Math.sin(t*4)*.25);
  for(let j=0;j<10;j++){let xx=((j*237+t*403)%2200)-100;k.ellipse(xx,240+(j*83)%550,13,8,'#ffe2a7bb',null,0,Math.sin(t+j));}
 }
 if(beat==='spot'){flag(k,1400,770,.82,colors[3],t,-.18);}
 if(beat==='green')for(let j=0;j<4;j++)colorBadge(k,colors[j],680+j*185,500,t);
 if(count>0&&!['red','yellow','blue','green','assemble','finale','moral'].includes(beat)&&area!=='bridge')basket(k,x-220,y+8,.58,count,t);
 hero(k,'tractor',x,y,1.13,t,{moving,talk:talk('chotu'),mood:['hook','empty','wind','greenPuzzle'].includes(beat)?'shock':['finale','moral','green','red','yellow','blue'].includes(beat)?'joy':'happy'});
 hero(k,'truck',bx,by,.99,t+.3,{moving,talk:talk('papa'),mood:['hook','empty','greenPuzzle'].includes(beat)?'sad':['finale','moral'].includes(beat)?'joy':'happy'});
 if(!['hook','empty','clue'].includes(beat))hero(k,'car',cx,cy,.77,t+.7,{moving,talk:talk('arjun'),mood:['wrong','blueFalse','wind'].includes(beat)?'shock':['finale','moral','green'].includes(beat)?'joy':'happy'});
 for(let j=0;j<3;j++)butterfly(k,200+j*700+Math.sin(t*1.7+j)*55,410+j%2*150,.55,t+j,colors[j]);
 if(['red','yellow','blue','green'].includes(beat))burst(k,1000,540,(u*1.3)%1,colors[Math.max(0,count-1)],15,230);
 if(['finale','moral'].includes(beat)){
  for(let j=0;j<40;j++){const xx=(j*173+t*25)%1920,yy=210+(j*89+t*95)%740;k.star(xx,yy,4+j%6,colors[j%4],t+j,null);}
  k.heart(960,400,.7+Math.sin(t*3)*.06);
 }
}
module.exports=draw;
