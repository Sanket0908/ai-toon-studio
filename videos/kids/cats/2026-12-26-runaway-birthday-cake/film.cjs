const {animal,burst}=require('../../../../engines/canvas/enhanced-art.cjs');

function balloon(k,x,y,color,t,phase){
 const yy=y+Math.sin(t*2+phase)*18;
 const xx=x+Math.cos(t*1.5+phase)*12;
 k.path(`M${xx} ${yy+105} Q${xx-30} ${yy+220} ${xx+10} ${yy+330}`,null,'#8b6f91',4);
 k.poly([xx,yy+90,xx-15,yy+112,xx+15,yy+112],color,k.INK,4);
 k.ellipse(xx,yy,75,98,color);
 k.ellipse(xx-25,yy-35,13,28,'#ffffff88',null,.3);
}

function cake(k,x,y,s,t,running=false,eaten=0){
 const {sin,cos}=Math;
 k.group(x,y,s,running?sin(t*12)*.08:0,()=>{
   k.ellipse(0,8,175,25,'#30254a30',null);
   if(running){
     for(const side of [-1,1]){
       const step=sin(t*16+side)*35;
       k.line([side*65,-35,side*65+step,0],k.INK,18);
       k.ellipse(side*65+step+12,0,35,18,'#8d72dc');
     }
   }
   k.ellipse(0,-35,165,28,'#fff8e7');
   k.rect(-135,-175,270,140,25,'#f3b77d');
   k.rect(-135,-115,270,22,0,'#fff0dc',null);
   k.rect(-100,-270,200,110,22,'#f59bb8');
   k.path('M-135 -155 Q-135 -190 -100 -190 L100 -190 Q135 -190 135 -155 Q135 -120 110 -125 Q95 -130 90 -150 Q65 -145 55 -110 Q35 -95 30 -145 L-20 -145 Q-30 -120 -50 -125 Q-65 -130 -70 -150 Q-100 -140 -110 -115 Q-135 -110 -135 -155Z','#fff8f2');
   k.path('M-100 -245 Q-100 -280 -65 -280 L65 -280 Q100 -280 100 -245 Q100 -215 75 -220 Q60 -225 55 -240 Q35 -235 25 -205 Q5 -190 0 -235 L-45 -235 Q-55 -210 -75 -218 Q-100 -220 -100 -245Z','#fff8f2');
   for(let j=0;j<8;j++){
     const sx=-110+(j*31)%220,sy=-80+(j%2)*18;
     k.line([sx,sy,sx+10,sy-5],['#ef5d70','#65b8d9','#8d72dc'][j%3],7);
   }
   for(const cx of [-50,0,50]){
     k.rect(cx-9,-335,18,55,4,cx===0?'#65b8d9':'#8d72dc',k.INK,4);
     if(eaten<1){
       const f=sin(t*10+cx)*3;
       k.path(`M${cx} ${-375+f} Q${cx+22} ${-350} ${cx} ${-340} Q${cx-22} ${-350} ${cx} ${-375+f}Z`,'#ffda59',null);
     }
   }
   if(running){
     for(const side of [-1,1]){
       k.circle(side*35,-155,0.1,'#fff8f2',null);
       k.circle(side*38,-158,9,k.INK,null);
       const wave=sin(t*12+side)*25;
       k.line([side*135,-125,side*180,-165+wave],k.INK,12);
       k.circle(side*180,-165+wave,18,'#fff8f2',k.INK,4);
     }
   }
 });
}

function gift(k,x,y,s,color,ribbon){
 k.group(x,y,s,0,()=>{
   k.rect(-70,-120,140,120,10,color);
   k.rect(-80,-145,160,35,8,color);
   k.rect(-15,-145,30,145,0,ribbon,null);
   k.ellipse(-30,-160,32,18,ribbon,k.INK,4,-.3);
   k.ellipse(30,-160,32,18,ribbon,k.INK,4,.3);
 });
}

module.exports=function(k,i,u,t,level){
 const {sin,cos,PI,smooth,lerp,pop}=k;
 const party=i>=4;
 k.bg(party?'#ffe1a8':'#c9ecf5',party?'#fff4df':'#f4f8e8');

 for(let x=0;x<1080;x+=120)k.rect(x,0,60,1390,0,'#ffffff30',null);
 k.rect(390,700,300,390,150,'#fff8e7');
 k.rect(415,725,250,340,125,party?'#b9e5f2':'#a8dcef',null);
 k.line([540,730,540,1060],'#fff8e7',10);
 k.line([420,900,660,900],'#fff8e7',10);
 k.circle(600,800,35,'#ffe47a',null);

 const colors=['#ff8fa8','#ffda59','#8d72dc','#6ce5ce','#ff9f5a'];
 k.path('M-20 620 Q540 740 1100 620',null,k.INK,5);
 for(let j=0;j<10;j++){
   const x=30+j*112,q=x/1080,y=620+240*q*(1-q);
   k.group(x,y,1,sin(t*3+j)*.08,()=>k.poly([-35,0,35,0,0,65],colors[j%5],k.INK,3));
 }
 balloon(k,130,850,'#ff8fa8',t,0);
 balloon(k,950,850,'#8d72dc',t,1.5);
 if(party){
   balloon(k,260,930,'#ffda59',t,2);
   balloon(k,820,930,'#6ce5ce',t,3);
 }

 k.rect(-20,1380,1120,560,0,'#e8bd98',null);
 k.line([0,1380,1080,1380],k.INK,6);
 for(let y=1460;y<1920;y+=120)k.line([0,y,1080,y],'#d8a984',5);
 k.ellipse(540,1530,480,145,party?'#f5b6c9':'#a9d8c8',null);

 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;

 if(i===0){
   // Empty table and a cake escaping across the room.
   k.rect(790,1260,25,160,8,'#a96f49');
   k.rect(965,1260,25,160,8,'#a96f49');
   k.rect(765,1230,250,35,12,'#c88e65');
   k.ellipse(890,1220,85,16,'#fff8e7');
   const cx=lerp(570,650,smooth(u));
   for(let j=0;j<4;j++){
     const yy=1320+j*45;
     k.line([cx-300-j%2*30,yy,cx-220,yy],'#ffffff',10);
   }
   cake(k,cx+smooth(u)*100,1560-Math.abs(sin(t*9))*65,1.0,t,true);
   animal(k,'cat',300,1600,1.05,{t,mood:'shock',up:.85,talk:talk('chotu'),look:1,rot:sin(t*8)*.04});
 }else if(i===1){
   for(let j=0;j<9;j++){
     const p=j/8;
     const x=lerp(150,940,p),y=1710-p*270+(j%2?35:-15);
     const a=smooth(u*3-j*.12);
     if(a>.01)k.group(x,y,a,.8,()=>{
       k.ellipse(0,0,20,27,'#fff8f2','#e58eae',4);
       for(let z=0;z<3;z++)k.circle(-20+z*20,-35,8,'#fff8f2','#e58eae',3);
     });
   }
   const move=smooth(u)*100;
   animal(k,'cat',250+move,1530,.95,{t,mood:'happy',walk:1,look:1,lift:Math.abs(sin(t*8))*20});
   animal(k,'bunny',690+move,1510,.95,{t,mood:'happy',walk:1,look:1,talk:talk('bunny'),up:.55,lift:Math.abs(sin(t*6))*65});
 }else if(i===2||i===3){
   gift(k,950,1400,.65,'#65b8d9','#fff8e7');
   const w=sin(t*(i===3?18:11))*(i===3?24:16);
   const lift=i===3?smooth((u-.88)/.12)*45:0;
   k.ellipse(750,1410,240,35,'#30254a30',null);
   // Puppy tail peeks out from beneath the blanket.
   k.path(`M900 1360 Q${1000+w} ${1300+w} ${970-w} ${1240+w}`,null,k.INK,38);
   k.path(`M900 1360 Q${1000+w} ${1300+w} ${970-w} ${1240+w}`,null,'#c99570',24);
   k.group(750,1410-lift,1,0,()=>{
     k.path(`M-210 0 Q-220 -160 ${-120+w} -220 Q${-130+w} -390 ${w} -420 Q${130+w} -390 ${125+w} -220 Q220 -160 210 0 Q150 25 105 0 Q50 25 0 0 Q-50 25 -105 0 Q-155 25 -210 0Z`,'#8d72dc');
     for(const [sx,sy] of [[-100,-100],[0,-300],[100,-120],[0,-160],[-40,-60],[60,-240]])
       k.star(sx+w*(sy<-200?1:.3),sy,23,'#ffe16b',0);
   });
   // Frosting trail ending at the blanket.
   for(let j=0;j<4;j++)k.ellipse(480+j*65,1450-j*8,18,10,'#fff8f2','#e58eae',3);

   animal(k,'cat',250,1570,1.0,{t,mood:i===2?'shock':'happy',talk:talk('chotu'),look:1,head:.08});
   animal(k,'bunny',535,1680,.72,{t,mood:'happy',talk:talk('bunny'),look:1,up:i===3?.8:.05});
   if(i===2){
     k.group(750,835,1,sin(t*4)*.1,()=>{
       k.circle(0,0,85,'#fff8e7');
       k.text('?',0,4,120,'#8d72dc',130);
     });
   }else{
     const n=Math.min(3,1+Math.floor(u*3));
     k.group(540,820,Math.max(.01,pop(((u*3)%1)*3)),0,()=>{
       k.circle(0,0,105,k.YELLOW);
       k.text(String(n),0,4,130,k.INK,160);
     });
   }
 }else{
   gift(k,100,1410,.8,'#ef7d8e','#ffe16b');
   gift(k,980,1410,.8,'#65b8d9','#fff8e7');

   if(i===4&&u<.35){
     const fly=smooth(u/.35);
     k.group(lerp(540,1100,fly),lerp(1100,650,fly),1-fly*.6,fly*1.2,()=>{
       k.path('M-210 150 Q-220 -100 0 -180 Q220 -100 210 150 Q0 190 -210 150Z','#8d72dc');
       k.star(0,0,30,'#ffe16b',0);
     });
   }

   const sneeze=i===5?smooth((u-.35)/.15):i===6?1:0;
   const celebrate=i===6||i===4;
   const positions=[
     ['cat',220,1530,'chotu'],
     ['puppy',540,1450,'beta'],
     ['bunny',850,1530,'bunny']
   ];
   // Draw puppy first so the foreground friends frame the party.
   for(const idx of [1,0,2]){
     const [type,x,y,sp]=positions[idx];
     let lift=celebrate?Math.abs(sin(t*6+idx))*55:0;
     let rot=celebrate?sin(t*5+idx)*.04:0;
     if(i===5&&type==='puppy'){
       rot=u<.35?-.12*smooth(u/.35):.15*Math.exp(-(u-.35)*5)*cos((u-.35)*20);
     }
     animal(k,type,x,y,.82,{
       t,lift,rot,hat:true,frosting:sneeze>.5,
       mood:i===5?(sneeze>.5?'shock':'happy'):'joy',
       up:celebrate?.85:.15,talk:talk(sp),
       squash:celebrate?cos(t*12+idx)*.025:0
     });
   }
   if(i===4)burst(k,540,1050,Math.min(.99,u*1.8),k.YELLOW,14,300);

   if(i===5&&u>.3&&u<.75){
     const p=(u-.3)/.45;
     for(let j=0;j<12;j++){
       const target=j%2===0?220:850;
       const x=lerp(540,target,p);
       const y=lerp(1180,1260,p)-sin(p*PI)*(150+j*12);
       k.circle(x+(j%3-1)*20,y,13+(j%3)*4,'#fff8f2','#e58eae',3);
     }
   }

   // Foreground party table.
   k.rect(390,1660,35,160,10,'#a96f49');
   k.rect(655,1660,35,160,10,'#a96f49');
   k.path('M320 1650 L760 1650 L790 1740 Q540 1770 290 1740Z','#ef8eaa');
   k.ellipse(540,1650,220,25,'#fff8e7');
   for(let j=0;j<5;j++)k.circle(350+j*95,1710,10,'#fff8e7',null);
   cake(k,540,1678,.8,t,false,i===6&&u>.75?1:0);

   if(i===4||i===6)k.confetti(t,30);
   if(i===6)for(let j=0;j<3;j++)k.heart(300+j*240,900-sin(t*2+j)*35,.5,'#ef7d9e');
 }
 k.badge(k.tr('THE RUNAWAY CAKE','भागा हुआ केक'),540,540,k.YELLOW,46);
};
