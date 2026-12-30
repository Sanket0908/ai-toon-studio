const {animal,burst,butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
const {tree}=require('../../../../engines/canvas/kids-art.cjs');
function flower(k,x,y,s,t,c){
 k.group(x,y,s,Math.sin(t*1.8+x)*.08,()=>{
  k.path('M0 14 Q15 -40 0 -80',null,'#409c6f',7);
  k.path('M0 -10 Q-46 -35 -42 -52 Q-5 -54 0 -10Z','#62ba68',null);
  for(let j=0;j<6;j++)k.ellipse(Math.cos(j*Math.PI/3)*19,Math.sin(j*Math.PI/3)*19-80,18,20,c,null);
  k.circle(0,-80,13,'#ffdc65',null);
 });
}
function park(k,t){
 k.bg('#6bc8f4','#ffe8b5');
 k.circle(870,650,180,k.radial(870,650,180,'#fff9d3','#ffe5a2','#ffff0000'),null);
 for(let j=0;j<4;j++)k.cloud(((j*390+t*15)%1650)-200,650+(j%2)*120,.87);
 k.path('M-100 1260 Q120 970 440 1150 Q715 900 1150 1190 L1150 1920 L-100 1920Z','#97d7b4',null);
 k.path('M-100 1430 Q240 1180 540 1340 Q820 1130 1150 1300 L1150 1920 L-100 1920Z',k.linear(0,1290,0,1920,'#8ad47d','#48a96a'),null);
 tree(k,80,1360,.8);tree(k,1010,1330,.66);
 // Warm curved path leads toward the scene.
 k.path('M460 1360 Q685 1480 1120 1540 L1120 1920 L190 1920 Q680 1620 460 1360Z',k.linear(0,1370,0,1920,'#e9d2a4','#d7b181'),null);
 for(let j=0;j<16;j++){
  const x=(j*139+24)%1120,y=1510+(j*141)%430;
  if((x<360||x>950)&&y<1900)flower(k,x,y,.54+(j%3)*.14,t,j%2?'#f6c979':'#f79cbb');
 }
}
function shrub(k,x,y,s,t){
 k.group(x,y,s,Math.sin(t*1.5)*.023,()=>{
  k.ellipse(0,10,190,28,'#296a4f34',null);
  for(const [a,b,r] of [[-110,-45,80],[-40,-108,106],[70,-85,100],[130,-35,65]]){
   k.circle(a,b,r,k.radial(a-30,b-24,r*1.8,'#addc75','#62b96d','#3d9962'),null);
  }
  k.path('M-35 -8 Q20 -85 65 -115',null,'#805c43',10);
  for(let j=0;j<5;j++)k.ellipse(-110+j*55,-75+Math.sin(t+j)*13,18,11,'#99d58b',null,0,-.4+j*.2);
 });
}
function balloon(k,x,y,s,t,tx,ty){
 const bx=x+sin(t*2)*13,by=y+Math.cos(t*2.4)*17;
 k.path(`M${bx} ${by+120*s} Q${bx+65*sin(t*2)} ${(by+120*s+ty)/2} ${tx} ${ty}`,null,'#f7e1c1',7);
 k.path(`M${bx} ${by+120*s} Q${bx+65*sin(t*2)} ${(by+120*s+ty)/2} ${tx} ${ty}`,null,'#8b5052',2);
 k.group(bx,by,s,Math.sin(t*2)*.12,()=>{
  k.path('M0 -150 C-155 -155 -155 40 0 118 C155 40 155 -155 0 -150Z',k.radial(-50,-70,190,'#ffc4bb','#f76570','#c83459'),k.INK,6);
  k.path('M0 112 L-25 144 Q0 130 25 144Z','#d84c64',k.INK,5);
  k.ellipse(-55,-65,22,48,'#fff5e8bb',null,0,.45);
 });
}
const sin=Math.sin;
module.exports=function(k,i,u,t,level){
 const {smooth,lerp,PI}=k,p=smooth(u);
 park(k,t);
 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;
 let bx=320,by=1620,px=780,py=1670,pu=0,bm='happy',pm='happy',walk=0,plift=0;
 if(i===0){bx=350;px=785;bm='shock';pm='shock';balloon(k,lerp(460,850,p),lerp(1005,680,p),.85,t,lerp(420,875,p),lerp(1360,1120,p));}
 if(i===1){px=lerp(260,690,p);py=1660;bx=265;walk=1;plift=Math.abs(sin(t*8))*30;pm='shock';balloon(k,lerp(580,920,p),lerp(830,960,p),.8,t,lerp(600,895,p),lerp(1180,1300,p));}
 if(i===2){px=lerp(360,645,p);bx=260;bm='sad';walk=1-p;shrub(k,875,1680,1.12,t);balloon(k,860,1020,.88,t,858,1510);pm='shock';}
 if(i===3){px=650;bx=255;pu=.7;pm='joy';shrub(k,880,1690,1.03,t);balloon(k,820,lerp(1020,930,p),.86,t,lerp(858,775,p),lerp(1510,1375,p));k.sparkle(765,1370,27,'#fff1a0');}
 if(i===4){px=875;bx=380;bm='sad';pm='happy';balloon(k,880,920,.72,t,870,1380);}
 if(i===5){px=lerp(850,645,p);bx=310;walk=1-p;pu=.75;pm='joy';bm='shock';balloon(k,lerp(850,550,p),960,.83,t,lerp(760,460,p),1360);}
 if(i===6){px=740;bx=350;pm='joy';bm='joy';pu=.8;balloon(k,450,870,.9,t,465,1390);k.sparkle(530,1220,30,'#ffe68d');}
 if(i===7){px=735;bx=345;pm='joy';bm='joy';pu=.8;balloon(k,435,830,.9,t,460,1380);k.heart(540,975,1+.06*sin(t*6));k.confetti(t,40);}
 animal(k,'bunny',bx,by,1.03,{t,talk:talk('bunny'),mood:bm,up:i===0?1:i===4?.05:i>=5?.8:.25,look:1,lift:i>=6?Math.abs(sin(t*6))*23:0});
 animal(k,'puppy',px,py,1.14,{t,talk:talk('chotu'),mood:pm,up:pu,look:-1,walk,lift:plift});
 if(i===0)k.badge('ओह नहीं!',540,850,'#ffdf69',56);
 if(i===2)k.badge('मिल गया!',540,800,'#f9df73',52);
 if(i===4){k.ellipse(355,by-345+sin(t*3)*10,11,21,'#9be3fd',null);k.ellipse(408,by-325,9,17,'#9be3fd',null);}
 if(i>=5)burst(k,540,1280,(u*1.3)%1,'#ffdf76',12,175);
 butterfly(k,140+sin(t*1.4)*66,1040+sin(t*2)*40,.58,t,'#ff9cbf');
 butterfly(k,960+sin(t*1.5)*43,1150+sin(t*3)*35,.55,t+1,'#ffda76');
 for(let j=0;j<5;j++)flower(k,45+j*240,1920,.85,t+j,j%2?'#f6a4c1':'#ffe6aa');
 k.badge('पप्पी का प्यारा काम',540,525,k.YELLOW,45);
};
