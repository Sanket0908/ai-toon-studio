const {createCanvas, GlobalFonts, Path2D} = require('@napi-rs/canvas');
const {acting}=require('./performance.cjs');

GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf', 'Cartoon');
GlobalFonts.registerFromPath('/System/Library/Fonts/Kohinoor.ttc', 'Hindi');

const INK = '#211b3d';
const CREAM = '#fff8e7';
const YELLOW = '#ffda59';
const MINT = '#6ce5ce';
const {sin, cos, PI} = Math;
const clamp = (x, a=0, b=1) => Math.max(a, Math.min(b, x));
const lerp = (a,b,u) => a+(b-a)*u;
const smooth = x => {x=clamp(x); return x*x*(3-2*x);};
const pop = x => {x=clamp(x); const y=x-1; return 1+2.7*y*y*y+1.7*y*y;};

function createKit(canvas) {
  const c = canvas.getContext('2d');
  const k = {c, canvas, INK, CREAM, YELLOW, MINT, sin, cos, PI, clamp, lerp, smooth, pop, lang:'en', t:0};

  function paint(fill, stroke=INK, width=7) {
    if (fill) {c.fillStyle=fill; c.fill();}
    if (stroke) {c.strokeStyle=stroke; c.lineWidth=width; c.stroke();}
  }
  k.path=(d,fill,stroke=INK,width=7)=>{
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  };
  k.ellipse=(x,y,rx,ry,fill,stroke=INK,width=7,rot=0)=>{
    if(rx<=0||ry<=0)return;
    c.beginPath();c.ellipse(x,y,rx,ry,rot,0,PI*2);paint(fill,stroke,width);
  };
  k.circle=(x,y,r,fill,stroke=INK,width=7)=>k.ellipse(x,y,r,r,fill,stroke,width);
  k.rect=(x,y,w,h,r,fill,stroke=INK,width=7)=>{
    if(w<=0||h<=0)return;
    c.beginPath();c.roundRect(x,y,w,h,Math.max(0,Math.min(r,w/2,h/2)));paint(fill,stroke,width);
  };
  k.line=(pts,color=INK,width=7)=>{
    c.beginPath();
    for(let i=0;i<pts.length;i+=2){if(i===0)c.moveTo(pts[i],pts[i+1]);else c.lineTo(pts[i],pts[i+1]);}
    paint(null,color,width);
  };
  k.poly=(pts,fill,stroke=INK,width=7)=>{
    c.beginPath();
    for(let i=0;i<pts.length;i+=2){if(i===0)c.moveTo(pts[i],pts[i+1]);else c.lineTo(pts[i],pts[i+1]);}
    c.closePath();paint(fill,stroke,width);
  };
  k.group=(x,y,s,r,fn,sy=s)=>{
    if(Math.abs(s)<0.001||Math.abs(sy)<0.001)return;
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore();
  };
  k.linear=(x,y,X,Y,...colors)=>{
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  k.radial=(x,y,r,...colors)=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  k.bg=(a,b)=>{c.fillStyle=k.linear(0,0,0,1920,a,b);c.fillRect(-100,-100,1280,2120);};
  k.font=(size,text='')=> {
    const hindi=/[\u0900-\u097f]/.test(text);
    return hindi ? `700 ${size}px "Kohinoor Devanagari"` : `${size}px Cartoon`;
  };
  k.text=(text,x,y,size=60,fill=CREAM,max=900,outline=null,ow=12)=>{
    text=String(text);
    c.font=k.font(size,text);c.textAlign='center';c.textBaseline='middle';
    const width=c.measureText(text).width;
    const s=Math.min(1,max/Math.max(1,width));
    c.save();c.translate(x,y);c.scale(s,s);
    if(outline){c.strokeStyle=outline;c.lineWidth=ow;c.lineJoin='round';c.strokeText(text,0,0);}
    c.fillStyle=fill;c.fillText(text,0,0);c.restore();
  };
  k.tr=(en,hi)=>k.lang==='hi'?hi:en;
  k.badge=(text,x,y,fill=YELLOW,size=48)=>{
    c.font=k.font(size,text);
    const w=Math.min(900,c.measureText(text).width+76);
    const h=size+48;
    k.rect(x-w/2+5,y-h/2+9,w,h,h/2,INK,null);
    k.rect(x-w/2,y-h/2,w,h,h/2,fill,INK,6);
    k.text(text,x,y+2,size,INK,w-48);
  };
  k.star=(x,y,r,fill=YELLOW,rot=0,stroke=null)=>{
    const pts=[];
    for(let i=0;i<10;i++){
      const a=rot-PI/2+i*PI/5, rr=i%2?r*.45:r;
      pts.push(x+cos(a)*rr,y+sin(a)*rr);
    }
    k.poly(pts,fill,stroke,5);
  };
  k.sparkle=(x,y,r,fill=CREAM)=>{
    if(r<=0)return;
    k.group(x,y,r/20,0,()=>k.path('M0 -20 Q4 -4 20 0 Q4 4 0 20 Q-4 4 -20 0 Q-4 -4 0 -20Z',fill,null));
  };
  k.heart=(x,y,s,fill='#ff7896')=>{
    k.group(x,y,s,0,()=>k.path('M0 30 C-75 -15 -40 -75 0 -35 C40 -75 75 -15 0 30Z',fill,INK,6));
  };
  k.space=(t,a='#17143f',b='#483078')=>{
    k.bg(a,b);
    k.circle(850,850,650,k.radial(850,850,650,'#a66bd044','#a66bd000'),null);
    k.circle(100,1400,600,k.radial(100,1400,600,'#3b9dcc33','#3b9dcc00'),null);
    for(let i=0;i<110;i++){
      const x=((i*379.7+31)%1200)-60;
      const y=((i*617.3+t*(8+(i%4)*5))%2020)-50;
      const r=1.5+(i%4)*1.05;
      c.globalAlpha=.45+.4*(.5+.5*sin(t*1.7+i));
      if(i%13===0)k.sparkle(x,y,r*3.2);
      else k.circle(x,y,r,i%3===0?'#ffe7ad':'#e8e5ff',null);
      c.globalAlpha=1;
    }
  };
  k.diagram=(t,a='#123d62',b='#102443')=>{
    k.bg(a,b);
    for(let x=-100;x<1200;x+=90)k.line([x,0,x,1920],'#ffffff0d',2);
    for(let y=(t*12)%90;y<1920;y+=90)k.line([0,y,1080,y],'#ffffff0d',2);
    for(let i=0;i<3;i++)k.circle(540,1030,300+i*150+sin(t)*8,null,'#ffffff12',3);
  };

  k.planet=(x,y,r,type='earth',t=0,spin=1)=>{
    k.group(x,y,1,0,()=>{
      const palettes={
        earth:['#8be4ff','#319bd5','#2454a6'],
        venus:['#fff0a6','#f5bd55','#d97839'],
        sun:['#fff6b0','#ffd34e','#ff9d36'],
        moon:['#f4efff','#bdb5d8','#8278aa'],
        purple:['#e7b5ff','#a875d7','#65459e']
      };
      const p=palettes[type]||palettes.earth;
      if(type==='sun'){
        k.circle(0,0,r*1.65,k.radial(0,0,r*1.65,'#ffda6577','#ffda6500'),null);
        for(let i=0;i<12;i++){
          const a=i*PI/6+t*.15;
          k.line([cos(a)*r*1.15,sin(a)*r*1.15,cos(a)*r*1.32,sin(a)*r*1.32],YELLOW,Math.max(5,r*.09));
        }
      }
      c.save();c.beginPath();c.arc(0,0,r,0,PI*2);c.clip();
      c.fillStyle=k.radial(-r*.35,-r*.4,r*1.55,...p);c.fillRect(-r,-r,r*2,r*2);
      if(type==='earth'){
        for(let j=-1;j<=1;j++){
          const off=((t*spin*.12+j+1)%3+3)%3;
          const xx=(off-1.5)*r*1.6;
          k.group(xx,0,r/200,0,()=>{
            k.path('M-100 -150 Q-30 -190 5 -120 Q-10 -80 45 -55 Q70 -10 10 5 Q-20 0 -30 65 Q-80 100 -90 30 Q-145 0 -120 -60Z','#70d49b',null);
            k.path('M100 35 Q160 5 190 60 Q170 130 110 155 Q75 100 100 35Z','#70d49b',null);
            k.path('M-160 -20 Q-120 -35 -80 -20 M20 -145 Q65 -160 100 -140 M-10 120 Q30 105 65 120',null,'#ffffffa0',12);
          });
        }
      }else if(type==='venus'){
        for(let i=0;i<7;i++){
          const yy=-r+i*r*.32;
          c.beginPath();
          for(let j=0;j<=40;j++){
            const xx=-r+j*r/20;
            const y2=yy+sin(xx/r*3+t*spin*.8+i)*r*.09;
            if(j===0)c.moveTo(xx,y2);else c.lineTo(xx,y2);
          }
          c.strokeStyle=i%2?'#fff0b577':'#c96e3044';c.lineWidth=r*.13;c.stroke();
        }
      }else if(type==='moon'||type==='purple'){
        for(const [a,b,s] of [[-.4,-.3,.2],[.35,-.45,.13],[.3,.25,.27],[-.45,.45,.14]])
          k.circle(a*r,b*r,s*r,'#ffffff25','#30264b18',3);
      }else if(type==='sun'){
        for(let i=0;i<8;i++)k.circle(cos(i*2.4+t*.2)*r*.6,sin(i*1.7)*r*.6,r*.12,'#fff3a055',null);
      }
      c.fillStyle=k.linear(-r,0,r,0,'#ffffff00','#ffffff00','#21143d55');
      c.fillRect(-r,-r,r*2,r*2);
      c.restore();
      k.circle(0,0,r,null,INK,Math.max(4,Math.min(9,r*.045)));
    });
  };

  k.blackhole=(x,y,r,t)=>{
    k.group(x,y,r/250,-.16,()=>{
      k.circle(0,0,480,k.radial(0,0,480,'#ff9e4555','#ed5b7822','#ed5b7800'),null);
      k.ellipse(0,0,405,125,null,'#ff8b45',65);
      k.ellipse(0,0,405,125,null,'#ffce70',25);
      k.circle(0,0,285,k.radial(0,0,285,'#ffcf88','#ff9e42','#f36c4300'),null);
      k.circle(0,0,250,'#ffdb91',null);
      k.circle(0,0,230,'#100d25',null);
      c.save();c.beginPath();c.rect(-500,0,1000,300);c.clip();
      k.ellipse(0,0,405,125,null,'#f58b40',48);
      k.ellipse(0,0,405,125,null,'#ffe3a0',20);
      c.restore();
      for(let i=0;i<38;i++){
        const a=i*2.399+t*(.35+(i%5)*.08);
        const rr=300+(i%7)*24;
        const yy=sin(a)*rr*.32;
        if(yy<0 && Math.abs(cos(a)*rr)<250)continue;
        k.circle(cos(a)*rr,yy,2+i%4,i%2?'#fff3bd':'#ffad58',null);
      }
    });
  };

  k.ship=(x,y,s=1,rot=0,t=0,thrust=1,mood='happy')=>{
    k.group(x,y,s,rot,()=>{
      if(thrust>0){
        const f=(90+25*sin(t*31)+15*sin(t*17))*thrust;
        k.path(`M-48 145 Q-55 ${190+f*.4} 0 ${160+f} Q55 ${190+f*.4} 48 145Z`,'#ff9b45',INK,6);
        k.path(`M-25 148 Q-25 190 0 ${155+f*.58} Q25 190 25 148Z`,'#fff1a0',null);
      }
      k.path('M-75 35 Q-165 100 -145 175 L-55 135Z','#ef6b59');
      k.path('M75 35 Q165 100 145 175 L55 135Z','#ef6b59');
      k.rect(-55,130,110,35,10,'#6e6890');
      k.path('M0 -230 C-115 -135 -112 30 -80 145 Q0 170 80 145 C112 30 115 -135 0 -230Z',k.linear(-100,0,100,0,'#fffdf1','#f2e9dc','#c5bdd5'));
      k.path('M0 -230 C-48 -190 -73 -145 -85 -100 Q0 -125 85 -100 C73 -145 48 -190 0 -230Z','#f28b45');
      k.circle(0,-5,72,'#f28b45');
      k.circle(0,-5,57,'#294d78');
      k.circle(0,4,36,'#c98b60',null);
      k.path('M-35 -3 Q-30 -43 0 -35 Q35 -40 36 -2 Q10 -10 0 -22 Q-15 -5 -35 -3Z',INK,null);
      if(mood==='shock'){
        k.circle(-12,5,8,CREAM,null);k.circle(13,5,8,CREAM,null);
        k.ellipse(1,24,8,10,INK,null);
      }else{
        k.circle(-12,4,4,INK,null);k.circle(13,4,4,INK,null);
        k.path('M-10 18 Q1 30 13 17',null,INK,4);
      }
      k.path('M-40 -35 Q-30 -48 -15 -49',null,'#ffffffaa',8);
      k.rect(-78,83,156,24,5,'#f28b45',null);
      k.path('M-12 112 L0 180 L15 112Z','#ef6b59',INK,5);
    });
  };

  // Character origin is between the feet. Arms use normalized poses.
  k.person=(x,y,s=1,type='kabir',opts={})=>{
    const t=opts.t??k.t;
    const mood=opts.mood||'happy';
    if(type==='arjun'){type='kabir';opts={...opts,casual:opts.casual!==false};}
    const female=!['kabir','papa','beta'].includes(type);
    const old=type==='old';
    const child=type==='meera'||type==='child';
    const skin=type==='child'?'#dca077':'#c98d63';
    const hair=old?'#eee8df':type==='child'?'#49304b':'#29213e';
    const shirt=type==='papa'?'#3e6fb0':type==='beta'?'#f2a93b':type==='kabir'?(opts.casual?'#ef8b45':'#fff5df'):type==='child'?'#8b79dc':old?'#b66c91':'#e96f79';
    const bob=opts.still?0:sin(t*3+(female?1:0))*4;
    const walk=opts.walk||0;
    const a=acting(k,mood,x*.01);
    k.group(x,y-a.lift,s*(1+a.squash), (opts.tilt||0)+a.tilt,()=>{
      k.ellipse(0,0,112,20,'#160f303d',null);
      c.translate(0,bob);
      if(type==='kabir'&&!opts.casual)k.rect(-112,-335,224,220,45,'#b8b2cb');
      if(female){
        k.ellipse(0,-420,112,125,hair);
        if(child){
          k.ellipse(-115,-405,43,76,hair,INK,7,-.3);
          k.ellipse(115,-405,43,76,hair,INK,7,.3);
        }
        if(old)k.circle(0,-535,48,hair);
      }
      const step=sin(t*12)*25*walk;
      for(const side of [-1,1]){
        const fx=side*43+step*side;
        k.line([side*39,-145,fx,-25],INK,49);
        k.line([side*39,-145,fx,-25],type==='kabir'&&!opts.casual?'#e9e2d8':'#45416e',34);
        k.ellipse(fx+side*12,-15,43,23,type==='kabir'?'#f28b45':'#45345e');
      }
      const poses={
        down:[[-115,-155],[115,-155]],
        wave:[[-115,-155],[145,-365+sin(t*8)*20]],
        up:[[-150,-390],[150,-390]],
        hold:[[-65,-235],[65,-235]],
        reach:[[-115,-155],[175,-270]],
        reachLeft:[[-175,-270],[115,-155]],
        hug:[[-30,-270],[30,-270]],
        shock:[[-155,-330],[155,-330]]
      };
      const arms=poses[opts.pose||'down']||poses.down;
      function arm(i){
        const side=i===0?-1:1;
        const [hx,hy]=arms[i];
        const ex=side*100+(hx-side*100)*.25;
        const ey=(-290+hy)/2+25;
        k.line([side*62,-285,ex,ey,hx,hy],INK,49);
        k.line([side*62,-285,ex,ey,hx,hy],shirt,34);
        k.circle(hx,hy,25,type==='kabir'&&!opts.casual?'#fff5df':skin);
      }
      arm(0);
      if(female){
        k.path('M-55 -315 Q0 -340 55 -315 L105 -120 Q0 -95 -105 -120Z',shirt);
      }else{
        k.rect(-80,-325,160,200,48,shirt);
      }
      if(type==='kabir'&&!opts.casual){
        k.rect(-80,-165,160,25,5,'#f28b45',null);
        k.rect(-43,-280,86,65,13,'#344b78',INK,5);
        k.circle(-20,-248,8,MINT,null);k.circle(3,-248,8,YELLOW,null);
        k.line([23,-257,23,-238],'#ff8c75',8);
        k.rect(-77,-205,25,30,5,'#f28b45',null);
      }else if(female){
        k.path('M-65 -320 Q0 -290 65 -320 L70 -285 Q0 -250 -70 -285Z',type==='child'?'#ff9fbd':YELLOW,INK,5);
        k.path('M30 -285 L65 -280 L85 -190 L40 -205Z',type==='child'?'#ff9fbd':YELLOW,INK,5);
      }else{
        if(type==='papa'){
        k.line([-20,-320,0,-290,20,-320],CREAM,6);
        k.rect(25,-270,35,35,5,null,INK,4);
      }else if(type==='beta'){
        k.line([-45,-180,45,-180],'#e08c25',10);
      }else k.star(0,-230,30,CREAM);
      }
      arm(1);

      k.group(0,-420,1,(opts.headTilt||sin(t*1.8)*.025)+a.head,()=>{
        if(type==='kabir'&&!opts.casual){
          k.circle(0,0,137,'#fff5df');
          k.circle(0,0,116,'#bfe8ed',INK,6);
        }
        k.circle(-91,8,20,skin);k.circle(91,8,20,skin);
        k.ellipse(0,0,96,103,skin);
        if(female){
          k.path('M-96 5 C-112 -125 95 -135 98 0 L76 -25 Q35 -35 15 -70 Q-20 -25 -96 -20Z',hair,INK,6);
          if(child){
            k.circle(-100,-55,17,type==='child'?'#ff9fbd':YELLOW,INK,4);
            k.circle(100,-55,17,type==='child'?'#ff9fbd':YELLOW,INK,4);
          }
        }else if(type==='papa'){
          k.path('M-96 -5 Q-105 -65 -75 -78 L-65 -25 Q-80 -20 -96 -5Z',hair,INK,5);
          k.path('M96 -5 Q105 -65 75 -78 L65 -25 Q80 -20 96 -5Z',hair,INK,5);
        }else if(type==='beta'){
          k.path('M-96 -15 L-105 -75 L-65 -85 L-55 -130 L-15 -105 L20 -140 L45 -100 L95 -110 L96 -15 L55 -65 L-10 -55 L-55 -65Z',hair,INK,6);
        }else{
          k.path('M-94 -12 C-115 -90 -50 -125 -10 -105 Q30 -145 65 -95 Q105 -90 94 -15 L65 -55 Q10 -35 -25 -60 Q-45 -30 -94 -12Z',hair,INK,6);
        }
        const blink=((t+(female?1.3:0))%3.7)<.12;
        const look=opts.look||0;
        for(const side of [-1,1]){
          const ex=side*35;
          if(blink||mood==='joy'){
            k.path(`M${ex-17} 5 Q${ex} ${mood==='joy'?-17:16} ${ex+17} 5`,null,INK,7);
          }else{
            const big=mood==='shock'?1.2:1;
            k.ellipse(ex,3,22*big,29*big,CREAM,INK,4);
            k.ellipse(ex+look*7,5,10,16,INK,null);
            k.circle(ex+look*7-3,-1,4,'#ffffff',null);
          }
          if(mood==='sad'||mood==='shock'){
            k.line([ex-side*18,-34,ex+side*15,mood==='sad'?-43:-48],INK,7);
          }else{
            k.line([ex-15,-39,ex+15,-41],INK,6);
          }
          k.ellipse(side*61,39,17,10,'#e77e7255',null);
        }
        if(old){
          for(const side of [-1,1])k.circle(side*35,4,32,null,'#6d5070',5);
          k.line([-3,3,3,3],'#6d5070',5);
          k.line([-75,30,-65,43],'#a96e55',4);
          k.line([75,30,65,43],'#a96e55',4);
        }
        k.path('M0 12 Q-9 30 5 30',null,'#9c624b',5);
        const talk=opts.talk||0;
        if(talk>.12){
          k.ellipse(0,59,20,8+talk*19,INK,null);
        }else if(mood==='shock'){
          k.ellipse(0,60,15,21,INK,null);
        }else if(mood==='sad'){
          k.path('M-22 68 Q0 45 22 68',null,INK,6);
        }else if(mood==='joy'){
          k.path('M-30 46 Q0 52 30 46 Q24 88 0 86 Q-25 83 -30 46Z',INK,INK,4);
          k.path('M-15 73 Q0 62 16 73 Q0 88 -15 73Z','#ff8d91',null);
        }else{
          k.path('M-23 51 Q0 75 24 50',null,INK,6);
        }
        if(type==='papa'){
          for(const side of [-1,1])k.circle(side*35,4,32,null,INK,5);
          k.line([-3,3,3,3],INK,5);
          k.path('M0 38 Q-25 25 -48 43 Q-25 53 0 44 Q25 53 48 43 Q25 25 0 38Z',hair,INK,3);
          if(opts.angry){
            k.line([-60,-30,-15,-17],INK,9);
            k.line([60,-30,15,-17],INK,9);
          }
        }
        if(opts.tear){
          const d=(t*35)%35;
          k.path(`M-48 ${30+d} Q-62 ${52+d} -48 ${57+d} Q-34 ${52+d} -48 ${30+d}Z`,'#8ce4ff',null);
        }
        if(opts.sweat){
          const d=(t*45)%40;
          k.path(`M110 ${-45+d} Q88 ${-10+d} 110 ${-5+d} Q130 ${-10+d} 110 ${-45+d}Z`,'#8ce4ff',INK,4);
        }
        if(type==='kabir'&&!opts.casual){
          k.path('M-91 -65 Q-65 -105 -25 -108',null,'#ffffffcc',10);
          k.rect(-65,116,130,28,12,'#f28b45',INK,5);
        }
      });
    });
  };

  k.drawing=(x,y,s=1,rot=0,old=false,count=2)=>{
    k.group(x,y,s,rot,()=>{
      k.rect(-85,-105,170,210,8,old?'#e8d3a5':CREAM,INK,6);
      k.heart(0,-60,.35,'#ef7e79');
      for(let i=0;i<count;i++){
        const xx=(i-(count-1)/2)*(count===3?48:65);
        const yy=i===0?-5:15;
        k.circle(xx,yy-20,15,null,'#6b548e',5);
        k.line([xx,yy-5,xx,yy+40],i===0?'#ed8b45':'#d7a52c',7);
        k.line([xx-23,yy+12,xx+23,yy+12],'#6b548e',5);
        k.line([xx-15,yy+65,xx,yy+40,xx+15,yy+65],'#6b548e',5);
      }
      k.line([-65,85,65,85],'#70b99c',5);
    });
  };

  k.cake=(x,y,s=1,t=0,melt=0)=>{
    k.group(x,y,s,0,()=>{
      k.ellipse(0,8,145,28,'#e7e0f5');
      k.group(0,0,1+melt*.25,0,()=>{
        k.rect(-110,-110,220,115,20,'#f49b9b');
        k.rect(-110,-48,220,22,0,'#ffe4b5',null);
        k.path('M-110 -105 Q-110 -135 -80 -132 L80 -132 Q110 -132 110 -105 L110 -65 Q90 -40 75 -78 Q55 -100 40 -55 Q20 -30 5 -78 Q-25 -95 -40 -60 Q-60 -40 -75 -80 Q-95 -95 -110 -65Z',CREAM,INK,6);
        for(const xx of [-55,0,55]){
          k.rect(xx-8,-185,16,53,5,xx===0?'#6ce5ce':'#8b79dc',INK,4);
          const f=1+.15*sin(t*13+xx);
          k.ellipse(xx,-202,11,19*f,'#ffbf3f',null);
          k.ellipse(xx,-198,5,10,'#fff4b0',null);
        }
      },1-melt*.55);
    });
  };

  k.clock=(x,y,r,angle,fill=CREAM)=>{
    k.circle(x+5,y+10,r,INK,null);
    k.circle(x,y,r,fill,INK,8);
    k.circle(x,y,r*.85,null,'#d8cbb8',3);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      k.line([x+cos(a)*r*.7,y+sin(a)*r*.7,x+cos(a)*r*.82,y+sin(a)*r*.82],INK,r>100?6:3);
    }
    k.line([x,y,x+cos(angle-PI/2)*r*.62,y+sin(angle-PI/2)*r*.62],'#ef6b59',r>100?9:5);
    k.line([x,y,x+cos(angle/12-PI/2)*r*.4,y+sin(angle/12-PI/2)*r*.4],INK,r>100?12:6);
    k.circle(x,y,r*.07,INK,null);
  };

  k.cloud=(x,y,s=1,fill='#fff8e7')=>{
    k.group(x,y,s,0,()=>k.path('M-120 35 Q-155 30 -145 0 Q-135 -30 -95 -25 Q-75 -85 -20 -65 Q20 -110 65 -50 Q120 -60 130 -15 Q170 0 145 35Z',fill,null));
  };

  k.earthScene=(t,future=false,sunset=false)=>{
    k.bg(future?'#f6a77e':sunset?'#f6b58c':'#55bde5',future?'#ffe4b0':'#d8f4df');
    k.circle(820,650,125,future?'#fff0c4':'#fff4b5',null);
    for(let i=0;i<4;i++)k.cloud(((i*340+t*12)%1500)-200,570+(i%2)*150,.65+(i%2)*.2,'#ffffffb0');
    if(future){
      for(let i=0;i<9;i++){
        const x=i*145-60,h=220+(i*83%260);
        k.rect(x,1320-h,115,h,50,i%2?'#a58bb5':'#8d80ad',INK,5);
        k.ellipse(x+57,1320-h+65,85,22,'#d6c5df',INK,5);
        for(let j=0;j<4;j++)k.line([x+25,1370-h+65+j*45,x+90,1370-h+65+j*45],'#ffe6b0',10);
      }
      for(let i=0;i<2;i++){
        const x=((t*100+i*600)%1400)-160,y=850+i*130;
        k.ellipse(x,y,65,20,'#fff5df',INK,5);
        k.ellipse(x,y-15,30,25,'#75c9d5',INK,5);
      }
    }else{
      k.path('M-50 1200 Q180 850 430 1130 Q700 820 1130 1160 L1130 1500 L-50 1500Z','#8bcbb0',null);
      k.path('M-50 1300 Q300 1050 570 1260 Q850 1030 1130 1240 L1130 1500 L-50 1500Z','#65b59b',null);
    }
    k.rect(-20,1370,1120,600,0,future?'#b8a6b9':'#e8c995',INK,7);
    k.line([0,1450,1080,1450],future?'#e0d0d8':'#f5dfb5',12);
    for(let i=0;i<7;i++)k.line([540+(i-3)*100,1450,540+(i-3)*230,1920],future?'#a18fa9':'#d6b582',5);
  };

  k.confetti=(t,count=35)=>{
    const colors=[YELLOW,MINT,'#ff8d9e','#fff8e7','#b9a0ff'];
    for(let i=0;i<count;i++){
      const x=(i*173.3+sin(t+i)*30)%1080;
      const y=480+((i*97.1+t*(70+i%5*15))%1100);
      k.group(x,y,1,t*2+i,()=>k.rect(-6,-10,12,20,2,colors[i%colors.length],null));
    }
  };
  k.arrow=(x,y,r,start,end,color=YELLOW,width=12)=>{
    c.beginPath();c.arc(x,y,r,start,end,end<start);c.strokeStyle=color;c.lineWidth=width;c.stroke();
    const dir=end>=start?1:-1;
    const px=x+cos(end)*r,py=y+sin(end)*r;
    const a=end+dir*PI/2;
    k.poly([px+cos(a)*25,py+sin(a)*25,
      px+cos(a+2.4)*25,py+sin(a+2.4)*25,
      px+cos(a-2.4)*25,py+sin(a-2.4)*25],color,null);
  };
  return k;
}
module.exports={createKit,createCanvas,INK,CREAM,YELLOW,MINT};
