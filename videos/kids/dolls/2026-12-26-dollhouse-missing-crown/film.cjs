const {doll,crown}=require('../../../../engines/canvas/kids-themes.cjs');
const {animal,burst}=require('../../../../engines/canvas/enhanced-art.cjs');

module.exports=function(k,i,u,t,level){
 const {sin,cos,PI,smooth,lerp,pop}=k;
 k.bg('#f8d5e8','#fff0dc');
 for(let x=0;x<1080;x+=108){
   k.rect(x,0,54,1390,0,'#ffffff35',null);
   for(let y=480;y<1350;y+=160)k.circle(x+27,y+(x%2)*20,6,'#eab4d0',null);
 }
 // Window.
 k.rect(90,680,280,400,130,'#fff8e7');
 k.rect(115,705,230,350,110,'#a9e2ef',null);
 k.line([230,710,230,1050],'#fff8e7',12);
 k.line([115,900,345,900],'#fff8e7',12);

 // Shelf with toys.
 k.rect(100,1160,300,25,8,'#bd886d');
 k.circle(165,1110,48,'#8dcbd0');
 k.rect(245,1065,85,95,12,'#f5c85d');
 k.heart(287,1110,.25,'#ef8ca8');

 // Curtain hiding place.
 k.rect(650,650,350,740,20,'#6e527e');
 const open=i>=4?smooth(i===4?u*4:1):0;
 const wiggle=i===2||i===3?sin(t*13)*16:0;
 if(open>0){
   animal(k,'cat',825,1380,.85,{t,mood:i===5?'joy':'happy',up:.3});
   crown(k,825,1380-325*.85-125, .85,sin(t*3)*.08);
 }
 const leftWidth=lerp(175,65,open);
 k.path(`M640 640 L${640+leftWidth+wiggle} 640 Q${630+leftWidth-wiggle} 1000 ${650+leftWidth+wiggle} 1390 L625 1390Z`,'#a77bd0');
 k.path(`M${1010-leftWidth+wiggle} 640 L1020 640 L1035 1390 L${1000-leftWidth+wiggle} 1390Z`,'#a77bd0');
 k.line([615,640,1045,640],'#8b5d50',18);

 k.rect(-20,1390,1120,550,0,'#d9a98d',null);
 for(let y=1450;y<1920;y+=120)k.line([0,y,1080,y],'#c9957b',5);
 k.ellipse(540,1530,470,150,'#f3c6d8',null);
 k.ellipse(540,1530,400,110,null,'#fff0dc',8);

 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;

 // Footprints lead toward the curtain.
 if(i>=1&&i<=3){
   for(let j=0;j<8;j++){
     const p=j/7;
     const x=lerp(180,760,p),y=1770-p*300+(j%2)*30;
     cAlpha(k,i===1?smooth(u*3-j*.15):1,()=>{
       k.ellipse(x,y,15,22,'#fff8e7',null,.5);
       k.sparkle(x+15,y-25,10+5*sin(t*5+j),k.YELLOW);
     });
   }
 }

 let mx=300,tx=650;
 if(i===1){mx=lerp(200,350,smooth(u));tx=lerp(500,650,smooth(u));}
 if(i>=2){mx=250;tx=540;}
 const celebrate=i===5;
 doll(k,mx,1560-(celebrate?Math.abs(sin(t*5))*35:0),1.05,{
   t,dress:'#ed78ad',hair:'#4d303d',walk:i===1?1:0,
   mood:i===0?'shock':celebrate?'joy':'happy',
   up:i===0?.8:celebrate?1:.1,look:.7,talk:talk('meera')
 });
 if(i>0){
   doll(k,tx,1570-(celebrate?Math.abs(sin(t*5+1))*35:0),1.0,{
     t,dress:'#8b83df',hair:'#8a4e32',skin:'#efbd96',offset:1,
     walk:i===1?1:0,mood:celebrate?'joy':'happy',
     up:i===3||celebrate?.9:.15,look:.6,talk:talk('tara')
   });
 }

 if(i===0){
   // Empty cushion emphasizes the missing crown.
   k.group(760,1120,1,sin(t*3)*.04,()=>{
     k.rect(-150,-30,300,100,40,'#9b78cc');
     k.circle(0,-150,115,'#ffffff99',null);
     k.text('?',0,-145,150,'#8b5bb5',180);
   });
 }
 if(i===2||i===3){
   for(let j=0;j<3;j++)k.sparkle(700+j*120,720+sin(t*4+j)*20,22,k.YELLOW);
 }
 if(i===3){
   const n=Math.min(3,1+Math.floor(u*3));
   k.group(400,800,Math.max(.01,pop(((u*3)%1)*3)),0,()=>{
     k.circle(0,0,105,k.YELLOW);
     k.text(String(n),0,4,130,k.INK,160);
   });
 }
 if(i===4)burst(k,820,1050,Math.min(.99,u*1.4),k.YELLOW,14,260);

 if(i===5){
   // Tea table in the foreground.
   k.rect(510,1450,60,180,10,'#a96f59');
   k.ellipse(540,1440,250,65,'#fff8e7');
   for(const x of [420,540,660]){
     k.rect(x-30,1370,60,55,12,x===540?'#8dcbd0':'#f3a0bd',k.INK,4);
     k.ellipse(x,1370,30,10,'#b77b59',k.INK,4);
   }
   k.confetti(t,28);
 }
 k.badge(k.tr('THE MISSING CROWN','खोया हुआ ताज'),540,540,k.YELLOW,46);
};

function cAlpha(k,a,fn){
 k.c.save();k.c.globalAlpha=a;fn();k.c.restore();
}
