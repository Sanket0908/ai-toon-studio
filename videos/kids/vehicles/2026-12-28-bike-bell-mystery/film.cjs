const {vehicle}=require('../../../../engines/canvas/kids-themes.cjs');
const {animal,burst}=require('../../../../engines/canvas/enhanced-art.cjs');

function street(k,t){
 k.bg('#8fd4f0','#ffe7b0');
 k.circle(180,240,70,'#fff4b8',null);
 k.rect(-20,1180,1120,200,0,'#8fbf78',null);
 k.rect(-20,1360,1120,600,0,'#6d7388',null);
 for(let x=40;x<1080;x+=160)k.rect(x,1500,80,16,6,'#f2d36a',null);
 k.rect(40,860,220,340,12,'#d98b6a');
 k.rect(760,820,240,380,12,'#6aa7d8');
}

function box(k,x,y,open){
 k.rect(x-90,y-110,180,110,10,'#d9a15a');
 k.group(x,y-110,1,-open*1.1,()=>k.rect(-95,-28,190,28,6,'#c4843e'));
}

module.exports=function(k,i,u,t,level){
 const {sin,smooth,lerp}=k;
 street(k,t);
 const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
 const bikeX=i===6?lerp(430,700,smooth(u)):500;
 vehicle(k,'bike',bikeX,1540,1.35,{
   t,mood:i===1?'shock':i>=5?'joy':'happy',talk:0,moving:i===6?1:.15,look:i===4?1:0
 });
 if(i>=2){
   vehicle(k,'truck',i===2?lerp(1180,860,smooth(u)):880,1560,1.05,{
     t,mood:i===3?'shock':'happy',moving:i===2?1:0
   });
 }
 k.person(200,1600,.95,'beta',{t,casual:true,mood:i===1||i===3?'shock':i>=5?'joy':'happy',talk:talk('beta'),pose:i===3?'reach':'wave'});

 if(i===0||i===4||i===6){
   k.group(bikeX+40,1120,1.15+.08*sin(t*12),-.08,()=>{
     k.star(0,0,88,k.YELLOW,0,k.INK);
     k.text(k.tr('DING!','टन!'),0,0,42,k.INK,150);
   });
 }
 if(i===3)box(k,860,1480,smooth(u*1.4));
 if(i>=4){
   const rise=i===4?smooth(u):1;
   animal(k,'cat',bikeX+210,1580,.72,{t,mood:i===5?'joy':'happy',talk:talk('chotu'),lift:(1-rise)*70,up:i>=5?.7:0});
 }
 if(i===5)burst(k,bikeX+180,1240,.6);
 if(i===1)k.badge(k.tr('WHO DID IT?','किसने बजाई?'),540,620,k.YELLOW,46);
 if(i===6)k.badge(k.tr('DING DING!','टन टन!'),540,620,k.MINT,50);
};
