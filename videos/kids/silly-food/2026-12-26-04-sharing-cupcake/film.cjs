// Tooniverse: original cupcake characters. Expressive frosting and shared decorations.
const {face}=require('../../../../engines/canvas/kids-art.cjs');
const {butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
const colors=['#fa6b94','#ffdf71','#7ddac4','#ae9ee8','#f3a47b','#6dbff1'];
function sprinkle(k,x,y,s,rot,color){k.group(x,y,s,rot,()=>k.rect(-7,-19,14,38,7,color,k.INK,3));}
function cupcake(k,x,y,s,t,{frost='#ffabc6',talk=0,mood='happy',count=7,hop=0,rot=0}={}){
 const bounce=hop+Math.sin(t*3)*3;
 k.ellipse(x,y+7,140*s,24*s,'#30244730',null);
 k.group(x,y-bounce,s,rot,()=>{
  for(const side of [-1,1]){
   const armY=-173+Math.sin(t*4+side)*22;
   k.path(`M${side*105} -175 Q${side*145} -138 ${side*173} ${armY}`,null,k.INK,13);
   k.circle(side*173,armY,18,'#fff1d1',k.INK,4);
   k.line([side*45,-55,side*62,0],k.INK,12);k.ellipse(side*62,0,32,17,'#8f5b8f',k.INK,4);
  }
  k.path('M-136 -185 L136 -185 L104 -33 Q0 3 -104 -33Z',k.linear(-140,0,140,0,'#a788df','#ded1ff','#967cc7'),k.INK,7);
  for(let j=-2;j<=2;j++)k.line([j*42,-167,j*32,-47],'#fff5dba0',8);
  k.path('M-139 -187 C-165 -181 -174 -218 -150 -242 Q-178 -280 -134 -307 Q-137 -355 -72 -366 Q-42 -405 -22 -434 Q-14 -394 42 -375 Q110 -372 112 -337 Q160 -323 154 -274 Q190 -220 153 -192 Q0 -145 -139 -187Z',k.radial(-54,-342,280,'#fff0c7',frost,'#d981ad'),k.INK,7);
  k.path('M-111 -310 Q-82 -341 -36 -342',null,'#fffaf199',13);
  for(let j=0;j<count;j++){
    const pts=[[-87,-263],[-49,-324],[28,-341],[85,-282],[113,-230],[-114,-223],[13,-375],[-112,-294],[45,-285],[51,-237],[2,-250],[82,-335]];
    const [dx,dy]=pts[j%pts.length];sprinkle(k,dx,dy,.76,Math.sin(j*2.4)*1.3,colors[j%colors.length]);
  }
  face(k,0,-200,1.03,mood,talk,t);
 });
}
function picnic(k,t){
 k.bg('#81d9f4','#fff0cf');
 for(let j=0;j<5;j++)k.cloud(((j*330+t*14)%1700)-220,620+(j%2)*130,.78);
 k.circle(865,720,100,k.radial(855,710,140,'#fff4b6','#ffe39a','#ffff0000'),null);
 k.path('M-80 1270 Q170 950 430 1205 Q760 990 1140 1150 L1150 1900 L-80 1900Z','#a7d49a',null);
 k.path('M-100 1400 Q240 1130 560 1380 Q860 1160 1180 1320 L1200 1950 L-100 1950Z',k.linear(0,1250,0,1920,'#80c68a','#4dae83'),null);
 for(let j=0;j<8;j++){
  const x=(j*162+40)%1100,y=1460+(j*81)%400;
  for(let a=0;a<5;a++)k.circle(x+Math.cos(a*Math.PI*2/5)*12,y+Math.sin(a*Math.PI*2/5)*12,8,j%2?'#fff2ad':'#f7a9cc',null);
  k.circle(x,y,6,k.YELLOW,null);
 }
 k.poly([130,1430,890,1430,1130,1855,-50,1855],'#fff6d9',k.INK,7);
 for(let row=0;row<6;row++)for(let col=0;col<8;col++){
  const yy=1430+row*70, left=k.lerp(130,-50,(yy-1430)/425),right=k.lerp(890,1130,(yy-1430)/425);
  if((row+col)%2===0)k.poly([k.lerp(left,right,col/8),yy,k.lerp(left,right,(col+1)/8),yy,k.lerp(left-30,right+40,(col+1)/8),yy+70,k.lerp(left-30,right+40,col/8),yy+70],'#f8a4ae90',null);
 }
 k.path('M-50 800 Q540 1120 1130 760',null,'#4a4867',8);
 for(let j=0;j<6;j++){
  let x=40+j*185,y=830+Math.sin(j*Math.PI/5)*120;
  k.group(x,y,1,Math.sin(t*2+j)*.05,()=>k.poly([-48,0,48,0,0,102],colors[j%colors.length],k.INK,4));
 }
}
function cakeBox(k,x,y,s,n=3){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,9,145,25,'#30244733',null);k.rect(-154,-110,308,115,16,'#f7e3b8',k.INK,6);
  k.rect(-165,-128,330,35,13,'#f29fbb',k.INK,5);k.line([-125,-76,125,-76],'#fff1d4',9);
  for(let j=0;j<n;j++)sprinkle(k,-70+j*40,-140,.8,j*.5,colors[j%colors.length]);
 });
}
function flying(k,i,u,t){for(let j=0;j<12;j++){
 const q=k.clamp(u*1.45-j*.032),a=j*2.4;
 const x=540+Math.cos(a)*(50+q*340),y=1120+Math.sin(a)*(100+q*310)+q*q*330;
 sprinkle(k,x,y,.85+Math.sin(j)*.12,q*6+j,colors[j%colors.length]);}}
function arc(k,x0,y0,x1,y1,u,j,color){
 let q=k.smooth(k.clamp(u*1.7-j*.10));if(q<=0||q>=1)return;
 sprinkle(k,k.lerp(x0,x1,q),k.lerp(y0,y1,q)-Math.sin(Math.PI*q)*(160+j*25),1,q*7,color);
}
module.exports=(k,i,u,t,level)=>{
 picnic(k,t);const p=k.smooth(u),talk=who=>k.timeline.scenes[i].speaker===who?level:0;
 if(i===0){
  cupcake(k,540,1645,1.35,t,{mood:'shock',talk:talk('chotu'),count:Math.max(1,8-Math.floor(u*8)),hop:Math.sin(u*Math.PI)*65,rot:Math.sin(t*9)*.06});
  flying(k,i,u,t);
 }else if(i===1){
  cakeBox(k,540,1720,1,4);cupcake(k,540,1460,1.17,t,{mood:'joy',count:12,hop:Math.sin(u*Math.PI)*20});
  k.sparkle(360,1040,22,'#fff8bd');k.sparkle(738,1130,20,'#fff6aa');
 }else if(i===2){
  cupcake(k,330,1610,1.0,t,{count:12});
  cupcake(k,k.lerp(1120,800,p),1620,.91,t,{mood:'sad',frost:'#abe7cf',talk:talk('bunny'),count:0});
 }else if(i===3){
  cupcake(k,530,1630,1.25,t,{mood:'happy',talk:talk('chotu'),count:12,rot:Math.sin(t*3)*.025});
  k.group(780,1000,Math.max(.01,k.pop(u*3)),0,()=>{k.circle(0,0,100,'#fff5c9');k.heart(0,25,1.1);});
 }else if(i===4){
  cupcake(k,535,1580,1.03,t,{mood:'joy',talk:talk('chotu'),count:Math.max(4,12-Math.floor(u*9))});
  cupcake(k,190,1730,.81,t,{frost:'#e6b5ec',mood:'joy',count:Math.floor(u*4)});
  cupcake(k,885,1730,.81,t,{frost:'#abe7cf',mood:'joy',count:Math.floor(u*4)});
  for(let j=0;j<4;j++){arc(k,540,1190,195,1450,u,j,colors[j]);arc(k,540,1190,885,1450,u,j,colors[j+1]);}
 }else if(i===5){
  const c=[['#e6b5ec',220],['#ffabc6',540],['#abe7cf',860]];
  c.forEach(([frost,x],j)=>cupcake(k,x,1620,.84,t,{mood:'joy',frost,count:4,hop:Math.abs(Math.sin(t*5+j*2))*36}));
  const num=Math.min(3,1+Math.floor(u*3));k.group(540,1020,Math.max(.01,k.pop((u*3)%1*3)),0,()=>{k.circle(0,0,100,'#ffe192');k.text(num,0,2,130,k.INK,150);});
 }else{
  [['#e6b5ec',240],['#ffabc6',540],['#abe7cf',850]].forEach(([frost,x],j)=>cupcake(k,x,1600,.83,t,{mood:'joy',talk:j===0?talk('bunny'):0,frost,count:4,hop:Math.abs(Math.sin(t*6+j))*53}));
  k.confetti(t,37);k.heart(540,1050,.97+Math.sin(t*5)*.06);
 }
 butterfly(k,95+Math.sin(t*2)*30,1100,.7,t,'#fff1a4');butterfly(k,975+Math.sin(t*1.7)*30,1070,.6,t+1,'#f5a5cd');
 k.badge(i===6?'मिल बाँटकर खाओ!':'कपकेक की पार्टी',540,535,k.YELLOW,44);
};
