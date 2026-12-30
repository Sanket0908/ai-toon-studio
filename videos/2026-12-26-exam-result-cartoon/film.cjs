module.exports=function draw(k,i,u,t,level){
  const {sin,cos,PI,smooth,pop,clamp}=k;
  const c=k.c;

  function room(){
    k.bg('#f3d7ad','#e9c49a');
    for(let x=0;x<1080;x+=108)k.line([x,0,x,1370],'#ffffff25',36);

    // Window and curtains.
    k.rect(650,620,310,390,18,'#fff4d9');
    k.rect(674,644,262,342,10,'#78c9df');
    k.circle(875,710,38,'#fff1ad',null);
    k.line([805,644,805,986],'#fff4d9',12);
    k.line([674,815,936,815],'#fff4d9',12);
    k.path('M625 600 L710 600 Q690 820 725 1030 L620 1030Z','#d97970');
    k.path('M900 600 L985 600 L990 1030 L885 1030 Q920 820 900 600Z','#d97970');

    // Family picture.
    k.rect(130,650,250,210,12,'#9a6548');
    k.rect(148,668,214,174,6,'#fff4d9',null);
    k.circle(215,735,28,'#c98d63',k.INK,4);
    k.circle(295,750,23,'#c98d63',k.INK,4);
    k.path('M175 825 Q175 765 215 765 Q255 765 255 825Z','#3e6fb0',k.INK,4);
    k.path('M260 825 Q260 775 295 775 Q330 775 330 825Z','#f2a93b',k.INK,4);

    k.rect(0,1370,1080,550,0,'#b98262');
    for(let y=1450;y<1920;y+=130)k.line([0,y,1080,y],'#a16d51',5);

    // Sofa.
    k.rect(115,1030,850,350,65,'#8b72b5');
    k.rect(155,1220,770,170,35,'#a28bc9');
    k.line([540,1045,540,1380],'#725b9e',6);
    k.rect(75,1150,125,285,40,'#7960a5');
    k.rect(880,1150,125,285,40,'#7960a5');
    k.rect(140,1430,35,45,8,'#6d4b40');
    k.rect(905,1430,35,45,8,'#6d4b40');

    // Plant.
    k.path('M55 1370 Q-20 1230 40 1190 Q90 1260 75 1370Z','#5ba77c');
    k.path('M70 1370 Q100 1200 160 1230 Q150 1320 70 1370Z','#70bd88');
    k.poly([25,1360,115,1360,100,1470,40,1470],'#d98559');

    k.ellipse(540,1570,455,100,'#d9a77d',null);
    k.ellipse(540,1570,390,70,null,'#ebc49b',6);
  }

  function report(x,y,s,rot,revealed=false){
    k.group(x,y,s,rot,()=>{
      k.rect(-115,-145,230,290,12,k.CREAM);
      k.text(k.tr('REPORT CARD','रिपोर्ट कार्ड'),0,-100,30,k.INK,200);
      k.line([-85,-72,85,-72],'#c9bba9',4);
      for(let j=0;j<3;j++)k.line([-80,-35+j*38,65-j*15,-35+j*38],'#b8acc0',9);
      if(revealed){
        k.circle(0,85,43,null,'#df514b',7);
        k.text('10',0,87,48,'#df514b',100);
      }else{
        k.text('?',0,85,65,'#6d5b91',100);
      }
    });
  }

  function slipper(x,y,s,rot=0){
    k.group(x,y,s,rot,()=>{
      k.ellipse(0,0,65,135,'#4b78b8');
      k.ellipse(0,-5,50,115,'#78a3d8',null);
      k.path('M-55 20 Q-45 -65 0 -70 Q45 -65 55 20 Q0 -10 -55 20Z','#f2c45c');
    });
  }

  room();
  const pTalk=i===0||i===2||i===4?level:0;
  const bTalk=i===1||i===3?level:0;
  let papa={mood:'happy',pose:'down',look:1};
  let beta={mood:'happy',pose:'hold',look:-1};
  let px=300,bx=770,py=1550,by=1550;

  if(i===0){
    papa.pose='reach';
    beta.mood='shock';
    beta.sweat=true;
    bx=770+100*(1-smooth(u*3));
    beta.walk=u<.33?1:0;
  }else if(i===1){
    beta.mood='joy';beta.pose='up';
    by-=Math.abs(sin(t*5))*25;
    papa.mood='shock';
  }else if(i===2){
    papa.mood='joy';papa.pose='up';
    py-=Math.abs(sin(t*4.5))*35;
    beta.mood='happy';beta.sweat=true;
  }else if(i===3){
    beta.mood='sad';beta.sweat=true;beta.pose='down';
    beta.look=sin(t*3);
    papa.mood=u>.25?'shock':'happy';
    papa.pose=u>.25?'shock':'down';
  }else{
    papa.mood='sad';papa.angry=true;papa.pose='reach';
    papa.look=sin(t*3);
    beta.mood='shock';beta.sweat=true;beta.pose='shock';
    bx=770+sin(t*35)*6;
    const run=smooth((u-.55)/.45);
    bx+=run*500;
    if(run>0)beta.walk=1;
  }

  c.save();
  if(i===4){
    const z=1+.06*smooth(u*3);
    c.translate(540,1100);c.scale(z,z);c.translate(-540,-1100);
  }

  k.person(px,py,1.12,'papa',{...papa,t,casual:true,talk:pTalk});
  k.person(bx,by,.96,'beta',{...beta,t,casual:true,talk:bTalk});

  // Report card stays above the characters, clear of their faces.
  const appear=i===0?1:Math.max(.01,pop(u*8));
  if(i===0){
    report(540,760+sin(t*2)*10,.95,-.08+sin(t*2)*.03,false);
  }else if(i===1||i===2){
    k.group(540,760,appear,0,()=>{
      k.rect(-300,-120,600,240,30,'#fff8e7');
      k.text(k.tr('BETA SCORED','बेटे के नंबर'),0,-65,36,k.INK,530);
      k.text('+10',0,30,125,'#df8b35',500);
    });
    if(i===2){
      for(let j=0;j<8;j++){
        const a=j*PI/4+t;
        k.sparkle(540+cos(a)*430,760+sin(a)*190,12+8*Math.abs(sin(t*3+j)),k.YELLOW);
      }
    }
  }else if(i===3){
    report(540,760,.95*appear,sin(t*8)*.08,true);
    if(u>.25)k.text('!',300,735,130,'#ef6b59',150,k.INK,10);
  }else{
    const v=Math.max(.01,pop(u*5));
    slipper(540,790+sin(t*4)*12,1.05*v,-.35+sin(t*3)*.12);
    k.text('!',300,720,130,'#ef6b59',150,k.INK,10);
  }
  c.restore();

  k.badge(k.tr('WHEN RESULTS COME OUT','जब रिजल्ट आया...'),540,540,i>=3?'#ffb39e':k.YELLOW,42);
};
