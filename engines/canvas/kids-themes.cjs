const {acting}=require('./performance.cjs');
// Reusable vehicles and dolls. Coordinates start at ground level.
function wheel(k,x,y,r,t,speed=1){
  k.circle(x,y,r,'#302b45');
  k.circle(x,y,r*.62,'#d9dce8',k.INK,4);
  k.group(x,y,1,t*7*speed,()=>{
    for(let j=0;j<5;j++){
      const a=j*Math.PI*2/5;
      k.line([0,0,Math.cos(a)*r*.52,Math.sin(a)*r*.52],'#77758e',7);
    }
  });
  k.circle(x,y,r*.2,'#fff8e7',k.INK,3);
}

function vehicleFace(k,x,y,s,o){
  const t=o.t||0,mood=o.mood||'happy',talk=o.talk||0;
  k.group(x,y,s,0,()=>{
    const blink=(t%3.5)<.12;
    for(const side of [-1,1]){
      if(mood==='joy'||blink){
        k.path(`M${side*30-16} 0 Q${side*30} -20 ${side*30+16} 0`,null,k.INK,7);
      }else{
        k.ellipse(side*30,0,20,27,'#ffffff',k.INK,4);
        k.circle(side*30+(o.look||0)*6,3,10,k.INK,null);
        k.circle(side*30+(o.look||0)*6-3,-2,4,'#ffffff',null);
      }
    }
    if(o.expressive){
      for(const side of [-1,1]){
        const x=side*30, y=mood==='shock'?-45:mood==='sad'?-34:-37;
        const d=mood==='sad'?side*7:0;
        k.path(`M${x-15} ${y+d} Q${x} ${y-9} ${x+15} ${y-d}`,null,k.INK,5);
        k.ellipse(side*48,36,12,7,'#ffbaa6b0',null);
      }
    }
    if(talk>.1||mood==='shock'){
      const h=9+Math.max(talk,.35)*24;
      k.ellipse(0,43,17,h,k.INK,null);
      if(o.expressive&&h>15)k.ellipse(0,43+h*.46,9,h*.28,'#ff98a4',null);
    }
    else if(mood==='sad')k.path('M-18 48 Q0 32 18 48',null,k.INK,6);
    else k.path('M-23 35 Q0 62 23 35',null,k.INK,6);
  });
}

function vehicle(k,type,x,y,s=1,o={}){
  const t=o.t||0;
  const moving=o.moving??1;
  const bounce=Math.abs(Math.sin(t*(moving?9:3)))*(moving?9:3);
  const colors={car:'#ef5d59',truck:'#4d91d9',tractor:'#65b85c',bike:'#f2b83f',bus:'#f5c84c'};
  const color=o.color||colors[type]||colors.car;
  k.ellipse(x,y+4,180*s,23*s,'#302b4535',null);
  k.group(x,y-bounce,s,o.rot||0,()=>{
    if(type==='bike'){
      k.path('M-125 -65 L-45 -190 L65 -190 L125 -65 L-10 -65 L-45 -190',null,k.INK,25);
      k.path('M-125 -65 L-45 -190 L65 -190 L125 -65 L-10 -65 L-45 -190',null,color,13);
      k.line([65,-190,45,-255,95,-255],k.INK,14);
      k.line([-80,-210,-15,-210],k.INK,22);
      k.ellipse(15,-145,85,65,color);
      vehicleFace(k,15,-155,.75,o);
      wheel(k,-125,-60,60,t,moving);wheel(k,125,-60,60,t,moving);
    }else if(type==='tractor'){
      k.rect(65,-310,35,145,8,'#55516b');
      k.rect(-145,-370,190,230,20,'#bce8f5');
      k.rect(-165,-395,230,40,12,color);
      k.line([-50,-350,-50,-155],k.INK,10);
      k.rect(-155,-190,340,125,30,color);
      k.path('M-175 -110 Q-165 -250 -55 -235 Q30 -220 35 -100Z',color);
      vehicleFace(k,105,-155,.72,o);
      wheel(k,-95,-105,105,t,moving);
      wheel(k,125,-62,62,t,moving);
    }else if(type==='truck'){
      k.rect(-210,-340,270,270,18,o.cargo||'#f2b84b');
      k.line([-180,-290,-180,-115],'#ffffff55',12);
      k.line([-110,-290,-110,-115],'#ffffff55',12);
      k.path('M65 -260 L155 -260 L215 -165 L215 -65 L65 -65Z',color);
      k.path('M85 -235 L143 -235 L180 -175 L85 -175Z','#bce8f5',k.INK,5);
      k.rect(-215,-100,435,45,12,color);
      vehicleFace(k,135,-135,.65,o);
      wheel(k,-135,-55,58,t,moving);wheel(k,135,-55,58,t,moving);
    }else if(type==='bus'){
      k.rect(-190,-320,380,255,35,color);
      for(let j=0;j<3;j++)k.rect(-165+j*105,-290,85,90,12,'#bce8f5',k.INK,5);
      vehicleFace(k,65,-135,.75,o);
      k.line([-180,-175,-40,-175],k.INK,8);
      wheel(k,-120,-55,55,t,moving);wheel(k,120,-55,55,t,moving);
    }else{
      k.path('M-190 -80 L-180 -155 L-105 -175 L-55 -260 L75 -260 L140 -175 L195 -145 L200 -70Z',color);
      k.path('M-75 -175 L-35 -235 L15 -235 L15 -175Z','#bce8f5',k.INK,5);
      k.path('M35 -235 L65 -235 L110 -175 L35 -175Z','#bce8f5',k.INK,5);
      k.line([-175,-100,-5,-100],'#ffffffbb',12);
      k.circle(175,-140,16,'#ffe77d',k.INK,4);
      vehicleFace(k,55,-125,.72,o);
      wheel(k,-120,-55,55,t,moving);wheel(k,125,-55,55,t,moving);
    }
    if(o.mud){
      for(const [mx,my,r] of [[-120,-170,23],[-65,-115,17],[20,-190,20],[160,-90,18],[-15,-90,14]])
        k.ellipse(mx,my,r,r*.7,'#8b5e43',null);
    }
  });
}

function doll(k,x,y,s=1,o={}){
  const t=o.t||0;
  const dress=o.dress||'#ed78ad';
  const hair=o.hair||'#5b3540';
  const skin=o.skin||'#dca077';
  const walk=o.walk||0;
  const mood=o.mood||'happy';const a=acting(k,mood,x*.01);
  const up=Math.min(1,(o.up||0)+a.gesture);
  const talk=o.talk||0;
  k.ellipse(x,y+4,110*s,20*s,'#302b4530',null);
  k.group(x,y-(o.lift||0)-a.lift,s,(o.rot||0)+a.tilt,()=>{
    k.path('M-105 -440 Q-145 -650 0 -640 Q145 -650 110 -420 L130 -260 Q0 -220 -130 -260Z',hair);
    for(const side of [-1,1]){
      const step=Math.sin(t*10)*walk*side*22;
      k.line([side*38,-150,side*38+step,-25],k.INK,30);
      k.line([side*38,-150,side*38+step,-25],skin,18);
      k.ellipse(side*43+step,-15,35,18,dress,k.INK,5);
    }
    for(const side of [-1,1]){
      const hx=side*(125+45*up);
      const hy=-235-170*up+Math.sin(t*5+side)*12*up;
      k.line([side*55,-350,side*110,-300,hx,hy],k.INK,34);
      k.line([side*55,-350,side*110,-300,hx,hy],skin,22);
      k.circle(side*60,-345,35,dress,k.INK,5);
    }
    k.path(`M-55 -365 Q0 -390 55 -365 L65 -285 Q120 -200 ${145+Math.sin(t*3)*8} -125 Q0 -85 -145 -125 Q-120 -200 -65 -285Z`,k.linear(-140,0,140,0,dress,dress,o.shade||dress));
    k.path('M-60 -290 Q0 -270 60 -290 L60 -265 Q0 -245 -60 -265Z','#fff4d9',k.INK,4);
    k.heart(0,-205,.32,'#fff4d9');
    for(const dx of [-90,-30,30,90])k.circle(dx,-135,8,'#ffffffaa',null);

    k.group(0,-475,1,Math.sin(t*2)*.035+(o.head||0)+a.head,()=>{
      k.circle(-91,5,20,skin,k.INK,5);k.circle(91,5,20,skin,k.INK,5);
      k.ellipse(0,0,94,112,skin);
      k.path('M-96 -5 Q-115 -130 0 -125 Q110 -130 98 -5 Q65 -35 50 -75 Q0 -25 -96 -5Z',hair,k.INK,5);
      const blink=((t+(o.offset||0))%3.6)<.12;
      for(const side of [-1,1]){
        if(blink||mood==='joy')k.path(`M${side*34-17} 8 Q${side*34} -12 ${side*34+17} 8`,null,k.INK,6);
        else{
          k.ellipse(side*34,5,19*a.eye,(mood==='shock'?29:25)*a.eye,'#ffffff',k.INK,4);
          k.ellipse(side*34+(o.look||0)*5,8,10,16,k.INK,null);
          k.circle(side*34+(o.look||0)*5-3,2,4,'#ffffff',null);
          k.line([side*50,-12,side*60,-20],k.INK,5);
        }
        if(k.silentPerformance){const bx=side*34,by=-32+a.brow;k.path(`M${bx-13} ${by+(mood==='sad'?side*4:0)} Q${bx} ${by-7} ${bx+13} ${by-(mood==='sad'?side*4:0)}`,null,k.INK,4);}
        k.ellipse(side*57,43,17,10,'#f28c8c88',null);
      }
      if(talk>.1||mood==='shock')k.ellipse(0,62,15,8+Math.max(talk,.3)*19,k.INK,null);
      else if(k.silentPerformance&&mood==='sad')k.path('M-22 65 Q0 48 22 65',null,k.INK,6);
      else k.path('M-22 53 Q0 78 22 53',null,k.INK,6);
      if(o.crown)crown(k,0,-120,.65);
      else{
        k.group(65,-100,1,.3,()=>{
          k.path('M0 0 L-45 -28 L-45 28Z',dress,k.INK,4);
          k.path('M0 0 L45 -28 L45 28Z',dress,k.INK,4);
          k.circle(0,0,12,'#fff4d9',k.INK,4);
        });
      }
    });
  });
}

function crown(k,x,y,s=1,rot=0){
  k.group(x,y,s,rot,()=>{
    k.poly([-65,30,-80,-45,-35,-15,0,-70,35,-15,80,-45,65,30],'#ffda59');
    k.circle(0,0,13,'#ef6f9c',k.INK,3);
    k.circle(-40,8,8,'#6ccbd5',k.INK,3);
    k.circle(40,8,8,'#6ccbd5',k.INK,3);
  });
}

module.exports={vehicle,doll,crown,wheel};
