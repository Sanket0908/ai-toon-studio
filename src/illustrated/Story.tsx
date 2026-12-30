import React from "react";
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

const W=540,H=960;
const C={ink:"#382b37",deep:"#382a33",darkGreen:"#314e4a",cream:"#fff0cb",orange:"#df793e",teal:"#479b98"};
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=(v:number)=>{const n=clamp(v);return n*n*(3-2*n)};
const L=(a:number,b:number,t:number)=>a+(b-a)*t;
const at=(t:number,k:[number,number][])=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<=k[i][0])return L(k[i-1][1],k[i][1],smooth((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
function mix(a:string,b:string,t:number){const p=(s:string)=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));return "rgb("+p(a).map((v,i)=>Math.round(L(v,p(b)[i],t))).join(",")+")";}
const outline={stroke:C.ink,strokeLinecap:"round" as const,strokeLinejoin:"round" as const};
const safeFont="'Kohinoor Devanagari','Devanagari Sangam MN','Arial Unicode MS',sans-serif";

function Defs({warm}:{warm:number}){return <defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix("#41556c","#f2a968",warm)}/><stop offset=".53" stopColor={mix("#8ba5aa","#f8d6a0",warm)}/><stop offset="1" stopColor={mix("#cbd1b0","#d9d496",warm)}/></linearGradient>
  <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop stopColor={mix("#618081","#bdab78",warm)} stopOpacity=".1"/><stop offset="1" stopColor={mix("#718b7c","#c7c286",warm)} stopOpacity=".83"/></linearGradient>
  <linearGradient id="dirt" x1="0" y1="0" x2=".25" y2="1"><stop stopColor={mix("#9a8b62","#eab476",warm)}/><stop offset=".7" stopColor={mix("#b5a477","#ebc58b",warm)}/><stop offset="1" stopColor={mix("#6e7a5b","#baa378",warm)}/></linearGradient>
  <linearGradient id="bark" x1="0" y1="0" x2="1" y2=".3"><stop stopColor="#49333b"/><stop offset=".44" stopColor={mix("#80534a","#aa6b46",warm)}/><stop offset="1" stopColor="#d28c5d"/></linearGradient>
  <linearGradient id="barkLight" x1="0" y1="0" x2="1" y2=".2"><stop stopColor="#ba7855"/><stop offset="1" stopColor="#6b4741"/></linearGradient>
  <linearGradient id="leaf" x1="0" y1="0" x2=".8" y2="1"><stop stopColor={mix("#5a9780","#a4bb56",warm)}/><stop offset="1" stopColor={mix("#31584f","#4d8248",warm)}/></linearGradient>
  <linearGradient id="leaf2" x1=".2" y1="0" x2=".9" y2="1"><stop stopColor="#b9c883"/><stop offset="1" stopColor="#47745b"/></linearGradient>
  <linearGradient id="meadow" x1="0" y1="0" x2="0" y2="1"><stop stopColor={mix("#5d8268","#b6b36b",warm)}/><stop offset="1" stopColor={mix("#294d48","#5f8051",warm)}/></linearGradient>
  <linearGradient id="wet" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#829eaa"/><stop offset="1" stopColor="#466d74"/></linearGradient>
  <linearGradient id="fur" x1=".2" y1="0" x2=".9" y2="1"><stop stopColor="#fcbf72"/><stop offset=".55" stopColor="#ed9355"/><stop offset="1" stopColor="#cc6143"/></linearGradient>
  <linearGradient id="tail" x1="0" y1=".1" x2="1" y2=".9"><stop stopColor="#e98b4f"/><stop offset=".45" stopColor="#d96c44"/><stop offset="1" stopColor="#934342"/></linearGradient>
  <linearGradient id="belly" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff7dc"/><stop offset="1" stopColor="#efc792"/></linearGradient>
  <linearGradient id="bird" x1="0" y1=".1" x2="1" y2=".75"><stop stopColor="#93d1bc"/><stop offset=".65" stopColor="#58a6a0"/><stop offset="1" stopColor="#317e83"/></linearGradient>
  <linearGradient id="wing" x1="0" y1="0" x2="1" y2=".9"><stop stopColor="#73b9a7"/><stop offset="1" stopColor="#337a81"/></linearGradient>
  <linearGradient id="nut" x1=".1" y1="0" x2=".7" y2="1"><stop stopColor="#ffe0a3"/><stop offset=".58" stopColor="#d48a48"/><stop offset="1" stopColor="#9b593d"/></linearGradient>
  <linearGradient id="petal" x1="0" y1="0" x2=".8" y2="1"><stop stopColor="#fff0a9"/><stop offset="1" stopColor="#e79155"/></linearGradient>
  <radialGradient id="sun"><stop stopColor="#fff6bd"/><stop offset=".56" stopColor="#f9c76f" stopOpacity=".82"/><stop offset="1" stopColor="#ffce8b" stopOpacity="0"/></radialGradient>
  <radialGradient id="vignette" cx=".48" cy=".5" r=".73"><stop offset=".54" stopColor="#312632" stopOpacity="0"/><stop offset="1" stopColor="#312632" stopOpacity=".28"/></radialGradient>
  <pattern id="paper" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="1" cy="3" r=".48" fill="#412e30" opacity=".17"/><circle cx="5" cy="7" r=".32" fill="#fff1c3" opacity=".3"/></pattern>
  <filter id="softShadow" x="-.6" y="-.5" width="2.2" height="2.2"><feGaussianBlur stdDeviation="3"/></filter>
 </defs>}

function Leaf({x,y,s=1,r=0,fill="url(#leaf)",opacity=1}:{x:number;y:number;s?:number;r?:number;fill?:string;opacity?:number}){
 return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={opacity}>
 <path d="M0 0C-14-25 2-43 30-47C49-49 63-39 67-32C49-6 25 4 0 0Z" fill={fill} stroke="#35544d" strokeWidth="1.4" strokeLinejoin="round"/>
 <path d="M1 0C19-16 39-26 60-34M20-13L13-27M30-21L44-12M43-27L38-39" fill="none" stroke="#d9db9b" strokeOpacity=".50" strokeWidth="1.3" strokeLinecap="round"/>
 </g>;
}
function Canopy({x,y,scale=1,col="#487465",flip=1}:{x:number;y:number;scale?:number;col?:string;flip?:number}){
 return <g transform={`translate(${x} ${y}) scale(${scale*flip} ${scale})`}>
 <path d="M-95 38Q-110-2-78-33Q-95-68-48-81Q-29-115 9-93Q43-119 70-88Q122-93 123-47Q160-21 126 20Q145 54 85 65Q40 97 0 63Q-44 81-65 50Q-95 63-95 38Z" fill="#264d49" opacity=".54"/>
 <path d="M-98 26Q-96-15-68-29Q-86-61-42-72Q-24-100 16-87Q51-106 73-75Q117-80 121-40Q135-14 111 13Q132 42 87 51Q51 77 9 57Q-38 77-61 46Q-94 55-98 26Z" fill={col} stroke="#294c49" strokeWidth="2.1"/>
 {Array.from({length:10},(_,i)=><Leaf key={i} x={-70+(i%5)*34} y={-25+Math.floor(i/5)*39+Math.sin(i*1.8)*10} s={.56+(i%3)*.09} r={-30+((i*51)%95)} fill={i%3===0?"url(#leaf2)":"url(#leaf)"} opacity={.95}/>)}
 </g>;
}
function Pine({x,y,s=1,col="#526f73"}:{x:number;y:number;s?:number;col?:string}){
 return <g transform={`translate(${x} ${y}) scale(${s})`} fill={col}><path d="M-6 0L-5-112L8-112L8 0Z"/><path d="M0-180Q23-134 53-108Q39-110 24-110L67-72Q44-78 30-78L79-30Q43-39 18-36L3-25L-80-30L-33-78Q-52-73-69-73L-25-110L-54-109Q-17-146 0-180Z"/></g>
}
function Tree({x,y,scale=1,flip=1,far=false}:{x:number;y:number;scale?:number;flip?:number;far?:boolean}){
 return <g transform={`translate(${x} ${y}) scale(${scale*flip} ${scale})`} opacity={far?.73:1}>
 <path d="M-51 0Q-17-29-15-63Q-39-135-25-230Q-31-301-71-357Q-98-400-88-445L-70-447Q-59-398-14-368Q-3-430 23-463L42-459Q20-410 21-359Q65-393 108-401L113-381Q69-354 34-305Q53-220 42-137Q34-57 81 3Q32-10 18-7Q-15-14-51 0Z" fill="url(#bark)" stroke="#493840" strokeWidth={far?1.8:3.1} strokeLinejoin="round"/>
 <path d="M-4-28Q8-100-3-157Q-26-244-6-320M16-35Q8-94 23-162Q34-226 15-297M-28-212Q-18-285-39-323M1-366Q-2-405 23-443M36-327Q80-372 101-383M-56-359Q-78-394-76-418" fill="none" stroke="#e7a26e" opacity=".48" strokeWidth="3.1" strokeLinecap="round"/>
 <path d="M18-186C-1-204-8-172 3-160C16-145 30-170 18-186Z" fill="#593e3e" stroke="#432f36" strokeWidth="2.4"/>
 <path d="M12-182Q0-178 8-169" stroke="#d48e5c" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
 {Array.from({length:8},(_,i)=><path key={i} d={`M${-5+(i%3)*9} ${-69-i*25}q${i%2?11:-9} -15 2 -24`} stroke="#6c4943" fill="none" strokeWidth="1.9" opacity=".57" strokeLinecap="round"/>)}
 </g>
}
function Shrub({x,y,s=1,fill="#557f62",flip=1}:{x:number;y:number;s?:number;fill?:string;flip?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s*flip} ${s})`}>
 <path d="M-30 0Q-50-18-35-31Q-46-56-19-58Q-3-84 20-58Q45-80 59-53Q92-56 88-30Q113-7 90 0Z" fill={fill} stroke="#385b50" strokeWidth="1.7"/>
 <path d="M-20-5Q5-29 9-50M24-3Q42-26 47-45M53 0Q67-20 76-23" fill="none" stroke="#c4cc8e" opacity=".46" strokeWidth="1.2"/>
 </g>
}
function Grass({x,y,s=1,col="#547a54"}:{x:number;y:number;s?:number;col?:string}){
 return <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#37574a" strokeWidth="1" strokeLinejoin="round"><path d="M0 0Q-20-14-11-33Q0-18 1-4Q3-35 15-44Q21-26 7-2Q17-18 30-14Q23-1 0 0Z" fill={col}/><path d="M2-1Q8-20 14-37M0-5L-10-27" fill="none" stroke="#afc083" strokeWidth=".95"/></g>
}
function Flower({x,y,s=1,color="#f4bf6c",rotate=0}:{x:number;y:number;s?:number;color?:string;rotate?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rotate})`}>
 <path d="M0 17Q2 4 0-9M-1 9Q-16 3-15-5Q-4-6 0 5M1 5Q10-11 18-8Q17 4 2 8" stroke="#406d55" strokeWidth="2.8" fill="#799e66" strokeLinecap="round" strokeLinejoin="round"/>
 <g transform="translate(0 -13)" stroke="#784b4a" strokeWidth="1.4">{Array.from({length:6},(_,i)=><ellipse key={i} cx="0" cy="-7" rx="4.3" ry="7" fill={color} transform={`rotate(${i*60})`}/>)}<circle r="4.8" fill="#f3bd54"/><circle cx="-1.1" cy="-1" r="1" fill="#fff5c6"/></g>
 </g>
}
function Forest({warm,t}:{warm:number;t:number}){
 const fog=mix("#708c86","#aaa978",warm),fg=mix("#547d68","#819457",warm);
 return <g>
 <rect x="-500" y="-400" width="1540" height="1800" fill="url(#sky)"/>
 <g opacity={warm}><circle cx="384" cy="185" r="180" fill="url(#sun)"/><circle cx="384" cy="185" r="40" fill="#fff3b4" opacity=".8"/>
 <path d="M387 190L95 689L190 724L408 193ZM410 184L423 179L655 723L555 740Z" fill="#fff2ba" opacity=".17"/></g>
 <path d="M-90 392Q35 297 126 351Q219 273 309 356Q404 302 540 358L650 681H-90Z" fill={mix("#839793","#b3ac86",warm)}/>
 <path d="M-70 485Q22 356 120 429Q221 346 327 428Q459 330 625 443V690H-70Z" fill={fog}/>
 <g opacity=".50">{[-50,22,98,175,253,337,415,493,575].map((x,i)=><Pine key={i} x={x} y={516+(i%3)*17} s={1.05+(i%3)*.2} col={mix("#456c72","#8f986d",warm)}/>)}</g>
 <g opacity=".40" fill="#d9ddad"><ellipse cx="245" cy="515" rx="420" ry="64"/><ellipse cx="398" cy="455" rx="206" ry="30"/></g>
 <path d="M-70 492Q26 460 93 501Q164 454 244 497Q311 465 396 500Q484 441 600 488L600 708H-70Z" fill={mix("#688876","#b0ac68",warm)}/>
 <path d="M-100 548Q45 507 143 548Q302 494 415 541Q527 499 610 551L650 1000H-100Z" fill="url(#meadow)"/>
 <Tree x={61} y={574} scale={.76} far/><Tree x={460} y={571} scale={.78} flip={-1} far/>
 <Canopy x={44} y={240} scale={.82} col={mix("#527e6f","#8d9b57",warm)}/><Canopy x={470} y={211} scale={.93} col={mix("#4f7769","#929c59",warm)} flip={-1}/>
 <Canopy x={239} y={116} scale={1.02} col={mix("#52776b","#879653",warm)}/>
 <path d="M-60 627Q92 574 176 617Q299 592 410 610Q487 603 605 655L631 1050H-70Z" fill="url(#dirt)" stroke="#6f7057" strokeWidth="2"/>
 <path d="M-30 683Q79 640 171 666Q223 690 294 675Q406 640 584 692M-29 861Q85 791 206 821Q399 782 580 875" fill="none" stroke="#f1d9a4" strokeOpacity=".45" strokeWidth="3" strokeLinecap="round"/>
 {[[-20,570,.95],[71,586,.8],[132,558,.56],[428,569,.85],[493,558,.93],[548,603,.65],[-28,749,1.2],[512,758,1],[23,826,.95],[498,854,1.1]].map(([x,y,s],i)=><Shrub key={i} x={x} y={y} s={s} fill={i%2?fg:mix("#496e5b","#779453",warm)} flip={i%2?1:-1}/>)}
 <g opacity={1-warm*.67}><path d="M284 746Q320 731 367 739Q393 739 406 752Q425 761 398 777Q363 788 303 779Q275 774 264 761Q260 751 284 746Z" fill="url(#wet)" stroke="#587b79" strokeWidth="2"/>
 <path d="M298 753Q340 745 377 755M286 766Q315 759 347 765M368 774L386 770" fill="none" stroke="#d5e2ce" strokeWidth="2" opacity=".65" strokeLinecap="round"/>
 {Array.from({length:3},(_,i)=>{const v=(t*.6+i*.31)%1;return <ellipse key={i} cx={318+i*24} cy={757+i*5} rx={5+v*15} ry={2+v*6} stroke="#c8ddce" strokeWidth="1.1" opacity={(1-v)*.75} fill="none"/>})}</g>
 {Array.from({length:40},(_,i)=>{const x=((i*97+37)%590)-25,y=620+((69*i+33)%340);if(x>105&&x<442&&y<785)return null;return <g key={i} transform={`translate(${x} ${y}) rotate(${i*17%140-70})`}><ellipse rx={2+(i%5)} ry={1+(i%3)*.7} fill={i%3?"#866b53":"#e8c790"} opacity=".48"/>{i%4===0&&<path d="M-6 0Q0-3 7 1" stroke="#efc99a" strokeWidth="1.5" fill="none" opacity=".55"/>}</g>})}
 {[[-8,672,1.3],[40,660,.75],[78,665,.52],[108,601,.55],[465,666,.95],[502,690,1.3],[530,640,1.2],[11,790,1.35],[71,835,.95],[465,828,1.08],[525,789,1.25],[121,766,.6]].map(([x,y,s],i)=><Grass key={i} x={x} y={y} s={s} col={i%2?"#67905f":"#769664"}/>)}
 {[[19,620,.64],[48,651,.72],[86,608,.55],[474,610,.66],[510,674,.85],[30,782,.95],[62,799,.75],[495,802,.98],[468,848,.94]].map(([x,y,s],i)=><Flower key={i} x={x} y={y} s={s} color={i%3===0?"#ed9a75":i%3===1?"#f6ce80":"#d3c386"} rotate={i%2?12:-12}/>)}
 <Tree x={-27} y={665} scale={1.28}/><Tree x={576} y={670} scale={1.25} flip={-1}/>
 <Canopy x={-35} y={111} scale={1.48} col={mix("#345b55","#60804b",warm)}/><Canopy x={550} y={105} scale={1.49} col={mix("#355c54","#647e49",warm)} flip={-1}/>
 <Canopy x={185} y={-26} scale={1.17} col={mix("#365d55","#64824c",warm)}/><Canopy x={387} y={-29} scale={.98} col={mix("#42695b","#71904d",warm)} flip={-1}/>
 <g opacity=".85"><Leaf x={-18} y={245} s={.92} r={63}/><Leaf x={552} y={260} s={1.05} r={-116} fill="url(#leaf2)"/><Leaf x={-10} y={502} s={.75} r={8}/><Leaf x={556} y={532} s={.92} r={146}/></g>
 </g>
}

type Mood="sad"|"thought"|"kind"|"happy"|"surprised";
function Squirrel({x,y,s,t,mood,reach=0,walk=0,lean=0}:{x:number;y:number;s:number;t:number;mood:Mood;reach?:number;walk?:number;lean?:number}){
 const blink=Math.min(1,Math.abs(((t+1.2)%3.7)-.12)*10+.06);
 const bob=Math.sin(t*10)*walk*2.8, right=reach*-57+Math.sin(t*8)*walk*7, tilt=lean+Math.sin(t*2)*1.5;
 const eyesOpen=mood==="happy"?Math.min(blink,.86):blink;
 return <g transform={`translate(${x} ${y+bob}) scale(${s})`}>
 <ellipse cx="-4" cy="2" rx="65" ry="13" fill="#494941" opacity=".28" filter="url(#softShadow)"/>
 {/* warm fluffy curled tail, hand-drawn contour and fur detail */}
 <g transform={`rotate(${Math.sin(t*2.1)*3+reach*2} -42 -63)`} {...outline} strokeWidth="4.4">
 <path d="M-34-62C-84-34-135-73-137-127C-147-187-104-229-64-223Q-13-230 3-193Q13-173-3-161Q28-153 14-128Q30-98 6-84Q8-53-34-62Z" fill="url(#tail)"/>
 <path d="M-109-154Q-130-206-80-211Q-47-213-24-197Q-58-207-86-178Q-105-151-93-116Q-79-86-50-83Q-97-70-109-154Z" fill="#efaa66" stroke="none" opacity=".83"/>
 <path d="M-107-170Q-118-139-102-118Q-94-104-74-100M-78-196Q-57-204-43-191M-29-153Q-12-145-31-123M-40-92Q-52-72-73-76M-127-141L-119-134M-128-153L-120-147" fill="none" stroke="#a75b45" strokeWidth="2.8"/>
 <path d="M-131-130l-5-13l2-14m49-61l13-6l14 1M8-132l8 4l-12 7" fill="none" stroke="#fff1bc" strokeOpacity=".36" strokeWidth="2"/>
 </g>
 {/* body, feet and creamy belly */}
 <g {...outline} strokeWidth="4.2">
 {[-1,1].map((side,i)=><g key={i} transform={`rotate(${Math.sin(t*11+i*Math.PI)*walk*9} ${side*24} -29)`}><path d={`M${side*12}-45Q${side*43}-48 ${side*45}-24Q${side*62}-5 ${side*43} 0Q${side*16} 7 ${side*6}-7Z`} fill="#da8651"/><path d={`M${side*29}-3q${side*4} -7 ${side*2} -11M${side*40}-4q${side*4} -7 ${side*2} -11`} stroke="#8d5344" strokeWidth="1.7" fill="none"/></g>)}
 <path d="M-53-54Q-67-100-43-133Q-20-163 16-158Q53-153 61-114Q75-75 49-38Q23-16-6-25Q-34-22-53-54Z" fill="url(#fur)"/>
 <path d="M-34-80Q-34-123-4-135Q31-143 42-113Q51-83 28-52Q7-33-11-51Q-32-56-34-80Z" fill="url(#belly)" stroke="#b9704b" strokeWidth="2"/>
 <path d="M-54-59q-10-15-6-31M44-48q14-12 17-28" stroke="#b96546" strokeWidth="2" fill="none"/>
 </g>
 {/* arms have independent pivots and tiny thumb */}
 <g transform={`translate(-45 -115) rotate(${12-Math.sin(t*7)*walk*6})`} {...outline} strokeWidth="4">
 <path d="M-2-6Q-19-13-20 6Q-20 35-1 46Q7 50 17 42Q25 35 12 30Q2 17 6 6Z" fill="url(#fur)"/>
 <path d="M6 42l8-3M2 36l7-1" stroke="#ac6249" strokeWidth="1.7"/>
 </g>
 <g transform={`translate(46 -115) rotate(${right})`} {...outline} strokeWidth="4">
 <path d="M-5-6Q14-12 18 5Q23 26 9 45Q2 51-7 44Q-16 39-9 30Q-3 18-9 6Z" fill="url(#fur)"/>
 <path d="M9 42L2 40M12 35l-7 1" stroke="#ac6249" strokeWidth="1.7"/>
 </g>
 {/* head: rounded face, high cheek volumes and distinctive curled tufts */}
 <g transform={`translate(0 -161) rotate(${tilt})`} {...outline} strokeWidth="4.6">
 <path d="M-58-37Q-79-69-67-90Q-57-104-42-88Q-30-78-27-50Z" fill="#d97d49"/>
 <path d="M-56-57Q-67-74-59-84Q-47-83-42-58Z" fill="#e6a18a" stroke="#9e594e" strokeWidth="2.1"/>
 <path d="M43-44Q46-80 66-91Q86-94 80-72Q77-49 62-37Z" fill="#e48d51"/>
 <path d="M59-53Q61-72 70-79Q76-69 69-55Z" fill="#f0b1a0" stroke="#a86b57" strokeWidth="2.1"/>
 <path d="M-78-7Q-85-39-52-63Q-31-77-14-71Q-11-87 0-84Q11-89 20-71Q43-76 69-55Q83-42 80-12Q100 0 84 15Q92 38 67 53Q46 75 5 72Q-33 80-59 60Q-87 54-88 32Q-97 13-78-7Z" fill="url(#fur)"/>
 <path d="M-66 25Q-75 0-46-4Q-34-10-19 4Q-4-2 8 3Q31-14 57-4Q85 4 78 27Q66 56 42 61Q17 71-1 63Q-40 70-61 48Q-73 40-66 25Z" fill="url(#belly)" stroke="#ca8a5b" strokeWidth="2.2"/>
 <path d="M-64-32Q-61-48-47-56M-58-40L-46-47M-83 15l12 3M79 12l-11 4M-65 47q6 9 14 10M54 51l-8 5" stroke="#b76445" strokeWidth="2" fill="none"/>
 <path d="M-21-66q-4 12 1 20M-4-69q-2 16 6 22M15-64q0 8 6 15" fill="none" stroke="#b76147" strokeWidth="3.5"/>
 <g fill="#ee9a85" opacity=".8" stroke="none"><ellipse cx="-48" cy="30" rx="16" ry="8"/><ellipse cx="51" cy="29" rx="15" ry="7"/></g>
 {/* eye brow positions convey doubt, concern, joy */}
 {[-1,1].map((side)=>{const ex=side*29+3;const ey=-14;const sm=mood==="sad";const th=mood==="thought";const hp=mood==="happy";return <g key={side}>
 <path d={sm?(side<0?"M-46-40Q-32-50-19-43":"M19-43Q31-49 46-39"):th?(side<0?"M-45-42Q-31-47-17-53":"M20-50Q34-50 48-44"):hp?(side<0?"M-46-45Q-33-55-18-44":"M19-44Q33-55 46-45"):`M${ex-13}-43Q${ex}-54 ${ex+12}-44`} stroke="#754b43" strokeWidth="4" fill="none"/>
 <g transform={`translate(${ex} ${ey}) scale(1 ${eyesOpen})`}>
 <ellipse rx="20" ry="26" fill="#fff5db" stroke="#58383a" strokeWidth="3.4"/>
 <ellipse cx={mood==="thought"?2:8} cy={mood==="sad"?6:mood==="happy"?-1:3} rx="12" ry="17" fill="#503a39" stroke="none"/>
 <ellipse cx={mood==="thought"?-1:5} cy={mood==="sad"?0:-4} rx="5.4" ry="6.4" fill="#fff7e3" stroke="none"/><circle cx={mood==="thought"?6:11} cy="9" r="2.2" fill="#f8dba3" stroke="none"/>
 </g></g>})}
 <path d="M-4 18Q9 10 21 17Q20 26 10 28Q0 27-4 18Z" fill="#543b3c" stroke="#3b2c33" strokeWidth="2.6"/>
 <path d="M1 18Q8 15 13 15" stroke="#b98378" fill="none" strokeWidth="2.1"/>
 {mood==="sad"||mood==="thought"?<path d="M10 29L10 36M-4 44Q9 32 22 42" stroke="#6b4743" strokeWidth="3.2" fill="none"/>:mood==="surprised"?<ellipse cx="11" cy="39" rx="7.5" ry="11" fill="#56363a" strokeWidth="2.1"/>:
 <g><path d="M10 28L10 33M-5 35Q7 51 25 35Q20 51 9 54Q-2 53-5 35Z" fill="#59383e" strokeWidth="2.3"/><path d="M1 49Q9 43 19 49Q12 54 8 54Z" fill="#e48a85" stroke="none"/></g>}
 <g fill="#af7551" stroke="none"><circle cx="-39" cy="19" r="1.8"/><circle cx="-31" cy="22" r="1.7"/><circle cx="46" cy="18" r="1.8"/><circle cx="38" cy="21" r="1.7"/></g>
 </g>
 </g>
}
function Bird({x,y,s,t,mood,fly=0,shiver=0}:{x:number;y:number;s:number;t:number;mood:Mood;fly?:number;shiver?:number}){
 const wing=fly*Math.sin(t*36)*46+Math.sin(t*3)*3, tremble=Math.sin(t*31)*shiver*1.7,blink=clamp(Math.abs(((t+.7)%3.9)-.13)*10+.06,.06,1);
 return <g transform={`translate(${x+tremble} ${y}) scale(${s}) rotate(${fly*Math.sin(t*5)*4})`} {...outline} strokeWidth="3.8">
 {fly<.2&&<ellipse cx="0" cy="2" rx="43" ry="9" fill="#3a4039" stroke="none" opacity=".3" filter="url(#softShadow)"/>}
 <path d="M13-35Q38-46 63-54Q65-42 44-29Q60-34 65-27Q43-14 23-18Z" fill="#438c91"/>
 {[-1,1].map((d,i)=><g key={i} transform={`rotate(${fly*Math.sin(t*17+i)*20} ${d*12} -16)`} stroke="#995b45" strokeWidth="3.4"><path d={`M${d*12}-19L${d*15}-1L${d*8+2} 3M${d*15}-1L${d*23} 1M${d*15}-1L${d*16} 4`} fill="none"/></g>)}
 <path d="M-51-43Q-59-74-41-103Q-15-131 17-120Q45-113 51-83Q68-55 53-29Q37 0-2-3Q-38 1-51-43Z" fill="url(#bird)"/>
 <path d="M-25-56Q-14-82 13-73Q36-64 36-37Q31-7 0-6Q-24-6-29-28Z" fill="#fff0c9" stroke="#9a8e6d" strokeWidth="2"/>
 <path d="M-28-40q9-5 16 3M-1-28q7-6 14-1M11-48q8-3 12 3" stroke="#cbbb8a" strokeWidth="1.8" fill="none"/>
 <g transform={`rotate(${wing} 35 -70)`}>
 <path d="M31-75Q60-93 68-68Q80-53 63-41Q56-20 35-33Q16-45 31-75Z" fill="url(#wing)"/>
 <path d="M39-43Q48-37 56-45M44-51Q56-45 65-57M47-62Q58-59 63-67" fill="none" stroke="#a3cfb8" strokeWidth="2.1"/>
 </g>
 <path d="M-40-111Q-45-125-31-129Q-20-135-18-123Q-4-137 6-127Q7-120 3-116" fill="#7ab7a7"/>
 <path d="M-54-80Q-68-80-81-71Q-70-62-51-64Z" fill="#eeb45d" stroke="#775347" strokeWidth="2.6"/>
 <path d="M-79-71L-55-70" fill="none" stroke="#9b694b" strokeWidth="1.8"/>
 <g transform={`translate(-29 -91) scale(1 ${blink})`}>
 <ellipse rx="15.8" ry="20.8" fill="#fff5d8" strokeWidth="2.8"/>
 <ellipse cx="-4.3" cy={mood==="sad"?4:-1} rx="9.4" ry="13.2" fill="#473f3d" stroke="none"/>
 <ellipse cx="-7.0" cy="-6" rx="4.6" ry="5.4" fill="#fff8e6" stroke="none"/>
 <circle cx="-1" cy="6" r="1.8" fill="#f7d6a4" stroke="none"/>
 </g>
 <path d={mood==="sad"?"M-45-116Q-28-121-23-112":"M-45-113Q-30-125-18-113"} fill="none" stroke="#477d73" strokeWidth="3.1"/>
 <ellipse cx="-37" cy="-64" rx="11" ry="5.2" fill="#e89e87" stroke="none" opacity=".82"/>
 {mood==="sad"&&<g transform={`translate(-50 ${-76+((t*.7)%1)*19})`} opacity={1-((t*.7)%1)*.46}><path d="M0-5Q8 4 0 10Q-7 5 0-5Z" fill="#a2d9dc" stroke="#527f8a" strokeWidth="1.3"/><path d="M-1 2l-1 3" stroke="white" strokeWidth="1.4"/></g>}
 </g>
}
function Acorn({x,y,s=1,angle=0}:{x:number;y:number;s?:number;angle?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${angle})`} {...outline} strokeWidth="2.5">
 <path d="M-14-4Q-18 15 0 23Q18 15 14-4Q3-18-14-4Z" fill="url(#nut)"/>
 <path d="M-10 4Q-6 14-1 17" fill="none" stroke="#ffe2a0" strokeWidth="2.1" opacity=".7"/>
 <path d="M-17-5Q-18-16-5-20Q10-25 17-13Q22-5 10-3Q-1-6-17-5Z" fill="#926348"/>
 {Array.from({length:5},(_,i)=><path key={i} d={`M${-13+i*6}-15q3 4 5 0M${-12+i*6}-10q3 4 5 0`} stroke="#d59862" strokeWidth="1.1" fill="none"/>)}
 <path d="M-1-21Q-2-31 7-31" stroke="#795e44" strokeWidth="3.9" fill="none"/>
 </g>
}
function UmbrellaLeaf({x,y,s,rot=0}:{x:number;y:number;s:number;rot?:number}){
 return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot})`} {...outline}>
 <path d="M0 8Q-50 52-80 186" stroke="#57694c" strokeWidth="8" fill="none"/><path d="M-79 184l-3 15" stroke="#d4b56c" strokeWidth="2" fill="none"/>
 <path d="M-143 6Q-130-62-50-67Q52-99 146-9Q26 28-32 32Q-104 38-143 6Z" fill="url(#leaf2)" stroke="#385a49" strokeWidth="4"/>
 <path d="M-135 4Q-47-7 19-23Q90-22 137-11M-89-3L-104-28M-50-10L-64-46M-12-17L-25-56M33-21L21-58M62-18L84-40M-75 3L-48 23M-21-12L10 14M35-20L66 2" stroke="#d4df9b" strokeWidth="2.8" strokeLinecap="round" fill="none" opacity=".7"/>
 <path d="M-134-4Q-119-34-84-44M77-28Q111-20 133-10" stroke="#f1e6a7" strokeWidth="2.5" opacity=".8" fill="none"/>
 </g>
}
function GiftFlower({x,y,s=1,rot=0}:{x:number;y:number;s?:number;rot?:number}){
 return <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} {...outline}><path d="M0 21Q-2-9 0-30M-2 14Q-22-4-23-16Q-8-15 0 3M1 7Q20-16 23-13Q21 3 1 7" stroke="#407151" strokeWidth="3.2" fill="#88ad68"/>
 <g transform="translate(0 -35)">{Array.from({length:7},(_,i)=><ellipse key={i} cx="0" cy="-11" rx="7.4" ry="11.5" fill="url(#petal)" stroke="#a36849" strokeWidth="1.8" transform={`rotate(${i*51.43})`}/>)}<circle r="8" fill="#bc8052" stroke="#704d3d" strokeWidth="2"/><circle cx="-2" cy="-2" r="2.2" fill="#ffd787" stroke="none"/></g></g>
}
function Rain({t,warm,shelter}:{t:number;warm:number;shelter:boolean}){
 const opacity=(1-warm)*.77;if(opacity<.02)return null;
 return <g opacity={opacity} strokeLinecap="round">{Array.from({length:58},(_,i)=>{const x=(i*83.73+t*34)%680-70,y=(i*151.13+t*(258+i%5*10))%1060-52;
 if(shelter&&x>221&&x<432&&y>393&&y<722)return null;
 return <line key={i} x1={x} y1={y} x2={x-10-i%6} y2={y+28+i%5*6} stroke={i%3===0?"#f0f6dc":"#a5c6c6"} strokeWidth={.75+i%3*.38} opacity={.32+i%4*.12}/>})}</g>
}
function Caption({t}:{t:number}){
 const rows=[{from:.15,to:3.46,lines:["बारिश में नन्ही","चिड़िया भूखी थी।"]},{from:3.72,to:7.58,lines:["बस एक अखरोट…"]},{from:7.72,to:12.55,lines:["फिर भी उसने","अपना खाना बाँट दिया।"]},{from:12.65,to:17.34,lines:["चिड़िया एक फूल लाई।"]},{from:17.42,to:22,lines:["छोटी सी दया,","बड़ी दोस्ती बन गई।"]}];
 const row=rows.find(r=>t>=r.from&&t<r.to);if(!row)return null;
 const alpha=smooth((t-row.from)/.20)*smooth((row.to-t)/.17), h=row.lines.length===2?101:62, y=788;
 return <g opacity={alpha} fontFamily={safeFont}>
 <rect x="55" y={y} width="430" height={h} rx="17" fill="#362f38" fillOpacity=".91" stroke="#b49b73" strokeWidth="1.1"/>
 <path d={`M76 ${y+12}H118M422 ${y+12}H464`} stroke="#edc67c" strokeWidth="2" strokeLinecap="round" opacity=".6"/>
 {row.lines.map((line,i)=><text key={i} x={270} y={y+(row.lines.length===2?38:40)+i*42} textAnchor="middle" fontSize={row.lines.length===2?34:35} fontWeight="700" fill={i===0?"#fff6da":"#ffdc85"}>{line}</text>)}
 </g>
}
function Title({t}:{t:number}){
 if(t>3)return null;const a=smooth(t/.25)*smooth((3-t)/.38);
 return <g opacity={a} fontFamily={safeFont} transform="translate(270 130)">
 <rect x="-150" y="-45" width="300" height="60" rx="29" fill="#432f35" fillOpacity=".86" stroke="#f1cf90" strokeWidth="1.7"/>
 <text textAnchor="middle" y="-7" fontSize="31" fontWeight="700" fill="#ffe4a1">छोटी सी दया</text>
 </g>
}

export const IllustratedStory:React.FC=()=>{
 const frame=useCurrentFrame(),{fps}=useVideoConfig(),t=frame/fps;
 const warm=smooth((t-11.7)/2.35);const shelter=t>9.23&&t<13.2;
 const sx=at(t,[[0,127],[2.75,157],[3.65,168],[6.95,168],[8.7,244],[12.5,252],[15.0,252],[18.1,260],[22,260]]);
 const sy=at(t,[[0,710],[7,710],[8.8,721],[11.7,720],[13.8,709],[17.6,714],[22,714]]);
 const bx=at(t,[[0,390],[9.8,383],[12.5,383],[13.3,400],[14.1,447],[15.0,378],[15.7,350],[16.65,357],[17.6,355],[22,353]]);
 const by=at(t,[[0,730],[10,729],[12.0,729],[13.0,714],[13.65,490],[14.1,408],[14.72,400],[15.3,435],[16.4,621],[16.85,725],[22,725]]);
 const fly=t>12.98&&t<16.85?smooth((t-12.98)/.42)*smooth((16.86-t)/.45):0;
 const reach=at(t,[[0,0],[7.1,0],[8.50,.98],[10.3,.74],[12.7,.68],[13.25,0],[16.7,0],[17.9,.92],[19,.53],[22,.21]]);
 const walk=t<3?.7:(t>7.1&&t<8.9? .77:0);
 const sm:Mood=t<3.7?"sad":t<7.7?"thought":t<12.5?"kind":t<16.9?"surprised":"happy";
 const bm:Mood=t<9.4?"sad":t<12.4?"kind":"happy";
 const lean=at(t,[[0,-4],[3.6,-6],[6,-4],[8.8,8],[10.5,5],[12.6,0],[14,-10],[16.8,0],[19.1,8],[22,4]]);
 let scale=1.04,xcam=265,ycam=492;
 if(t<3.72){scale=at(t,[[0,1.03],[3.72,1.12]]);xcam=at(t,[[0,267],[3.7,292]]);ycam=516}
 else if(t<7.68){scale=at(t,[[3.72,1.43],[7.68,1.5]]);xcam=174;ycam=548}
 else if(t<12.62){scale=at(t,[[7.68,1.08],[12.62,1.14]]);xcam=284;ycam=523}
 else if(t<17.4){scale=at(t,[[12.62,1.03],[17.4,1.11]]);xcam=at(t,[[12.62,285],[14.2,320],[17.4,298]]);ycam=at(t,[[12.62,493],[14.0,483],[17.4,520]])}
 else {scale=at(t,[[17.4,1.22],[22,1.30]]);xcam=299;ycam=551}
 const nutX=t<7.74?sx+35:at(t,[[7.74,sx+35],[8.42,303],[9.37,339]]);
 const nutY=t<7.74?sy-104:at(t,[[7.74,sy-104],[8.5,595],[9.4,by-67]]);
 const nutScale=at(t,[[0,.88],[8.25,.88],[9.38,.78],[10.19,.001],[22,.001]]);
 const leafScale=at(t,[[0,.001],[9.23,.001],[9.73,.87],[10.23,.94],[12.5,.9],[13.23,.001],[22,.001]]);
 const flowerScale=at(t,[[0,.001],[14.45,.001],[14.84,.82],[16.72,.82],[18.8,.84],[22,.86]]);
 const flowerX=t<16.73?bx-26:at(t,[[16.73,bx-26],[17.85,292],[19.5,280],[22,280]]);
 const flowerY=t<16.73?by-60:at(t,[[16.73,by-60],[17.85,sy-90],[22,sy-90]]);
 return <AbsoluteFill style={{backgroundColor:"#758a78"}}>
 <Audio src={staticFile("narration-foley.wav")}/>
 <svg width="100%" height="100%" viewBox="0 0 540 960" preserveAspectRatio="xMidYMid slice">
 <Defs warm={warm}/>
 <g transform={`translate(${W/2} ${H/2}) scale(${scale}) translate(${-xcam} ${-ycam})`}>
 <Forest warm={warm} t={t}/>
 <Squirrel x={sx} y={sy} s={1.00} t={t} mood={sm} reach={reach} walk={walk} lean={lean}/>
 <Bird x={bx} y={by} s={.82} t={t} mood={bm} fly={fly} shiver={t<9.45?1:0}/>
 <Acorn x={nutX} y={nutY} s={nutScale} angle={t<7.8?16+Math.sin(t*2)*4:at(t,[[7.8,16],[9.4,-18],[10.3,-30]])}/>
 {leafScale>.02&&<UmbrellaLeaf x={315} y={at(t,[[9.23,434],[10,417],[12.5,415],[13.3,393]])} s={leafScale} rot={Math.sin(t*2)*1.4}/>}
 {flowerScale>.02&&<GiftFlower x={flowerX} y={flowerY} s={flowerScale} rot={t<16.8?-52:at(t,[[16.8,-40],[18.4,5],[22,-9]])}/>}
 <Rain t={t} warm={warm} shelter={shelter}/>
 {warm>.5&&Array.from({length:12},(_,i)=>{const a=warm*(.25+.35*Math.sin(t*2.4+i*1.2)**2);return <circle key={i} cx={66+((i*77+33)%455)+Math.sin(t+i)*11} cy={220+((i*81+37)%461)+Math.cos(t+i)*11} r={1+(i%4)*.51} opacity={a} fill="#fff1b4"/>})}
 {t>18.2&&t<21&&[0,1,2].map(i=>{const p=(t-18.2-i*.24)/2;if(p<0||p>1)return null;return <path key={i} transform={`translate(${319+Math.sin(p*2+i)*12} ${493-p*49-i*15}) scale(${.65+i*.13})`} d="M0 7C-14-2-7-16 0-9C7-16 14-2 0 7Z" fill="#f3b78a" stroke="#ad7659" strokeWidth="1.5" opacity={Math.sin(p*Math.PI)*.93}/>})}
 </g>
 <rect width="540" height="960" fill="url(#paper)" opacity=".23" pointerEvents="none"/>
 <rect width="540" height="960" fill="url(#vignette)" pointerEvents="none"/>
 <Title t={t}/>
 <Caption t={t}/>
 </svg>
 </AbsoluteFill>;
};
