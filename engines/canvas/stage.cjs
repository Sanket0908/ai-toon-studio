// Reusable scenes described entirely by an episode's script.json.
const fs=require('fs');
const path=require('path');
const {createCanvas,createKit}=require('./kit.cjs');
const {animal:drawnAnimal}=require('./enhanced-art.cjs');

const ROOT=path.resolve(__dirname,'../..');
const CONFIG=JSON.parse(fs.readFileSync(path.join(ROOT,'config','cartoon.json'),'utf8'));

function localized(value,lang){
  if(value==null)return '';
  if(typeof value==='object')return value[lang]||value.en||'';
  return String(value);
}

function validate(script,languages=script.languages||['en']){
  const errors=[];
  const check=(value,list,where)=>{
    if(!list.includes(value))errors.push(`${where}: unknown value ${JSON.stringify(value)}. Choose from ${list.filter(Boolean).join(', ')}`);
  };
  if(!Array.isArray(script.shots)||!script.shots.length)errors.push('Script needs at least one shot.');
  if(script.aspect&&!['9:16','16:9'].includes(script.aspect))errors.push('aspect must be 9:16 or 16:9');
  for(const lang of languages)if(!['en','hi'].includes(lang))errors.push(`Unsupported language: ${lang}`);
  (script.shots||[]).forEach((s,i)=>{
    const at=`Shot ${i+1}`;
    for(const lang of languages){
      if(typeof s.narration?.[lang]!=='string'||!s.narration[lang].trim())errors.push(`${at}: missing ${lang} narration`);
    }
    if(s.speaker&&s.speaker!=='narrator'&&!CONFIG.characters[s.speaker])errors.push(`${at}: unknown speaker ${s.speaker}`);
    if(script.film!=='story')return;
    check(s.mood||'wonder',CONFIG.music,`${at} mood`);
    check(s.effect||'',CONFIG.effects,`${at} effect`);
    const st=s.stage;
    if(!st||typeof st!=='object'){errors.push(`${at}: missing stage`);return;}
    check(st.background,CONFIG.backgrounds,`${at} background`);
    if(st.actors&&!Array.isArray(st.actors)){errors.push(`${at}: actors must be an array`);return;}
    if(st.props&&!Array.isArray(st.props)){errors.push(`${at}: props must be an array`);return;}
    if((st.actors||[]).length>3)errors.push(`${at}: use at most 3 actors`);
    if((st.props||[]).length>3)errors.push(`${at}: use at most 3 props`);
    for(const a of st.actors||[]){
      check(a.character,Object.keys(CONFIG.characters),`${at} character`);
      check(a.action||'idle',CONFIG.actions,`${at} action`);
      check(a.emotion||'happy',CONFIG.emotions,`${at} emotion`);
    }
    for(const p of st.props||[]){
      check(p.type,CONFIG.props,`${at} prop`);
      if(p.position)check(p.position,CONFIG.positions,`${at} prop position`);
      if(p.scale!=null&&(!Number.isFinite(p.scale)||p.scale<.2||p.scale>2))errors.push(`${at}: prop scale must be between 0.2 and 2`);
    }
    check(st.fx||'none',CONFIG.visualEffects,`${at} fx`);
  });
  if(errors.length)throw Error(errors.join('\n'));
}

function tree(k,x,y,s,t,color='#4eae78'){
  k.group(x,y,s,0,()=>{
    k.rect(-28,-230,56,230,12,'#946447');
    const sway=Math.sin(t*1.4+x)*5;
    k.circle(-65+sway,-240,90,color);
    k.circle(65+sway,-245,95,color);
    k.circle(sway,-320,110,color);
    k.circle(-35+sway,-300,30,'#ffffff20',null);
  });
}

function background(k,name,t){
  const {sin,cos,PI}=Math;
  switch(name){
    case 'space':
      k.space(t);
      k.planet(900,650,65,'purple',t);
      break;
    case 'earth':k.earthScene(t);break;
    case 'future':k.earthScene(t,true);break;
    case 'sunset':k.earthScene(t,false,true);break;
    case 'diagram':k.diagram(t);break;
    case 'moon':
    case 'mars':{
      const mars=name==='mars';
      k.space(t,mars?'#542d50':'#171b45',mars?'#d77c59':'#454575');
      k.planet(830,700,105,'earth',t);
      k.path('M-50 1260 Q200 1120 450 1240 T1130 1190 L1130 1950 L-50 1950Z',mars?'#b95f43':'#aaa3bd');
      k.path('M-50 1390 Q300 1300 600 1380 T1130 1340 L1130 1950 L-50 1950Z',mars?'#d98555':'#c8c1d5');
      for(let i=0;i<9;i++)k.ellipse((i*239+70)%1100,1450+(i*113)%430,65+i%3*25,18,mars?'#b96b49':'#aaa3bd',null);
      break;
    }
    case 'forest':
      k.bg('#75cfe0','#dcf4c4');
      k.circle(820,620,110,'#fff4b5',null);
      for(let i=0;i<7;i++)tree(k,i*190-40,1300,.9+(i%2)*.25,t,i%2?'#6dbb91':'#5aa987');
      k.path('M-50 1320 Q300 1220 570 1320 T1130 1290 L1130 1950 L-50 1950Z','#78bf70');
      tree(k,30,1450,1.25,t,'#398f68');
      tree(k,1060,1470,1.15,t,'#398f68');
      for(let i=0;i<16;i++){
        const x=(i*173+30)%1080,y=1510+(i*97)%360;
        k.line([x,y,x,y-25],'#438e59',5);
        k.circle(x,y-28,9,i%2?'#fff1a6':'#ff9eaa',null);
      }
      break;
    case 'home':
      k.bg('#f0cba5','#e6b58e');
      for(let x=0;x<1080;x+=120)k.line([x,0,x,1370],'#ffffff25',40);
      k.rect(90,610,350,400,24,'#fff4d9');
      k.rect(115,635,300,350,12,'#72c6df');
      k.line([265,635,265,985],'#fff4d9',12);
      k.line([115,810,415,810],'#fff4d9',12);
      k.rect(650,700,320,25,8,'#946447');
      for(let i=0;i<5;i++)k.rect(675+i*43,610-(i%2)*20,32,90+(i%2)*20,4,['#e77d70','#6b9db5','#e7c15e'][i%3],k.INK,4);
      k.circle(920,665,35,'#70b58b');
      k.rect(0,1370,1080,550,0,'#b98262');
      k.ellipse(540,1530,440,100,'#d9a17e',null);
      break;
    case 'ocean':{
      k.bg('#38b6cf','#174d89');
      for(let i=0;i<5;i++)k.poly([i*260-100,0,i*260+30,0,i*260+230,1500,i*260-30,1500],'#ffffff12',null);
      k.path('M-50 1400 Q300 1320 550 1400 T1130 1370 L1130 1950 L-50 1950Z','#e8cf96');
      for(let i=0;i<8;i++){
        const x=i*155,sw=sin(t*1.5+i)*25;
        k.path(`M${x} 1450 Q${x-40+sw} 1300 ${x+sw} 1170`,null,'#3e9d83',22);
      }
      for(let i=0;i<7;i++){
        const x=((i*210+t*(25+i*3))%1300)-100,y=600+(i*127)%650;
        k.group(x,y,.6+(i%3)*.15,0,()=>{
          k.poly([-35,0,-70,-25,-70,25],'#ffbf69',k.INK,4);
          k.ellipse(0,0,45,27,i%2?'#ffbf69':'#ff8f91',k.INK,4);
          k.circle(22,-6,5,k.INK,null);
        });
      }
      break;
    }
    case 'snow':
      k.bg('#779bd0','#e0edf7');
      k.poly([-50,1300,220,760,520,1300],'#a4b8dc');
      k.poly([350,1300,760,690,1130,1300],'#91a8d0');
      k.poly([760,690,650,850,750,820,790,860,865,835],'#fff8ed',null);
      k.path('M-50 1330 Q300 1240 600 1330 T1130 1300 L1130 1950 L-50 1950Z','#f5f7ff');
      for(let i=0;i<35;i++)k.circle((i*173+sin(t+i)*20+1080)%1080,(i*127+t*55)%1920,4+i%3,'#ffffff',null);
      break;
    case 'night':
      k.space(t,'#171d46','#4b477e');
      k.circle(820,680,100,'#fff1b8',null);
      k.path('M-50 1300 Q250 1080 550 1280 T1130 1200 L1130 1950 L-50 1950Z','#354e70');
      k.path('M-50 1430 Q350 1300 700 1410 T1130 1370 L1130 1950 L-50 1950Z','#2d655f');
      break;
    default:throw Error(`Unknown background: ${name}`);
  }
}

function face(k,x,y,emotion,talk,t,spread=35){
  const blink=(t%3.6)<.12;
  for(const side of [-1,1]){
    const ex=x+side*spread;
    if(blink||emotion==='joy')k.path(`M${ex-13} ${y} Q${ex} ${y-16} ${ex+13} ${y}`,null,k.INK,6);
    else{
      k.ellipse(ex,y,emotion==='shock'?17:12,emotion==='shock'?23:18,k.INK,null);
      k.circle(ex-3,y-6,4,'#ffffff',null);
    }
  }
  if(talk>.12||emotion==='shock')k.ellipse(x,y+43,15,8+Math.max(talk,emotion==='shock'?.5:0)*17,k.INK,null);
  else if(emotion==='sad')k.path(`M${x-18} ${y+50} Q${x} ${y+32} ${x+18} ${y+50}`,null,k.INK,6);
  else k.path(`M${x-20} ${y+36} Q${x} ${y+58} ${x+20} ${y+36}`,null,k.INK,6);
}

function animal(k,type,emotion,talk,t,action){
  const wave=action==='wave'||action==='dance'?Math.sin(t*8)*25:0;
  const up=action==='jump'||action==='dance'||action==='wave';
  k.ellipse(0,0,110,18,'#160f303d',null);
  if(type==='robot'){
    k.line([0,-440,0,-490],k.INK,9);
    k.circle(0,-500,17,k.YELLOW);
    for(const side of [-1,1]){
      k.rect(side*48-27,-110,54,110,15,'#6c719d');
      k.line([side*90,-270,side*145,up?-350+wave:-170],k.INK,38);
      k.line([side*90,-270,side*145,up?-350+wave:-170],'#8c91ba',24);
    }
    k.rect(-100,-310,200,220,35,'#6c9fbd');
    k.rect(-55,-265,110,85,15,'#263d65');
    k.circle(-23,-222,12,k.MINT,null);k.circle(23,-222,12,k.YELLOW,null);
    k.rect(-130,-455,260,180,40,'#d8e5e8');
    k.rect(-105,-432,210,135,28,'#fff8e7',k.INK,5);
    face(k,0,-380,emotion,talk,t,43);
    return;
  }
  const cat=type==='cat';
  const color=cat?'#f2a653':'#f3e9df';
  if(cat){
    k.path(`M70 -80 Q190 -80 ${170+Math.sin(t*3)*20} -220`,null,k.INK,43);
    k.path(`M70 -80 Q190 -80 ${170+Math.sin(t*3)*20} -220`,null,color,28);
  }else{
    for(const side of [-1,1]){
      k.ellipse(side*48,-455,35,115,color,k.INK,7,side*.15);
      k.ellipse(side*48,-455,16,80,'#f2b2bb',null,0,side*.15);
    }
  }
  k.ellipse(0,-130,100,130,color);
  for(const side of [-1,1]){
    k.ellipse(side*55,-15,48,23,color);
    k.ellipse(side*112,up?-220+wave:-130,32,65,color,k.INK,7,side*(up?-.7:.4));
  }
  if(cat){
    k.rect(-78,-205,156,145,35,'#4c8dcc');
    k.path('M-110 -350 L-105 -455 L-35 -395Z',color);
    k.path('M110 -350 L105 -455 L35 -395Z',color);
  }
  k.ellipse(0,-310,125,108,color);
  if(cat){
    for(const x of [-35,0,35])k.line([x,-410,x*.8,-375],'#c97838',10);
    for(const side of [-1,1])for(const j of [-1,1])
      k.line([side*75,-285+j*12,side*155,-290+j*25],k.INK,4);
  }
  k.ellipse(0,-287,13,9,cat?'#8c5145':'#d98798',null);
  face(k,0,-325,emotion,talk,t,43);
}

function prop(k,type,x,y,s,t){
  const {sin,cos,PI}=Math;
  k.group(x,y,s,0,()=>{
    if(['earth','venus','sun','moon','purple'].includes(type)){k.planet(0,0,145,type,t);return;}
    switch(type){
      case 'mars':
        k.circle(0,0,145,k.radial(-45,-50,210,'#ffb17b','#df7048','#a84940'));
        for(const [a,b,r] of [[-45,-40,30],[50,10,42],[-25,75,22],[55,-75,18]])k.circle(a,b,r,'#a94d3b55',null);
        break;
      case 'saturn':
        k.group(0,0,1,-.3,()=>{
          k.ellipse(0,0,235,65,null,k.INK,42);
          k.ellipse(0,0,235,65,null,'#f4d79c',28);
          k.planet(0,0,130,'venus',t);
          k.c.save();k.c.beginPath();k.c.rect(-260,0,520,150);k.c.clip();
          k.ellipse(0,0,235,65,null,k.INK,42);
          k.ellipse(0,0,235,65,null,'#f4d79c',28);
          k.c.restore();
        });
        break;
      case 'blackhole':k.blackhole(0,0,105,t);break;
      case 'ship':k.ship(0,0,.7,.25+sin(t*2)*.05,t,1);break;
      case 'cake':k.cake(0,100,1,t);break;
      case 'clock':k.clock(0,0,135,t*2);break;
      case 'drawing':k.drawing(0,0,1.3,sin(t)*.06);break;
      case 'star':k.star(0,0,140,k.YELLOW,sin(t)*.15,k.INK);face(k,0,-5,'happy',0,t,30);break;
      case 'heart':k.heart(0,0,2.5+sin(t*4)*.12);break;
      case 'gift':
        k.rect(-120,-70,240,190,15,'#a77bdc');
        k.rect(-140,-115,280,65,12,'#c19aef');
        k.rect(-22,-115,44,235,0,k.YELLOW);
        k.ellipse(-48,-140,48,28,k.YELLOW,k.INK,6,-.3);
        k.ellipse(48,-140,48,28,k.YELLOW,k.INK,6,.3);
        break;
      case 'ball':
        k.circle(0,0,120,'#ef7966');
        k.path('M-115 -30 Q0 -80 115 -30 M-115 35 Q0 85 115 35',null,k.CREAM,22);
        k.circle(0,0,120,null,k.INK,7);
        break;
      case 'tree':tree(k,0,160,.7,t);break;
      case 'book':
        k.path('M0 -100 Q-90 -145 -170 -100 L-170 110 Q-80 75 0 120 Q80 75 170 110 L170 -100 Q90 -145 0 -100Z',k.CREAM);
        k.line([0,-100,0,120],k.INK,6);
        for(let j=0;j<3;j++){
          k.line([-135,-55+j*45,-35,-45+j*45],'#a89bb5',7);
          k.line([35,-45+j*45,135,-55+j*45],'#a89bb5',7);
        }
        break;
      case 'key':
        k.group(0,0,1,-.5+sin(t*2)*.1,()=>{
          k.line([-20,0,140,0,140,50],k.INK,48);
          k.line([-20,0,140,0,140,50],k.YELLOW,30);
          k.circle(-75,0,75,k.YELLOW);
          k.circle(-75,0,30,'#51466d');
        });
        break;
      case 'umbrella':
        k.path('M0 -100 L0 120 Q0 165 -45 145',null,k.INK,13);
        k.path('M-180 -10 Q-160 -160 0 -165 Q160 -160 180 -10 Q120 -45 60 -10 Q0 -45 -60 -10 Q-120 -45 -180 -10Z','#ef7966');
        break;
      case 'crystal':
        k.poly([0,-160,100,-50,65,130,-65,130,-100,-50],'#79dce0');
        k.poly([0,-160,30,-35,0,130,-30,-35],'#c4f5ef',null);
        k.line([-100,-50,0,-35,100,-50],'#3d9eaf',5);
        break;
      default:throw Error(`Unknown prop: ${type}`);
    }
  });
}

function visualEffects(k,fx,t,W,H){
  if(!fx||fx==='none')return;
  for(let i=0;i<28;i++){
    const x=(i*197.3+Math.sin(t+i)*25+W)%W;
    const down=(i*113.7+t*(fx==='rain'?650:90))%H;
    if(fx==='hearts'){if(i%3===0)k.heart(x,H-down,.35+(i%2)*.15);}
    else if(fx==='sparkles')k.sparkle(x,down,7+9*Math.abs(Math.sin(t*2+i)),k.YELLOW);
    else if(fx==='rain')k.line([x,down,x-12,down+38],'#c9ecffaa',4);
    else if(fx==='snow')k.circle(x,down,5+i%4,'#ffffffdd',null);
    else if(fx==='bubbles')k.circle(x,H-down,8+i%12,null,'#ffffff99',3);
  }
  if(fx==='confetti')k.confetti(t,35);
}

function createStage(script){
  return function draw(k,i,u,t,level){
    const shot=script.shots[i],st=shot.stage;
    const W=k.width||1080,H=k.height||1920;
    const wide=W>H;
    const {sin,smooth,pop,lerp}=k;
    if(wide){
      // Extend the scenery sideways at a uniform scale.
      // Draw unique sky objects only in the central panel.
      const c=k.c;
      const scale=H/1300;
      const pw=1080*scale;
      const left=(W-pw)/2;
      for(const n of [-2,-1,0,1,2]){
        c.save();
        c.translate(left+n*pw,0);
        c.beginPath();c.rect(0,0,pw+.5,H);c.clip();
        if(Math.abs(n)%2===1){c.translate(pw,0);c.scale(-1,1);}
        c.scale(scale,scale);
        c.translate(0,-400);
        if(n!==0){
          const circle=k.circle,planet=k.planet;
          k.circle=(x,y,r,...rest)=>{
            if(r>=90&&y<800&&['#fff4b5','#fff1b8','#fff0c4'].includes(rest[0]))return;
            return circle(x,y,r,...rest);
          };
          k.planet=()=>{};
          try{background(k,st.background,t);}
          finally{k.circle=circle;k.planet=planet;}
        }else background(k,st.background,t);
        c.restore();
      }
    }else background(k,st.background,t);

    const actors=st.actors||[],props=st.props||[];
    const ground=wide?990:1460;

    props.forEach((p,j)=>{
      let x,y,s;
      if(wide){
        const count=props.length;
        if(actors.length){
          x=W*.70+(j-(count-1)/2)*(count>1?260:0);
          y=560+(j%2)*80;
          s=count>1?.85:1.35;
          // Spread actors and props into separate halves.
          if(count===3){x=1220+j*270;s=.68;}
        }else{
          x=W*(j+1)/(count+1);y=610;s=1.55;
        }
      }else{
        x=W*(j+1)/(props.length+1);
        y=actors.length?790:1030;
        s=props.length===1?(actors.length?1.05:1.8):props.length===2?.95:.68;
      }
      if(p.position==='left')x=W*.22;
      if(p.position==='right')x=W*.78;
      if(p.position==='center')x=W*.5;
      if(p.position==='top')y=wide?390:760;
      if(p.position==='bottom')y=ground-130;
      s*=p.scale||1;
      const appear=i===0?1:Math.max(.01,pop(u*(shotDuration(k,i))/.35));
      prop(k,p.type,x,y+sin(t*2+j*1.7)*14,s*appear,t);
    });

    const layouts=actors.map((a,j)=>{
      const def=CONFIG.characters[a.character];
      const area=wide&&props.length?W*.60:W;
      let x=area*(j+1)/(actors.length+1);
      let y=ground;
      let scale=(wide?(actors.length===3?.88:1.05):actors.length===3?.85:1.08)*def.scale;
      if(!props.length&&!wide)scale*=1.15;
      if(props.length&&!wide)scale*=.88;
      let tilt=0,pose='down',walk=0;
      const action=a.action||'idle';
      if(action==='enter'){
        const v=smooth(u/.35);x=lerp(j===0?-180:W+180,x,v);walk=v<1?1:0;
      }else if(action==='exit'){
        const v=smooth((u-.55)/.45);x=lerp(x,j===0?-200:W+200,v);walk=v>0?1:0;
      }else if(action==='walk'){
        x+=lerp(-100,100,u);walk=1;
      }else if(action==='jump'){
        y-=Math.abs(sin(t*3.5+j*.4))*(st.background==='moon'?230:100);pose='up';
      }else if(action==='wave')pose='wave';
      else if(action==='dance'){
        y-=Math.abs(sin(t*5+j))*45;tilt=sin(t*5+j)*.12;pose=sin(t*5+j)>0?'up':'wave';
      }else if(action==='shake'){
        x+=sin(t*40)*9;pose='shock';
      }else if(action==='point')pose=x>W/2?'reachLeft':'reach';
      else if(action==='hold')pose='hold';
      else if(action==='float'){
        y-=100+sin(t*2+j)*45;tilt=sin(t*1.5+j)*.15;pose='up';
      }else if(i===0){
        // Frame one must already move: the lead leans in, then settles.
        y-=Math.abs(sin(Math.min(1,u*4)*Math.PI))*18*(1-j*.25);
      }
      return {a,j,def,x,y,scale,tilt,pose,walk,action};
    });
    const speaker=layouts.find(item=>shot.speaker===item.a.character);

    layouts.forEach(item=>{
      const {a,j,def,action}=item;
      let {x,y,scale,tilt,pose,walk}=item;
      const talking=shot.speaker===a.character?level:0;
      const emotion=a.emotion||'happy';
      if(talking)scale*=1.08;
      const look=speaker&&speaker!==item?(x<speaker.x?.75:-.75):(actors.length>1?(j===0?.6:-.6):0);
      const animalType={cat:'cat',rabbit:'bunny',bunny:'bunny',puppy:'puppy'}[def.rig];
      if(animalType){
        drawnAnimal(k,animalType,x,y,scale*1.15,{
          t,mood:emotion,talk:talking,walk,
          up:pose==='up'||pose==='wave'||action==='jump'?1:0,
          rot:tilt
        });
      }else if(def.rig==='robot'){
        k.group(x,y,scale*1.15,tilt,()=>animal(k,'robot',emotion,talking,t,action));
      }else{
        k.person(x,y,scale,def.rig,{
          t,mood:emotion,pose,walk,tilt,talk:talking,
          casual:!!def.casual,tear:emotion==='sad',sweat:action==='shake',
          look
        });
      }
    });

    visualEffects(k,st.fx,t,W,H);
    const label=localized(st.label,k.lang);
    if(label)k.badge(label,W/2,wide?270:550,k.YELLOW,wide?40:46);
  };
}

function shotDuration(k,i){
  const s=k.timeline?.scenes?.[i];
  return s?s.end-s.start:5;
}

module.exports={createStage,validate,CONFIG,localized};
