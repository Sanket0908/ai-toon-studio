const a=require('../../../../engines/canvas/kids-art.cjs');

module.exports=function(k,i,u,t,level){
  const {sin,cos,PI,smooth}=k;
  a.meadow(k,t);
  a.tree(k,100,1430,.9);
  a.tree(k,1010,1430,.8);

  // Little stage for the would-be king.
  k.ellipse(440,1510,300,75,'#d98b65');
  k.rect(140,1450,600,60,0,'#e9a078',null);
  k.ellipse(440,1450,300,70,'#f4bb8d');

  const shots=k.timeline.scenes;
  const talk=name=>shots[i].speaker===name?level:0;
  let mood=i===1?'shock':i>=3?'joy':'happy';
  let bounce=i===0||i===3?Math.abs(sin(t*5))*35:0;
  let cx=440,cy=1450-bounce;

  if(i>=2){
    a.bunny(k,850,1510-Math.abs(sin(t*4))*(i===4?30:8),.85,{
      t,mood:i===4?'joy':'happy',talk:talk('bunny'),up:i===2?.6:.2
    });
  }
  a.cat(k,cx,cy,1.35,{t,mood,talk:talk('chotu'),up:i===0||i===3?1:.15,rot:i===1?sin(t*18)*.04:0});

  function crown(x,y,s,rot=0,bite=0){
    k.group(x,y,s,rot,()=>{
      k.poly([-100,40,-115,-65,-50,-20,0,-100,50,-20,115,-65,100,40],'#ffd84d');
      k.circle(-45,5,17,'#e9ad2d',null);
      k.circle(25,-15,13,'#e9ad2d',null);
      k.circle(55,20,20,'#e9ad2d',null);
      if(bite>0)k.circle(105,-35,55*bite,'#d9f6d5',null);
    });
  }

  if(i<3){
    crown(cx,cy-435*1.35,1.05,sin(t*3)*.08);
  }else if(i===3){
    const v=smooth(u*2);
    crown(cx,cy-435*1.35+v*300,1.05,sin(t*5)*.12);
  }else{
    const remaining=1-smooth((u-.15)/.65);
    if(remaining>.05)crown(cx,cy-330,remaining*1.05,sin(t*8)*.1,1);
    for(let j=0;j<8;j++){
      const p=(u*2+j/8)%1;
      k.circle(cx-120+j*35,cy-300+p*220,9,'#ffd84d',null);
    }
    if(u>.7)k.confetti(t,25);
  }

  if(i===1){
    k.group(760,850,Math.max(.01,k.pop(u*5)),.08,()=>{
      k.ellipse(0,0,170,105,k.CREAM);
      k.circle(-120,110,25,k.CREAM);
      k.text(k.tr('MEOW!','म्याऊँ!'),0,0,65,k.INK,280);
    });
  }
  if(i===0){
    for(let j=0;j<5;j++)k.sparkle(180+j*140,800+sin(t*3+j)*30,20+8*sin(t*4+j),k.YELLOW);
  }
  k.badge(k.tr('KING OF THE JUNGLE?','जंगल का राजा?'),540,540,k.YELLOW,46);
};
