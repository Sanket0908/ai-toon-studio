function cup(k,x,y,s,full,steam,t){
 k.group(x,y,s,0,()=>{
   k.ellipse(42,8,22,26,null,k.INK,10);
   k.ellipse(42,8,22,26,null,'#fff3d8',5);
   k.path('M-38 -30 L38 -30 L30 42 Q0 54 -30 42Z',full?'#c9844a':'#d7c2a4');
   k.ellipse(0,-30,38,12,full?'#a86a3c':'#efe4d2',k.INK,4);
   if(steam&&full){
     for(let j=0;j<2;j++){
       const yy=-48-((t*26+j*16)%32);
       k.path(`M${-10+j*20} ${yy} q-10 -12 0 -24`,null,'#ffffffaa',4);
     }
   }
 });
}

function room(k,warm){
 k.bg(warm?'#6b4a62':'#24304f',warm?'#e7b089':'#3d4d73');
 k.rect(70,520,280,360,18,'#1b2744');
 k.rect(92,542,236,316,10,warm?'#f0c27a':'#8eb7d8',null);
 k.line([210,542,210,858],'#1b2744',10);
 k.line([92,700,328,700],'#1b2744',10);
 k.rect(760,620,220,420,8,'#3a2d45');
 k.circle(870,830,12,'#f2d27a',k.INK,3);
 k.rect(-20,1280,1120,700,0,warm?'#8a5a45':'#4a3d55',null);
 k.rect(180,1180,720,28,8,'#6b4638');
 k.rect(210,1208,40,220,6,'#5a3a30');
 k.rect(830,1208,40,220,6,'#5a3a30');
}

module.exports=function(k,i,u,t,level){
 const {smooth,lerp}=k;
 const warm=i>=6;
 room(k,warm);
 const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
 const secondFull=i<2||i>=6;
 const secondSteam=i===0||i>=6;

 let ax=280, mood=i===1||i===3?'sad':i>=6?'joy':'happy';
 if(i===4)ax=lerp(280,620,smooth(u));
 k.person(ax,1580,1.12,'kabir',{
   t,casual:true,mood,talk:talk('arjun'),
   look:i===4?1:.4,
   pose:i===0||i===6?'hold':'down'
 });

 if(i>=5){
   const px=i===5?lerp(1020,800,smooth(u)):800;
   k.person(px,1580,1.08,'papa',{
     t,casual:true,mood:i>=6?'joy':'happy',talk:talk('papa'),
     look:-.7,pose:i===6?'reachLeft':'down'
   });
 }
 cup(k,540,1000,1.45,true,true,t);
 cup(k,730,1000,1.45,secondFull,secondSteam,t);
 if(i===4)k.badge(k.tr('KNOCK KNOCK','खट खट'),540,560,k.YELLOW,46);
 if(i===0)k.badge(k.tr('TWO CUPS','दो कप'),540,560,k.MINT,48);
};
