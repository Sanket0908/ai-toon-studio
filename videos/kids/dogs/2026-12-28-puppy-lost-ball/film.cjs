const {animal,burst}=require('../../../../engines/canvas/enhanced-art.cjs');

function park(k,t){
 k.bg('#7ed0f2','#dff6b4');
 k.circle(860,250,78,'#fff3b0',null);
 k.cloud(180,300,.7);
 k.cloud(620,220,.55);
 k.rect(-20,1280,1120,700,0,'#7dcc6a',null);
 k.path('M-20 1280 Q270 1200 540 1280 T1100 1280 L1100 1360 L-20 1360Z','#6bbb58',null);
 for(let j=0;j<8;j++)k.circle(80+j*130,1500+(j%2)*40,10,'#f4d36a',null);
}

function bush(k,x,y,s,shake){
 k.group(x+shake,y,s,0,()=>{
   k.circle(-70,-40,78,'#3f9a55');
   k.circle(55,-55,88,'#348a4c');
   k.circle(0,-110,82,'#4eae62');
 });
}

function ball(k,x,y,r){
 k.circle(x,y,r,'#ef4f55');
 k.path(`M${x-r*.7} ${y} Q${x} ${y-r*.35} ${x+r*.7} ${y}`,null,'#fff8e7',7);
 k.circle(x-r*.28,y-r*.28,r*.18,'#ffffff88',null);
}

function bubble(k,x,y,r,t){
 const yy=y+Math.sin(t*3)*10;
 k.circle(x,yy,r,'#ff8fb0','#fff8e7',8);
 k.circle(x-r*.32,yy-r*.28,r*.2,'#ffffffcc',null);
 k.circle(x,yy,r,null,'#ef5d7a',6);
}

module.exports=function(k,i,u,t,level){
 const {sin,PI,smooth,lerp}=k;
 park(k,t);
 const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
 bush(k,860,1380,1.35,i===2||i===3?sin(t*14)*12:0);

 let ballX=700,ballY=980,showBall=true,puppyX=300,puppyY=1560,bunnyX=620;
 if(i===0){
   ballX=lerp(360,780,smooth(u));
   ballY=980-Math.abs(sin(u*PI*2))*180;
 }else if(i===1){
   showBall=false;
   puppyX=lerp(300,460,smooth(u));
 }else if(i===2){
   ballX=lerp(520,900,smooth(u));
   ballY=1180-Math.abs(sin(u*PI))*90;
   puppyX=340;bunnyX=560;
 }else if(i===3){
   showBall=false;
   puppyX=520;bunnyX=250;
 }else if(i===4){
   showBall=false;
   puppyX=480;bunnyX=250;
 }else if(i===5){
   ballX=330;ballY=1510;puppyX=330;bunnyX=700;
 }else{
   ballX=lerp(420,820,smooth(u));
   ballY=980-Math.abs(sin(u*PI*2))*170;
   puppyX=300;bunnyX=640;
 }

 animal(k,'puppy',puppyX,puppyY,1.18,{
   t,mood:i===1||i===4?'shock':i>=5?'joy':'happy',
   talk:talk('puppy'),up:i===3||i===6?.8:0,walk:i===1?.6:0
 });
 animal(k,'bunny',bunnyX,1570,1.05,{
   t,mood:i===5?'joy':'happy',talk:talk('bunny'),up:i===5?.7:0
 });

 if(showBall)ball(k,ballX,ballY,78);
 if(i===3)bubble(k,860,1040,110,t);
 if(i===4){
   if(u<.72)bubble(k,860,1040-u*40,110*(1-u*.35),t);
   if(u>.45)burst(k,860,1020,Math.min((u-.45)/.5,.99));
 }
 if(i===1)k.badge(k.tr('WHERE?','कहाँ?'),540,620,k.YELLOW,52);
 if(i===6)k.badge(k.tr('CATCH IT!','पकड़ो!'),540,620,k.MINT,52);
};
