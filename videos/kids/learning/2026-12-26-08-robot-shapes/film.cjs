// Original educational robot character with animated drawing strokes and shape assembly.
const {burst}=require('../../../../engines/canvas/enhanced-art.cjs');
function robot(k,x,y,s,t,o={}){
 const {sin}=k, ink=k.INK;const mood=o.mood||'happy', talk=o.talk||0;
 const step=o.walk?sin(t*10)*30:0;
 k.ellipse(x,y+15,115*s,23*s,'#211b3d30',null);
 k.group(x,y-(o.lift||0),s,o.tilt||0,()=>{
  for(const side of [-1,1]){
   k.rect(side*54-30+step*side,-106,59,94,12,'#7186a8');k.rect(side*54-42+step*side,-34,84,31,12,'#405877');
   const angle=side*(o.wave?1.0+sin(t*7)*.16:.16);
   k.group(side*105,-274,1,angle,()=>{
    k.circle(0,0,26,'#b8d4e1');k.rect(-25,10,50,126,23,'#88aabc');k.circle(0,141,27,'#f6cb6c');
   });
  }
  k.rect(-112,-323,224,226,38,k.linear(-112,-323,112,-103,'#a9e1df','#70bfc4','#429ba9'));
  k.rect(-70,-283,140,94,19,'#31465e');k.rect(-57,-270,114,68,12,'#264c63',null);
  k.circle(-35,-235,12,k.MINT,null);k.circle(0,-235,12,k.YELLOW,null);k.circle(35,-235,12,'#f59c8e',null);
  for(let j=0;j<3;j++)k.line([-55,-171+j*16,56,-171+j*16],'#edf9f3b0',5);
  k.group(0,-378,1,sin(t*2.4)*.035+(o.head||0),()=>{
   k.line([0,-133,0,-188],ink,11);k.circle(0,-195,22,sin(t*6)>.2?k.YELLOW:'#ffa66b');
   k.circle(-143,0,29,'#8aacc0');k.circle(143,0,29,'#8aacc0');
   k.rect(-146,-102,292,201,42,k.linear(-120,-100,120,100,'#edf9f3','#a8d2da','#7098b2'));
   k.rect(-116,-77,232,150,34,'#fef9e4',ink,5);
   const blink=t%3.5<.11;
   for(let side of [-1,1]){
    let ex=side*44+(o.look||0)*7;
    if(mood==='joy'||blink)k.path(`M${ex-21} -13 Q${ex} -37 ${ex+21} -13`,null,ink,7);
    else {k.ellipse(ex,-12,24,mood==='shock'?34:28,'#ffffff',ink,4);k.ellipse(ex+3,-8,12,17,ink,null);k.circle(ex-1,-15,5,'#ffffff',null);}
    k.ellipse(side*80,27,16,10,'#f694ab88',null);
   }
   if(talk>.1||mood==='shock')k.ellipse(0,43,18,9+Math.max(.32,talk)*20,ink,null);
   else k.path('M-23 40 Q0 66 23 40',null,ink,7);
  });
 });
}
function room(k,t){
 k.bg('#89cbdb','#fbe6ba');
 for(let j=0;j<8;j++){const x=j*155-80;k.path(`M${x} 460 Q${x+85} 530 ${x+35} 760 L${x+65} 1300`,null,'#ffffff22',15);}
 k.rect(-40,1370,1160,600,0,k.linear(0,1370,0,1920,'#bca6d8','#7e81bb'),null);
 for(let i=0;i<10;i++)k.line([i*130,1370,i*200-500,1920],'#645b9a42',5);
 k.ellipse(540,1670,470,160,'#9edbc7',null);k.ellipse(540,1666,414,119,null,'#fff8e7',8);
 k.rect(50,680,285,310,42,'#e8ad75');k.rect(66,696,253,278,29,'#fef4d4',k.INK,4);k.line([192,700,192,968],'#c19270',10);k.line([71,835,311,835],'#c19270',10);
 for(let j=0;j<3;j++){k.star(112+j*75,774+j%2*27,28,['#fdcc5e','#ec90ad','#7ccbd1'][j],Math.sin(t+j)*.1);}
}
function board(k,x,y,w,h,t){
 k.rect(x-w/2+15,y-h/2+17,w,h,38,'#211b3d32',null);
 k.rect(x-w/2,y-h/2,w,h,36,'#dcaa70');
 k.rect(x-w/2+30,y-h/2+27,w-60,h-54,22,'#fffbed',k.INK,5);
 for(let j=0;j<4;j++)k.circle(x-w/2+65+j*43,y-h/2+56,7,'#d6b687',null);
}
function pencil(k,x,y,angle,t){
 k.group(x,y,1,angle,()=>{
  k.poly([0,0,-21,-56,-21,-220,21,-220,21,-56],'#f9c95c',k.INK,5);
  k.poly([0,0,-21,-56,21,-56],'#e7b890',k.INK,4);k.poly([0,0,-7,-18,7,-18],k.INK,null);
  k.rect(-21,-240,42,30,7,'#f39bac',k.INK,4);k.line([9,-200,9,-69],'#ffefb2',6);
 });
}
function drawPath(k,points,q,color='#58a8c2',width=18){
 let whole=(points.length-1)*k.clamp(q), count=Math.floor(whole), f=whole-count;
 const path=[]; for(let j=0;j<=count;j++)path.push(...points[j]);
 let tip=points[count];
 if(count<points.length-1){tip=[k.lerp(points[count][0],points[count+1][0],f),k.lerp(points[count][1],points[count+1][1],f)];path.push(...tip);}
 if(path.length>=4)k.line(path,color,width);
 return tip;
}
function roundPts(x,y,r,funny=false){
 const points=[];for(let j=0;j<=80;j++){const a=-Math.PI/2+j*Math.PI*2/80;let rr=r*(funny?1+.18*Math.sin(a*3)+.13*Math.cos(a*5):1);points.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr]);}return points;
}
function shape(k,i,x,y,r,progress,fill=false){
 let pts=i===0?roundPts(x,y,r):i===1?[[x,y-r],[x+r*1.03,y+r*.8],[x-r*1.03,y+r*.8],[x,y-r]]:[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r],[x-r,y-r]];
 let color=['#efa66b','#8f82d9','#80bdb8'][i];
 if(fill){if(i===0)k.circle(x,y,r,color);else k.poly(pts.slice(0,-1).flat(),color);return [x,y];}
 return drawPath(k,pts,progress,color,18);
}
function countCorners(k,pts,q,t){
 pts.forEach(([x,y],j)=>{if(q>j/pts.length){k.circle(x,y,29,'#ffe17b',k.INK,4);k.text(String(j+1),x,y+1,34,k.INK,65);}});
}
module.exports=function(k,i,u,t,level){
 const {smooth,lerp,sin}=k, p=smooth(u);room(k,t);
 const bx=650, by=1070;
 board(k,bx,by,708,790,t);
 const cy=1055, cx=650, radius=195;
 if(i===0){
  const q=smooth(u*1.6), pts=roundPts(cx,cy,radius,true);
  let tip=drawPath(k,pts,q,'#e6a55b',18);if(q<.99)pencil(k,tip[0],tip[1],-.2,t);
  if(q>.88){k.circle(cx-56,cy-5,16,k.INK,null);k.circle(cx+56,cy-5,16,k.INK,null);k.ellipse(cx,cy+80,26,30,k.INK,null);k.text('?',cx+145,cy-185,94,'#9973be',100);}
 }else if(i===1||i===2){
  const q=i===1?smooth(u*1.25):1;
  const tip=shape(k,0,cx,cy,radius,q);
  if(i===1&&q<.99)pencil(k,tip[0],tip[1],-.25,t);
  if(i===2){let smile=smooth(u*1.7);k.ellipse(cx-60,cy-22,18,26,k.INK,null);k.ellipse(cx+60,cy-22,18,26,k.INK,null);drawPath(k,[[cx-72,cy+44],[cx-44,cy+75],[cx,cy+94],[cx+44,cy+75],[cx+72,cy+44]],smile,k.INK,13);for(let j=0;j<4;j++)k.sparkle(cx+Math.cos(j*1.57)*248,cy+Math.sin(j*1.57)*238,15+sin(t*4+j)*7,k.YELLOW);}
  k.badge('गोल',cx,1390,'#f8c879',46);
 }else if(i===3){
  let q=smooth(u*1.45);let tip=shape(k,1,cx,cy,radius,q);
  if(q<.99)pencil(k,tip[0],tip[1],-.22,t);
  countCorners(k,[[cx,cy-radius],[cx+radius*1.03,cy+radius*.8],[cx-radius*1.03,cy+radius*.8]],q,t);
  k.badge('त्रिकोण',cx,1390,'#c8b3f6',46);
 }else if(i===4){
  let q=smooth(u*1.45);let tip=shape(k,2,cx,cy,radius,q);
  if(q<.99)pencil(k,tip[0],tip[1],-.22,t);
  countCorners(k,[[cx-radius,cy-radius],[cx+radius,cy-radius],[cx+radius,cy+radius],[cx-radius,cy+radius]],q,t);
  k.badge('चौकोर',cx,1390,'#aee4d4',46);
 }else{
  // Three independent shapes glide to form a complete landscape.
  const a=i===5?smooth(u*1.25):1;
  shape(k,0,lerp(470,830,a),lerp(915,832,a),lerp(85,84,a),1,true);
  shape(k,2,lerp(835,650,a),lerp(1245,1210,a),lerp(90,152,a),1,true);
  shape(k,1,lerp(650,650,a),lerp(820,990,a),lerp(102,177,a),1,true);
  if(a>.90){
   k.rect(623,1217,65,146,7,'#f0c66d');k.rect(521,1165,79,83,8,'#a5dfeb');k.line([560,1169,560,1244],'#fff8e7',6);k.line([525,1207,596,1207],'#fff8e7',6);
   k.ellipse(650,1370,200,34,'#b9dba7',null);
   for(let j=0;j<5;j++)k.sparkle(475+j*83,820+sin(t*5+j)*34,14,k.YELLOW);
   if(i===6){k.confetti(t,30);burst(k,650,1080,Math.min(.96,u*1.1),k.YELLOW,15,290);}
  }
 }
 const rx=i===0?210+sin(t*8)*6:i===2?lerp(205,270,p):i===6?245:210;
 robot(k,rx,1645,1.22,t,{mood:i===0?'shock':i===2||i===6?'joy':'happy',talk:level,look:1,wave:i===2||i===6,lift:i===6?Math.abs(sin(t*5))*34:0,walk:i===2?1:0,tilt:i===0?sin(t*13)*.05:0});
 k.badge('रोबोट की चित्रकला',540,515,k.YELLOW,46);
};
