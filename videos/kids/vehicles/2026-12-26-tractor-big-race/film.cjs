const {vehicle}=require('../../../../engines/canvas/kids-themes.cjs');
const {burst,butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');

module.exports=function(k,i,u,t,level){
 const {sin,cos,PI,smooth,lerp,pop}=k;
 k.bg('#62c5f0','#e1f6d2');
 k.circle(850,700,100,k.radial(850,700,150,'#fff4ad','#ffe47a'),null);
 for(let j=0;j<4;j++)k.cloud(((j*390+t*20)%1600)-200,650+(j%2)*150,.75);
 k.path('M-50 1100 Q180 850 430 1080 Q750 820 1130 1050 L1130 1500 L-50 1500Z','#a4d98b',null);
 k.rect(-20,1110,1120,850,0,'#78c978',null);

 // Barn and fields.
 k.rect(90,930,250,230,8,'#d96d55');
 k.poly([65,940,215,820,365,940],'#9d4e48');
 k.rect(165,1020,105,140,5,'#fff0cf');
 k.line([165,1020,270,1160],'#b96b50',8);
 k.line([270,1020,165,1160],'#b96b50',8);
 for(let j=0;j<5;j++){
   const x=450+j*140;
   k.line([x,1190,x,1110],'#fff4d9',13);
 }
 k.line([430,1130,1080,1130],'#fff4d9',12);
 k.line([430,1170,1080,1170],'#fff4d9',12);

 k.path('M-20 1240 Q540 1190 1100 1240 L1100 1740 L-20 1740Z','#77758a',null);
 k.line([-20,1240,1100,1240],'#fff4d9',12);
 k.line([-20,1740,1100,1740],'#fff4d9',12);
 const racing=i===0||i===6;
 for(let j=0;j<7;j++){
   const x=((j*220-(racing?t*420:0))%1540+1540)%1540-200;
   k.line([x,1480,x+110,1480],'#e4dfd5',12);
 }

 // Finish arch.
 if(i>=2){
   k.rect(850,850,22,400,5,'#fff4d9',k.INK,5);
   k.rect(1040,850,22,400,5,'#fff4d9',k.INK,5);
   for(let row=0;row<2;row++)for(let col=0;col<6;col++)
     k.rect(840+col*38,850+row*35,38,35,0,(row+col)%2?'#fff8e7':'#302b45',null);
 }

 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;
 const mud=i>=5;

 if(i===0){
   vehicle(k,'tractor',230+smooth(u)*100,1320,.85,{t,mood:'happy'});
   vehicle(k,'truck',700+smooth(u)*100,1320,.85,{t,mood:'happy'});
   vehicle(k,'car',lerp(250,650,smooth(u)),1650,1.25,{t,mood:'joy',talk:talk('arjun')});
   for(let j=0;j<5;j++){
     const x=lerp(250,650,smooth(u))-250-j*65;
     k.line([x-70,1530+j*25,x,1530+j*25],'#ffffffaa',9);
   }
   k.group(540,760,Math.max(.01,pop(u*4)),0,()=>{
     k.rect(-180,-65,360,130,25,'#302b45');
     for(let j=0;j<3;j++)k.circle(-100+j*100,0,35,u>j*.18?'#6ce5a0':'#ef6b59',null);
   });
 }else if(i<5){
   k.ellipse(540,1510,330,100,'#8b5e43');
   k.ellipse(450,1490,100,20,'#a87855',null);
   k.ellipse(680,1535,130,22,'#a87855',null);
   const shake=sin(t*24)*5;
   vehicle(k,'truck',620+shake,1510,1.05,{t,moving:0,mood:'sad',rot:-.06+sin(t*12)*.025,talk:talk('papa')});
   k.path('M250 1510 Q350 1470 450 1510 Q550 1470 650 1510 Q750 1470 840 1510 Q700 1580 540 1570 Q350 1580 250 1510Z','#8b5e43',null);

   if(i===1){
     for(let j=0;j<8;j++){
       const p=(u*1.8+j/8)%1;
       k.circle(540+cos(j*2.4)*p*350,1480-sin(p*PI)*(150+j*15),18,'#8b5e43',null);
     }
   }
   if(i>=2){
     vehicle(k,'car',800,1740,.72,{t,moving:0,mood:i===2?'shock':'happy',talk:talk('arjun')});
   }
   if(i>=3){
     const enter=i===3?smooth(u*1.8):1;
     const tx=lerp(-200,220,enter);
     vehicle(k,'tractor',tx,1740,.85,{t,moving:i===3?1-enter:0,mood:'happy',talk:talk('chotu')});
     if(enter>.9)k.path(`M${tx+150} 1630 Q480 1600 500 1510`,null,'#f4d49a',12);
   }else if(i===1){
     vehicle(k,'car',230,1740,.7,{t,moving:0,mood:'shock'});
   }

   if(i===4){
     const n=Math.min(3,1+Math.floor(u*3));
     const local=(u*3)%1;
     k.group(540,820,Math.max(.01,pop(local*3)),0,()=>{
       k.circle(0,0,115,k.YELLOW);
       k.text(String(n),0,5,140,k.INK,180);
     });
   }else if(i===2){
     k.group(300,900,Math.max(.01,pop(u*4)),-.08,()=>{
       k.circle(0,0,100,k.CREAM);
       k.text('?',0,0,130,k.INK,160);
     });
   }
 }else{
   const p=smooth(u);
   if(i===5){
     k.ellipse(540,1580,400,110,'#8b5e43');
     burst(k,540,1450,Math.min(.99,u*1.5),'#8b5e43',16,430);
   }
   const shift=i===6?lerp(-100,100,p):0;
   vehicle(k,'truck',540+shift,1320-Math.abs(sin(t*5))*25,.95,{t,mud:true,mood:'joy',talk:talk('papa'),moving:i===6?1:0});
   vehicle(k,'tractor',270+shift,1640-Math.abs(sin(t*5+1))*30,.9,{t,mud:true,mood:'joy',moving:i===6?1:0});
   vehicle(k,'car',800+shift,1640-Math.abs(sin(t*5+2))*30,.9,{t,mud:true,mood:'joy',talk:talk('arjun'),moving:i===6?1:0});
   if(i===6)k.confetti(t,35);
 }

 for(let j=0;j<2;j++)butterfly(k,180+j*700+sin(t+j)*60,1000+cos(t*1.3+j)*40,.8,t+j,j?'#ff9eb5':'#fff4d9');
 k.badge(k.tr('THE BIG RACE','बड़ी रेस'),540,540,k.YELLOW,46);
};
