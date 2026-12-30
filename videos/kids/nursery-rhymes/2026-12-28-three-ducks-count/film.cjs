function pond(k,t){
 k.bg('#8fd8f4','#ffe9b5');
 k.circle(860,230,74,'#fff2a8',null);
 k.cloud(200,280,.65);
 k.rect(-20,980,1120,980,0,'#6fbf62',null);
 k.ellipse(540,1280,500,300,'#3aa7c9');
 k.ellipse(540,1280,430,240,'#4eb7d4',null);
 for(let j=0;j<5;j++){
   const x=180+j*170,y=1240+Math.sin(t*2+j)*8;
   k.ellipse(x,y,70,28,'#4faf62');
 }
 k.rect(860,860,28,420,8,'#6a9a45');
 k.ellipse(874,860,46,70,'#7fbf55');
}

function duck(k,x,y,s,t,o={}){
 k.group(x,y+Math.sin(t*3+(o.phase||0))*8,s,0,()=>{
   k.ellipse(0,10,78,22,'#2d6f8a55',null);
   k.ellipse(0,-20,78,52,o.color||'#ffd24a');
   k.circle(48,-48,36,o.color||'#ffd24a');
   k.path('M78 -48 L118 -40 L78 -28Z','#f08a3a');
   k.circle(58,-56,6,k.INK,null);
   k.circle(60,-58,2,'#fff',null);
   if(o.happy)k.path('M40 -36 Q52 -24 66 -36',null,k.INK,4);
   k.ellipse(-20,-8,28,16,'#ffe9a0',null);
 });
}

module.exports=function(k,i,u,t,level){
 const {sin,PI,smooth,lerp}=k;
 pond(k,t);
 const count=i===0||i===6?1:i===1?2:i>=3&&i!==4?3:i===4?2:2;
 const positions=[[280,1320],[540,1360],[800,1310]];
 for(let d=0;d<3;d++){
   let show=d<count;
   if(i===2&&d===2)show=u>.45;
   if(i===4&&d===2)show=false;
   if(i===5&&d===2)show=u>.25;
   if(!show)continue;
   const jump=i===0&&d===0?Math.abs(sin(u*PI))*80:0;
   duck(k,positions[d][0],positions[d][1]-jump,1.45,t,{phase:d,happy:i>=3});
 }
 if(i===2&&u<=.45){
   k.ellipse(900,1280,40,18,'#ffd24a');
 }
 if(i===4){
   k.ellipse(760,1290,90,34,'#4faf62');
   k.group(760,1260,1+.05*sin(t*10),0,()=>k.star(0,0,54,k.YELLOW,0,k.INK));
 }
 if(i===1||i===3){
   const n=i===1?2:3;
   k.badge(String(n),540,620,k.YELLOW,72);
 }
 if(i===6)k.badge(k.tr('AGAIN?','फिर से?'),540,620,k.MINT,52);
 if(i===0)k.badge(k.tr('SPLASH!','छपाक!'),540,620,k.MINT,50);
};
