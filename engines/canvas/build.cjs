const fs=require('fs');
const path=require('path');
const {spawnSync}=require('child_process');

const ROOT=path.resolve(__dirname,'../..');
const args=process.argv.slice(2);
const id=args.find(a=>!a.startsWith('--'));
const requested=args.filter(a=>a.startsWith('--lang=')).map(a=>a.slice(7));
const flags=['--preview','--draft','--approve','--check'];
const unknown=args.filter(a=>a.startsWith('--')&&!flags.includes(a)&&!a.startsWith('--lang='));

if(args.includes('--help')||!id||!require('./paths.cjs').validId(id)||unknown.length){
  console.log('Usage: npm run cartoon -- <episode-id> [--lang=en] [--lang=hi] [--preview|--draft|--check] [--approve]');
  console.log('Create: npm run cartoon:new -- --template --slug my-story');
  console.log('Generate: npm run cartoon:new -- --topic "Why is Mars red?"');
  process.exit(args.includes('--help')?0:1);
}

function main(){
  const scriptPath=path.join(ROOT,'videos',id,'script.json');
  const script=JSON.parse(fs.readFileSync(scriptPath,'utf8'));
  const languages=requested.length?requested:(script.languages||['en']);
  require('./stage.cjs').validate(script,languages);

  if(!script.film||!/^[a-z0-9-]+$/.test(script.film))throw Error('Script needs a valid film name');
  if(script.film!=='story'){
    const file=script.film==='custom'?path.join(ROOT,'videos',id,'film.cjs'):path.join(__dirname,'films',script.film+'.cjs');
    if(!fs.existsSync(file))throw Error(`Animation file not found: ${file}`);
  }
  if(args.includes('--check')){console.log(`Script is valid: ${id}`);return;}

  const preview=args.includes('--preview'),draft=args.includes('--draft');
  if(preview&&draft)throw Error('Choose either --preview or --draft');
  if(script.status==='draft_awaiting_approval'&&!preview&&!draft){
    if(!args.includes('--approve'))throw Error('Review the draft script first, then render with --approve. You can use --preview or --draft to review it.');
    script.status='approved';
    fs.writeFileSync(scriptPath,JSON.stringify(script,null,2)+'\n');
  }

  function run(command,argv){
    const result=spawnSync(command,argv,{cwd:ROOT,stdio:'inherit'});
    if(result.error)throw result.error;
    if(result.status!==0)throw Error(`${path.basename(argv[0])} failed with exit code ${result.status}`);
  }
  for(const lang of languages){
    run(path.join(ROOT,'.venv-tts','bin','python'),[path.join(__dirname,'audio.py'),id,'--lang',lang]);
    run(process.execPath,[path.join(__dirname,'render.cjs'),id,`--lang=${lang}`,
      ...(preview?['--preview']:[]),...(draft?['--draft']:[])]);
  }
  if(!preview&&!draft){
    const current=JSON.parse(fs.readFileSync(scriptPath,'utf8'));
    current.status='rendered';
    fs.writeFileSync(scriptPath,JSON.stringify(current,null,2)+'\n');
  }
}
try{main();}catch(e){console.error(e.message);process.exitCode=1;}
