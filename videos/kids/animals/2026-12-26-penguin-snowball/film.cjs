// Original Tooniverse visual-first story: the runaway snowball.
const {acting}=require('../../../../engines/canvas/performance.cjs');
const {sin,cos,PI}=Math;const navy='#23315a',ice='#c8ecff',pink='#ff9eae';
function scene(k,u,t,slide=0){
 k.bg('#6aa8e2','#f4cdeb');
 k.circle(830,670,130,k.radial(830,670,160,'#fff9d4','#ffeed5','#ffff0000'),null);
 k.path('M-120 1340 L150 780 L350 1120 L540 725 L765 1125 L1010 800 L1210 1290Z','#798fcb',null);
 k.path('M125 860 L150 780 L350 1120 L245 1012 L190 1020Z','#f0f4ff',null);
 k.path('M420 1000 L540 725 L765 1125 L630 1000 L550 1015 L502 950Z','#e5f4ff',null);
 k.path('M-120 1450 Q270 1110 500 1260 Q830 1075 1200 1280 L1200 1920 L-120 1920Z',k.linear(0,1180,0,1920,'#e7fbff','#cde8fc','#9ecbea'),null);
 k.path(`M-120 ${1470-slide} Q230 ${1320-slide} 500 1460 Q790 1530 1200 1660 L1200 1920 L-120 1920Z`,k.linear(0,1450,0,1920,'#ffffff','#e1f4ff','#c4e5fb'),null);
 for(let j=0;j<7;j++){const x=(j*219+40)%1180-45,y=1525+(j*110)%365;k.ellipse(x,y,55+(j%3)*32,10,'#93c3e755',null);}
 for(let j=0;j<30;j++){const x=(j*173+t*(14+j%3*8))%1160-40;const y=650+(j*169+t*(24+j%4*5))%1260;k.circle(x,y,3+j%4,'#ffffffaa',null);}
}
function snowball(k,x,y,r,t,spin=0){
 k.ellipse(x,y+r*.91,r*1.10,r*.17,'#4b82ad40',null);
 k.group(x,y,r/100,spin,()=>{
  k.circle(0,0,100,k.radial(-38,-48,150,'#ffffff','#f3fcff','#aad9f0'),navy,4);
  for(let j=0;j<11;j++){const a=j*2.39,dist=Math.sqrt(j/11)*80;k.circle(cos(a)*dist,sin(a)*dist,3+j%4,'#b8dcee88',null);}
  k.path('M-60 -38 Q-43 -70 -8 -74',null,'#ffffff',9);
 });
}
function penguin(k,x,y,s,t,o={}){
 const mood=o.mood||'happy',a=acting(k,mood,x*.012),lift=(o.lift||0)+a.lift,walk=o.walk||0;
 const step=sin(t*13)*walk,lean=(o.tilt||0)+a.tilt;
 k.ellipse(x,y+7,140*s,28*s*(1-Math.min(lift,200)/350),'#3a68933b',null);
 k.group(x,y-lift,s*(1+a.squash),lean,()=>{
  for(const side of [-1,1])k.group(side*67+side*step*23,-13-Math.max(0,step*side)*26,1,side*.12,()=>{k.ellipse(0,0,62,25,'#f8aa4f',navy,5);k.line([-12,-10,-12,10],'#cf7837',4);});
  k.ellipse(0,-176,142,170,k.radial(-51,-235,240,'#667997','#435271','#253658'),navy,8);
  k.ellipse(0,-149,98,112,k.radial(-22,-180,145,'#ffffff','#fff9ec','#d8e8f1'),null);
  for(const side of [-1,1]){
   const raise=(o.flap||0)+a.gesture,rot=side*(.30+raise*.8+sin(t*10+side)*walk*.25);
   k.group(side*110,-212,1,rot,()=>{k.path(`M${side*3} -21 Q${side*98} -12 ${side*93} 76 Q${side*69} 124 ${side*7} 57Z`,'#34496c',navy,6);});
  }
  // Cozy knitted scarf, with a loose animated tail.
  k.path('M-110 -267 Q0 -226 110 -267 L105 -215 Q0 -178 -105 -215Z','#fc6f91',navy,5);
  const end=sin(t*7)*17+walk*55;k.path(`M62 -234 Q124 -218 ${159+end} -171 L${128+end} -150 Q91 -180 47 -195Z`,'#e9507e',navy,5);
  for(let j=0;j<5;j++)k.line([-78+j*39,-239,-80+j*39,-216],'#ffadc1',5);
  // Slight head motion and deliberately exaggerated eyes, cheeks, brows and beak.
  k.group(0,-350,1,a.head+(o.look||0)*.035,()=>{
   k.ellipse(0,0,148,128,k.radial(-52,-50,190,'#657a9b','#435773','#293a5b'),navy,8);
   k.path('M-113 -6 Q-127 -97 -44 -94 Q-2 -86 0 -52 Q5 -88 48 -94 Q128 -99 116 -8 Q108 87 0 98 Q-105 87 -113 -6Z','#fff9ec',null);
   const blink=(t+.3)%3.2<.10;
   for(const side of [-1,1]){
    const ex=side*43,ey=-13;const look=(o.look||0)*10;
    if(mood==='joy'||blink)k.path(`M${ex-23} ${ey+7} Q${ex} ${ey-29} ${ex+23} ${ey+7}`,null,navy,7);
    else {k.ellipse(ex,ey,31*a.eye,(mood==='shock'?42:34)*a.eye,'#ffffff',navy,5);k.ellipse(ex+look,ey+3,15,21,navy,null);k.circle(ex+look-5,ey-5,7,'#fff',null);k.circle(ex+look+5,ey+10,3,'#fff',null);}
    const brow=(mood==='shock'?-64:mood==='sad'?-53:-60)+a.brow;k.path(`M${ex-21} ${brow+(mood==='sad'?side*6:0)} Q${ex} ${brow-9} ${ex+21} ${brow-(mood==='sad'?side*6:0)}`,null,navy,6);
    k.ellipse(side*83,32,24,13,'#ff9eae9f',null);
   }
   k.path('M-37 25 Q0 6 37 25 Q29 57 0 59 Q-29 57 -37 25Z','#fdb35d',navy,5);
   if(mood==='shock')k.ellipse(0,40,20,19,'#7f4353',null);else if(mood==='sad')k.path('M-22 42 Q0 28 22 42',null,'#a35639',5);else k.path('M-25 36 Q0 53 25 36',null,'#a35639',4);
  });
 },s*(1-a.squash));
}
function puffin(k,x,y,s,t,mood){
 k.group(x,y,s,.07*sin(t*3),()=>{
  k.ellipse(0,0,90,15,'#668ba733',null);k.ellipse(0,-130,87,124,'#7799c1',navy,5);k.ellipse(0,-110,61,81,'#fff7e8',null);k.ellipse(-39,-12,44,18,'#fbad64',navy,4);k.ellipse(39,-12,44,18,'#fbad64',navy,4);
  k.circle(0,-241,84,'#7799c1',navy,5);k.ellipse(0,-241,65,66,'#fff9ec',null);
  for(const side of [-1,1]){const x0=side*26;if(mood==='joy')k.path(`M${x0-13} -239 Q${x0} -261 ${x0+13} -239`,null,navy,5);else{k.ellipse(x0,-243,17,mood==='shock'?24:20,'#fff',navy,3);k.circle(x0,-240,9,navy,null);k.circle(x0-3,-244,3,'#fff',null);}k.ellipse(side*45,-218,12,7,pink,null);}
  k.path('M-22 -218 Q0 -236 22 -218 Q0 -192 -22 -218Z','#f6ad61',navy,4);
 });
}
function snowSpray(k,x,y,t,power=1){for(let j=0;j<12;j++){const q=(t*2+j/12)%1,a=PI+j*.25;k.circle(x+cos(a)*q*160*power,y+sin(a)*q*110+q*q*45,6+q*9,'#ffffffb9',null);}}
function snowman(k,x,y,s,t,build=1){k.group(x,y,s,0,()=>{k.ellipse(0,6,150,23,'#6194bb44',null);k.circle(0,-115,115,'#fffaff','#6489ad',5);k.circle(0,-260,87*build,'#fffaff','#6489ad',5);if(build>.82){k.path('M-65 -211 Q0 -177 65 -211 L56 -186 Q0 -160 -56 -186Z','#ff788c',navy,5);for(let j=0;j<3;j++)k.circle(0,-125+j*40,8,navy,null);for(const d of [-1,1]){k.circle(d*27,-272,10,navy,null);k.line([d*85,-120,d*164,-180],'#886a52',9);}k.path('M-7 -242 L65 -230 L-7 -221Z','#f6a14a',navy,4);k.path('M-23 -219 Q0 -191 23 -219',null,navy,5);k.rect(-72,-355,144,22,5,'#3d4e70',navy);k.rect(-50,-422,100,74,9,'#3d4e70',navy);}});}
module.exports=(k,i,u,t,level)=>{
 const p=k.smooth(u),w=sin(u*PI);scene(k,u,t,i===1?110:0);
 if(i===0){ // A fast visual hook: snowball slips downhill, the penguin recoils.
   penguin(k,300,1570,1.22,t,{mood:'shock',look:1,flap:.7,lift:65*w});snowball(k,k.lerp(565,1020,p),k.lerp(1300,1510,p),135+30*p,t,u*8);snowSpray(k,k.lerp(570,1010,p),1530,t);k.badge('ओह नहीं!',540,535,'#ffe071',52);
 } else if(i===1){
   snowball(k,850,1500,180,t,u*16);penguin(k,k.lerp(110,590,p),1585,1.1,t,{mood:'shock',look:1,walk:1,tilt:.15,lift:Math.abs(sin(t*13))*34});snowSpray(k,350,1580,t);for(let j=0;j<6;j++)k.line([70+j*35,1150+j*45,210+j*35,1150+j*45],'#e9f8ff',8);
 }else if(i===2){
   puffin(k,810,1660,.93,t,'shock');snowball(k,k.lerp(260,610,p),1540,165,t,u*7);penguin(k,275,1450,.80,t,{mood:'shock',flap:.8,look:1,walk:.6});k.badge('रुको!',540,560,'#ffd26f',57);
 }else if(i===3){ // The penguin pushes a soft snow mound into the ball's path.
   const q=k.smooth((u-.12)*2.15);k.path(`M480 1670 Q${580-55*q} ${1520-100*q} 700 ${1490-85*q} Q840 1510 870 1670Z`,k.linear(0,1400,0,1670,'#fff','#bfdff5'),'#82accc',5);
   penguin(k,k.lerp(300,548,q),1664,1.0,t,{mood:'happy',look:1,walk:.7*(1-q),flap:.9,tilt:.13});snowball(k,k.lerp(830,700,q),k.lerp(1440,1360,q),154,t,-q*7);snowSpray(k,660,1625,t,.75);puffin(k,940,1680,.65,t,'happy');
 }else if(i===4){
   snowball(k,660,1500,150,t,0);penguin(k,290,1620,1.14,t,{mood:'joy',look:1,flap:.4});puffin(k,860,1620,.9,t,'joy');k.heart(540,920,.72+.05*sin(t*5),pink);k.badge('बच गया!',540,550,'#ffe071',52);
 }else if(i===5){
   snowman(k,550,1640,1.13,t,k.smooth(u*1.5));penguin(k,270,1660,.91,t,{mood:'happy',flap:.8,look:1});puffin(k,880,1660,.9,t,'joy');k.sparkle(530,1080,35,'#fff6b9');snowSpray(k,520,1660,t,.65);
 }else if(i===6){
   snowman(k,540,1630,1.11,t,1);penguin(k,270,1660,1.0,t,{mood:'joy',flap:1,lift:Math.abs(sin(t*6))*55});puffin(k,840,1660,.95,t,'joy');k.confetti(t,38);k.heart(540,850,.85+.05*sin(t*5),pink);k.badge('मिलकर खेलना मज़ेदार है!',540,540,'#ffe071',43);
 }else{
   snowman(k,540,1615,.92,t,1);penguin(k,250,1670,1.0,t,{mood:'joy',flap:1});puffin(k,840,1660,.9,t,'joy');k.badge('LIKE  •  SHARE  •  SUBSCRIBE',540,900,'#ffdf71',42);k.badge('Tooniverse',540,1030,'#f6b5cf',50);k.confetti(t,24);
 }
};
