const a=require('../../../../engines/canvas/kids-art.cjs');

module.exports=function(k,i,u,t,level){
  const {sin,cos,PI,smooth}=k;
  k.bg('#ffd6e5','#fff0c9');
  for(let x=0;x<1080;x+=120)k.rect(x,0,60,1400,0,'#ffffff30',null);

  // Kitchen window and shelves.
  k.rect(330,650,420,350,25,'#fff8e7');
  k.rect(355,675,370,300,15,'#8ed8ed',null);
  k.circle(630,750,45,'#ffe47a',null);
  k.line([540,675,540,975],'#fff8e7',12);
  k.line([355,825,725,825],'#fff8e7',12);

  for(const x of [70,850]){
    k.rect(x,850,170,25,8,'#b77b59');
    k.rect(x+25,750,55,100,12,'#7bc8b0');
    k.rect(x+95,775,50,75,12,'#f29b76');
  }
  k.rect(-20,1370,1120,570,0,'#d99b72');
  for(let x=-100;x<1200;x+=180){
    k.poly([x,1370,x+90,1370,x+180,1920,x+90,1920],'#e8b08a',null);
  }

  const talk=name=>k.timeline.scenes[i].speaker===name?level:0;

  function fruit(type,x,y,s,dance,mood,speaking){
    const bounce=dance?Math.abs(sin(t*6+x))*65:sin(t*2)*5;
    const rot=dance?sin(t*6+x)*.15:0;
    k.group(x,y-bounce,s,rot,()=>{
      for(const side of [-1,1]){
        k.line([side*45,-60,side*65+sin(t*6)*dance*25,0],k.INK,13);
        k.ellipse(side*75+sin(t*6)*dance*25,0,35,18,k.INK,null);
        const arm=dance?-230+sin(t*7+side)*60:-130;
        k.line([side*95,-170,side*165,arm],k.INK,12);
        k.circle(side*165,arm,17,k.CREAM,k.INK,5);
      }
      if(type==='banana'){
        k.path('M-30 -440 Q-180 -230 -100 -70 Q0 20 150 -150 Q180 -210 130 -190 Q20 -100 -5 -190 Q-20 -300 20 -430Z','#ffe05c');
        k.line([-5,-435,5,-465],'#8b6540',22);
        a.face(k,-55,-220,.72,mood,speaking,t);
      }else if(type==='strawberry'){
        k.path('M0 -55 Q-180 -100 -145 -280 Q-110 -390 0 -340 Q110 -390 145 -280 Q180 -100 0 -55Z','#f45f78');
        k.poly([-100,-330,-45,-350,0,-410,45,-350,100,-330,35,-300,0,-275,-35,-300],'#5cb86c');
        for(const [sx,sy] of [[-95,-270],[95,-270],[-100,-160],[100,-160],[0,-100]])
          k.ellipse(sx,sy,6,11,'#ffe5a0',null);
        a.face(k,0,-215,.85,mood,speaking,t);
      }else if(type==='apple'){
        k.circle(0,-200,145,'#ef6b55');
        k.line([0,-335,15,-390],'#805537',15);
        k.ellipse(55,-365,45,22,'#5cb86c',k.INK,5,-.4);
        a.face(k,0,-200,.85,mood,speaking,t);
      }else{
        k.circle(0,-190,135,'#ffa53d');
        k.ellipse(20,-330,45,20,'#5cb86c',k.INK,5,-.3);
        a.face(k,0,-190,.8,mood,speaking,t);
      }
    });
  }

  if(i>=3){
    const v=i===3?smooth(u*2):1;
    fruit('apple',-150+330*v,1040,.65,1,'joy',0);
    fruit('orange',1230-330*v,1040,.65,1,'joy',0);
  }

  const strawberryDance=i===4;
  fruit('strawberry',310,1510,1.12,strawberryDance?1:0,
    i===4?'joy':i===0||i===1?'sleep':'shock',talk('bunny'));
  fruit('banana',750,1510,1.2,1,i===2?'shock':'joy',talk('chotu'));

  if(i<=1){
    for(let j=0;j<3;j++){
      const p=(t*.5+j/3)%1;
      k.text('z',250-j*15-p*40,1000-p*180,40+j*12,'#6d5b91',100);
    }
  }
  for(let j=0;j<(i>=3?6:3);j++){
    const x=150+(j*173)%800;
    const y=700+((j*97-t*45)%300+300)%300;
    k.group(x,y,1,sin(t*3+j)*.2,()=>{
      k.ellipse(0,25,18,13,'#7656b5',null,7,-.3);
      k.line([15,22,15,-35,45,-25],'#7656b5',8);
    });
  }
  if(i===4)k.confetti(t,30);
  k.badge(k.tr('FRUIT DANCE PARTY','फलों की डांस पार्टी'),540,540,k.YELLOW,46);
};
