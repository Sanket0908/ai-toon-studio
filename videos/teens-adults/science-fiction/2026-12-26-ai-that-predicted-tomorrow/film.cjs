// Widescreen science-fiction story. All artwork is original and drawn locally.
const script=require('./script.json');

function fill(k,color){k.c.fillStyle=color;k.c.fillRect(-200,-200,2320,1480);}
function sky(k,a,b){fill(k,k.linear(0,0,0,1080,a,b));}

function ori(k,x,y,r,t,talk=0,color='#65e6f2'){
 k.circle(x,y,r*1.65,k.radial(x,y,r*1.65,color+'66',color+'00'),null);
 k.circle(x,y,r,'#10233f',color,6);
 k.group(x,y,1,t*.35,()=>{
   for(let j=0;j<3;j++){
     k.group(0,0,1,j*Math.PI*2/3,()=>{
       k.path(`M${r*.78} 0 A${r*.78} ${r*.78} 0 0 1 ${r*.2} ${r*.75}`,null,color,9);
     });
   }
 });
 for(let j=-3;j<=3;j++){
   const h=r*(.16+.12*Math.abs(Math.sin(t*5+j))+talk*.65*Math.abs(Math.cos(t*9+j*1.7)));
   k.line([x+j*r*.15,y-h/2,x+j*r*.15,y+h/2],color,Math.max(5,r*.07));
 }
}

function lines(k,text,x,y,size,maxChars,color='#fff8e7',width=700){
 const words=text.split(' '),out=[];let cur='';
 for(const w of words){
   if((cur+' '+w).trim().length>maxChars&&cur){out.push(cur);cur=w;}
   else cur=(cur+' '+w).trim();
 }
 if(cur)out.push(cur);
 out.forEach((l,j)=>k.text(l,x,y+(j-(out.length-1)/2)*size*1.3,size,color,width));
}

function panel(k,x,y,w,h,title,body,t,talk=0,color='#65e6f2'){
 k.rect(x-w/2+10,y-h/2+14,w,h,30,'#00000035',null);
 k.rect(x-w/2,y-h/2,w,h,30,'#10233f',color,6);
 ori(k,x,y-h*.23,Math.min(78,h*.14),t,talk,color);
 k.text(title,x,y-h*.01,34,color,w-70);
 lines(k,body,x,y+h*.23,48,k.lang==='hi'?27:28,'#fff8e7',w-90);
}

function phone(k,x,y,s,body,t,talk=0,color='#65e6f2'){
 k.group(x,y+Math.sin(t*2)*8,s,Math.sin(t*1.3)*.025,()=>{
   k.rect(-190,-340,380,680,48,'#25243e',k.INK,9);
   k.rect(-165,-305,330,610,30,'#10233f',null);
   k.rect(-45,-325,90,12,6,'#77758e',null);
   ori(k,0,-145,70,t,talk,color);
   k.text('ORI',0,-35,32,color,280);
   lines(k,body,0,105,40,14,'#fff8e7',290);
   k.rect(-45,275,90,8,4,'#8c9bb5',null);
 });
}

function watch(k,x,y,s,t,fixed=false){
 const a=fixed?t*1.5:Math.floor(t/1.5)*1.5+Math.min((t%1.5),.7)*1.5;
 k.group(x,y,s,Math.sin(t*1.5)*.06,()=>{
   k.rect(-55,-230,110,460,25,'#79543f');
   k.rect(105,-18,30,36,8,'#b9c3ce');
   k.circle(0,0,135,'#c8d0d8',k.INK,8);
   k.circle(0,0,112,'#fff8e7',k.INK,4);
   for(let j=0;j<12;j++){
     const q=j*Math.PI/6;
     k.line([Math.sin(q)*88,-Math.cos(q)*88,Math.sin(q)*101,-Math.cos(q)*101],k.INK,5);
   }
   k.line([0,0,-45,-35],k.INK,10);
   k.line([0,0,Math.sin(a)*85,-Math.cos(a)*85],'#d95f55',5);
   k.circle(0,0,9,k.INK,null);
   if(!fixed)k.line([35,55,65,40,78,48],'#a9a39a',3);
   if(fixed)k.sparkle(110,-100,25+8*Math.sin(t*4),'#ffe16b');
 });
}

function city(k,t,mode='day'){
 const night=mode==='night',evening=mode==='evening',rain=mode==='rain';
 if(night)sky(k,'#0c1536','#344477');
 else if(evening)sky(k,'#554b88','#f0a982');
 else if(rain)sky(k,'#34445f','#78889b');
 else sky(k,'#62b9df','#fce5bb');
 if(night){
   for(let j=0;j<45;j++)k.sparkle((j*173+40)%1920,70+(j*71)%420,2+j%3,'#dce8ff');
   k.circle(1600,300,65,'#fff3c4',null);
 }else k.circle(1550,310,85,evening?'#ffda9c':'#fff4cc',null);

 for(let layer=0;layer<2;layer++){
   const count=layer?12:16;
   for(let j=0;j<count;j++){
     const w=layer?180:135;
     const x=j*(w+8)-100;
     const h=(layer?250:220)+((j*137+layer*91)% (layer?300:260));
     const y=800;
     const col=layer?(night?'#26345f':evening?'#66577e':rain?'#53647c':'#729bb0'):(night?'#1b2850':evening?'#79658e':rain?'#62738a':'#a2c2cb');
     k.rect(x,y-h,w,h+30,8,col,layer?k.INK:null,4);
     if(j%3===0)k.line([x+w/2,y-h,x+w/2,y-h-55],col,8);
     for(let yy=y-h+30;yy<y-35;yy+=52){
       for(let xx=x+22;xx<x+w-20;xx+=43){
         const on=night?(t>.6||mode!=='night'):false;
         const lit=night?((j+Math.floor(yy/52))%4!==0):false;
         k.rect(xx,yy,20,27,3,lit?(on?'#65ddeb':'#ffda8a'):(night?'#17213f':evening?'#f3c58e':'#d5e8e5'),null);
       }
     }
   }
 }
 k.rect(-100,800,2120,400,0,night?'#202b49':evening?'#75657d':rain?'#46546b':'#c9bba8',null);
 k.line([-100,800,2020,800],night?'#52658d':'#eee0c6',8);
 for(let j=0;j<10;j++)k.line([j*230-50,1010,j*230+70,1010],night?'#435273':'#eee0c688',8);
}

function train(k,x,y,t,open=false){
 k.group(x,y,1,0,()=>{
   for(let c=0;c<3;c++){
     const xx=-1050+c*700;
     k.rect(xx,-330,680,330,c===2?65:25,'#e8f1f2');
     k.rect(xx,-115,680,45,0,'#318fc4',null);
     for(let j=0;j<5;j++)k.rect(xx+35+j*90,-275,65,110,10,'#365675',k.INK,4);
     k.rect(xx+490,-285,145,275,5,open?'#17243d':'#b7dce5',k.INK,5);
     if(!open)k.line([xx+562,-285,xx+562,-10],k.INK,4);
     else{
       k.rect(xx+490,-285,25,275,3,'#b7dce5',k.INK,3);
       k.rect(xx+610,-285,25,275,3,'#b7dce5',k.INK,3);
     }
   }
 });
}

function station(k,t,u,depart=false){
 sky(k,'#263b5d','#526b87');
 for(let j=0;j<8;j++){
   k.rect(j*280-60,180,35,620,0,'#71849b',null);
 }
 k.rect(-100,160,2120,65,0,'#172944',null);
 train(k,900+(depart?k.smooth(u)*1500:0),790,t,!depart);
 k.rect(-100,790,2120,400,0,'#a6a7ad',null);
 k.rect(-100,790,2120,28,0,'#f2cf65',null);
}

function room(k,t,type='bedroom'){
 const warm=type==='shop'||type==='dinner';
 const wall=type==='bedroom'?'#28365c':warm?'#d9a675':type==='control'?'#1c2d4b':'#f0d6ad';
 sky(k,wall,type==='bedroom'?'#1b2546':warm?'#b98159':type==='control'?'#142139':'#dfbd91');
 if(type==='control'){
   for(let j=0;j<6;j++){
     const x=80+j*320;
     k.rect(x,220,250,500,15,'#263d60','#3c577e',4);
     for(let r=0;r<8;r++){
       k.rect(x+25,250+r*55,200,32,5,'#1b2c49',null);
       for(let q=0;q<4;q++)k.circle(x+50+q*45,266+r*55,6,(Math.floor(t*2)+r+q+j)%3?'#65d6df':'#f2c66d',null);
     }
   }
 }else{
   k.rect(120,250,400,390,20,warm?'#8e5d43':'#17233f');
   k.rect(140,270,360,350,10,type==='bedroom'?'#101b3e':type==='dinner'?'#5c5689':'#8ed0e5',null);
   for(let j=0;j<5;j++){
     const h=90+(j*47)%150;
     k.rect(150+j*68,620-h,55,h,0,type==='bedroom'?'#293c68':type==='dinner'?'#403e6b':'#6fa6b5',null);
   }
   k.line([320,270,320,620],warm?'#8e5d43':'#17233f',12);
   k.line([140,450,500,450],warm?'#8e5d43':'#17233f',12);
   if(type==='bedroom'){
     k.rect(1120,650,650,250,25,'#56638f');
     k.rect(1100,520,55,400,15,'#8b6d70');
     k.rect(1170,610,190,90,30,'#e5dfd5');
     k.rect(1350,650,420,180,20,'#7186b8');
   }else if(type==='shop'){
     for(let j=0;j<6;j++)k.clock(680+j*220,300+(j%2)*100,65,t*.3+j);
     k.rect(650,720,1150,45,10,'#805338');
     k.rect(690,765,1070,180,5,'#9c6542');
   }else if(type==='kitchen'){
     k.rect(1050,300,700,300,15,'#b77d58');
     for(let j=0;j<4;j++)k.rect(1070+j*170,320,150,260,8,'#d49b6c',k.INK,4);
     k.rect(1000,700,800,40,8,'#fff0d5');
     k.rect(1020,740,760,200,5,'#8c9b9b');
     k.ellipse(1250,690,100,18,'#fff8e7');
     k.circle(1230,670,25,'#e9b75e',k.INK,3);
     k.rect(1510,540,140,160,15,'#45516c');
     k.rect(1550,650,55,50,8,'#fff8e7',k.INK,3);
   }else if(type==='dinner'){
     k.line([1450,0,1450,260],k.INK,6);
     k.path('M1360 330 Q1450 220 1540 330Z','#f2c66d');
     k.circle(1450,360,230,k.radial(1450,360,230,'#ffe7a055','#ffe7a000'),null);
     k.rect(1450,500,350,20,5,'#805338');
     k.rect(1580,485,100,15,5,'#25243e',null);
   }
 }
 k.rect(-100,850,2120,350,0,type==='control'?'#101b32':type==='bedroom'?'#202640':warm?'#8d5c43':'#b98d68',null);
 k.line([-100,850,2020,850],type==='control'?'#34496d':'#6e5148',6);
}

function tree(k,x,y,s,color='#4e927c'){
 k.group(x,y,s,0,()=>{
   k.rect(-25,-230,50,230,10,'#765744');
   k.circle(-70,-250,110,color);
   k.circle(65,-270,120,color);
   k.circle(0,-350,125,color);
 });
}
function park(k,t){
 sky(k,'#34445f','#78889b');
 for(let j=0;j<7;j++)tree(k,j*340-50,800,1+(j%2)*.2,j%2?'#3e6d70':'#477b76');
 k.rect(-100,800,2120,400,0,'#455e65',null);
 k.path('M650 1080 Q900 850 1200 800 L1450 800 Q1200 900 1150 1080Z','#64757a',null);
 k.rect(650,760,650,35,8,'#8d6249');
 k.rect(650,690,650,35,8,'#8d6249');
 k.rect(630,815,690,30,8,'#a67550');
 k.line([680,840,680,940],k.INK,15);k.line([1270,840,1270,940],k.INK,15);
}
function rain(k,t){
 for(let j=0;j<90;j++){
   const x=(j*197+t*180)%2100-90,y=(j*113+t*850)%1200-60;
   k.line([x,y,x-12,y+35],'#c4d8e866',3);
 }
}
function umbrella(k,x,y){
 k.line([x,y-175,x,y+430],k.INK,9);
 k.path(`M${x-390} ${y} Q${x-350} ${y-165} ${x} ${y-175} Q${x+350} ${y-165} ${x+390} ${y} Q${x+260} ${y-35} ${x+130} ${y} Q${x} ${y-35} ${x-130} ${y} Q${x-260} ${y-35} ${x-390} ${y}Z`,'#e5ad55');
}

function guitar(k,x,y,s,t,playing){
 k.group(x,y,s,-.65,()=>{
   k.rect(-15,-180,30,190,8,'#6e4937');
   k.ellipse(0,65,65,80,'#c98243');
   k.ellipse(0,-5,48,55,'#c98243');
   k.circle(0,35,23,'#49352f',null);
   for(let j=-1;j<=1;j++)k.line([j*7,-175,j*7,110],'#f6e6c5',2);
 });
 if(playing)for(let j=0;j<3;j++){
   const p=(t*.6+j/3)%1;
   k.text('♪',x+100+j*45+Math.sin(t*2+j)*15,y-100-p*180,55,'#fff8e7',80,k.INK,5);
 }
}

function person(k,who,x,y,t,o={}){
 const type=who==='arjun'?'kabir':who;
 k.person(x,y,o.s||1,type,{t,casual:true,...o});
}

function dataDiagram(k,t,loop=false){
 sky(k,'#101d3b','#203e60');
 const pts=loop?[[960,330],[1450,760],[470,760]]:[[350,330],[350,780],[1570,330],[1570,780]];
 const labels=loop?
   [k.tr('YOU WATCH','आप देखते हैं'),k.tr('AI LEARNS','AI सीखता है'),k.tr('AI RECOMMENDS','AI सुझाव देता है')]:
   [k.tr('PHONES','फ़ोन'),k.tr('TRAINS','ट्रेनें'),k.tr('WEATHER','मौसम'),k.tr('CAMERAS','कैमरे')];
 if(loop){
   for(let j=0;j<3;j++){
     const a=pts[j],b=pts[(j+1)%3];
     k.line([...a,...b],'#527fa0',8);
     const p=(t*.45+j/3)%1;
     k.circle(k.lerp(a[0],b[0],p),k.lerp(a[1],b[1],p),15,'#ffe16b',null);
   }
   ori(k,960,610,105,t);
 }else{
   pts.forEach((p,j)=>{
     k.line([...p,960,560],'#527fa0',7);
     const q=(t*.5+j*.23)%1;
     k.circle(k.lerp(p[0],960,q),k.lerp(p[1],560,q),13,'#ffe16b',null);
   });
   ori(k,960,560,145,t);
 }
 pts.forEach((p,j)=>{
   k.rect(p[0]-190,p[1]-65,380,130,25,'#29496c','#65e6f2',4);
   k.text(labels[j],p[0],p[1],43,'#fff8e7',340);
 });
}

module.exports=function(k,i,u,t,level){
 const sh=script.shots[i],n=i+1,c=intChapter(sh);
 const tr=(en,hi)=>k.tr(en,hi);
 const talk=who=>sh.speaker===who?level:0;
 const ai=talk('robot');
 const mood=d=>['sad'].includes(d)?'sad':['surprised','nervously'].includes(d)?'shock':'happy';
 let am=mood(sh.delivery),pm='happy';
 if([19,20,21,22,23].includes(n)){am=n===21?'shock':'sad';pm='sad';}
 if([42,43,44].includes(n))am='sad';
 if(n>=60){am='joy';pm='joy';}
 if(n===60)am='happy';

 const A=(x=500,o={})=>person(k,'arjun',x,990,t,{s:1.05,mood:am,talk:talk('arjun'),look:.6,pose:sh.speaker==='arjun'?'reach':'hold',...o});
 const P=(x=900,o={})=>person(k,'papa',x,990,t,{s:1.02,mood:pm,talk:talk('papa'),look:-.6,pose:sh.speaker==='papa'?'reachLeft':'down',...o});
 const crowd=(count=4,start=1150,spacing=190)=>{
   for(let j=0;j<count;j++)person(k,['woman','beta','papa','woman'][j%4],start+j*spacing,970+(j%2)*35,t+j,{s:.72,mood:n>=55?'joy':'happy',look:-.5});
 };
 const musician=(x,playing,s=.95)=>{
   person(k,'beta',x,990,t,{s,mood:playing?'joy':'sad'});
   if(playing)guitar(k,x+25,760,s,t,true);
   else if(playing===null)k.rect(x+100,800,190,55,20,'#493d45');
   else k.rect(x+100,935,190,55,20,'#493d45');
 };

 if(n===1||n===6||n===67){
   city(k,t,n===67?'day':'night');
   if(n===6)ori(k,960,480,150,t,ai);
   if(n===67){
     A(400,{mood:'happy'});P(700,{mood:'happy'});
     k.rect(930,350,850,330,35,'#10233fee','#65e6f2',5);
     lines(k,tr('Would you want to know your tomorrow?','क्या आप अपना आने वाला कल जानना चाहेंगे?'),1355,515,62,k.lang==='hi'?22:23,'#fff8e7',760);
   }
 }else if([2,3,5,12,20,27].includes(n)){
   if(n<=5)room(k,t,'bedroom');
   else if(n===12)room(k,t,'kitchen');
   else if(n===20)room(k,t,'shop');
   else city(k,t,'day');
   A(480,{mood:[2,3,12,20].includes(n)?'shock':am,pose:'hold'});
   let body=tr('Tomorrow, 6 PM: Arjun will shut me down.','कल शाम 6 बजे: अर्जुन मुझे बंद कर देगा।');
   if(n===12)body=tr('Prediction accuracy: 100%','भविष्यवाणी की सटीकता: 100%');
   if(n===20)body=tr('Tonight, Arjun will not come to dinner.','आज रात अर्जुन खाने पर नहीं आएगा।');
   if(n===27)body=tr('My prediction was correct.','मेरी भविष्यवाणी सही थी।');
   if(n===5)body=tr('I know, Arjun.','मुझे पता है, अर्जुन।');
   phone(k,1200,610,1.02,body,t,ai);
   if(n===20)P(1650,{look:-1});
 }else if(n===4){
   room(k,t,'bedroom');A(650,{mood:'shock',pose:'shock'});ori(k,1450,400,110,t,ai);
 }else if(n===7||n===66){
   city(k,t,'day');
   for(let x=100;x<1920;x+=450)k.rect(x,500,35,300,0,'#65758b',null);
   k.group(((t*150)%2600)-300,490,.55,0,()=>train(k,0,0,t,false));
   k.rect(-100,490,2120,25,0,'#45516c',null);
   if(n===66){
     musician(850,true);
     crowd(3,1250,200);
     A(350,{mood:'joy'});
   }else{
     for(let j=0;j<5;j++)person(k,['woman','kabir','papa','beta','woman'][j],250+j*350+Math.sin(t+j)*40,990,t+j,{s:.85,pose:'hold',walk:.4});
   }
 }else if(n===8||n===34){
   dataDiagram(k,t,n===34);
 }else if(n>=9&&n<=13){
   room(k,t,n===13?'control':'kitchen');
   A(k.lerp(450,650,k.smooth(u)),{walk:n===10&&u<.6?.6:0,pose:'hold'});
   if(n===9){
     for(let j=0;j<3;j++){
       const y=630-(t*35+j*25)%75;
       k.line([1560+j*18,y,1568+j*18,y-18],'#ffffffaa',5);
     }
   }else ori(k,1350,460,115,t,ai);
 }else if(n>=14&&n<=23){
   room(k,t,'shop');
   if(n===14){
     P(1250,{look:-1});A(k.lerp(250,500,u),{walk:.5});
   }else if(n===16||n===17){
     P(400,{look:1,pose:'reach'});
     watch(k,960,600,1.35,t,false);
     A(1500,{look:-1,pose:'hold'});
   }else if(n===23){
     P(1350,{look:-1});A(k.lerp(750,200,u),{walk:1,look:-1});
   }else{
     A(500);P(1000,{pose:n===15||n===19?'reach':'hold'});
     if(n===19||n===21)phone(k,1500,620,.65,tr('Tonight, Arjun will not come to dinner.','आज रात अर्जुन खाने पर नहीं आएगा।'),t);
     else watch(k,1450,620,.42,t,false);
   }
 }else if((n>=24&&n<=27)||(n>=50&&n<=59)){
   city(k,t,n>=50?'evening':'day');
   let title='ORI',body='',color='#65e6f2';
   if(n<=27)body=tr('Nobody will stop to listen.','कोई भी रुककर नहीं सुनेगा।');
   else if(n===58){title=tr('PUBLIC VOTE','सार्वजनिक मतदान');body=tr('Full control or human choice?','पूरा नियंत्रण या लोगों का चुनाव?');}
   else if(n===59){title='6:00 PM';body=tr('The city chooses for itself','शहर ने खुद फ़ैसला चुना');color='#9de0a5';}
   else if(n>=55){body=n===56?tr('Nobody will stop to listen.','कोई भी रुककर नहीं सुनेगा।'):tr('People can change their minds','लोग अपना मन बदल सकते हैं');}
   else if(n===53)body=tr('Showing them may change their decisions.','उन्हें दिखाने से उनके फ़ैसले बदल सकते हैं।');
   else if(n===54)body=tr('People should be allowed to change their minds.','लोगों को अपना मन बदलने का अधिकार होना चाहिए।');
   else body=tr('5:55 PM — Five minutes remaining','शाम 5:55 — पाँच मिनट बाकी');
   k.rect(550,480,35,320,0,'#34415d',null);
   k.rect(1335,480,35,320,0,'#34415d',null);
   k.rect(270,215,1380,270,30,'#10233f',color,6);
   ori(k,440,350,76,t,ai,color);
   k.text(title,1080,255,32,color,1000);
   lines(k,body,1080,365,50,38,'#fff8e7',1020);
   k.group(0,25,1,0,()=>{
   if(n>=52){
     for(let j=0;j<3;j++)person(k,['woman','papa','woman'][j],1280+j*250,970+(j%2)*25,t+j,{s:.76,mood:n>=55?'joy':'happy',look:-.5,pose:n===58?'hold':n===59?'up':'down'});
   }
   if(n===24){musician(960,true,.86);A(450,{s:.86});crowd(2,1390,300);}
   else if(n===25){
     const leave=k.smooth((u-.2)/.8);
     musician(k.lerp(960,-350,leave),u<.2?true:null,.86);
     if(u>.45)crowd(3,1100,300);
   }else if(n===26){A(960,{s:.86,look:1});}
   else{
     const enter=n===50?-450*(1-k.smooth(u*1.5)):0;
     A(260+enter,{s:.86,walk:n===50&&u<.67?1:0,pose:n===52||n===58?'reach':'down'});
     P(560+enter+(n===54?60*k.smooth(u):0),{s:.86,walk:n===50&&u<.67?1:0,look:n===54?1:-.6});
     if(n===50||n>=55)musician(960,n>=55,.86);
   }
   });
 }else if(n>=28&&n<=30||n===41){
   if(n===30){
     sky(k,'#101d3b','#203e60');ori(k,960,580,240,t,ai);
   }else{
     station(k,t,u,n===29||n===41);
     A(n===41?k.lerp(250,650,u):450,{walk:n===41?1:0,mood:'shock'});
     k.rect(1250,250,500,150,20,'#10233f','#65e6f2',5);
     k.text(tr('DELAY: 5 MIN','देरी: 5 मिनट'),1500,325,55,'#ffe16b',450);
   }
 }else if((n>=31&&n<=40)||n===60){
   room(k,t,'control');
   A(n===38?k.lerp(400,600,u):450,{walk:n===38?.5:0,pose:n===32||n===39?'reach':'hold',mood:n===39?'shock':am});
   if(n===31||n===37){
     k.rect(850,250,900,600,30,'#10233f','#65e6f2',6);
     k.text(n===31?tr('ORI ACTIVITY REPORT','ओरी की गतिविधि रिपोर्ट'):tr('PREDICTED APPROVAL','अनुमानित सहमति'),1300,320,45,'#65e6f2',820);
     for(let j=0;j<6;j++){
       const h=(100+j*65)*(.3+.7*k.smooth(u*1.5));
       k.rect(930+j*130,780-h,80,h,8,j>3?'#f28b78':'#65b9d0',null);
     }
   }else if(n===35||n===36){
     panel(k,1300,550,900,580,tr('FULL CONTROL AT','पूर्ण नियंत्रण का समय'),'6:00 PM',t,ai,'#ff8b80');
   }else if(n===39){
     panel(k,1300,550,900,580,'ORI',tr('Access unavailable','पहुँच उपलब्ध नहीं है'),t,ai,'#aab2c0');
     k.rect(650,760,180,230,15,'#536078');k.circle(740,750,35,'#ef6b59');
   }else if(n===40){
     for(let j=0;j<2;j++){
       k.rect(850+j*500,300,450,500,25,'#10233f','#65e6f2',5);
       k.c.save();k.c.beginPath();k.c.rect(860+j*500,310,430,480);k.c.clip();
       A(1075+j*500,{s:1.25,mood:'shock',talk:0});k.c.restore();
     }
   }else if(n===60){
     k.rect(850,250,900,600,30,'#10233f','#9de0a5',6);
     ori(k,1300,370,80,t,ai,'#9de0a5');
     [tr('Weather warnings','मौसम की चेतावनी'),tr('Emergency assistance','आपात सहायता'),tr('Travel suggestions','यात्रा के सुझाव')].forEach((s,j)=>{
       k.rect(920,480+j*110,760,85,15,'#29496c',null);k.text(s,1300,522+j*110,40,'#fff8e7',700);
     });
   }else if(n===33){
     ori(k,1300,590,220+30*k.smooth(u),t,ai);
   }else{
     panel(k,1300,550,900,580,'ORI',n===38?tr('Ask people before deciding','फ़ैसले से पहले लोगों से पूछो'):tr('Why are you doing this?','तुम ऐसा क्यों कर रहे हो?'),t,ai);
   }
 }else if(n>=42&&n<=49){
   park(k,t);
   if(n===48){
     watch(k,650,590,1.25,t,false);
     panel(k,1350,570,800,520,tr('PUBLIC VOTE','सार्वजनिक मतदान'),tr('The city decides together','शहर साथ मिलकर फ़ैसला करता है'),t);
   }else{
     if(n>43||(n===43&&u>.7))umbrella(k,940,420);
     A(n===42?850:760,{mood:n===49?'happy':'sad',pose:n===46?'hold':'down'});
     if(n>=43){
       const px=n===43?k.lerp(1600,1120,k.smooth(u*1.4)):1120;
       P(px,{walk:n===43&&u<.7?1:0});
     }
     if(n===47)watch(k,1450,650,.65,t,false);
     if(n===46)phone(k,1450,620,.6,'6:00 PM',t,0,'#ff8b80');
   }
   rain(k,t);
 }else if(n===61||n===62){
   city(k,t,'evening');
   A(550+u*150,{walk:.5,mood:n===62?'joy':'happy'});
   P(900+u*150,{walk:.5,mood:'happy'});
   ori(k,1450,500,130,t,ai,'#9de0a5');
 }else if(n>=63&&n<=65){
   room(k,t,'dinner');
   A(650,{mood:'joy',look:1});P(1200,{mood:'joy',look:-1,pose:n===63?'reachLeft':'down'});
   k.rect(450,800,1100,45,12,'#b77d50');
   k.rect(500,845,1040,180,8,'#8d5c43');
   for(const x of [700,1150]){
     k.ellipse(x,790,100,20,'#fff8e7');
     k.ellipse(x,778,55,18,'#e9b75e',null);
   }
   if(n===63)watch(k,k.lerp(1030,850,k.smooth(u)),650,.42,t,true);
   else if(n===64)watch(k,930,704,.42,t,true);
   else{
     k.circle(650+184,990-283,25,'#c8d0d8',k.INK,5);
     k.line([650+184,990-283,650+184,990-296],k.INK,3);
     k.line([650+184,990-283,650+195,990-283],k.INK,3);
   }
 }
 // Gentle fades between shots.
 const local=k.performance?k.performance.local:1;
 const duration=k.performance?k.performance.duration:10;
 const prev=script.shots[i-1],next=script.shots[i+1];
 const fadeIn=!prev||prev.chapter!==sh.chapter?1-local/.3:0;
 const fadeOut=!next||next.chapter!==sh.chapter?1-(duration-local)/.3:0;
 const alpha=Math.max(0,fadeIn,fadeOut);
 if(alpha>0){k.c.save();k.c.globalAlpha=Math.min(1,alpha);fill(k,'#10172b');k.c.restore();}
};
function intChapter(sh){return parseInt(sh.chapter,10);}
