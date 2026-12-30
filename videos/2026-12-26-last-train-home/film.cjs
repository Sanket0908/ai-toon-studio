module.exports=function draw(k,i,u,t,level){
  const {sin,cos,PI,smooth,lerp,clamp}=k;
  const c=k.c;
  const warm=i>=6?smooth(i===6?u:1):0;

  function flask(x,y,s=1,rot=0){
    k.group(x,y,s,rot,()=>{
      k.rect(-48,-125,96,250,30,'#e8754f');
      k.rect(-34,-112,15,218,7,'#ffffff35',null);
      k.rect(-51,-151,102,48,15,'#263f55');
      k.line([-43,-105,43,-105],'#f5d9a8',7);
      k.rect(-48,-48,96,91,0,'#fff3d8',null);
      k.line([-48,-48,48,-48],k.INK,4);
      k.line([-48,43,48,43],k.INK,4);
      k.circle(0,-25,11,'#e8754f',null);
      k.text('LUMO',0,10,30,k.INK,84);
    });
  }

  function cup(x,y,s=1){
    k.group(x,y,s,0,()=>{
      k.ellipse(45,0,25,30,null,k.INK,12);
      k.ellipse(45,0,25,30,null,'#fff3d8',5);
      k.path('M-40 -35 L40 -35 L32 40 Q0 52 -32 40Z','#fff3d8');
      k.ellipse(0,-35,40,12,'#a9683e',k.INK,5);
      for(let j=0;j<2;j++){
        const yy=-55-((t*28+j*17)%35);
        c.save();c.globalAlpha=.65;
        k.path(`M${-12+j*24} ${yy} q-12 -15 0 -28 q12 -12 0 -25`,null,'#fff3d8',5);
        c.restore();
      }
    });
  }

  // Railway station at night, warming as the two reconcile.
  if(warm>.5)k.bg('#39466f','#c98b78');
  else k.bg('#171d43','#3d4778');
  for(let j=0;j<45;j++){
    const x=(j*173.7)%1080,y=430+(j*97.3)%650;
    k.circle(x,y,2+(j%3),'#fff5dcaa',null);
  }
  k.path('M900 535 A70 70 0 1 0 970 640 A58 58 0 0 1 900 535Z','#fff0bd',null);

  for(let j=0;j<12;j++){
    const h=150+(j*71%190);
    k.rect(j*100-30,1190-h,90,h,4,warm>.5?'#625570':'#2b315f',null);
    for(let w=0;w<3;w++){
      if((j+w)%2===0)k.rect(j*100-12,1210-h+w*43,18,22,2,'#e8c88b88',null);
    }
  }

  // Distant train passes during the final scene.
  if(i===7){
    const tx=lerp(-1500,1200,u);
    for(let j=0;j<3;j++){
      k.rect(tx+j*430,1010,410,220,30,'#b85f59');
      for(let w=0;w<4;w++)k.rect(tx+j*430+25+w*95,1045,70,80,10,'#ffe5a3',k.INK,4);
    }
  }

  k.rect(-20,1210,1120,150,0,'#343954',null);
  k.line([-20,1260,1100,1260],'#77758b',8);
  k.line([-20,1310,1100,1310],'#77758b',8);
  k.rect(-20,1350,1120,590,0,warm>.5?'#9b756d':'#625d78');
  k.rect(-20,1350,1120,35,0,'#d8b96f',null);
  for(let x=-200;x<1400;x+=240)k.line([540+(x-540)*.45,1385,x,1920],'#ffffff18',5);

  // Canopy and pillars.
  k.rect(-30,420,1140,65,0,'#26344f');
  k.line([-30,485,1110,485],'#52627e',12);
  for(const x of [65,1015]){
    k.rect(x-25,480,50,900,5,'#35445f');
    k.line([x-10,490,x-10,1360],'#52627e',7);
  }

  // Station sign and clock.
  k.line([300,485,300,625],'#20243e',8);
  k.line([650,485,650,625],'#20243e',8);
  k.rect(190,615,570,125,14,'#f2e6c8');
  k.text(k.tr('PLATFORM 4','प्लेटफ़ॉर्म ४'),475,678,52,k.INK,520);
  k.clock(835,850,65,i===7?0:-.15+i*.025);

  // Lamps.
  for(const x of [145,975]){
    k.line([x,1130,x,900],'#20243e',12);
    k.circle(x,900,150,k.radial(x,900,150,'#ffdc8c66','#ffdc8c00'),null);
    k.rect(x-25,875,50,55,12,'#ffe6a3',k.INK,5);
    k.line([x,1130,x,1380],'#20243e',12);
  }

  // Bench.
  k.rect(355,1190,370,35,8,'#9b654e');
  k.rect(355,1240,370,35,8,'#9b654e');
  k.rect(335,1300,410,30,8,'#b77b59');
  k.line([370,1330,370,1410],k.INK,14);
  k.line([710,1330,710,1410],k.INK,14);

  let ax=300,px=780;
  let a={mood:'sad',pose:'down',look:1};
  let p={mood:'sad',pose:'hold',look:-1};
  let showPapa=i>0;

  if(i===0){
    ax=lerp(180,330,smooth(u*1.5));
    a.walk=u<.65?1:0;
    a.pose='down';
  }else if(i===1){
    a.angry=true;a.pose='reach';
    px=lerp(900,780,smooth(u*2));
    p.walk=u<.5?1:0;
  }else if(i===2){
    p.pose='hold';
  }else if(i===3){
    a.mood='shock';
    p.pose='hold';
  }else if(i===4){
    p.look=-.2;p.headTilt=.09;p.tear=true;
    a.mood='shock';
  }else if(i===5){
    a.tear=true;a.headTilt=-.08;
    p.tear=true;
  }else if(i===6){
    const m=smooth(u*1.4);
    ax=lerp(300,405,m);px=lerp(780,675,m);
    a.walk=p.walk=m<1?1:0;
    a.pose='reach';p.pose='reachLeft';
    a.mood=u>.45?'happy':'sad';
    p.mood='happy';
  }else{
    const m=smooth(u);
    ax=lerp(405,455,m);px=lerp(675,700,m);
    a.walk=p.walk=1;
    a.mood='joy';p.mood='joy';
    a.pose='reach';p.pose='reachLeft';
  }

  c.save();
  if(i===4||i===5){
    const z=1+.07*smooth(u);
    const cx=i===4?650:430;
    c.translate(cx,1200);c.scale(z,z);c.translate(-cx,-1200);
  }

  const speakers=['narrator','arjun','papa','arjun','papa','arjun','papa','narrator'];
  k.person(ax,1550,1.08,'kabir',{...a,t,casual:true,talk:speakers[i]==='arjun'?level:0});

  // Arjun's work bag, a sign that he has been looking for work.
  k.rect(ax-175,1320,105,125,15,'#4d405f',k.INK,6);
  k.path(`M${ax-145} 1320 L${ax-145} 1295 L${ax-100} 1295 L${ax-100} 1320`,null,k.INK,7);

  if(showPapa){
    k.person(px,1550,1.08,'papa',{...p,t,casual:true,talk:speakers[i]==='papa'?level:0});
  }

  if(i===0){
    flask(540,1245,.43);
  }else if(i===2||i===3){
    // The close-up above shows the flask during these shots.
  }else if(i===6){
    flask(540,1370,.43);
  }else if(i===7){
    flask((ax+px)/2,1320,.43);
  }else{
    flask(540,1245,.43);
  }

  // Insert shots reveal the flask as part of the shared memory.
  if(i===2||i===3){
    const v=Math.max(.01,k.pop(u*5));
    k.group(490,865,.9*v,0,()=>{
      k.circle(0,0,125,'#fff3d822',null);
      flask(-35,0,.85,-.06);
      cup(90,55,.85);
    });
  }
  if(i===0){
    // Phone message establishes the mystery.
    k.group(540,920,1,-.03,()=>{
      k.rect(-230,-90,460,180,28,'#fff8e7');
      k.text(k.tr('Dad','पापा'),0,-48,30,'#75658d',400);
      k.text(k.tr('Come before midnight.','आधी रात से पहले आना।'),0,15,40,k.INK,420);
    });
  }
  if(i===4||i===5){
    k.group(490,910,1,i===4?.04:-.04,()=>{
      k.rect(-210,-85,420,170,12,'#fff8e7');
      k.text(k.tr('EMPLOYMENT ENDED','नौकरी समाप्त'),0,-35,36,'#b94f4b',380);
      for(let j=0;j<2;j++)k.line([-150,15+j*32,150-j*70,15+j*32],'#c6b9ad',8);
    });
  }
  if(i>=6){
    for(let j=0;j<4;j++){
      const phase=(u*.8+j*.23)%1;
      c.save();c.globalAlpha=sin(phase*PI);
      k.heart(390+j*100,900-phase*180,.38+(j%2)*.12,'#ff9b9b');
      c.restore();
    }
  }
  c.restore();

  // Rain eases during reconciliation.
  const rain=i<6?65:Math.round(65*(1-warm)*.6)+8;
  for(let j=0;j<rain;j++){
    const x=((j*137.5-t*90)%1200+1200)%1200-60;
    const y=450+((j*211.7+t*850)%1450);
    k.line([x,y,x-9,y+32],'#c5ddff66',3);
  }

  k.badge(k.tr('THE LAST TRAIN HOME','घर की आख़िरी ट्रेन'),540,550,i>=6?k.YELLOW:'#b9c7f5',42);

  if(i===2||i===3){
    k.rect(65,1610,400,52,12,'#211b3dcc',null);
    k.text(k.tr('Demo product placement','डेमो प्रोडक्ट प्लेसमेंट'),265,1636,25,k.CREAM,370);
  }
};
