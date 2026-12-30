// Original widescreen moon-lantern mystery. All art is vector, local and original.
const {animal,butterfly,burst}=require('../../../../engines/canvas/enhanced-art.cjs');
const script=require('./script.json');
const W=1920,H=1080;
function sky(k,t,day=false){
 const c=k.c;
 c.fillStyle=k.linear(0,0,0,H,day?'#70bde8':'#111d48',day?'#e6b6cc':'#765b8d');
 c.fillRect(-200,-200,2320,1480);
 if(!day){
  for(let j=0;j<40;j++){let x=(j*193+110)%W,y=185+(j*107)%360;k.sparkle(x,y,3+3*Math.abs(Math.sin(t*2+j)),'#fff6c8');}
  k.circle(1560,270,110,k.radial(1560,270,110,'#fff8bd66','#fff6bb00'),null);
  k.circle(1560,270,66,'#fff3bd',null);
  k.circle(1582,252,55,'#625181',null);
 } else k.circle(1510,280,90,'#fff4b3',null);
 k.path('M-70 685 Q280 370 625 650 Q960 410 1300 680 Q1610 470 2000 650 L2020 1120 L-70 1120Z',day?'#8ebfa3':'#354b69',null);
 k.path('M-70 750 Q350 565 700 735 Q1030 555 1350 720 Q1700 580 2000 730 L2020 1200 L-70 1200Z',day?'#71ad81':'#314b62',null);
}
function tree(k,x,y,s,t){
 k.group(x,y,s,Math.sin(t*.8+x)*.012,()=>{
  k.path('M-38 10 L-30 -300 Q2 -340 37 -299 L42 10Z',k.linear(-40,0,50,0,'#57454a','#8b6957','#4b3b46'),k.INK,4);
  for(const [a,b,r] of [[-82,-300,113],[68,-300,105],[0,-410,130],[0,-290,115]])
   k.circle(a,b,r,k.radial(a-30,b-30,r*1.7,'#638d86','#385c67','#233c59'),null);
 });
}
function flower(k,x,y,s,t){k.group(x,y,s,Math.sin(t*2+x)*.06,()=>{k.line([0,25,0,-20],'#6ea48c',4);k.ellipse(9,10,12,5,'#74b5a1',null);for(let q=0;q<5;q++){const a=q*Math.PI*2/5;k.circle(Math.cos(a)*12,-20+Math.sin(a)*12,8,'#f7c1af',null);}k.circle(0,-20,6,'#ffd85a',null);});}
function ground(k,t,area){
 k.rect(-100,735,2120,450,0,k.linear(0,735,0,1080,'#476f72','#234c59'),null);
 k.path('M-100 935 Q650 660 1220 855 Q1700 1010 2020 855 L2020 1120 L-100 1120Z',k.linear(0,780,0,1080,'#b18c83','#796e8a'),null);
 for(let j=0;j<20;j++){let x=(j*233+18)%1920,y=930+(j*43)%145;k.ellipse(x,y,18+j%4*4,4,'#342f5360',null);if(j%3===0)flower(k,x,y-9,.9,t);}
}
function house(k,x,y,s,lit=true){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,12,175,18,'#16223f50',null);
  k.rect(-145,-250,290,255,15,'#9c7390',k.INK,5);
  k.poly([-173,-245,0,-407,173,-245],'#b25c79',k.INK,6);
  k.rect(-25,-105,65,108,9,'#503c62',k.INK,4);
  for(const xx of [-90,88]) {k.rect(xx-28,-190,56,67,5,lit?'#ffdc94':'#405472',k.INK,4); k.line([xx,-188,xx,-125],'#684f72',4);}
 });
}
function lantern(k,x,y,s=1,rot=0,glow=true){
 k.group(x,y,s,rot,()=>{
  if(glow){k.circle(0,0,180,k.radial(0,0,180,'#ffe5a466','#ffd45b14','#ffd45b00'),null);}
  k.path('M58 -97 C-73 -146 -125 -30 -85 52 C-44 128 50 120 104 49 C13 94 -59 -9 58 -97Z',k.radial(-40,-40,147,'#fff5bb','#ffca5a','#e68a44'),k.INK,7);
  k.path('M-74 -35 Q-99 15 -58 59',null,'#fff6ce',8);
  k.line([0,-107,0,-157], '#c69463',8);
  k.ellipse(0,-168,22,15,null,'#c79565',6);
  k.path('M35 104 Q63 145 31 189 Q58 179 83 162 L47 133Z','#94cbef',k.INK,4);
  k.star(-49,17,16,'#fff9c9',.2,null);
 });
}
function ribbon(k,x,y,s,rot=0){
 k.group(x,y,s,rot,()=>{k.path('M-75 -21 Q-30 45 15 6 Q48 -50 79 12 L61 48 Q31 1 8 41 Q-25 86 -96 20Z','#7cc5f9',k.INK,5);k.line([-70,-8,-45,15,-24,35],'#c6eaff',5);});
}
function gold(k,x,y,s){k.group(x,y,s,0,()=>{k.poly([-65,-35,74,-45,60,28,-34,50],'#f6cc62',k.INK,5);k.line([-42,-18,43,-25],'#fff6bd',8);});}
function owl(k,x,y,s,t,talk=0,flying=false){
 k.group(x,y,s,Math.sin(t*1.2)*.05,()=>{
  const flap=flying?Math.sin(t*9)*70:10;
  for(const dir of [-1,1]) k.ellipse(dir*112,-90+flap,65,30,'#a7839c',k.INK,5,dir*(.4+flap*.012));
  k.ellipse(0,-82,100,95,'#b695aa',k.INK,6);
  k.ellipse(0,-66,62,62,'#f5d8b7',null);
  k.path('M-100 -135 L-103 -222 L-35 -189 M100 -135 L103 -222 L35 -189','#a7839c',k.INK,6);
  k.ellipse(0,-161,116,81,'#b695aa',k.INK,6);
  for(const side of [-1,1]){k.circle(side*44,-157,43,'#fff0d5',k.INK,4); k.circle(side*44,-157,17,'#41354b',null);k.circle(side*44-5,-163,6,'#fff',null);}
  k.path(talk>.1?'M-15 -133 Q0 -105 15 -133Z':'M-16 -131 L0 -113 L16 -131Z','#ffca65',k.INK,3);
  for(const side of [-1,1])k.ellipse(side*28,13,24,11,'#ffbf64',k.INK,4);
 });
}
function fireflies(k,x,y,t,n=16,progress=1){
 for(let j=0;j<n;j++){let a=j*2.399+t*.58,r=40+(j%7)*37;let xx=x+Math.cos(a)*r,yy=y+Math.sin(a*1.13)*r*.55;let alpha=.5+.5*Math.sin(t*4+j);k.circle(xx,yy,25,k.radial(xx,yy,25,'#ffeaa944','#ffeaa900'),null);k.circle(xx,yy,4+3*alpha,'#fff9a5',null);if(j%4===0)k.sparkle(xx,yy,8+6*alpha,'#fff5b3');}
}
function stage(k,area,t,day=false){
 sky(k,t,day);ground(k,t,area);
 if(area==='square'){
   for(let j=0;j<4;j++)house(k,190+j*500,785,.82,day||j!==1);
   k.path('M-60 420 Q420 520 960 415 Q1480 350 1980 440',null,'#edc7ac',6);
   const colors=['#e67b9c','#a9b2f3','#f4cb6f','#8dd7c1'];
   for(let j=0;j<16;j++){const x=j*130, y=433+55*Math.sin(j*.4);k.poly([x-10,y,x+62,y,x+27,y+82],colors[j%4],k.INK,3);}
   k.rect(700,880,520,120,24,'#b89aa8',k.INK,6);
   k.rect(806,810,308,78,14,'#887194',k.INK,5);
   k.path('M810 806 L810 427 Q955 300 1110 427 L1110 806',null,'#efc183',16);
   k.path('M810 806 L810 427 Q955 300 1110 427 L1110 806',null,'#875b70',6);
 }else if(area==='lane'){
   house(k,220,788,.9);house(k,1630,795,.68);tree(k,525,760,.68,t);tree(k,1430,780,.60,t);
   for(let j=0;j<8;j++)k.ellipse(580+j*120,950-(j%2)*100,40,15,['#f0b3a8','#e7d38a','#96cbbf'][j%3],null);
 }else if(area==='forest'){
   for(let j=0;j<8;j++)tree(k,j*295-70,800,.8+(j%3)*.12,t);
   for(let j=0;j<7;j++)k.ellipse(j*310,780+(j%3)*22,95,46,'#3f7980',null);
 }else if(area==='pond'){
   tree(k,200,770,1.05,t);tree(k,1710,780,.9,t);
   k.ellipse(955,880,770,170,k.linear(0,730,0,1080,'#7db4c5','#477b9e','#334e7b'),null);
   for(let j=0;j<9;j++){let x=350+j*138,y=800+(j%3)*51; k.ellipse(x,y,85+20*Math.sin(t+j),8,null,'#d6d7e751',3);}
   for(let j=0;j<8;j++){let x=250+j*185,y=950+25*Math.sin(j); k.line([x,y,x-9,y-72],'#83b49a',7); k.ellipse(x-10,y-70,11,26,'#b69a81',null);}
 }else if(area==='bridge'){
   k.rect(-100,790,2120,310,0,k.linear(0,790,0,1080,'#6ea9c1','#334f7a'),null);
   for(let j=0;j<12;j++)k.line([j*155,840+(j%3)*65,j*155+70,840+(j%3)*65],'#d2d9e777',4);
   k.path('M-100 860 Q950 460 2020 860 L2020 960 Q960 650 -100 960Z','#a78b8c',k.INK,6);
   k.path('M-100 740 Q950 320 2020 740',null,'#c69788',15);
   for(let j=0;j<9;j++){let x=j*260-80,y=865-205*Math.sin(j*Math.PI/8);k.line([x,y,x,y-120],'#7c667d',11);}
 }else if(area==='hill'){
   k.path('M-150 1050 Q500 440 1080 660 Q1640 685 2050 350 L2050 1160Z','#447976',null);
   k.path('M-90 1080 Q750 720 1170 800 Q1700 900 2040 620',null,'#b58f90',80);
   tree(k,180,900,.85,t);tree(k,1750,680,.79,t);
 }else if(area==='shed'){
   house(k,1450,820,1.05);tree(k,230,800,1.12,t);tree(k,760,820,.75,t);
   k.line([1400,514,1400,566],'#c8a686',8);
   k.group(1400,580,1,.2*Math.sin(t*6),()=>{k.path('M-30 -15 Q-28 -45 0 -45 Q28 -45 30 -15 L42 18 L-42 18Z','#fcd487',k.INK,5);k.circle(0,24,11,'#e79c59',k.INK,3);});
 }else{
   tree(k,1400,790,1.32,t);tree(k,235,810,.94,t);
   for(let j=0;j<6;j++)k.circle(1150+j*107,810+(j%2)*20,76,'#537f83',null);
 }
}
function signs(k,kind,t){
 if(kind==='missing'||kind==='empty'){
  k.group(960,630,1,Math.sin(t*2)*.035,()=>{k.circle(0,0,88,'#493f6caa','#ffe3a2',5);k.text('?',0,5,108,'#fff5c7',125);});
 }else if(kind==='wind')for(let j=0;j<10;j++){let x=((j*212+t*430)%2200)-140;let y=250+(j*59)%570;k.ellipse(x,y,22,9,'#adad8c',null,0,Math.sin(t+j));}
}
function cat(k,x,y,s,t,opts={}){animal(k,'cat',x,y,s,{t,...opts});}
function bunny(k,x,y,s,t,opts={}){animal(k,'bunny',x,y,s,{t,...opts});}
function draw(k,i,u,t,level){
 const sh=script.shots[i],{area,beat}=sh.visual;
 const p=k.smooth(u),sp=sh.speaker,talk=name=>sp===name?level:0;
 stage(k,area,t,beat==='flashback');
 let x=540,y=925, bx=1030,by=965, cs=1.03,bs=.95;
 let catMood=sh.mood==='tense'?'shock':'happy',bMood=catMood;
 let walk=['walk','approach','cross','uphill','return'].includes(beat);
 if(walk){x=k.lerp(360,780,p);bx=k.lerp(860,1340,p);}
 if(area==='bridge'){y=840;by=825;}
 if(area==='hill'){y=930;by=910;}
 if(area==='pond'){x=370;bx=760;y=970;by=972;}
 if(area==='square'){x=520;bx=1420;y=975;by=975;}
 if(area==='clearing'){x=500;bx=940;y=970;by=975;}
 if(beat==='flashback'){lantern(k,960,650,.95,0,true);x=595;}
 if(beat==='missing'||beat==='empty'){signs(k,beat,t);}
 if(beat==='ribbon'){ribbon(k,1270,680,1.2,.12*Math.sin(t*4));}
 if(beat==='buddy'){ribbon(k,1350,720,.65,.1);bx=k.lerp(2100,1220,k.smooth(u*1.7));}
 if(beat==='false1'){fireflies(k,1370,560,t,17);catMood='shock';}
 if(beat==='fireflies'){fireflies(k,1320,620,t,25);}
 if(beat==='walk'||beat==='approach')fireflies(k,1460,580,t,16);
 if(beat==='reflection'){
   k.ellipse(1260,877,100,25,'#fff2bd66',null);
   for(let j=0;j<4;j++)k.ellipse(1260,877+j*15,100-j*13,6,'#ffe5a3aa',null);
   catMood='shock';x=450+Math.sin(t*5)*8;
 }
 if(beat==='owl'){owl(k,1430,680,.95,t,talk('nani'));catMood='happy';}
 if(beat==='clue2'){gold(k,1265,565,1);ribbon(k,435,720,.6,.1);}
 if(beat==='uphill'){gold(k,1450,640,.42);fireflies(k,1640,570,t,8);}
 if(beat==='wind'){signs(k,beat,t);catMood='shock';}
 if(beat==='sad'){catMood='sad';bMood='sad';}
 if(beat==='comfort'){k.heart(1150,625,.9+Math.sin(t*3)*.06);catMood='happy';bMood='happy';}
 if(beat==='bell'){fireflies(k,1430,575,t,9);k.sparkle(1480,640,25,'#ffedb0');}
 if(['reveal','plan','rescue'].includes(beat)){
  let ly=beat==='rescue'?k.lerp(490,755,k.smooth(u*.9)):490;
  lantern(k,1400,ly,.77,.1*Math.sin(t*2),true);
  k.line([1410,390,1410,ly-118],'#edbd70',9);
  if(beat==='rescue'||beat==='plan')owl(k,1530,420,.72,t,talk('nani'),beat==='rescue');
 }
 if(beat==='catch')lantern(k,1220,k.lerp(650,835,p),.78,Math.sin(t*3)*.07,true);
 if(beat==='light'){lantern(k,1270,760,1.0,.04,true);fireflies(k,1270,760,t,8);}
 if(beat==='return'){lantern(k,1420,600,.77,Math.sin(t*2)*.09,true);owl(k,1580,430,.6,t,0,true);}
 if(beat==='finale'||beat==='moral'){
  lantern(k,960,610,1.1,.05*Math.sin(t*2),true);
  for(let j=0;j<20;j++){const xx=100+j*91,yy=220+(j*113+t*55)%690;k.star(xx,yy,5+8*Math.abs(Math.sin(t+j)),'#ffe69a',t*.1+j,null);}
  owl(k,1680,730,.57,t);
  bMood='joy';catMood='joy';
 }
 cat(k,x,y,cs,t,{mood:catMood,talk:talk('chotu'),walk:walk?1:0,up:['ribbon','reveal','plan','catch','finale','moral','light'].includes(beat)?.8:.12,look:beat==='owl'?1:.28,lift:beat==='finale'?Math.abs(Math.sin(t*5))*30:0});
 if(!['missing','empty','flashback','ribbon'].includes(beat))bunny(k,bx,by,bs,t+.83,{mood:bMood,talk:talk('bunny'),walk:walk?1:0,up:['fireflies','reveal','catch','finale','moral'].includes(beat)?.75:.2,lift:beat==='finale'?Math.abs(Math.sin(t*5+1))*28:0,look:-.2});
 if(beat==='catch'&&u>.65)burst(k,1210,800,Math.min(.99,(u-.65)*2.8),'#ffdc79',16,250);
}
module.exports=draw;
