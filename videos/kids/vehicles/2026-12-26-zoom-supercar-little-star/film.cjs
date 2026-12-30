const {vehicle,wheel}=require('../../../../engines/canvas/kids-themes.cjs');
const {burst}=require('../../../../engines/canvas/enhanced-art.cjs');

function face(k,x,y,s,o){
 const t=o.t||0,mood=o.mood||'happy',talk=o.talk||0;
 k.group(x,y,s,0,()=>{
  for(const side of [-1,1]){
   if(mood==='joy'||(t%3.6)<.11){
    k.path(`M${side*32-16} 0 Q${side*32} -20 ${side*32+16} 0`,null,k.INK,7);
   }else{
    k.ellipse(side*32,0,20,26,'#ffffff',k.INK,4);
    k.circle(side*32+5+(o.look||0)*5,2,10,k.INK,null);
    k.circle(side*32+8+(o.look||0)*5,-2,3,'#ffffff',null);
   }
   if(mood==='sad')k.line([side*32-side*15,-32,side*32+side*15,-42],k.INK,5);
  }
  if(talk>.1||mood==='shock')k.ellipse(0,40,17,9+Math.max(talk,.35)*22,k.INK,null);
  else if(mood==='sad')k.path('M-20 47 Q0 29 20 47',null,k.INK,6);
  else k.path('M-23 32 Q0 61 23 32Z',k.INK,k.INK,5);
 });
}

function supercar(k,x,y,s,o={}){
 const t=o.t||0,moving=o.moving||0;
 const bounce=Math.sin(t*(moving?13:3))*(moving?5:2);
 k.ellipse(x,y+5,225*s,22*s,'#211b3d35',null);
 k.group(x,y-bounce-(o.lift||0),s,o.rot||0,()=>{
  // Rear spoiler and supports.
  k.line([-175,-125,-185,-205],k.INK,16);
  k.line([-125,-135,-120,-205],k.INK,16);
  k.path('M-235 -215 Q-235 -235 -210 -232 L-95 -222 Q-80 -215 -95 -200 L-220 -200 Q-238 -200 -235 -215Z','#ffcf40');
  // Low aerodynamic cabin.
  k.path('M-145 -135 Q-90 -235 -20 -238 L45 -232 Q100 -215 145 -140Z','#ff8a32');
  k.path('M-112 -143 Q-70 -211 -20 -213 L5 -213 L5 -143Z','#bcefff',k.INK,5);
  k.path('M25 -213 L45 -211 Q85 -199 116 -143 L25 -143Z','#bcefff',k.INK,5);
  k.line([-65,-153,-35,-195],'#ffffffb0',8);
  // Body.
  k.path('M-220 -65 L-225 -125 Q-215 -155 -165 -155 L100 -150 Q155 -145 190 -120 L225 -105 Q240 -90 232 -55 L-210 -50Z',k.linear(0,-160,0,-50,'#ffb347','#ff7b2e','#e95732'));
  k.poly([-190,-125,-145,-125,-165,-103,-125,-103,-180,-72,-160,-96,-195,-96],'#ffe16b',null);
  k.line([-95,-145,-100,-65],'#c94e2b',4);
  k.line([-75,-128,-45,-128],k.INK,6);
  k.ellipse(211,-103,15,10,'#fff6b5',k.INK,4);
  face(k,55,-119,.52,o);
  wheel(k,-137,-48,49,t,moving);
  wheel(k,145,-48,49,t,moving);
 });
}

function carrier(k,x,y,s,o={}){
 const t=o.t||0;
 k.ellipse(x,y+5,240*s,22*s,'#211b3d35',null);
 k.group(x,y,s,o.rot||0,()=>{
  k.rect(-235,-115,340,55,12,'#397fc4');
  k.rect(-240,-130,350,25,8,'#d8e8f2');
  k.path('M110 -65 L110 -270 Q110 -290 130 -290 L190 -290 L240 -190 L245 -65Z','#4d91d9');
  k.path('M135 -265 L180 -265 L216 -190 L135 -190Z','#bcefff',k.INK,5);
  face(k,178,-137,.62,o);
  wheel(k,-165,-50,50,t,o.moving||0);
  wheel(k,-45,-50,50,t,o.moving||0);
  wheel(k,170,-50,50,t,o.moving||0);
 });
}

function littleStar(k,x,y,s,t,mood='sad'){
 k.circle(x,y,125*s,k.radial(x,y,125*s,'#fff3a8aa','#fff3a855','#fff3a800'),null);
 k.group(x,y,s,Math.sin(t*3)*.1,()=>{
  k.star(0,0,88,'#ffe15c',0,k.INK);
  face(k,0,0,.55,{t,mood});
  k.ellipse(-48,18,10,6,'#ff9e8b',null);
  k.ellipse(48,18,10,6,'#ff9e8b',null);
 });
}

function pine(k,x,y,s,color='#398f83'){
 k.group(x,y,s,0,()=>{
  k.rect(-18,-90,36,90,5,'#87634f',null);
  k.poly([0,-300,-100,-150,-55,-150,-130,-55,130,-55,55,-150,100,-150],color,k.INK,5);
 });
}

function background(k,i,t,u){
 const night=i>=5;
 if(night)k.bg('#343d83','#e7a6b8');
 else k.bg('#5d65b5','#ffd9a8');
 for(let j=0;j<35;j++){
  const x=(j*173+61)%1080,y=450+(j*97)%650;
  const r=(night?5:3)+(j%3)*2;
  k.sparkle(x,y,r*(.75+.25*Math.sin(t*3+j)),'#fff6cf');
 }
 k.path('M205 660 Q115 665 105 735 Q100 805 180 805 Q215 803 240 780 Q165 790 150 735 Q140 690 205 660Z','#fff3c4',null);

 for(let j=0;j<3;j++)k.cloud(((j*430+t*15)%1600)-200,900+(j%2)*100,.7,'#ffffff70');

 // Mountain destination.
 k.path('M-100 1320 L180 1010 L350 1160 L720 760 L1190 1300 L1190 1950 L-100 1950Z',night?'#6865a5':'#8b83bd',null);
 k.path('M610 865 L720 760 L835 890 L775 865 L720 900 L670 860Z','#fff4df',null);
 k.path('M-100 1390 Q250 1080 520 1280 Q850 1040 1180 1320 L1180 1950 L-100 1950Z',night?'#527f91':'#70b5a0',null);

 if(i===2||i===4){
  const shift=i===4?u*180:0;
  k.path('M-100 1690 L1180 1110 L1180 1950 L-100 1950Z',night?'#6c9b8c':'#83bd83',null);
  for(let j=0;j<5;j++){
   const x=((j*290-shift)%1450+1450)%1450-100;
   const y=1690-(x+100)*580/1280;
   pine(k,x,y-10,.65+(j%2)*.2,night?'#3e7180':'#438f80');
  }
  k.path('M-100 1740 L1180 1160 L1180 1530 L-100 2110Z','#77758e',null);
  k.path('M-100 1740 L1180 1160',null,'#fff0ce',12);
  for(let j=0;j<6;j++){
   const x=j*240-80-(i===4?(t*100)%240:0);
   const y=1740-(x+100)*580/1280+190;
   k.line([x,y,x+110,y-50],'#f8e6bf',12);
  }
 }else{
  for(let j=0;j<6;j++)pine(k,j*230-30,1370+(j%2)*30,.65+(j%3)*.13,night?'#3e7180':'#438f80');
  k.rect(-100,1370,1280,650,0,night?'#527f86':'#79b987',null);
  k.path('M-100 1430 Q540 1380 1180 1430 L1180 1810 Q540 1760 -100 1830Z','#77758e',null);
  k.path('M-100 1430 Q540 1380 1180 1430',null,'#fff0ce',12);
  for(let j=0;j<5;j++){
   const x=i===0?((j*260-t*260)%1300+1300)%1300-100:j*260-50;
   k.line([x,1600,x+120,1600],'#f8e6bf',12);
  }
  for(let j=0;j<12;j++){
   const x=(j*137+40)%1080,y=1850+(j*43)%90;
   k.circle(x,y,9,j%2?'#ffe16b':'#ffb3ca',null);
  }
 }
}

function rainbow(k,a){
 const colors=['#ff8f8f','#ffc477','#fff08a','#9de0a5','#8fc9f2','#b9a1ed'];
 k.c.save();k.c.globalAlpha=a*.65;
 colors.forEach((col,j)=>{
  const r=480-j*25;
  k.path(`M${540-r} 1190 A${r} ${r} 0 0 1 ${540+r} 1190`,null,col,26);
 });
 k.c.restore();
}

module.exports=function(k,i,u,t,level){
 const {sin,cos,PI,smooth,lerp,pop,clamp}=k;
 background(k,i,t,u);
 const scene=k.timeline.scenes[i];
 const talk=sp=>scene.speaker===sp?level:0;
 const slope=-Math.atan(580/1280);
 const hill=x=>1740-(x+100)*580/1280+105;

 if(i===0){
  const x=lerp(330,490,smooth(u*1.5));
  for(let j=0;j<4;j++){
   const p=(t*2+j/4)%1;
   k.line([x-240-p*180,1390+j*45,x-150-p*100,1390+j*45],'#ffffffb0',9);
  }
  supercar(k,x,1570,1.35,{t,moving:Math.max(.15,1-u),mood:u>.3?'shock':'joy',talk:talk('arjun')});
  const fall=smooth((u-.08)/.55);
  const sx=lerp(850,770,fall),sy=lerp(700,1080,fall);
  for(let j=1;j<7;j++){
   const q=Math.max(0,fall-j*.055);
   k.sparkle(lerp(850,770,q)+sin(j)*12,lerp(700,1080,q),18-j*1.7,'#fff3a8');
  }
  littleStar(k,sx,sy+sin(t*4)*10,1.05,t,'sad');
 }else if(i===1){
  supercar(k,300,1570,.98,{t,mood:'happy',talk:talk('arjun')});
  vehicle(k,'bike',lerp(850,800,smooth(u*2)),1570,.95,{t,moving:u<.5?1:0,mood:'sad',talk:talk('meera'),expressive:true});
  littleStar(k,550,1080+sin(t*3)*22,1.35,t,'sad');
  // Thought bubble showing the star's home.
  k.circle(650,900,15,'#fff8e7',null);
  k.circle(690,855,25,'#fff8e7',null);
  k.ellipse(790,755,155,105,'#fff8e7');
  for(const [x,y,r] of [[720,765,30],[790,730,43],[860,770,30]])k.star(x,y,r,'#ffcf40',0,k.INK);
 }else if(i===2){
  const attempt=sin(clamp(u*1.4)*PI);
  const x=400+attempt*180-smooth((u-.55)/.45)*100+sin(t*35)*5;
  const y=hill(x);
  for(let j=0;j<6;j++){
   const p=(t*1.8+j/6)%1;
   k.circle(x-170-p*150,y+60+p*65-p*40,12+p*25,'#eee0cc88',null);
  }
  supercar(k,x,y,1.3,{t,moving:1.8,rot:slope+sin(t*18)*.025,mood:u>.48?'sad':'happy',talk:talk('arjun')});
  littleStar(k,x+80,y-470+sin(t*3)*15,1,t,u>.48?'sad':'happy');
 }else if(i===3){
  const tx=lerp(850,745,smooth(u*2.2));
  carrier(k,tx,1530,.95,{t,moving:u<.45?1:0,mood:'happy',talk:talk('papa')});
  const jump=smooth((u-.55)/.4);
  const x=lerp(270,tx-65*.95,jump);
  const y=lerp(1530,1530-130*.95,jump)-sin(jump*PI)*300;
  supercar(k,x,y,lerp(.84,.66,jump),{t,moving:0,mood:'happy'});
  littleStar(k,x,y-400+sin(t*3)*12,.9,t,'happy');
 }else if(i===4){
  const x=lerp(340,390,smooth(u));
  const y=hill(x);
  k.group(x,y,1,slope,()=>{
   carrier(k,0,0,1.05,{t,moving:1,mood:'happy'});
   supercar(k,-68, -137,.72,{t,moving:0,mood:'joy'});
  });
  const bx=lerp(820,840,u),by=hill(bx);
  vehicle(k,'bike',bx,by,.78,{t,moving:1,rot:slope,mood:'happy',talk:talk('meera'),expressive:true});
  littleStar(k,x-40,y-650+sin(t*3)*12,.85,t,'happy');

  const lookup={one:1,two:2,three:3,'एक':1,'दो':2,'तीन':3};
  const words=scene.words.filter(w=>lookup[w.text.toLowerCase().replace(/[^\p{L}\p{M}]/gu,'')]);
  const mark=words.findLast(w=>t>=w.start);
  if(mark){
   const n=lookup[mark.text.toLowerCase().replace(/[^\p{L}\p{M}]/gu,'')];
   k.group(790,790,Math.max(.01,pop((t-mark.start)*3)),0,()=>{
    k.circle(0,0,100,'#fff5c9');
    k.text(String(n),0,4,125,k.INK,150);
   });
  }
 }else if(i===5){
  const rise=smooth(u*1.15);
  if(u>.45)rainbow(k,smooth((u-.45)/.4));
  // Parent stars welcome the little star.
  littleStar(k,330,790+sin(t*2)*12,.65,t,'joy');
  littleStar(k,750,790+cos(t*2)*12,.65,t,'joy');
  littleStar(k,lerp(540,540,rise),lerp(1170,790,rise),lerp(1,.9,rise),t,'joy');
  for(let j=0;j<8;j++){
   const p=(t*.8+j/8)%1;
   k.sparkle(540+sin(j*2.4)*100,lerp(1170,790,rise)+p*180,16*(1-p),'#fff3a8');
  }
  carrier(k,540,1390,.8,{t,mood:'joy',talk:talk('papa')});
  supercar(k,300,1690,1.08,{t,mood:'joy'});
  vehicle(k,'bike',800,1690,.95,{t,moving:0,mood:'joy',expressive:true});
  if(u>.65)burst(k,540,790,clamp((u-.65)/.35),k.YELLOW,12,230);
 }else{
  rainbow(k,1);
  littleStar(k,540,850+sin(t*3)*18,1.1,t,'joy');
  for(let j=0;j<3;j++)k.heart(270+j*270,1050-sin(t*2+j)*25,.45,'#ff8fa8');
  carrier(k,540,1390,.85,{t,mood:'joy'});
  supercar(k,350,1690,1.05,{t,mood:'joy',talk:talk('arjun'),lift:Math.abs(sin(t*5))*45,rot:sin(t*5)*.035});
  vehicle(k,'bike',800,1690-Math.abs(sin(t*5+1))*40,.98,{t,moving:0,mood:'joy',expressive:true});
  k.confetti(t,30);
 }
 k.badge(k.tr('ZOOM AND FRIENDS','ज़ूम और उसके दोस्त'),540,525,k.YELLOW,46);
};
