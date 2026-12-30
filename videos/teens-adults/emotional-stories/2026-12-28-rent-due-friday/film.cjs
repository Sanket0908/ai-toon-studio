function room(k,lit){
 k.bg(lit?'#5d4d78':'#2a314f',lit?'#e2b07a':'#4c5878');
 k.rect(80,500,300,280,16,'#1d2744');
 k.rect(100,520,260,240,8,lit?'#f3c57a':'#7ea0c4',null);
 k.rect(700,560,280,520,10,'#3b3048');
 k.circle(730,820,14,'#f0d27a',k.INK,3);
 k.rect(-20,1320,1120,700,0,lit?'#8d624c':'#53465c',null);
 k.rect(160,1240,420,24,6,'#6a4638');
}

function notes(k,x,y,count){
 for(let j=0;j<count;j++){
   k.rect(x+j*18,y-j*8,120,62,6,'#d7efb0',k.INK,4);
   k.circle(x+60+j*18,y+31-j*8,14,'#8fbf62',null);
 }
}

function envelope(k,x,y,open){
 k.rect(x-90,y-55,180,110,8,'#f4e2b8');
 if(open)k.path(`M${x-90} ${y-55} L${x} ${y-5} L${x+90} ${y-55}`,null,k.INK,5);
 else k.path(`M${x-90} ${y-55} L${x} ${y+10} L${x+90} ${y-55}`,null,k.INK,5);
}

function bulb(k,x,y,on,t){
 k.line([x,y-80,x,y-20],k.INK,6);
 k.circle(x,y,28,on?'#ffe38a':'#c9c3b4',k.INK,4);
 if(on)k.circle(x,y,52,k.radial(x,y,52,'#ffe38a66','#ffe38a00'),null);
}

module.exports=function(k,i,u,t,level){
 const {smooth,lerp}=k;
 room(k,i>=5);
 const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
 bulb(k,540,430,i>=7,t);

 if(i<=1)notes(k,620,1120,3);
 if(i===2)envelope(k,lerp(900,680,smooth(u)),1180,0);
 if(i===3||i===4){
   envelope(k,700,1120,1);
   notes(k,700,1040,2);
 }
 if(i>=3&&i<=6){
   k.rect(560,860,320,80,10,'#fff8e7');
   k.text(k.tr('This is my turn.','अब मेरी बारी है।'),720,900,30,k.INK,290);
 }

 k.person(i===2?420:320,1580,1.12,'kabir',{
   t,casual:true,
   mood:i<=1?'sad':i===3?'shock':i>=5?'joy':'happy',
   talk:talk('arjun'),
   pose:i===3?'hold':i===5?'reach':'down',
   look:i>=4?.6:-.2
 });

 if(i>=4){
   k.person(i===4?lerp(1000,780,smooth(u)):780,1580,1.08,'papa',{
     t,casual:true,mood:i>=6?'joy':'happy',talk:talk('papa'),look:-.7,pose:talk('papa')>.1?'reachLeft':'down'
   });
 }
 if(i===0)k.badge(k.tr('FRIDAY','शुक्रवार'),540,560,k.YELLOW,48);
 if(i===7)k.badge(k.tr('PAID','भर गया'),540,560,k.MINT,48);
};
