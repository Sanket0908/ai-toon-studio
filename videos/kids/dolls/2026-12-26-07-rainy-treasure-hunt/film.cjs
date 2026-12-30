// Original treasure-hunt cartoon; articulated dolls and moving clue props.
const {doll}=require('../../../../engines/canvas/kids-themes.cjs');
const {burst}=require('../../../../engines/canvas/enhanced-art.cjs');
function room(k,t,kind){
  k.bg('#d3d6ef','#fce5dd');
  const color=kind==='library'?'#e2deff':kind==='bedroom'?'#ffcfdc':'#d3edea';
  for(let x=-40;x<1100;x+=130)k.rect(x,450,65,900,0,color+'AA',null);
  k.rect(65,650,345,440,115,'#fff8e7',k.INK,7);
  k.rect(88,677,298,390,90,k.linear(0,677,0,1067,'#769fc5','#b9d4df'),null);
  k.c.save(); k.c.beginPath(); k.c.roundRect(88,677,298,390,90);k.c.clip();
  for(let j=0;j<19;j++){
    let y=665+(t*355+j*87)%420, x=80+(j*73)%310;
    k.line([x,y,x-24,y+55],'#e9f8ffb8',8);
  }
  k.c.restore();
  k.line([237,682,237,1065],'#fff8e7',12);k.line([90,865,383,865],'#fff8e7',12);
  k.rect(-90,1350,1260,600,0,k.linear(0,1350,0,1920,'#e9b6a0','#ca957e'),null);
  for(let j=0;j<6;j++)k.line([-80,1390+j*100,1140,1390+j*100],'#b982773d',5);
  k.ellipse(540,1535,455,138,'#8b5d6750',null);k.ellipse(540,1512,455,136,'#eab3c9',null);
  k.ellipse(540,1510,396,104,null,'#fff8e7',10);
}
function umbrella(k,x,y,s,t){
  k.group(x,y,s,.08*Math.sin(t*3),()=>{
    k.path('M-160 4 Q-130 -170 0 -165 Q130 -170 160 4 Q120 -42 80 4 Q40 -42 0 4 Q-40 -42 -80 4 Q-120 -42 -160 4Z',k.linear(-160,-150,160,10,'#91d9f8','#4594d3','#4a72b9'));
    k.path('M0 -162 L0 178 Q0 238 67 217 Q95 206 91 180',null,k.INK,13);
    k.path('M0 -162 L0 178 Q0 238 67 217 Q95 206 91 180',null,'#fff8e7',6);
    k.line([0,-160,0,-191],k.INK,10);
  });
}
function icon(k,type,x,y,s=1,t=0){
 if(type==='umbrella'){umbrella(k,x,y,s*.28,t);return;}
 if(type==='book'){
  k.group(x,y,s,.03,()=>{k.rect(-89,-64,178,128,12,'#8f7bd6');k.line([0,-60,0,60],k.INK,8);k.line([-65,-24,-18,-24],'#fff4d9',7);k.line([18,-24,65,-24],'#fff4d9',7);});return;
 }
 if(type==='pillow'){k.group(x,y,s,0,()=>{k.rect(-96,-58,192,116,32,'#f3c66a');k.heart(0,5,.46,'#ef8ca8');});return;}
 k.group(x,y,s,0,()=>{k.circle(-43,0,34,'#ffdc66');k.circle(-43,0,14,'#fff8e7',k.INK,4);k.line([-8,0,85,0],k.INK,25);k.line([-8,0,85,0],'#ffdc66',13);k.rect(48,-1,16,38,3,'#ffdc66',k.INK,4);});
}
function card(k,x,y,type,t,s=.95,rot=0){
 k.group(x,y,s,rot,()=>{k.rect(-126,-115,266,245,18,'#43344830',null);k.rect(-136,-126,272,245,20,'#fff9e7');k.rect(-114,-105,228,201,14,null,'#e8b98b',4);k.star(-92,-85,12,'#ffce5a');icon(k,type,0,-4,.8,t);});
}
function bookshelf(k,x,y){
 k.group(x,y,1,0,()=>{k.rect(-158,-20,316,355,16,'#bd8a74');k.rect(-141,0,282,325,12,'#82516a',null);
 for(let row=0;row<2;row++){for(let j=0;j<5;j++){let h=77+(j*17+row*15)%52;k.rect(-126+j*47,row*156+126-h,37,h,5,['#6dbac0','#e5b762','#d988b5','#a596db','#f5a978'][j]);}
 k.rect(-157,124+row*156,314,20,8,'#e4b595',k.INK,5);}
 k.rect(-162,-23,324,28,8,'#e4b595');});
}
function pillow(k,x,y,s=1,tilt=0){k.group(x,y,s,tilt,()=>{k.rect(-128,-66,256,132,34,k.linear(0,-70,0,70,'#ffeaba','#e4b160'));k.heart(0,4,.7,'#ec88ad');k.path('M-112 -50 L-82 -28 M112 -50 L82 -28',null,'#fff8e7',5);});}
function chest(k,x,y,open,t){
 k.group(x,y,1,0,()=>{
 k.ellipse(0,18,210,28,'#211b3d25',null);
 k.rect(-192,-166,384,182,27,k.linear(0,-166,0,16,'#d69c60','#a86d53'));
 for(const dx of [-136,104])k.rect(dx,-164,36,177,9,'#ffce6e',k.INK,4);
 k.group(0,-160,1,-open*.39,()=>{k.rect(-196,-104,392,112,45,k.linear(0,-104,0,4,'#eeab64','#c98b57'));k.rect(-136,-104,36,110,5,'#ffe09a',k.INK,4);k.rect(104,-104,36,110,5,'#ffe09a',k.INK,4);});
 if(open>.5){for(let j=0;j<7;j++){const xx=-143+j*46;k.rect(xx,-185,40,80,6,['#f99dab','#9dd9ed','#f7d464','#b9a7ed'][j%4],k.INK,4);k.star(xx,-205+Math.sin(t*4+j)*20,19,'#ffeb6d',j);}
 }
 k.rect(-28,-120,56,61,13,'#ffe397');k.circle(0,-96,9,k.INK,null);k.rect(-5,-95,10,17,3,k.INK,null);
 });
}
module.exports=function(k,i,u,t,level){
 const {sin,lerp,smooth}=k, p=smooth(u);
 room(k,t,i===2||i===3?'library':i===4?'bedroom':'hall');
 const talk=sp=>k.timeline.scenes[i].speaker===sp?level:0;
 if(i===0){
  k.rect(730,690,295,660,36,'#ad8063');k.rect(755,718,245,608,28,'#c69370');k.circle(778,1044,19,'#ffce61');k.rect(728,1324,300,26,9,'#98694e');
  const slide=smooth(u*2);card(k,lerp(900,615,slide),1385-slide*90,'umbrella',t,.67,-.2);
 }else if(i===1){
  k.rect(750,1085,250,26,10,'#b9876b');umbrella(k,870,1000,1.1,t);
  card(k,640,1235,'book',t,.9,.12);
 }else if(i===2||i===3){
  bookshelf(k,838,980);
  k.group(825,1305,1,-.06,()=>{k.rect(-185,-35,370,60,20,'#af7b61');k.rect(-130,15,34,158,12,'#af7b61');k.rect(100,15,34,158,12,'#af7b61');
  k.group(0,-85,1,-.13,()=>{k.poly([-135,-60,0,-25,135,-60,135,75,0,110,-135,75],'#fff8e7');k.line([0,-25,0,110],k.INK,6);});});
  card(k,665,1080,i===2?'book':'pillow',t,.82,.08);
 }else if(i===4){
  k.rect(678,1140,347,245,33,'#a98cd5');k.rect(650,1130,377,139,25,'#eee0fa');
  pillow(k,835-160*p,1100-225*p,1.1,-.22*p);
  icon(k,'key',850,1195,1.05,t);
  for(let j=0;j<5;j++)k.sparkle(850+Math.cos(j*2.4)*100,1195+sin(j*2.4+t)*86,13+8*sin(t*5+j),k.YELLOW);
 }else{
  chest(k,735,1330,i===5?smooth((u-.40)*2.1):1,t);
  if(i>=6){for(let j=0;j<7;j++){let a=t*1.7+j; k.star(700+Math.cos(a)*200,1025+Math.sin(a)*160,18+6*sin(t*3+j),['#f8ba76','#f89fb8','#99e2e3','#ffe27e'][j%4],a);}
   burst(k,735,1110,Math.min(.98,u*1.3),k.YELLOW,12,250);
   if(i===7)k.confetti(t,32);
  }
 }
 const movement=i===1||i===3||i===4;
 const x1=movement?lerp(165,305,p):i>=5?215:245;
 const x2=movement?lerp(420,533,p):i>=5?450:460;
 doll(k,x1,1610,1.02,{t,dress:'#ed78ad',hair:'#4d303d',shade:'#bd588f',walk:movement?1:0,mood:i===0?'shock':i>=6?'joy':'happy',up:i===0?.8:i>=6?1:.24,look:1,talk:talk('meera'),lift:i>=6?Math.abs(sin(t*6))*34:0});
 doll(k,x2,1655,.96,{t,dress:'#8b83df',hair:'#8a4e32',shade:'#7169c5',skin:'#efbd96',offset:1,walk:movement?1:0,mood:i>=6?'joy':'happy',up:i===5||i>=6?.9:.25,look:.85,talk:talk('tara'),lift:i>=6?Math.abs(sin(t*6+1))*30:0});
 k.badge('खज़ाने की खोज',540,515,k.YELLOW,46);
};
