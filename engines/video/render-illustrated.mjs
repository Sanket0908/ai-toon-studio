// Dedicated illustrated 2D Remotion story renderer.
// Uses existing dependencies; no network or external generation.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {bundle} from "@remotion/bundler";
import {renderMedia,renderStill,selectComposition} from "@remotion/renderer";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"../..");
const args=process.argv.slice(2);const id=args.find(v=>!v.startsWith("--"));
if(!id||!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(id)) throw Error("Usage: node engines/video/render-illustrated.mjs <episode-id> [--preview]");
const dir=path.join(ROOT,"videos",id);
if(!fs.existsSync(path.join(dir,"narration-foley.wav"))) throw Error("Missing original narration-foley.wav");
const serveUrl=await bundle({entryPoint:path.join(ROOT,"src","illustrated","index.tsx"),publicDir:dir});
const composition=await selectComposition({serveUrl,id:"IllustratedForestStory",inputProps:{}});
if(args.includes("--preview")){
 const out=path.join(dir,"preview");fs.mkdirSync(out,{recursive:true});
 for(const [label,frame] of [["01-rain",34],["02-thought",125],["03-share",227],["04-flower",374],["05-friendship",474]]){
  const output=path.join(out,label+".png");
  if(fs.existsSync(output))throw Error("Preview exists; choose a fresh episode or preview folder.");
  await renderStill({serveUrl,composition,frame,output,inputProps:{},scale:.65});
  console.log("[preview]",output);
 }
}else{
 const outputLocation=path.join(dir,"final.mp4");
 if(fs.existsSync(outputLocation))throw Error("Refusing to overwrite final.mp4");
 await renderMedia({serveUrl,composition,codec:"h264",inputProps:{},outputLocation,concurrency:2,
  crf:18,onProgress:({progress})=>{if(Math.round(progress*100)%10===0) process.stdout.write("\r[illustrated] "+Math.round(progress*100)+"%  ");}});
 console.log("\n[illustrated] wrote",outputLocation);
}
