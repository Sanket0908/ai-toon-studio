module.exports = function draw(k,i,u,t,a) {
  const {sin,cos,PI,lerp,smooth,pop,clamp}=k;
  const c=k.c;

  function surface(hot=false) {
    k.bg(hot?'#e96e45':'#f2b65e',hot?'#ffcf70':'#ffe4a0');
    for(let j=0;j<5;j++)k.cloud(((j*310-t*18+1600)%1500)-200,600+j%2*160,1.1,'#fff0bd88');
    k.path('M-30 1160 L160 850 L280 850 L490 1190 L700 780 L790 780 L1110 1170 L1110 1500 L-30 1500Z',hot?'#b94e43':'#d98b50',k.INK,7);
    k.path('M160 850 Q220 760 180 710 M280 850 Q330 740 290 680',null,'#ffe0a080',25);
    k.path('M-30 1300 Q250 1190 540 1300 T1110 1260 L1110 1920 L-30 1920Z',hot?'#d97843':'#edaa5b',k.INK,7);
    for(let j=0;j<12;j++){
      const x=(j*193+40)%1080,y=1480+(j*83)%400;
      k.ellipse(x,y,45+j%3*25,15+j%3*7,hot?'#bd603d':'#d9914c',null);
    }
    k.poly([50,1390,100,1300,170,1320,200,1410],'#a85d43');
    k.poly([900,1370,950,1280,1020,1310,1050,1390],'#a85d43');
  }

  function calendar(x,y,value,s=1) {
    k.group(x,y,s,sin(t*2)*.025,()=>{
      k.rect(-130,-125,260,260,25,k.CREAM);
      k.rect(-130,-125,260,75,20,'#ef7966');
      k.text(k.tr('EARTH DAYS','धरती के दिन'),0,-88,29,k.CREAM,225);
      k.text(String(value),0,35,112,k.INK,225);
      for(const xx of [-70,70])k.rect(xx-9,-145,18,45,8,'#51466d',k.INK,4);
    });
  }

  switch(i){
    case 0:{
      k.space(t,'#392454','#a34e59');
      k.planet(650,900,300,'venus',t,.25);
      k.arrow(650,900,365,-2.7,-.5,k.YELLOW,12);
      k.person(290,1450,.95,'kabir',{mood:'shock',pose:'hold',look:1});
      k.cake(290,1300,.46,t);
      k.badge(k.tr('VENUS','शुक्र ग्रह'),760,1390,k.YELLOW,58);
      break;
    }
    case 1:{
      k.space(t,'#30204f','#8d4656');
      k.planet(720,850,270+u*50,'venus',t,.3);
      k.ship(lerp(240,440,smooth(u)),lerp(1320,1080,smooth(u)),.85,.65,t,1,'happy');
      k.group(790,1370,1,sin(t*2)*.08,()=>k.cake(0,0,.8,t));
      k.badge(k.tr('A BIRTHDAY TRIP','जन्मदिन की यात्रा'),540,550,k.CREAM,43);
      break;
    }
    case 2:{
      k.diagram(t,'#164d69','#132b50');
      k.ellipse(540,1000,370,300,null,'#ffffff55',5);
      k.planet(540,1000,125,'sun',t);
      const angle=-PI/2+smooth(u)*PI*2;
      const x=540+cos(angle)*370,y=1000+sin(angle)*300;
      k.planet(x,y,78,'venus',t,.3);
      k.badge(k.tr('ONE ORBIT = ONE YEAR','सूरज का एक चक्कर = एक साल'),540,550,k.MINT,42);
      calendar(540,1450,Math.round(225*smooth(u)),.85);
      break;
    }
    case 3:{
      k.diagram(t,'#59406f','#292342');
      k.planet(540,900,255,'venus',0);
      c.save();c.setLineDash([15,15]);k.line([540,590,540,1210],'#fff8e799',5);c.restore();
      const angle=smooth(u)*PI*2;
      const px=540+sin(angle)*220;
      const visible=cos(angle);
      if(visible>-.2){
        k.circle(px,900,23,k.CREAM,k.INK,5);
        k.line([px,900,px,790],k.INK,7);
        k.poly([px,790,px+65,810,px,835],'#ef7966',k.INK,4);
      }
      k.badge(k.tr('ONE ROTATION ON ITS AXIS','अपनी धुरी पर एक चक्कर'),540,550,k.YELLOW,42);
      calendar(750,1370,Math.round(243*smooth(u)),.9);
      k.person(280,1510,.65,'kabir',{mood:'sad',pose:'down',look:1});
      for(let j=0;j<3;j++){
        const v=(t*.6+j/3)%1;
        k.group(900+v*150,1150-v*300,.22,v*2,()=>k.rect(-80,-80,160,160,10,k.CREAM));
      }
      break;
    }
    case 4:{
      k.diagram(t,'#194b65','#282447');
      k.planet(285,970,190,'earth',t,1);
      k.planet(795,970,190,'venus',t,-1);
      k.arrow(285,970,235,-.55,-2.6,k.MINT,13);
      k.arrow(795,970,235,-2.6,-.55,k.YELLOW,13);
      k.text(k.tr('EARTH','धरती'),285,1280,58,k.MINT,400);
      k.text(k.tr('VENUS','शुक्र'),795,1280,58,k.YELLOW,400);
      k.badge(k.tr('OPPOSITE DIRECTIONS','उल्टी दिशा में घूमना'),540,550,k.CREAM,43);
      if(u>.4){
        k.group(540,1460,pop((u-.4)*5),0,()=>{
          k.badge(k.tr('SUNRISE IN THE WEST','पश्चिम में सूर्योदय'),0,0,k.YELLOW,40);
        });
      }
      break;
    }
    case 5:{
      surface(true);
      k.person(340+sin(t*30)*3,1450,1.0,'kabir',{mood:'shock',pose:'hold',sweat:true});
      k.cake(340,1290,.48,t,smooth(u));
      k.rect(735,650,150,650,75,k.CREAM);
      k.circle(810,1320,112,k.CREAM);
      const h=lerp(180,540,smooth(u*1.7));
      k.rect(780,1300-h,60,h+30,30,'#ef5545',null);
      k.circle(810,1320,80,'#ef5545',null);
      for(let j=0;j<7;j++)k.line([885,720+j*80,925,720+j*80],k.INK,7);
      k.badge(k.tr('465°C','465°C'),540,550,'#ffda59',64);
      for(let j=0;j<6;j++){
        const x=100+j*175,y=1550-((t*100+j*70)%300);
        c.save();c.globalAlpha=.35;
        k.path(`M${x} ${y} q-20 -30 0 -60 q20 -30 0 -60`,null,'#fff4cf',6);
        c.restore();
      }
      break;
    }
    case 6:{
      k.space(t,'#292451','#49336e');
      k.planet(180,1390,240,'venus',t);
      k.planet(850,760,155,'earth',t);
      const v=smooth(u);
      k.ship(lerp(350,650,v),lerp(1200,900,v),.8,.65,t,1.6,'shock');
      for(let j=0;j<12;j++){
        const x=(j*137+t*200)%1200,y=(j*293+t*500)%1600+200;
        k.line([x,y,x-25,y+40],'#ffffff44',4);
      }
      k.badge(k.tr('BACK TO EARTH!','वापस धरती पर!'),540,550,k.MINT,48);
      break;
    }
    case 7:{
      k.bg('#f2c99c','#e9ad83');
      for(let x=0;x<1080;x+=120)k.line([x,0,x,1400],'#ffffff20',35);
      k.rect(100,590,330,390,25,'#fff4d9');
      k.rect(122,612,286,346,12,'#65bfe0',k.INK,5);
      k.line([265,612,265,958],k.CREAM,12);
      k.line([122,785,408,785],k.CREAM,12);
      k.circle(340,700,40,k.YELLOW,null);
      k.rect(650,650,280,220,12,'#fff4d9');
      k.planet(790,760,75,'venus',t);
      k.rect(-20,1400,1120,550,0,'#b77d64');
      k.rect(100,1000,880,400,70,'#527f9d');
      k.rect(145,1190,790,220,40,'#6b9db5');
      k.person(350,1390,.88,'kabir',{casual:true,mood:'joy',pose:'down',talk:u>.48?a:0});
      k.person(750,1400,.68,'meera',{mood:'joy',pose:'wave'});
      k.rect(65,1130,125,320,45,'#416b89');
      k.rect(890,1130,125,320,45,'#416b89');
      k.rect(180,1370,720,100,30,'#416b89');
      k.rect(440,1370,230,30,10,'#9b604e');
      k.rect(535,1400,40,130,8,'#9b604e');
      k.cake(550,1365,.72,t);
      k.ellipse(540,1510,440,65,'#d69b77',null);
      k.confetti(t,30);
      k.badge(k.tr('HOME IS SWEETER','घर ही सबसे अच्छा'),540,550,k.YELLOW,46);
      break;
    }
  }
};
