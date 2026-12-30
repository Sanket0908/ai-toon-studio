const a=require('../../../../engines/canvas/kids-art.cjs');

module.exports=function(k,i,u,t,level){
  const {sin,cos,PI,smooth,lerp}=k;
  a.meadow(k,t);
  a.tree(k,730,1450,1.15);

  const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
  let bx=720,by=1510,rot=0;

  if(i===0){
    by=1510-Math.abs(sin(u*PI*3))*180;
  }else if(i===1){
    by=1510;
  }else if(i===2){
    const v=smooth(u*1.5);
    bx=lerp(720,760,v);
    by=lerp(1510,1190,v)-sin(v*PI)*160;
  }else if(i===3){
    bx=760;by=1190-Math.abs(sin(t*3))*15;
  }else{
    const v=smooth((u-.25)/.65);
    bx=lerp(760,570,v);
    by=lerp(1190,1510,v)-sin(v*PI)*220;
    rot=sin(v*PI*2)*.12;
  }

  // Branch where Bunny lands.
  k.path('M700 1190 Q850 1160 1010 1220 L1000 1255 Q850 1210 690 1230Z','#a96f49');

  if(i<4)a.carrot(k,900,900,.8,sin(t*2)*.15);

  a.cat(k,270,1510-Math.abs(sin(t*4))*(i===4?45:0),1.05,{
    t,mood:i===1?'joy':i===2?'shock':'happy',
    talk:talk('chotu'),up:i===1||i===4?1:0
  });

  a.bunny(k,bx,by,1.05,{
    t,rot,mood:i===4?'joy':i===0||i===2?'shock':'happy',
    talk:talk('bunny'),up:i===1?0:.8
  });

  if(i===4)a.carrot(k,bx+100,by-170,.65,-.8);

  if(i!==1&&i!==3){
    const pulse=1+.08*sin(t*10);
    k.group(330,850,pulse,-.08,()=>{
      k.star(0,0,135,k.YELLOW,0,k.INK);
      k.text(k.tr('HIC!','हिक!'),0,0,65,k.INK,220);
    });
  }else if(i===1){
    k.group(390,900,Math.max(.01,k.pop(u*4)),-.06,()=>{
      k.ellipse(0,0,160,100,k.CREAM);
      k.text(k.tr('BOO!','बू!'),0,0,75,k.INK,270);
    });
  }
  k.badge(k.tr('BOUNCY HICCUPS','उछलती हिचकियाँ'),540,540,k.MINT,46);
};
