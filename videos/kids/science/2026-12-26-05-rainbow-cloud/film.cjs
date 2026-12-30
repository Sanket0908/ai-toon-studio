// Original educational film, self-contained portrait staging.
const {butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
const colors=['#f15d66','#f89f4d','#ffe36e','#79ce79','#56afe3','#5669ca','#b78ddc'];
function drop(k,x,y,s=1,face=false){
 k.group(x,y,s,0,()=>{
  k.path('M0 -75 C-19 -38 -56 3 -56 38 C-56 73 -31 92 0 92 C31 92 56 73 56 38 C56 3 19 -38 0 -75Z',k.radial(-18,1,101,'#e1fbff','#83d9f8','#2ba5de'),k.INK,5);
  k.ellipse(-22,20,10,23,'#ffffffbb',null,0,.4);
  if(face){for(let j of [-1,1])k.circle(j*18,38,6,k.INK,null);k.path('M-12 57 Q0 69 12 57',null,k.INK,4);}
 });
}
function cloud(k,x,y,s,t,mood='happy',dark=false){
 let yy=12*Math.sin(t*2.5);
 k.group(x,y+yy,s,.025*Math.sin(t),()=>{
  const shade=dark?k.linear(-160,-110,180,100,'#d6e4ed','#9caebe','#728aa5'):k.linear(-170,-140,160,110,'#f9fdff','#f1f6ff','#bedcf3');
  k.path('M-168 56 C-238 18 -200 -85 -135 -74 C-124 -153 -26 -177 38 -110 C100 -147 166 -118 179 -45 C250 -39 253 55 193 82 C159 109 -119 113 -168 56Z',shade,k.INK,6);
  for(let j of [-1,1]){
   const ex=j*48;
   k.path(`M${ex-26} -8 Q${ex} -35 ${ex+26} -8`,null,k.INK,5);
   if(mood==='joy')k.path(`M${ex-23} 16 Q${ex} -4 ${ex+23} 16`,null,k.INK,7);
   else{k.ellipse(ex,12,19,26,'#fff');k.ellipse(ex+3,15,11,15,k.INK,null);k.circle(ex-1,9,4,'#fff',null);}
   k.ellipse(j*79,46,24,13,'#ffa2b6a0',null);
  }
  if(mood==='sad')k.path('M-19 64 Q0 43 19 64',null,k.INK,6);
  else if(mood==='surprised')k.ellipse(0,56,19,22,k.INK);
  else {k.path('M-28 53 Q0 86 28 53Z',k.INK,null);k.ellipse(0,68,13,8,'#ff9eb2',null);}
 });
}
function sun(k,x,y,s,t){
 k.group(x,y,s,0,()=>{
  k.circle(0,0,192,k.radial(0,0,192,'#fff9b8c9','#ffd87972','#fff7b700'),null);
  for(let j=0;j<12;j++){let a=j*Math.PI/6+t*.13; k.line([Math.cos(a)*88,Math.sin(a)*88,Math.cos(a)*122,Math.sin(a)*122],'#ffc65c',14);}
  k.circle(0,0,77,k.radial(-20,-28,110,'#fff6ae','#ffc85f','#ffa85e'),k.INK,5);
  k.ellipse(-23,-8,9,17,k.INK,null);k.ellipse(23,-8,9,17,k.INK,null);
  k.path('M-18 24 Q0 44 18 24',null,k.INK,5);
 });
}
function hills(k,t,wet=false){
 k.path('M-80 1155 Q120 936 395 1165 Q614 950 1160 1155 L1160 1930 L-80 1930Z','#a5dcb2',null);
 k.path('M-80 1245 Q320 1050 570 1250 Q865 1090 1160 1205 L1160 1990 L-80 1990Z','#75c59d',null);
 k.path('M-80 1520 Q420 1340 1160 1490 L1160 1985 L-80 1985Z',k.linear(0,1400,0,1950,'#afdfa2','#4fa778'),null);
 const c=k.c;
 for(let j=0;j<13;j++){
  let x=(31+j*136)%1080,y=1660+(j*79)%250;
  k.path(`M${x} ${y+28} Q${x-13} ${y} ${x+Math.sin(t*2+j)*10} ${y-46}`,null,'#327e68',6);
  if(j%3===0){for(let m=0;m<5;m++){let a=m*Math.PI*2/5;k.circle(x+Math.cos(a)*12,y-48+Math.sin(a)*12,10,j%2?'#ffa7bd':'#fff7ad',null);} k.circle(x,y-48,9,'#fcc862',null);}
 }
 if(wet){k.ellipse(552,1790,330,68,k.linear(0,1730,0,1870,'#a9eafb','#77bed6'),null); for(let j=0;j<5;j++){let p=(t*.7+j/5)%1;k.ellipse(300+j*100,1770+((j%2)*35),8+p*35,2+p*10,null,'#ecffffbb',3);}}
 c.globalAlpha=1;
}
function rainbow(k,x,y,s,progress=1){
 k.group(x,y,s,0,()=>{
  for(let j=0;j<colors.length;j++){
   const radius=375-j*43;
   const c=k.c;c.save();c.beginPath();c.arc(0,0,radius,Math.PI,Math.PI+Math.PI*progress);
   c.strokeStyle=colors[j];c.lineWidth=43;c.lineCap='butt';c.stroke();c.restore();
  }
 });
}
function rain(k,t,amount=1){
 for(let j=0;j<64;j++){let x=(j*137+13)%1120-20;let y=(j*269+t*490*(.7+(j%3)*.14))%1330+550; k.line([x+18,y-42,x,y],`rgba(101,190,234,${amount*(.35+(j%3)*.12)})`,7);}
}
function scienceDrop(k,t,i,u){
 k.bg('#1d4273','#6d92cf');
 for(let j=0;j<22;j++)k.sparkle((j*187)%1080,620+(j*139)%980,9+3*Math.sin(j+t),'#d9ecff66');
 // Magnified drop and clearly visible ray, white enters, bends, reflects, exits separated.
 k.circle(560,1130,290,k.radial(475,1035,410,'#d4f9ff','#7ec8ee','#3986c9'),k.INK,9);
 k.ellipse(450,1000,26,108,'#ffffffa0',null,0,.7);
 k.circle(560,1130,260,null,'#ffffff64',4);
 let q=k.smooth(u*1.5);
 k.line([30,780,354,935], '#fffce7',25);
 let s1=k.clamp(u*2);
 k.line([354,935,k.lerp(354,785,s1),k.lerp(935,1132,s1)],'#fffbe9',15);
 if(i===4||u>.6){
  let s2=i===4?1:k.smooth((u-.6)*3);
  k.line([785,1132,k.lerp(785,460,s2),k.lerp(1132,1347,s2)],'#ffffe8',14);
 }
 if(i===4){
  for(let j=0;j<colors.length;j++){
   let p=k.smooth(u*1.7-.08*j);
   k.line([460,1347,k.lerp(460,66,p),k.lerp(1347,1460+32*j,p)],colors[j],14);
  }
  k.badge('रंग अलग!',540,1660,'#fff39f',54);
 }else k.badge('सफेद रोशनी',540,1600,'#e4f9ff',50);
 drop(k,885,1460,.48,true);
}
module.exports=function film(k,i,u,t,v){
 if(i===3||i===4){scienceDrop(k,t,i,u);return;}
 let wet=i<2, storm=i===0, n=k.smooth(u);
 k.bg(storm?'#6884a5':wet?'#8fb4d5':'#76cce8',wet?'#dce9d9':'#fff3b7');
 for(let j=0;j<3;j++){k.cloud(((160+j*510+t*14)%1450)-150,680+j*90,.55);}
 if(i>=2)sun(k,i===6?178:k.lerp(920,855,n),i===6?805:k.lerp(970,700,n),i===2?1.18:1,t);
 hills(k,t,wet||i===2);
 if(i===0){
  cloud(k,540,1000,1.46,t,'surprised',true);rain(k,t,.9);
  drop(k,260,1338,.9,true);drop(k,740,1440,1.1,true);
  k.badge('रंग कहाँ?',540,1620,'#ffe798',60);
 }else if(i===1){
  cloud(k,530,940,1.4,t,'sad',true);rain(k,t,1-u*.75);
  for(let j=0;j<3;j++)drop(k,300+j*240,1280+(j===1?70:0),.75,true);
 }else if(i===2){
  cloud(k,k.lerp(520,345,n),1000,1.15,t,'happy',false);
  for(let j=0;j<6;j++)drop(k,130+j*162,1410+Math.sin(t*3+j)*35,.55,true);
  for(let j=0;j<8;j++)k.sparkle(170+j*106,1120+Math.sin(t*2+j)*100,15,'#fff7ba');
 }else {
  // Reveal a sweeping arc on the opposite side of the Sun.
  rainbow(k,i===6?680:540,1420,i===6?.82:1.12,i===5?k.clamp(u*2.1):1);
  cloud(k,540,1600,.88,t,'joy',false);
  if(i===5){for(let j=0;j<7;j++){let q=k.smooth(u*8-j);if(q>.01)k.circle(165+j*125,1770,30*q,colors[j],k.INK,3);}}
  if(i===6){for(let j=0;j<8;j++)k.sparkle(220+(j*97)%700,950+Math.sin(t*2+j)*90,15,'#fff8ab'); butterfly(k,180+Math.sin(t)*80,1420,.65,t,'#f6a0c2');}
 }
};
