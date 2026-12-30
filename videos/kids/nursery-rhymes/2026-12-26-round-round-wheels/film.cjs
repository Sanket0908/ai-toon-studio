const {vehicle}=require('../../../../engines/canvas/kids-themes.cjs');
const {animal,burst,butterfly}=require('../../../../engines/canvas/enhanced-art.cjs');
const art=require('../../../../engines/canvas/kids-art.cjs');

module.exports=function(k,i,u,t,level){
 const {sin,cos,PI,smooth,lerp,pop}=k;
 art.meadow(k,t);

 // Bunting across the top of the scene.
 k.path('M-20 620 Q540 760 1100 620',null,k.INK,5);
 const colors=['#ff8fa8','#ffda59','#8d72dc','#6ce5ce','#ff9f5a'];
 for(let j=0;j<10;j++){
   const x=30+j*112;
   const q=x/1080;
   const y=620+280*q*(1-q);
   k.group(x,y,1,sin(t*3+j)*.08,()=>k.poly([-35,0,35,0,0,65],colors[j%5],k.INK,3));
 }

 art.tree(k,850,1430,1.05);
 // Bunny hides behind a bush, first showing its ears and then peeking out.
 if(i<2){
   const peek=i===1?smooth((u-.25)/.6)*175:0;
   animal(k,'bunny',750+sin(t*4)*12,1550-peek,.85,{t,mood:i===1?'shock':'happy'});
   k.path('M570 1560 Q535 1330 615 1290 Q610 1180 700 1175 Q750 1125 815 1175 Q910 1170 925 1280 Q1000 1320 955 1560 Q760 1595 570 1560Z','#3f9f65');
   for(const [fx,fy,col] of [[620,1320,'#ffda59'],[700,1390,'#ff8fa8'],[835,1280,'#ff8fa8'],[900,1380,'#ffda59'],[770,1350,'#fff4d6']]){
     for(let j=0;j<5;j++)k.circle(fx+cos(j*PI*2/5)*13,fy+sin(j*PI*2/5)*13,10,col,null);
     k.circle(fx,fy,7,'#fff4d6',null);
   }
 }

 if(i>=2){
   const enter=i===2?smooth(u*3):1;
   const bx=lerp(850,760,enter);
   const hop=i===4?0:Math.abs(sin(t*5))*100;
   animal(k,'bunny',bx,1510,1.05,{
     t,lift:hop,mood:'joy',up:i===4?.9:.7,
     squash:i===4?0:cos(t*10)*.035,rot:sin(t*5)*.06
   });
   if(i===2)burst(k,760,1100,Math.min(.99,u*1.5),k.YELLOW,12,250);
 }

 let cx=335,cy=1530,rot=0;
 if(i===0){
   cx=335+sin(u*PI*2)*40;
   rot=sin(t*5)*.035;
 }else if(i===3){
   cx=335+sin(t*3)*35;
   cy-=Math.abs(sin(t*5))*70;
   rot=sin(t*5)*.1;
 }
 vehicle(k,'car',cx,cy,1.05,{
   t,moving:i===4?0:1,mood:i>=2?'joy':'happy',rot
 });

 if(i===1){
   const n=Math.min(3,1+Math.floor(u*3));
   for(let j=0;j<n;j++){
     k.group(200+j*165,880,Math.max(.01,j===n-1?pop((u*3%1)*3):1),0,()=>{
       k.circle(0,0,65,colors[j],k.INK,5);
       k.text(String(j+1),0,3,75,k.INK,110);
     });
   }
 }
 if(i===3)k.confetti(t,30);
 if(i===4){
   for(let j=0;j<3;j++)k.heart(250+j*280,950-sin(t*2+j)*30,.55,'#ff8fa8');
 }
 for(let j=0;j<3;j++){
   butterfly(k,150+j*350+sin(t*1.2+j)*70,1050+cos(t+j*2)*80,.9,t+j,colors[j]);
 }
 k.badge(k.tr('LITTLE WHEELS','गोल-गोल पहिये'),540,540,k.YELLOW,46);
};
