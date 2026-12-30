function phone(k,x,y,s,faceDown,ring,t){
  const bob=ring?Math.sin(t*18)*8:0;
  k.group(x,y+bob,s,faceDown?.18:-.08,()=>{
    k.rect(-78,-142,156,284,26,'#1b2444');
    if(faceDown){
      k.circle(0,-108,10,'#3c4a72',null);
      k.rect(-28,96,56,10,5,'#3c4a72',null);
    }else{
      k.rect(-62,-122,124,228,16,ring?'#8fd4ff':'#e7f4ff',null);
      k.circle(0,-92,16,ring?'#ef6b59':'#6ce5ce',null);
      k.text(k.tr('UNKNOWN','अनजान'),0,-28,26,k.INK,110);
      k.rect(-34,62,68,16,8,'#8aa0b8',null);
    }
  });
}

function ticket(k,x,y,s,label){
  k.group(x,y,s,-.12,()=>{
    k.rect(-78,-42,156,84,8,'#ffe7a8');
    k.circle(-78,0,10,'#24304f',null);
    k.circle(78,0,10,'#24304f',null);
    k.text(label,0,2,22,k.INK,130);
  });
}

function cup(k,x,y,s){
  k.group(x,y,s,0,()=>{
    k.ellipse(34,6,16,20,null,k.INK,8);
    k.path('M-30 -22 L30 -22 L24 30 Q0 40 -24 30Z','#c9844a');
    k.ellipse(0,-22,30,10,'#a86a3c',k.INK,4);
  });
}

function home(k){
  k.bg('#24304f','#3d4d73');
  k.rect(70,500,280,340,18,'#1b2744');
  k.rect(92,522,236,296,10,'#8eb7d8',null);
  k.line([210,522,210,818],'#1b2744',10);
  k.line([92,670,328,670],'#1b2744',10);
  k.rect(-20,1320,1120,700,0,'#4a3d55',null);
  k.rect(620,1180,280,28,8,'#6b4638');
}

function station(k,bus,t){
  k.bg('#1c2748','#3a4d78');
  k.circle(860,430,70,'#f2e2a2',null);
  k.rect(-20,980,1120,90,0,'#2a3358',null);
  k.rect(-20,1288,1120,700,0,'#4b4560',null);
  k.line([0,1288,1080,1288],'#f0d27a',10);
  k.rect(40,860,220,120,8,'#314066');
  k.text(k.tr('9:40','९:४०'),150,922,36,k.CREAM,180);
  if(bus){
    const x=k.lerp(980,700,k.smooth(Math.min(1,t)));
    k.rect(x-250,820,500,300,30,'#ef8b45');
    k.rect(x-214,858,170,110,12,'#d7ecff',k.INK,5);
    k.rect(x+20,858,170,110,12,'#d7ecff',k.INK,5);
    k.circle(x-140,1120,32,k.INK,null);
    k.circle(x+140,1120,32,k.INK,null);
  }
}

function stall(k){
  k.bg('#3a2a45','#c9845a');
  k.rect(80,720,920,220,16,'#6b4638');
  k.rect(120,940,840,28,8,'#8a5a40');
  k.rect(-20,1320,1120,700,0,'#5a4638',null);
  k.rect(160,1188,760,26,8,'#7a5340');
}

module.exports=function(k,i,u,t,level){
  const {smooth,lerp}=k;
  const talk=name=>k.timeline.scenes[i].speaker===name?level:0;
  const local=k.timeline.scenes[i]?t-k.timeline.scenes[i].start:t;

  if(i<=1){
    home(k);
    phone(k,760,820,1.35,i===0&&u>.18,true,t);
    if(i===1)ticket(k,760,1080,1.15,k.tr('9:40','९:४०'));
    k.person(340,1560,1.14,'kabir',{
      t,casual:true,mood:i===0?'shock':'sad',talk:talk('arjun'),
      look:.7,pose:i===0?'hold':'down'
    });
    if(i===0)k.badge(k.tr('UNKNOWN','अनजान'),540,560,k.YELLOW,46);
  }else if(i===2||i>=6){
    stall(k);
    if(i!==7){
      ticket(k,620,860,1.2,k.tr('MA','माँ'));
      cup(k,620,788,1.15);
    }
    if(i===2){
      k.person(lerp(180,360,smooth(u)),1560,1.12,'kabir',{
        t,casual:true,mood:'happy',talk:0,look:.5,pose:'hold'
      });
    }
    if(i>=6){
      k.person(320,1560,1.12,'kabir',{
        t,casual:true,mood:'joy',talk:talk('arjun'),
        look:.7,pose:i===6?'reach':'down'
      });
      k.person(800,1560,1.18,'woman',{
        t,mood:'joy',talk:talk('nani'),look:-.7,
        pose:i===6?'wave':'hold'
      });
      if(i===6)phone(k,540,700,.85,false,false,t);
      if(i===7){
        phone(k,360,860,.7,false,false,t);
        ticket(k,560,860,1.05,k.tr('MA','माँ'));
        ticket(k,760,860,1.05,k.tr('9:40','९:४०'));
      }
    }
    if(i===2)k.badge(k.tr('UNDER THE CUP','कप के नीचे'),540,560,k.MINT,42);
    if(i===7)k.badge(k.tr('FACE UP','सीधा फ़ोन'),540,560,k.MINT,44);
  }else{
    station(k,i===4,i===4?u:0);
    if(i!==4)phone(k,820,860,1.15,i===5,true,t);
    k.person(i===3?300:280,1560,1.14,'kabir',{
      t,casual:true,
      mood:i===3?'sad':i===4?'shock':'sad',
      talk:talk('arjun'),look:.4,
      pose:i===3||i===5?'hold':'down'
    });
    if(i===4)k.badge(k.tr('LAST BUS','आखिरी बस'),540,560,k.YELLOW,46);
  }
};
