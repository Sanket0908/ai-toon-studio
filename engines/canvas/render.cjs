const fs=require('fs');
const path=require('path');
const {spawn,spawnSync}=require('child_process');
const {once}=require('events');
const {createKit,createCanvas,INK,CREAM,YELLOW}=require('./kit.cjs');

const ROOT=path.resolve(__dirname,'../..');
const args=process.argv.slice(2);
const id=args.find(a=>!a.startsWith('--'));
const lang=(args.find(a=>a.startsWith('--lang='))||'--lang=en').split('=')[1];
const preview=args.includes('--preview');
const silent=args.includes('--silent');

if(!id||!require('./paths.cjs').validId(id)||!['en','hi'].includes(lang)){
  console.error('Usage: node engines/canvas/render.cjs <episode-id> [--lang=en|hi] [--preview]');
  process.exit(1);
}
const folder=path.join(ROOT,'videos',id);
const variant=(args.find(a=>a.startsWith('--variant='))||'').slice(10);
if(variant&&!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(variant))throw Error('invalid revision name');
if(silent&&!variant)throw Error('Silent rendering requires a separate --variant');
const out=variant?path.join(folder,lang,'revisions',variant):path.join(folder,lang);
const script=JSON.parse(fs.readFileSync(path.join(folder,'script.json'),'utf8'));
const timeline=JSON.parse(fs.readFileSync(path.join(out,'timeline.json'),'utf8'));
if(!script.film||!/^[a-z0-9-]+$/.test(script.film))throw Error('Script needs a valid film name');
const {createStage,validate,CONFIG,localized}=require('./stage.cjs');
validate(script,[lang]);
const film=script.film==='story'?createStage(script):
  script.film==='custom'?require(path.join(folder,'film.cjs')):
  require(path.join(__dirname,'films',script.film+'.cjs'));
const fps=timeline.fps||30;
const wide=script.aspect==='16:9';
const W=wide?1920:1080,H=wide?1080:1920;
const draft=args.includes('--draft');
const canvas=createCanvas(W,H);
const k=createKit(canvas);
const c=k.c;
k.lang=lang;k.width=W;k.height=H;k.timeline=timeline;k.silentPerformance=silent;

function wrap(text,max,size){
  c.font=k.font(size,text);
  const lines=[];let line='';
  for(const word of text.split(/\s+/)){
    const test=line?line+' '+word:word;
    if(line&&c.measureText(test).width>max){lines.push(line);line=word;}
    else line=test;
  }
  if(line)lines.push(line);
  if(lines.length===2){
    const words=text.split(/\s+/);
    let best=Infinity, result=lines;
    for(let i=1;i<words.length;i++){
      const a=words.slice(0,i).join(' '),b=words.slice(i).join(' ');
      const wa=c.measureText(a).width,wb=c.measureText(b).width;
      if(wa<=max&&wb<=max&&Math.max(wa,wb)<best){
        best=Math.max(wa,wb);result=[a,b];
      }
    }
    return result;
  }
  return lines;
}

function silentCaptions(scene,t){
  const full=scene.text||''; if(!full)return;
  const size=wide?51:(lang==='hi'?56:63);const max=wide?1600:850;
  const wrapped=wrap(full,max,size);const n=Math.ceil(wrapped.length/3);const pages=[];
  // Divide complete lines evenly so a final short word never gets a whole page.
  for(let i=0;i<n;i++){pages.push(wrapped.slice(Math.floor(i*wrapped.length/n),Math.floor((i+1)*wrapped.length/n)));}
  const progress=k.clamp((t-scene.start)/Math.max(.1,scene.end-scene.start));
  const lines=pages[Math.min(pages.length-1,Math.floor(progress*pages.length))];
  const y=wide?115:290;
  k.group(W/2,y,1,0,()=>{const h=lines.length*(size+13)+35;
    k.rect(-max/2-30,-h/2,max+60,h,27,'#1c254bdc',null);
    lines.forEach((line,i)=>k.text(line,0,(i-(lines.length-1)/2)*(size+13),size,'#fff8e7',max));});
}
function captions(scene,t){
  if(silent){silentCaptions(scene,t);return;}
  let index=scene.captions.findLastIndex(cap=>t>=cap.start);
  if(index<0)index=0;
  const cap=scene.captions[index];
  if(!cap)return;
  const text=lang==='en'?cap.text.toUpperCase():cap.text;
  const size=wide?64:(lang==='hi'?76:88);
  const max=wide?1600:900;
  const lines=wrap(text,max,size);
  const age=Math.max(0,t-cap.start);
  const scale=.94+.06*k.pop(age/.18);
  k.group(W/2,wide?125:300,scale,0,()=>{
    let wi=0;
    lines.forEach((line,li)=>{
      const words=line.split(' ');
      c.font=k.font(size,line);
      const space=c.measureText(' ').width;
      const widths=words.map(w=>c.measureText(w).width);
      const total=widths.reduce((a,b)=>a+b,0)+space*(words.length-1);
      const fit=Math.min(1,max/total);
      const y=(li-(lines.length-1)/2)*(size+18);
      k.group(0,y,fit,0,()=>{
        let x=-total/2;
        words.forEach((w,j)=>{
          const timing=cap.words[wi++];
          const active=timing&&t>=timing.start&&t<timing.end;
          k.text(w,x+widths[j]/2,5,size,INK,2000,INK,19);
          k.text(w,x+widths[j]/2,0,size,active?YELLOW:CREAM,2000,INK,15);
          x+=widths[j]+space;
        });
      });
    });
  });
}

let portraitCanvas=null,portraitKit=null;

function render(t,showCaptions=true){
  c.save();
  c.lineJoin='round';c.lineCap='round';
  const i=Math.max(0,timeline.scenes.findLastIndex(s=>t>=s.start));
  const scene=timeline.scenes[i];
  const local=t-scene.start;
  const u=k.clamp(local/(scene.end-scene.start));
  k.t=t;k.performance={local,u,duration:scene.end-scene.start,mood:scene.mood,speaker:scene.speaker};
  const level=silent?0:scene.levels[Math.floor((t-scene.voiceStart)*fps)]||0;
  c.fillStyle='#17143f';c.fillRect(0,0,W,H);
  // Frame one must already move. Story and kids shots open on a punch,
  // then the camera keeps drifting so the picture never freezes.
  let zoom=1.015+.035*k.smooth(u);
  const cy=wide?H/2:1000;
  let cameraX=0,cameraY=0,cameraRot=0;
  const enhanced=script.animation==='enhanced';
  const fallback=['punch','wide','left','right','punch','wide','left','right'];
  const camera=(script.shots[i]&&script.shots[i].camera)||fallback[i%fallback.length];
  const ease=k.smooth(u);
  if(enhanced||i===0||local<.32){
    if(camera==='punch'||i===0){
      zoom=(enhanced?1.04:1.03)+(enhanced?.12:.08)*(1-k.smooth(local/.55))+(enhanced?.035:.02)*ease;
    }else if(camera==='left'||camera==='right'){
      zoom=enhanced?1.07:1.04;
      cameraX=(camera==='left'?1:-1)*k.lerp(enhanced?-24:-14,enhanced?24:14,ease);
    }else if(camera==='shake'){
      zoom=enhanced?1.07:1.04;
      const amount=Math.max(0,1-Math.abs(u-.4)*3);
      cameraX=Math.sin(local*48)*(enhanced?9:5)*amount;
      cameraY=Math.cos(local*41)*(enhanced?6:3)*amount;
    }else{
      zoom=(enhanced?1.07:1.035)-(enhanced?.035:.018)*ease;
    }
    cameraRot=(camera==='punch'||i===0)?.006*Math.sin(local*8)*Math.exp(-local*3):0;
  }
  // Around every ten seconds, punch in again so attention resets.
  if(i>0&&scene.start>=8&&local<.38){
    const mark=Math.round(scene.start/10)*10;
    if(Math.abs(scene.start-mark)<2.4)zoom+=.05*(1-k.smooth(local/.38));
  }
  c.save();
  c.translate(cameraX,cameraY);
  k.group(W/2,cy,zoom,cameraRot,()=>{
    c.translate(-W/2,-cy);
    if(wide&&script.film!=='story'&&!script.nativeLandscape){
      // Existing custom films use portrait coordinates.
      if(!portraitCanvas){
        portraitCanvas=createCanvas(1080,1920);
        portraitKit=createKit(portraitCanvas);
      }
      portraitKit.lang=lang;portraitKit.t=t;portraitKit.timeline=timeline;portraitKit.silentPerformance=silent;portraitKit.performance=k.performance;
      portraitKit.c.lineJoin='round';portraitKit.c.lineCap='round';
      film(portraitKit,i,u,t,level);
      c.save();c.filter='blur(35px)';
      c.drawImage(portraitCanvas,0,500,1080,608,0,0,W,H);
      c.restore();
      const pw=H*1080/1920;
      c.drawImage(portraitCanvas,(W-pw)/2,0,pw,H);
    }else film(k,i,u,t,level);
  });
  c.restore();
  if(script.transitions==='chapter'){
    // The custom film handles transitions between chapters.
  }else if(enhanced&&i>0&&local<.3){
    // A soft circular wipe replaces the white flash.
    const v=k.smooth(local/.3);
    c.save();
    c.beginPath();
    c.rect(0,0,W,H);
    c.arc(W/2,H*.58,Math.max(1,v*Math.hypot(W,H)*.65),0,Math.PI*2,true);
    c.fillStyle='rgba(255,248,231,.85)';
    c.fill('evenodd');
    c.restore();
  }else if(!enhanced&&i>0&&local<.22){
    const v=local/.22;
    c.globalAlpha=(1-v)*.65;
    c.fillStyle=CREAM;c.fillRect(0,0,W,H);
    c.globalAlpha=1;
  }
  if(showCaptions)captions(scene,t);
  k.text(CONFIG.channel,W/2,wide?35:145,27,'#ffffffcc',500,INK,5);
  c.restore();
}

function sheet(){
  const cols=wide?2:3,w=wide?640:360,h=wide?360:640;
  const rows=Math.ceil(timeline.scenes.length/cols);
  const image=createCanvas(cols*w,rows*h);
  const ctx=image.getContext('2d');
  timeline.scenes.forEach((s,i)=>{
    render(s.start+(s.end-s.start)*.68);
    ctx.drawImage(canvas,(i%cols)*w,Math.floor(i/cols)*h,w,h);
  });
  fs.writeFileSync(path.join(out,'contact-sheet.jpg'),image.toBuffer('image/jpeg',92));
  if(script.thumbnail){
    const index=k.clamp((script.thumbnail.shot||1)-1,0,timeline.scenes.length-1);
    const s=timeline.scenes[index];
    render(s.start+(s.end-s.start)*.5,false);
    const title=localized(script.thumbnail.text,lang)||localized(script.title,lang);
    const size=wide?90:105;
    const lines=wrap(title,W-140,size).slice(0,3);
    c.fillStyle='rgba(33,27,61,0.72)';
    c.fillRect(0,wide?40:150,W,lines.length*(size+15)+60);
    lines.forEach((line,j)=>k.text(line,W/2,(wide?40:150)+30+size/2+j*(size+15),size,j%2?YELLOW:CREAM,W-140,INK,12));
  }else render(Math.min(1.5,timeline.duration/2));
  fs.writeFileSync(path.join(out,'cover.png'),canvas.toBuffer('image/png'));
}

async function main(){
  sheet();
  if(preview){console.log(path.join(out,'contact-sheet.jpg'));return;}
  const temp=path.join(out,silent?'rendering-silent.mp4':'rendering.mp4');
  const final=path.join(out,silent?(draft?'draft-silent.mp4':'silent.mp4'):(draft?'draft.mp4':'final.mp4'));
  const enc=spawn('ffmpeg',[
    '-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-r',String(fps),'-i','pipe:0',
    ...(silent?['-map','0:v','-an']:['-i',path.join(out,'mix.wav'),'-map','0:v','-map','1:a']),
    ...(draft?['-vf',`scale=${W/2}:${H/2}`]:[]),
    '-c:v','libx264','-threads','4','-preset',draft?'ultrafast':'veryfast','-crf',draft?'26':'19','-pix_fmt','yuv420p',
    ...(silent?[]:['-af','loudnorm=I=-15:TP=-1.5:LRA=11','-c:a','aac','-b:a','192k','-ar','48000']),
    '-t',String(timeline.duration),'-movflags','+faststart',temp
  ],{stdio:['pipe','inherit','inherit']});
  const done=once(enc,'close');
  let pipeError=null;
  enc.stdin.on('error',e=>{pipeError=e;});
  const frames=Math.round(timeline.duration*fps);
  const started=Date.now();
  for(let f=0;f<frames;f++){
    if(pipeError)throw pipeError;
    render(f/fps);
    if(!enc.stdin.write(canvas.data()))await once(enc.stdin,'drain');
    if(f%300===0)console.log(`[render] ${id} ${lang}: ${f}/${frames}`);
  }
  enc.stdin.end();
  const [code]=await done;
  if(code!==0)throw Error(`ffmpeg exited with ${code}`);
  const check=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=codec_type,width,height,r_frame_rate','-of','json',temp],{encoding:'utf8'});
  if(check.status!==0)throw Error(check.stderr);
  const media=JSON.parse(check.stdout);
  const video=media.streams.find(s=>s.codec_type==='video');
  const audio=media.streams.find(s=>s.codec_type==='audio');
  if(!video||(silent?audio:!audio)||Math.abs(Number(media.format.duration)-timeline.duration)>.15)
    throw Error('Rendered video failed media verification');
  fs.renameSync(temp,final);
  if(!draft&&!silent){
    const upload=path.join(out,'upload.md');
    const linesDir=path.join(out,'lines');
    const usesElevenLabs=fs.existsSync(linesDir)&&fs.readdirSync(linesDir).some(f=>
      f.endsWith('.json')&&JSON.parse(fs.readFileSync(path.join(linesDir,f),'utf8')).provider==='elevenlabs');
    const attribution='ElevenLabs free-tier voices: include elevenlabs.io in the published title. This free plan allows non-commercial use only.';
    if(!fs.existsSync(upload)){
      const title=(script.titles&&script.titles[lang])||script.title||id;
      const description=localized(script.description,lang)||script.notes||title;
      const tags=Array.isArray(script.tags)?script.tags:['animation','shorts','Tooniverse'];
      const sources=(script.sources||[]).map(s=>`- ${s}`).join('\n');
      fs.writeFileSync(upload,`# ${title}\n\n${description}\n\n${tags.map(t=>'#'+String(t).replace(/^#/,'').replace(/\s+/g,'')).join(' ')}\n\n${sources?'## Sources\n'+sources+'\n\n':''}Narration is AI-generated.\n`);
    }
    if(usesElevenLabs){
      const content=fs.readFileSync(upload,'utf8');
      if(!content.includes(attribution))fs.appendFileSync(upload,`\n${attribution}\n`);
    }
  }
  console.log(`[done] ${final} in ${((Date.now()-started)/1000).toFixed(1)}s`);
  console.log(`${video.width}x${video.height}, ${media.format.duration}s, ${silent?'video only, no audio stream':'video + audio'} verified`);
}
main().catch(e=>{console.error(e);process.exitCode=1;});
