// Reusable, layered 2D vehicle story staging with expressive movement.
// Original characters from kids-themes; opt-in staging for new episodes.
const {vehicle}=require('./kids-themes.cjs');
const {burst,butterfly}=require('./enhanced-art.cjs');
const palette={sky:'#69c9eb',grass:'#64b875',road:'#657283',cream:'#fff6de'};
function tree(k,x,y,s,t,fruit=false){
 k.group(x,y,s,Math.sin(t*1.1+x)*.018,()=>{
  k.ellipse(0,2,128,19,'#233f342a',null);
  k.path('M-31 0 L-20 -270 Q5 -294 30 -255 L42 0Z',k.linear(-40,0,40,0,'#866044','#ad8455','#76523a'),k.INK,5);
  for(const [a,b,r] of [[-60,-270,97],[66,-267,93],[0,-380,124],[0,-245,110]]){
   k.circle(a,b,r,k.radial(a-28,b-30,r*1.6,'#a3dc80','#4eae6f','#388b62'),null);
  }
  if(fruit)for(let j=0;j<7;j++)apple(k,Math.cos(j*2.4)*80,-300+Math.sin(j*2.4)*95,.52,0);
 });
}
function apple(k,x,y,s=1,rot=0){
 k.group(x,y,s,rot,()=>{
  k.path('M0 -20 C-26 -49 -62 -24 -57 10 C-55 48 -20 64 0 43 C26 66 55 40 57 8 C62 -24 26 -49 0 -20Z',k.radial(-18,-18,78,'#ffad83','#ef665f','#b83346'),k.INK,4);
  k.path('M0 -20 Q-6 -51 10 -60',null,'#795638',8);
  k.path('M4 -45 Q36 -76 48 -48 Q29 -25 4 -45Z','#65c77a',k.INK,3);
  k.ellipse(-23,-9,10,16,'#ffffff9c',null,0,-.5);
 });
}
function basket(k,x,y,s=1,n=0){
 k.group(x,y,s,0,()=>{
  k.ellipse(0,2,160,20,'#182b3b39',null);
  for(let j=0;j<n;j++)apple(k,-110+(j%4)*70,-110-Math.floor(j/4)*35,.7,Math.sin(j)*.22);
  k.path('M-152 -132 L152 -132 L120 -10 Q0 12 -120 -10Z',k.linear(0,-132,0,10,'#f7d183','#a96a3d'),k.INK,6);
  for(let j=0;j<3;j++)k.line([-137+j*5,-102+j*34,137-j*5,-102+j*34],'#8f573a80',8);
  for(let j=0;j<8;j++)k.line([-123+j*35,-118,-100+j*28,-13],'#e9b568',6);
  k.rect(-161,-141,322,25,10,'#f3cf87',k.INK,5);
 });
}
function scenery(k,t,u,kind,close=false){
 const motion=close?u*20:Math.sin(t*.45)*25;
 k.bg('#58bce8','#f9f6c9');
 k.circle(825,660,170,k.radial(825,660,170,'#fff9cc','#ffe69d','#ffff0000'),null);
 for(let j=0;j<5;j++)k.cloud(((j*340+t*12)%1600)-230,590+(j%2)*135,.9);
 k.path('M-100 1120 Q130 815 430 1040 Q650 840 1160 1060 L1160 1400 L-100 1400Z','#98d7bb',null);
 k.path('M-100 1185 Q200 985 500 1150 Q810 900 1160 1100 L1160 1450 L-100 1450Z','#74bf96',null);
 k.rect(-100,1150,1280,900,0,k.linear(0,1150,0,1920,'#b3dd83','#67b96d','#369068'),null);
 for(let j=0;j<4;j++)tree(k,100+j*305-motion,1190,.60+(j%2)*.12,t,kind==='apples');
 // A curving verge and shaded road, with foreground detail.
 k.path('M-100 1300 Q490 1190 1160 1270 L1160 1810 Q540 1730 -100 1870Z',k.linear(0,1270,0,1860,'#858e9e','#596779'),null);
 k.path('M-100 1300 Q490 1190 1160 1270',null,'#fff1cf',15);
 k.path('M-100 1870 Q540 1730 1160 1810',null,'#fff1cf',15);
 for(let j=0;j<6;j++)k.line([j*225-100-motion,1545,j*225+40-motion,1540],'#fce5b5a0',12);
 for(let j=0;j<15;j++){
  const x=(j*137+35)%1100,y=1830+(j*83)%150;
  k.line([x,y,x-10,y-25,x+2,y,x+17,y-35],'#276e50',5);
  if(j%3===0){k.circle(x,y-33,9,'#ffdf6c',null);k.circle(x-9,y-29,6,'#f7f0db',null);}
 }
}
function hero(k,type,x,y,s,t,opts={}){
 const moving=opts.moving??0, lift=opts.lift??0;
 const squash=opts.squash??0, lean=opts.rot||0;
 // Body anticipation, suspension and eases layered over the original rig.
 k.group(x,y-lift,1,0,()=>vehicle(k,type,0,0,s*(1+squash),{...opts,expressive:true,t,moving,rot:lean+(moving?Math.sin(t*7)*.027:0)}),1-squash);
 if(moving>.2){
  for(let j=0;j<4;j++){
   const p=(t*1.8+j/4)%1;
   k.ellipse(x-150*s-p*130,y-16-p*20,14+26*p,8+12*p,'#f2ddbf66',null);
  }
 }
}
function log(k,x,y,s=1,rot=0){
 k.group(x,y,s,rot,()=>{
  k.ellipse(0,22,255,40,'#16293447',null);
  k.rect(-260,-62,520,120,54,k.linear(0,-60,0,62,'#c58b53','#9d663d','#704a38'),k.INK,6);
  for(let j=0;j<6;j++)k.path(`M${-220+j*50} -38 Q${-200+j*50} -8 ${-170+j*50} -36`,null,'#e3a76888',6);
  k.circle(240,-2,57,'#e9bb7d',k.INK,6);
  for(let r of [18,34,47])k.ellipse(240,-2,r,r*.80,null,'#a96e48',3);
  k.path('M-110 -40 L-155 -142 L-126 -151 L-67 -40Z','#815436',k.INK,5);
  for(let j=0;j<5;j++)k.ellipse(-145+j*15,-150+Math.sin(j)*15,43,18,'#62b476',null,0,j*.3);
 });
}
function fx(k,x,y,t,kind='stars'){
 for(let j=0;j<8;j++){
  const u=(t*1.5+j/8)%1, a=j*2.4;
  const xx=x+Math.cos(a)*(55+u*220),yy=y+Math.sin(a)*(55+u*150);
  if(kind==='dust')k.circle(xx,yy,9+u*14,'#e6c59670',null);
  else k.sparkle(xx,yy,18*(1-u),'#fff0a3');
 }
}
function number(k,num,x,y,age){
 k.group(x,y,Math.max(.01,k.pop(age*3)),0,()=>{
  k.circle(0,0,105,'#fff5c9',k.INK,6);
  k.circle(0,0,88,'#ffdb64',null);
  k.text(String(num),0,4,126,k.INK,160);
 });
}
// Count animations are driven by ElevenLabs word timestamps, not evenly sliced shots.
function countCue(k,i,t){
 const lookup={'एक':1,'दो':2,'तीन':3,'चार':4};
 const words=k.timeline.scenes[i].words.filter(w=>lookup[w.text.replace(/[!,.।]/g,'')]);
 const mark=words.findLast(w=>t>=w.start);
 if(!mark)return {n:0,age:0};
 return {n:lookup[mark.text.replace(/[!,.।]/g,'')],age:Math.max(0,t-mark.start)};
}
function rope(k,x1,y1,x2,y2,tension=1){
 const d=(1-tension)*55;
 const path=`M${x1} ${y1} Q${(x1+x2)/2} ${(y1+y2)/2+d} ${x2} ${y2}`;
 k.path(path,null,'#47322c',17);k.path(path,null,'#f1cc80',10);
}
function film(kind){return (k,i,u,t,level)=>{
 const {smooth,lerp,clamp,sin}=k, p=smooth(u);
 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;
 scenery(k,t,u,kind,i===0||i===3);
 if(kind==='bus'){
  if(i===0){ // Immediate problem: bus brake, falling branch and expressive reaction.
   const b=lerp(200,445,smooth(u*3)); log(k,695,1515,1.1,-.07);
   hero(k,'bus',b-60,1405,1.17,t,{mood:'shock',talk:talk('papa'),moving:Math.max(0,1-u*3),rot:-.045,squash:.04*Math.sin(u*8)});
   fx(k,740,1430,t,'dust');
  }else if(i===1){
   log(k,745,1530,.85);hero(k,'bus',730,1350,.72,t,{mood:'sad'});
   hero(k,'tractor',lerp(-180,315,smooth(u*1.6)),1720,1.18,t,{mood:'happy',moving:1-u*.5,talk:talk('chotu')});
  }else if(i===2){
   log(k,610,1440,1.15,-.08);
   hero(k,'car',220,1730,.87,t,{mood:'shock',talk:talk('arjun')});
   hero(k,'tractor',805,1740,.93,t,{mood:'happy',look:-1});
   number(k,'?',540,770,u);
  }else if(i===3){
   const cue=countCue(k,i,t);
   log(k,655,1480,1,-.07);
   rope(k,420,1560,490,1480,.45+.4*p);
   hero(k,'tractor',240,1660,1.04,t,{mood:'happy',talk:talk('chotu'),rot:-.07+.045*sin(t*11),squash:.026*sin(t*11)});
   if(cue.n)number(k,cue.n,540,800,Math.min(1,cue.age/.45));
  }else if(i===4){
   const move=smooth((u-.15)*1.3);
   log(k,lerp(690,480,move),lerp(1460,1830,move),lerp(1,.7,move),-.1-.18*move);
   rope(k,lerp(420,350,move),lerp(1510,1730,move),lerp(510,315,move),lerp(1460,1830,move),.92);
   hero(k,'tractor',lerp(265,240,move),lerp(1660,1780,move),.95,t,{mood:'joy',moving:1,talk:talk('chotu'),rot:-.065});
   hero(k,'bus',780,1350,.75,t,{mood:'joy'});fx(k,680,1470,t,'dust');
  }else if(i===5){
   // School visible, bus drives past the cleared roadside.
   k.rect(635,955,315,233,22,k.linear(635,950,950,1188,'#ffe1a0','#ed9b59'),k.INK,5);
   k.poly([610,960,790,820,975,960],'#d9625d',k.INK,5);k.rect(744,1055,90,130,8,'#7db9d3');
   k.badge(k.tr('SCHOOL','स्कूल'),790,1000,'#fff8e7',38);
   log(k,200,1820,.55,-.2);
   hero(k,'bus',lerp(190,810,p),1480,1.06,t,{moving:1,mood:'joy',talk:talk('papa')});
   hero(k,'tractor',280,1740,.75,t,{mood:'joy'});
  }else{
   hero(k,'tractor',325,1660,1.15,t,{mood:'joy',talk:talk('chotu'),lift:Math.abs(sin(t*6))*14});
   hero(k,'bus',795,1570,.95,t,{mood:'joy',lift:Math.abs(sin(t*5+2))*12});
   k.heart(540,875,.95+sin(t*5)*.08);k.confetti(t,35);
  }
 }else{
  if(i===0){
   hero(k,'truck',lerp(300,655,p),1450,1.16,t,{mood:'shock',talk:talk('papa'),moving:1,rot:.08*sin(u*5)});
   for(let j=0;j<9;j++){
    let q=clamp(u*1.7-j*.07);
    apple(k,lerp(240,950-j*77,q),lerp(1080,1695+(j%3)*40,q)-Math.sin(q*Math.PI)*(180+j*8),.85,j*.5+q*7);
   }
  }else if(i===1){
   const x=lerp(420,845,p);apple(k,x,1515-Math.abs(sin(t*8))*30,1.35,t*4);
   hero(k,'car',lerp(180,445,p),1730,1.05,t,{mood:'shock',talk:talk('arjun'),moving:1,look:1});
  }else if(i===2){
   basket(k,lerp(-220,450,p),1670,.9);
   hero(k,'tractor',lerp(20,760,p),1640,1.1,t,{mood:'happy',moving:1,talk:talk('chotu')});
   for(let j=0;j<4;j++)apple(k,200+j*180,1760,.55,j*.4);
  }else if(i===3){
   const cue=countCue(k,i,t),q=clamp(cue.age/.55);
   basket(k,590,1630,1.25,Math.max(0,cue.n-(q<.95?1:0)));
   if(cue.n&&q<.95)apple(k,lerp(190,590,smooth(q)),lerp(1720,1490,q)-sin(q*Math.PI)*270,.75,q*4);
   hero(k,'tractor',265,1420,.94,t,{mood:'happy',talk:talk('chotu')});
   if(cue.n)number(k,cue.n,540,825,Math.min(1,cue.age/.45));
  }else if(i===4){
   let q=smooth(u*1.2);
   basket(k,840,1660,.86,4);
   apple(k,lerp(190,850,q),lerp(1650,1530,q)-sin(q*Math.PI)*310,.95,q*7);
   hero(k,'car',lerp(230,530,p),1740,1.05,t,{moving:1,mood:'joy',talk:talk('arjun'),lift:sin(u*Math.PI)*30});
   fx(k,835,1520,t);
  }else if(i===5){
   basket(k,540,1740,1.3,8);hero(k,'tractor',220,1400,.88,t,{mood:'joy'});
   hero(k,'truck',800,1400,.85,t,{mood:'joy',talk:talk('papa')});
   hero(k,'car',540,1380,.6,t,{mood:'joy'});fx(k,540,1500,t);
  }else{
   basket(k,540,1720,.95,6);
   hero(k,'tractor',260,1450,1.03,t,{mood:'joy',talk:talk('chotu'),lift:Math.abs(sin(t*6))*14});
   hero(k,'truck',800,1480,.94,t,{mood:'joy',lift:Math.abs(sin(t*5+2))*14});
   k.heart(540,880,.9+sin(t*4)*.06);k.confetti(t,36);
  }
 }
 // Foreground fluttering insects frame the action, never hide captions.
 butterfly(k,100+sin(t*1.3)*42,1000+sin(t*2)*35,.6,t,'#f9cc75');
 butterfly(k,970+sin(t*1.1+1)*42,1040+sin(t*2+2)*30,.5,t+2,'#fcb6c9');
 k.badge(kind==='bus'?k.tr('TRACTOR RESCUE','ट्रैक्टर की मदद'):k.tr('APPLE ADVENTURE','सेब की मस्ती'),540,525,k.YELLOW,46);
};}
module.exports={film,hero,scenery,apple,basket};
