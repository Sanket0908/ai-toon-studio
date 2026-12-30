"""Render an explicit list of approved, original episodes with the local KittenTTS profile.
Audio is built in one process so the model is loaded once. One concurrent render.
"""
import argparse, concurrent.futures, json, subprocess, sys, time, traceback
from pathlib import Path
import audio

ROOT=Path(__file__).resolve().parents[2]

def save(p,s):
    p.write_text(json.dumps(s,ensure_ascii=False,indent=2)+'\n')

def render(id,d):
    proc=subprocess.run(['node',str(ROOT/'engines/canvas/render.cjs'),id,'--lang=hi'],cwd=ROOT)
    if proc.returncode: raise RuntimeError(f'render exited {proc.returncode}')
    file=d/'hi/final.mp4'
    subprocess.run(['ffmpeg','-v','error','-i',str(file),'-f','null','-'],check=True)
    p=d/'script.json'; s=json.loads(p.read_text()); s['status']='rendered';save(p,s)
    print('BATCH_DONE',id,flush=True)
    return id

def main():
    p=argparse.ArgumentParser();p.add_argument('episodes',nargs='+'); args=p.parse_args()
    pending=[]; errors=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=1) as pool:
        for id in args.episodes:
            d=ROOT/'videos'/id; sp=d/'script.json'
            for _ in range(60):
                if sp.exists() and ((d/'film.cjs').exists() or json.loads(sp.read_text()).get('film')=='story'):break
                time.sleep(2)
            try:
                if not sp.exists(): raise FileNotFoundError(sp)
                s=json.loads(sp.read_text()); s['voiceProfile']='kitten';s['languages']=['hi'];s['status']='approved'; s.setdefault('musicVolume',.48); save(sp,s)
                subprocess.run(['node',str(ROOT/'engines/canvas/build.cjs'),id,'--check'],cwd=ROOT,check=True)
                print('BATCH_AUDIO',id,flush=True)
                audio.build(id,'hi')
                timeline=json.loads((d/'hi/timeline.json').read_text())
                target=125 if s.get('aspect')=='16:9' else 30.1
                extra=max(0,target-timeline['duration'])
                if extra:
                    interval=extra/max(1,len(s['shots'])-1)
                    for shot in s['shots'][:-1]:shot['pauseAfter']=round(float(shot.get('pauseAfter',.28))+interval,3)
                    save(sp,s); audio.build(id,'hi')
                providers=[json.loads(f.read_text())['provider'] for f in (d/'hi/lines').glob('*.json')]
                if len(providers)!=len(s['shots']) or set(providers)!={'kitten'}:raise RuntimeError(f'expected all local kitten voices, got {set(providers)}')
                print('BATCH_RENDER_QUEUED',id,flush=True)
                pending.append((id,pool.submit(render,id,d)))
            except Exception as e:
                traceback.print_exc();errors.append([id,str(e)]);print('BATCH_ERROR',id,str(e),flush=True)
        for id,f in pending:
            try:f.result()
            except Exception as e:errors.append([id,str(e)]);print('BATCH_ERROR',id,str(e),flush=True)
    print('BATCH_FINISHED',json.dumps({'completed':len(args.episodes)-len(errors),'errors':errors}),flush=True)
    sys.exit(bool(errors))

if __name__=='__main__':main()
