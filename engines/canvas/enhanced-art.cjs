// Detailed, articulated animal characters for enhanced children's cartoons.
const {acting}=require('./performance.cjs');
const palettes={
  cat:{main:'#f6ad4e',dark:'#df8538',light:'#ffe7b8',inner:'#ffb2ad'},
  bunny:{main:'#fff7ef',dark:'#e8d5d8',light:'#ffffff',inner:'#ffabc3'},
  puppy:{main:'#c99570',dark:'#8d5c48',light:'#fff0d6',inner:'#e9b39a'}
};

function animal(k,type,x,y,s=1,o={}){
  const t=o.t||0;
  const p=palettes[type]||palettes.cat;
  const mood=o.mood||'happy';
  const a=acting(k,mood,x*.01);
  o={...o,lift:(o.lift||0)+a.lift,rot:(o.rot||0)+a.tilt,squash:(o.squash||0)+a.squash,head:(o.head||0)+a.head,up:Math.min(1,(o.up||0)+a.gesture)};
  const talk=o.talk||0;
  const walk=o.walk||0;
  const phase=t*(walk?12:4)+(type==='bunny'?1.2:type==='puppy'?2.1:0);
  const breath=Math.sin(t*3.2)*.018;
  const squash=o.squash||0;
  const lift=o.lift||0;
  const c=k.c;

  k.ellipse(x,y+5,125*s*(1-Math.min(lift,300)/700),22*s,'#30254a30',null);
  k.group(x,y-lift,s*(1+squash),o.rot||0,()=>{
    // Tail behind the body.
    const wag=Math.sin(t*(type==='puppy'?13:5));
    if(type==='cat'){
      const tail=`M65 -90 C190 -65 ${205+wag*25} -180 ${165+wag*40} -245`;
      k.path(tail,null,k.INK,57);
      k.path(tail,null,p.main,40);
      k.path(`M${174+wag*32} -220 L${165+wag*40} -245`,null,p.dark,38);
    }else if(type==='puppy'){
      k.group(85,-130,1,.6+wag*.45,()=>k.ellipse(40,-35,27,75,p.dark));
    }else{
      k.circle(100,-105,43,p.light);
    }

    // Legs alternate while walking.
    for(const side of [-1,1]){
      const step=Math.sin(phase)*walk*side;
      k.ellipse(side*58+step*25,-18-Math.max(0,step)*18,53,29,type==='puppy'?p.light:p.main);
      k.line([side*58+step*25-10,-30-Math.max(0,step)*18,side*58+step*25-10,-15-Math.max(0,step)*18],p.dark,4);
    }

    k.group(0,0,1,0,()=>{
      k.ellipse(0,-135,108,132,k.linear(-100,0,110,0,p.main,p.main,p.dark));
      k.ellipse(0,-115,65,88,p.light,null);

      // Scarf identifies each character.
      const scarf=type==='cat'?'#4d9de0':type==='bunny'?'#a77be0':'#ef6f72';
      k.path('M-75 -245 Q0 -215 75 -245 L80 -210 Q0 -180 -80 -210Z',scarf,k.INK,5);
      k.path(`M55 -220 Q125 -205 ${145+wag*12} -165 L100 -155 L45 -195Z`,scarf,k.INK,5);

      for(const side of [-1,1]){
        const raise=side<0?(o.left??o.up??0):(o.right??o.up??0);
        const wave=Math.sin(t*7+side)*raise*18;
        const hx=side*(135+45*raise);
        const hy=-115-190*raise+wave+Math.sin(phase)*walk*side*18;
        const ex=side*125,ey=(-190+hy)/2+15;
        k.path(`M${side*78} -205 Q${ex} ${ey} ${hx} ${hy}`,null,k.INK,49);
        k.path(`M${side*78} -205 Q${ex} ${ey} ${hx} ${hy}`,null,p.main,33);
        k.circle(hx,hy,25,type==='puppy'?p.light:p.main,k.INK,5);
      }
    },1+breath);

    const headRot=(o.head||0)+Math.sin(t*2.2+(type.length))*.035+(mood==='shock'?Math.sin(t*20)*.025:0);
    k.group(0,-325-talk*5,1,headRot,()=>{
      if(type==='cat'){
        for(const side of [-1,1]){
          const twitch=Math.sin(t*3+side*2)*5;
          k.path(`M${side*125} -20 Q${side*135} -100 ${side*105} ${-150+twitch} Q${side*55} -120 ${side*20} -90Z`,p.main);
          k.path(`M${side*108} -55 L${side*103} ${-120+twitch} L${side*52} -88Z`,p.inner,null);
        }
      }else if(type==='bunny'){
        for(const side of [-1,1]){
          const r=side*.15+Math.sin(t*4+side)*.09-(lift>20?side*.12:0)+(k.silentPerformance&&mood==='sad'?side*.42:0)-(k.silentPerformance&&mood==='shock'?side*.14:0);
          k.group(side*52,-80,1,r,()=>{
            k.ellipse(0,-100,39,125,p.main);
            k.ellipse(0,-100,19,91,p.inner,null);
          });
        }
      }

      k.ellipse(0,0,137,116,k.radial(-40,-45,180,p.light,p.main,p.main));
      if(type==='cat'){
        for(const dx of [-32,0,32])k.path(`M${dx-10} -108 L${dx+10} -108 L${dx*.7} -72Z`,p.dark,null);
        for(const side of [-1,1])k.line([side*128,-5,side*103,0],p.dark,10);
      }
      if(type==='puppy'){
        k.ellipse(48,-12,48,62,p.dark,null,7,.2);
        for(const side of [-1,1]){
          k.group(side*112,-65,1,side*(.15+Math.sin(t*8)*.12),()=>{
            k.ellipse(side*15,65,43,100,p.dark);
          });
        }
      }

      const look=o.look||0;
      const blink=((t+(type==='cat'?0:.8))%3.2)<.13;
      for(const side of [-1,1]){
        const ex=side*43;
        if(mood==='joy'||blink){
          k.path(`M${ex-21} 2 Q${ex} ${mood==='joy'?-25:18} ${ex+21} 2`,null,k.INK,8);
        }else{
          const big=(mood==='shock'?1.18:1)*(k.silentPerformance?a.eye:1);
          k.ellipse(ex,-5,28*big,36*big,'#ffffff',k.INK,5);
          k.ellipse(ex+look*9,-2,16,23,k.INK,null);
          k.circle(ex+look*9-5,-11,7,'#ffffff',null);
          k.circle(ex+look*9+5,6,3,'#ffffff',null);
        }
        const brow=(mood==='shock'?-57:mood==='sad'?-43:-49)+a.brow;
        k.path(`M${ex-18} ${brow+(mood==='sad'?-side*5:0)} Q${ex} ${brow-9} ${ex+18} ${brow+(mood==='sad'?side*5:0)}`,null,k.INK,6);
        k.ellipse(side*83,35,23,13,'#ff8e9b88',null);
      }

      k.ellipse(-22,43,32,24,p.light,null);
      k.ellipse(22,43,32,24,p.light,null);
      if(talk>.1||mood==='shock'){
        const h=mood==='shock'&&talk<.1?22:9+talk*30;
        k.ellipse(0,61,23,h,k.INK,null);
        if(h>15)k.ellipse(0,61+h*.45,13,h*.35,'#ff8d9c',null);
      }else if(mood==='sad'){
        k.path('M-20 67 Q0 48 20 67',null,k.INK,6);
      }else{
        k.path('M-28 49 Q0 57 28 49 Q23 87 0 87 Q-23 87 -28 49Z',k.INK,k.INK,5);
        k.ellipse(0,77,13,7,'#ff8d9c',null);
      }
      k.path('M-15 25 Q0 17 15 25 Q12 36 0 40 Q-12 36 -15 25Z',type==='bunny'?'#e987a5':k.INK,null);
      if(type==='cat'){
        for(const side of [-1,1]){
          k.line([side*100,28,side*174,15],k.INK,5);
          k.line([side*100,45,side*170,52],k.INK,5);
        }
      }
      if(o.frosting){
        k.path('M-35 30 Q-40 5 -15 8 Q0 -15 18 5 Q43 5 35 32 Q40 52 15 48 Q-5 60 -20 45 Q-40 48 -35 30Z','#fff8f2',k.INK,4);
        k.circle(3,-2,12,'#ef5d70',k.INK,4);
      }
      if(o.hat){
        k.group(0,-105,1,.12,()=>{
          k.poly([-48,0,0,-125,48,0],'#8d72dc');
          k.line([-30,-45,30,-45],'#ffe16b',13);
          k.line([-15,-83,15,-83],'#ffe16b',10);
          k.circle(0,-128,15,'#ff8fa8',k.INK,4);
        });
      }
    });
  },s*(1-squash));
  c.globalAlpha=1;
}

function burst(k,x,y,progress,color=k.YELLOW,count=12,radius=220){
  if(progress<=0||progress>=1)return;
  const c=k.c;
  c.save();
  c.globalAlpha=1-progress;
  for(let j=0;j<count;j++){
    const a=j*Math.PI*2/count;
    const r=radius*(1-Math.pow(1-progress,3));
    const px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
    if(j%2)k.star(px,py,18*(1-progress)+5,color,a);
    else k.circle(px,py,12*(1-progress)+3,color,null);
  }
  c.restore();
}

function butterfly(k,x,y,s,t,color){
  k.group(x,y,s,Math.sin(t*2)*.2,()=>{
    const flap=.35+.65*Math.abs(Math.sin(t*10));
    for(const side of [-1,1]){
      k.ellipse(side*18*flap,-8,20*flap,25,color,k.INK,3);
      k.ellipse(side*14*flap,17,13*flap,15,color,k.INK,3);
    }
    k.line([0,-20,0,25],k.INK,5);
  });
}

module.exports={animal,burst,butterfly};
