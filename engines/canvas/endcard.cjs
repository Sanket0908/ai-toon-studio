// Original animated parent-facing Hindi call to action for Tooniverse.
const fs=require('fs'), {spawn}=require('child_process'), {once}=require('events');
const {createCanvas,createKit}=require('./kit.cjs');
const {loadImage}=require('@napi-rs/canvas');
const [imgFile,voiceFile,outFile,ww,hh,secs]=process.argv.slice(2);
const silence=voiceFile==='-';
const W=Number(ww),H=Number(hh),dur=Number(secs),fps=30;
(async()=>{
 const bg=await loadImage(imgFile), canvas=createCanvas(W,H), k=createKit(canvas), c=k.c;
 const proc=spawn('ffmpeg',['-v','error','-n','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','30','-i','pipe:0',...(silence?['-map','0:v','-an']:['-i',voiceFile,'-map','0:v','-map','1:a']),'-c:v','libx264','-threads','4','-preset','veryfast','-crf','19','-pix_fmt','yuv420p',...(silence?[]:['-af','apad,loudnorm=I=-15:TP=-1.5:LRA=11','-c:a','aac','-b:a','192k','-ar','48000','-ac','2']),'-t',String(dur),'-movflags','+faststart',outFile],{stdio:['pipe','inherit','inherit']});
 const done=once(proc,'close'); const sx=Math.min(W/1080,H/1080); const cx=W/2,cy=H/2;
 const panelW=W*.86,panelH=H>W?565:420;
 const ease=u=>k.smooth(u);
 for(let f=0;f<Math.round(fps*dur);f++){
  let t=f/fps; c.save();c.drawImage(bg,0,0,W,H); c.fillStyle='rgba(25,30,58,.70)';c.fillRect(0,0,W,H);
  for(let j=0;j<28;j++) {let x=(j*131+71+Math.sin(t)*30)%W,y=((j*223-t*52)%H+H)%H; k.sparkle(x,y,(6+j%6)*(.6+.4*Math.sin(t*2+j)**2),['#ffdb68','#98f3cb','#fff6e1'][j%3]);}
  const s=.90+.10*ease(t/.38); k.group(cx,cy,s,0,()=>{
   k.rect(-panelW/2+8,-panelH/2+12,panelW,panelH,52,'#10122a65',null);k.rect(-panelW/2,-panelH/2,panelW,panelH,52,k.linear(0,-panelH/2,0,panelH/2,'#fff8da','#ffd98f'),k.INK,7);
   k.text('TOONIVERSE',0,-panelH*.32,44*sx,'#302751',panelW*.8); k.text('माता-पिता, कहानी पसंद आई?',0,-panelH*.13,56*sx,k.INK,panelW*.86);
   const labels=['लाइक','शेयर','सब्सक्राइब']; const symbols=['♥','↗','▶'];const colors=['#f97387','#51bca9','#ed644e'];
   const bw=panelW*.25,bh=panelH*.33; for(let j=0;j<3;j++){
    const x=(j-1)*panelW*.29, y=panelH*.15, p=.88+.12*ease(Math.max(0,t-.2-j*.30)/.45)+.025*Math.sin(t*4+j);
    k.group(x,y,p,0,()=>{k.rect(-bw/2+5,-bh/2+7,bw,bh,28,'#30275150',null);k.rect(-bw/2,-bh/2,bw,bh,28,colors[j],k.INK,5);k.text(symbols[j],0,-bh*.19,64*sx,'#fff9ec',bw*.8);k.text(labels[j],0,bh*.24,38*sx,'#fff9ec',bw*.88,k.INK,4);});
   }k.text('धन्यवाद!',0,panelH*.40,39*sx,k.INK,panelW*.8);
  }); c.restore(); if(!proc.stdin.write(canvas.data()))await once(proc.stdin,'drain');
 }
 proc.stdin.end();const [code]=await done;if(code!==0)throw Error('endcard encode failed '+code);
})().catch(e=>{console.error(e);process.exitCode=1;});
