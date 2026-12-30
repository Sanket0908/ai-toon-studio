// Tooniverse: original food characters and little visual gags.
const {face}=require('../../../../engines/canvas/kids-art.cjs');
const {burst}=require('../../../../engines/canvas/enhanced-art.cjs');
function kitchen(k,t){
 k.bg('#7ce2d7','#fff0c0');
 for(let x=-80;x<1200;x+=175)k.rect(x,580,55,900,0,'#ffffff21',null);
 k.rect(90,760,380,355,30,'#fffcdf',k.INK,6);k.rect(110,780,340,315,18,k.linear(0,780,0,1095,'#8ed8ef','#d5f8dd'),null);
 k.circle(360,850,39,'#fff5ad',null);k.path('M110 1050 Q170 930 270 1020 Q350 940 450 1010 L450 1090 L110 1090Z','#91ce9d',null);
 k.line([280,780,280,1095],'#fffbe8',14);k.line([110,935,450,935],'#fffbe8',14);
 k.rect(660,1080,318,28,9,'#945c44',k.INK,5);k.rect(700,915,86,165,18,'#e5a4a0',k.INK,6);k.rect(827,960,95,120,19,'#bbafdb',k.INK,6);
 k.ellipse(746,915,42,12,'#ffe7da',k.INK,4);k.ellipse(874,960,47,12,'#fff4c9',k.INK,4);
 k.rect(-120,1350,1320,600,0,k.linear(0,1350,0,1920,'#e7b88e','#c4886f'),null);
 for(let x=-200;x<1400;x+=155)k.poly([x,1350,x+65,1350,x+180,1920,x+115,1920],'#fff1d834',null);
 k.ellipse(560,1650,460,100,'#945c4422',null);
}
function mango(k,x,y,s,t,{mood='happy',talk=0,dance=0,rot=0,hop=0}={}){
 const bounce=hop+dance*Math.abs(Math.sin(t*7))*65;
 k.ellipse(x,y+3,137*s,22*s,'#30244735',null);
 k.group(x,y-bounce,s,rot+Math.sin(t*7)*.095*dance,()=>{
  for(const side of [-1,1]){
    const stride=Math.sin(t*7+side*1.7)*dance*40;
    k.path(`M${side*54} -77 Q${side*64+stride} -35 ${side*84+stride} -5`,null,k.INK,13);
    k.ellipse(side*84+stride,-5,32,16,'#a55d47',k.INK,5);
    const hand=-178+Math.sin(t*7+side*2)*80*dance;
    k.path(`M${side*115} -190 Q${side*155} -140 ${side*180} ${hand}`,null,k.INK,13);
    k.circle(side*180,hand,18,'#ffe9be',k.INK,4);
  }
  k.path('M-85 -365 C-175 -350 -191 -224 -145 -123 C-101 -28 25 -37 100 -96 C164 -152 194 -251 144 -322 C97 -389 40 -420 -32 -390Z',k.radial(-64,-323,340,'#fff190','#ffbc43','#ec8743'),k.INK,8);
  k.path('M-118 -325 C-140 -280 -142 -230 -111 -212',null,'#fff5d3a5',15);
  k.path('M-15 -383 Q12 -427 15 -454',null,'#865339',17);
  k.path('M10 -430 Q84 -476 132 -423 Q82 -385 10 -430Z',k.linear(8,-455,115,-390,'#a3e491','#43a873'),k.INK,5);
  face(k,2,-226,1.15,mood,talk,t);
 });
}
function banana(k,x,y,s,t,mood,talk){
 k.ellipse(x,y+2,102*s,19*s,'#30244735',null);
 k.group(x,y,s,Math.sin(t*2)*.035,()=>{
  for(const side of [-1,1]){
   k.line([side*35,-78,side*52,-5],k.INK,12);k.ellipse(side*52,-4,29,14,'#a55d47',k.INK,4);
   k.line([side*96,-170,side*135,-130],k.INK,12);k.circle(side*135,-130,17,'#ffe9be',k.INK,4);
  }
  k.path('M-56 -410 C-180 -270 -172 -150 -99 -81 C-27 -15 92 -59 153 -156 Q187 -226 124 -193 C46 -138 -55 -140 -52 -258 Q-42 -346 0 -412Z',k.radial(-92,-280,265,'#fffbbc','#ffe05e','#eda93d'),k.INK,8);
  k.line([-28,-410,-14,-448],'#8b6540',18);k.line([-132,-264,-118,-182],'#ffffff8f',12);
  face(k,-47,-225,.9,mood,talk,t);
 });
}
function peel(k,x,y,s,r=0){
 k.group(x,y,s,r,()=>{
  k.ellipse(0,6,111,24,'#30244728',null);
  for(const a of [-.78,.10,.8])k.group(0,0,1,a,()=>k.path('M-22 5 Q-45 -5 -70 -57 Q-94 -117 -68 -139 Q-41 -101 -6 -95 Q32 -61 22 -18Z',k.linear(-80,-130,30,0,'#fff7a1','#ffd63a','#ec9d36'),k.INK,5));
  k.ellipse(0,-14,24,16,'#a97b46',k.INK,4);
 });
}
function bin(k,x,y,s,open=0){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,7,124,26,'#30244730',null);k.path('M-106 -195 L106 -195 L86 0 Q0 20 -86 0Z',k.linear(-95,0,105,0,'#377b72','#66c6a7','#3b8b7b'),k.INK,6);
  for(let j=-1;j<=1;j++)k.line([j*45,-145,j*35,-32],'#c1f2d1',9);
  k.group(-95,-195,1,-open,()=>k.rect(0,-24,190,32,11,'#80d5b3',k.INK,6));
  k.rect(-25,-238,50,20,8,'#487e6e',k.INK,5);
 });
}
function starSpray(k,x,y,t,num=7){for(let j=0;j<num;j++){const a=j*2.4+t*.6;const r=75+(j%3)*35;k.sparkle(x+Math.cos(a)*r,y+Math.sin(a)*r,12+6*Math.sin(t*4+j),'#fff0a3');}}
module.exports=(k,i,u,t,level)=>{
 kitchen(k,t); const p=k.smooth(u),talk=who=>k.timeline.scenes[i].speaker===who?level:0;
 const dance=u=>Math.abs(Math.sin(t*8))*u;
 if(i===0){
   peel(k,570,1590,1.0,-.1);
   const slip=k.smooth((u-.08)*2.3),recover=k.smooth((u-.64)*3);
   mango(k,k.lerp(350,625,slip)-50*recover,1590,1.25,t,{mood:'shock',talk:talk('chotu'),dance:(1-slip)*.8,rot:slip*1.05-recover*.8,hop:Math.sin(slip*Math.PI)*125});
   if(u>.09)starSpray(k,650,1140,t);
 }else if(i===1){
   peel(k,570,1540,1.6,Math.sin(t*2)*.025);
   mango(k,270,1680,.73,t,{mood:'shock',rot:-.07}); k.badge('?',770,1005,k.YELLOW,95);
 }else if(i===2){
   peel(k,590,1650,.65);mango(k,340,1565,.94,t,{mood:'sad',rot:-.07*(1-p),hop:Math.sin(p*Math.PI)*25});
   banana(k,k.lerp(1110,810,p),1575,.95,t,'happy',talk('bunny'));
 }else if(i===3){
   peel(k,575,1580,.7);
   mango(k,310,1620,1.02,t,{mood:'happy',talk:talk('chotu')});banana(k,800,1630,.83,t,'sad',0);
   k.group(810,1060,Math.max(.01,k.pop(u*4)),0,()=>{k.circle(0,0,86,'#fff2cb');k.text('?',0,3,120,k.INK,140);});
 }else if(i===4){
   bin(k,825,1585,1.03,Math.sin(p*Math.PI)*1.0+0.3);
   mango(k,k.lerp(255,414,p),1665,.82,t,{mood:'happy',hop:Math.abs(Math.sin(t*8))*12});banana(k,190,1420,.64,t,'happy',talk('bunny'));
   const q=k.smooth((u-.18)*1.5);
   peel(k,k.lerp(580,825,q),k.lerp(1620,1370,q)-Math.sin(q*Math.PI)*255,.8*(1-q*.6),q*4);
 }else if(i===5){
   bin(k,900,1565,.72);mango(k,350,1600,.98,t,{mood:'joy',hop:Math.sin(p*Math.PI)*30}); banana(k,690,1600,.72,t,'joy',0);
   const n=Math.min(3,1+Math.floor(u*3)),q=(u*3)%1;
   k.group(540,1015,Math.max(.01,k.pop(q*3)),0,()=>{k.circle(0,0,105,'#ffdf68');k.text(n,0,5,133,k.INK,180);});
 }else{
   bin(k,960,1450,.5);
   mango(k,340,1600,1.05,t,{mood:'joy',talk:talk('chotu'),dance:1});banana(k,770,1590-Math.abs(Math.sin(t*7+1))*50,.95,t,'joy',0);
   k.confetti(t,34);starSpray(k,540,990,t); 
 }
 k.badge(i===6?'साफ़ रास्ता, मज़ेदार डांस!':'नाचता आम',540,535,k.YELLOW,45);
};
