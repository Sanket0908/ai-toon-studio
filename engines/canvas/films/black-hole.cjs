module.exports = function draw(k, i, u, t, a) {
  const {sin,cos,PI,lerp,smooth,pop,clamp}=k;
  const c=k.c;

  function cockpit(alarm=false) {
    k.bg('#39345f','#211d40');
    k.rect(65,520,950,850,150,'#77708f');
    c.save();c.beginPath();c.roundRect(105,560,870,755,115);c.clip();
    k.space(t,'#17143f','#38265f');
    k.blackhole(540,900,190+u*55,t);
    c.restore();
    k.rect(105,560,870,755,115,null,k.INK,12);
    k.line([540,525,540,565],'#aaa2bb',20);
    for(const x of [35,1045]) {
      k.rect(x-65,650,130,800,25,'#51496f');
      for(let j=0;j<6;j++)k.circle(x+(x<500?25:-25),740+j*100,12,alarm?(sin(t*12)>0?'#ff655e':'#8f354e'):k.MINT,null);
    }
    k.rect(-20,1390,1120,550,50,'#5c527c');
    k.rect(-20,1370,1120,65,20,'#9185a8');
    for(let j=0;j<9;j++){
      k.rect(65+j*110,1470,75,45,10,j%3===0?'#ffcf59':j%3===1?'#6ce5ce':'#ed7c79',k.INK,4);
    }
    if(alarm){
      c.fillStyle=`rgba(255,50,70,${.10+.10*(.5+.5*sin(t*10))})`;
      c.fillRect(0,0,1080,1920);
    }
  }

  switch(i){
    case 0: {
      k.space(t);
      k.blackhole(570,900,300+12*sin(t),t);
      const shake=sin(t*25)*5;
      k.ship(390+u*100+shake,1330-u*70,.85,.65+sin(t*2)*.08,t,.7,'shock');
      k.drawing(850,1390+sin(t*2)*15,.65,.2+sin(t)*.08);
      k.badge(k.tr('FICTION BASED ON REAL SCIENCE','असली विज्ञान पर आधारित काल्पनिक कहानी'),540,535,k.CREAM,30);
      break;
    }
    case 1: {
      k.earthScene(t);
      k.ship(850,1050,1.05,0,t,0);
      k.rect(975,760,35,620,5,'#6d6685');
      for(let y=800;y<1360;y+=100)k.line([900,y,1060,y+80],'#6d6685',12);
      const x=lerp(710,610,smooth(u*2));
      k.person(350,1450,1.05,'kabir',{mood:'happy',pose:'reach',look:1});
      k.person(x,1450,.72,'meera',{mood:'joy',pose:'reachLeft',walk:u<.5?1:0,look:-1});
      const hand=smooth((u-.3)/.45);
      k.drawing(lerp(480,390,hand),lerp(1280,1210,hand),.65,-.1+hand*.2);
      if(u>.65)k.heart(490,760-30*sin(u*PI),.8*pop((u-.65)*4));
      break;
    }
    case 2: {
      k.space(t,'#120f30','#3b245c');
      k.blackhole(540,1000,290,t);
      c.save();c.setLineDash([22,18]);c.lineDashOffset=-t*35;
      k.circle(540,1000,345,null,k.YELLOW,5);c.restore();
      for(let j=0;j<5;j++){
        const v=(t*.35+j/5)%1;
        const ang=-PI*.9+j*.65;
        const r=lerp(490,260,v);
        k.sparkle(540+cos(ang)*r,1000+sin(ang)*r,13*(1-v)+3,k.MINT);
      }
      k.ship(170+u*90,1430-u*100,.43,.8,t,.6);
      k.badge(k.tr('EVENT HORIZON','इवेंट होराइज़न'),540,570,k.YELLOW,48);
      k.badge(k.tr('NO ESCAPE BEYOND THIS BOUNDARY','इस सीमा के पार से वापसी नहीं'),540,1530,k.CREAM,34);
      break;
    }
    case 3: {
      c.save();c.translate(sin(t*35)*6,cos(t*29)*4);
      cockpit(true);
      k.person(540,1530,1.12,'kabir',{mood:'shock',pose:sin(t*8)>0?'up':'shock',sweat:true});
      k.drawing(840,1170+sin(t*3)*25,.65,.35+sin(t*2)*.2);
      k.badge(k.tr('ENGINE FAILURE!','इंजन बंद!'),540,550,'#ff8b7d',48);
      c.restore();
      break;
    }
    case 4: {
      k.diagram(t,'#303065','#171638');
      k.rect(65,550,950,465,45,'#443b79',k.INK,7);
      k.rect(65,1060,950,465,45,'#245b78',k.INK,7);
      k.blackhole(300,785,105,t*.3);
      k.clock(735,780,145,u*.65);
      k.text(k.tr('NEAR THE BLACK HOLE','ब्लैक होल के पास'),540,965,36,k.YELLOW,850);
      k.planet(300,1280,125,'earth',t*5);
      k.clock(735,1280,145,u*35,k.CREAM);
      k.text(k.tr('ON EARTH','धरती पर'),540,1475,36,k.MINT,850);
      break;
    }
    case 5: {
      k.space(t,'#182451','#49316f');
      k.blackhole(250-u*100,1390+u*100,230-u*100,t);
      for(let j=0;j<22;j++){
        const x=(j*197)%1080;
        const y=((j*311+t*1100)%1920);
        k.line([x,y,x-35,y+100],'#ffffff55',4);
      }
      const v=smooth(u);
      k.ship(lerp(340,650,v),lerp(1260,850,v),1.0,.48,t,1.5,'happy');
      if(u<.35){
        k.group(540,550,pop(u*8),0,()=>k.badge(k.tr('ENGINES ON!','इंजन चालू!'),0,0,k.MINT,48));
      }else k.badge(k.tr('ESCAPED!','बच निकला!'),540,550,k.MINT,48);
      break;
    }
    case 6: {
      k.earthScene(t,true);
      const land=smooth(u*2.5);
      k.ship(790,lerp(850,1160,land),.85,0,t,1-land);
      k.person(330,1460,1.02,'kabir',{mood:'shock',pose:'down',look:sin(t*1.5)});
      k.badge(k.tr('50 YEARS LATER','50 साल बाद'),540,550,k.YELLOW,55);
      if(u>.3)k.text('?',330,790+sin(t*4)*10,130,k.CREAM,200,k.INK,12);
      break;
    }
    case 7: {
      k.earthScene(t,true,true);
      const meet=smooth(u*1.8);
      if(u<.58){
        k.person(310,1450,1.02,'kabir',{mood:u>.3?'sad':'shock',pose:'reach',look:1,tear:u>.4});
        k.person(lerp(850,735,meet),1450,.96,'old',{mood:'happy',pose:'reachLeft',walk:u<.5?.6:0,look:-1,tear:u>.4});
        k.drawing(455,1190,.48,-.12,false);
        k.drawing(625,1190,.48,.12,true);
      }else{
        const close=smooth((u-.58)*5);
        k.person(lerp(310,425,close),1450,1.02,'kabir',{mood:'joy',pose:'reach',tilt:.10,tear:true});
        k.person(lerp(735,650,close),1450,.96,'old',{mood:'joy',pose:'reachLeft',tilt:-.10,tear:true});
        for(let j=0;j<5;j++){
          const v=((u-.58)*1.8+j*.19)%1;
          k.heart(250+j*145,850-v*230,.45+.15*(j%2),j%2?'#ffcf70':'#ff8fa5');
        }
      }
      break;
    }
    case 8: {
      k.earthScene(t,true,true);
      k.person(260,1430,.91,'kabir',{mood:'joy',pose:'reach'});
      k.person(815,1430,.88,'old',{mood:'joy',pose:'reachLeft'});
      k.person(540,1450-Math.abs(sin(t*3))*12,.65,'child',{mood:'joy',pose:'up'});
      k.drawing(540,1125,.85,sin(t*2)*.04,false,3);
      k.planet(540,700,100,'earth',t);
      for(let j=0;j<8;j++)k.sparkle(120+j*120,600+(j%3)*100,10+8*sin(t*3+j)**2,k.CREAM);
      k.badge(k.tr('REAL SCIENCE: TIME CAN RUN DIFFERENTLY','असली विज्ञान: समय अलग गति से चल सकता है'),540,535,k.CREAM,30);
      break;
    }
  }
};
